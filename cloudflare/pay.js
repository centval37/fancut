// Umacut Pro on the website, paid by card through Paystack. Runs on Cloudflare (free), not Netlify,
// so it costs no Netlify credits. The iPhone app never uses this: Apple handles Pro there (pro.js).
//
// Settings typed in Cloudflare (Workers > umacut > Settings > Variables and Secrets):
//   PAYSTACK_SECRET_KEY  your Paystack secret key (sk_test_... to test, sk_live_... for real payments). Never in code.
//   DATABASE_URL         the same Neon database the sign-in server uses (already there for /api/health).
// In Paystack (Settings > API Keys & Webhooks), the Webhook URL is https://umacut.online/api/pay
//
// How Pro is kept: every payment moves the account's Pro date (profiles.pro_grant, the same date the
// owner page's "Give Pro" uses) to the end of the paid period plus 2 days. The sign-in server already
// counts that date, so the website and the iPhone app both see it. A cancelled plan simply runs out.
//
// Prices are in naira for everyone (the owner's choice, 22 Dec 2026). Buyers abroad pay a naira price
// that is about $3.99 / $39.99, and their own bank converts it. Paystack amounts are in kobo (naira x 100).
import { neon } from '@neondatabase/serverless';

const PRICES = {
  ng: { monthly: { amount: 2500 * 100, currency: 'NGN' }, yearly: { amount: 25000 * 100, currency: 'NGN' } },
  abroad: { monthly: { amount: 5600 * 100, currency: 'NGN', approx: '$3.99' }, yearly: { amount: 56000 * 100, currency: 'NGN', approx: '$39.99' } },
};
const TRIAL_DAYS = 7;          // 7 days of Pro with NO card (the owner's word, 22 Dec 2026: no card before trying Pro); a plan is paid only after
// Every new account made on the website gets this many days of Pro free, no card (the owner's ask, 22 Dec 2026).
// Only accounts made from this moment on, and only within 2 days of being made. It counts as their free trial,
// so a plan then starts without a second free week.
const WELCOME_DAYS = 14; // two weeks (the owner's word, 22 Dec 2026)
const WELCOME_FROM = '2026-12-22T16:00:00Z';
const CARD_CHECK = 50 * 100;   // ₦50 to save the card for after the trial; refunded right away
const GRACE_DAYS = 2;          // Pro stays on this long after a renewal date, while the bank answers
const PERIOD = { monthly: 'monthly', yearly: 'annually' };
const PS = 'https://api.paystack.co';

const json = (code, o, extra) => new Response(JSON.stringify(o), { status: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...(extra || {}) } });
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const money = (amount, currency) => { const n = amount / 100; return currency === 'NGN' ? '₦' + n.toLocaleString('en-US') : new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n) };
const addDays = (d, n) => new Date(new Date(d).getTime() + n * 864e5);
const addPeriod = (d, plan) => { const x = new Date(d); if (plan === 'yearly') x.setUTCFullYear(x.getUTCFullYear() + 1); else x.setUTCMonth(x.getUTCMonth() + 1); return x };

let sqlFn = null, ready = null;
const db = env => { if (!sqlFn) sqlFn = neon(env.DATABASE_URL); return sqlFn };
const q = (env, text, params) => db(env).query(text, params || []);

// the payment tables (made once; the sign-in server's tables stay as they are)
function setup(env) {
  if (ready) return ready;
  ready = (async () => {
    await q(env, `create table if not exists pay_plans(mode text, name text, code text not null, primary key(mode,name))`);
    await q(env, `create table if not exists pay_customers(mode text, customer_code text, user_id text not null, primary key(mode,customer_code))`);
    await q(env, `create table if not exists pay_subs(mode text, code text, user_id text not null, plan text, status text, next_payment timestamptz,
      email_token text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), primary key(mode,code))`);
    await q(env, `create index if not exists pay_subs_user on pay_subs(user_id)`);
    // each payment counted once (webhooks can come twice, and the page also checks after paying)
    await q(env, `create table if not exists pay_done(mode text, reference text, user_id text, kind text, at timestamptz not null default now(), primary key(mode,reference))`);
    // one free trial per account and per card
    await q(env, `create table if not exists pay_trials(user_id text primary key, card text, at timestamptz not null default now())`);
    await q(env, `create index if not exists pay_trials_card on pay_trials(card)`);
    for (const t of ['pay_plans', 'pay_customers', 'pay_subs', 'pay_done', 'pay_trials']) await q(env, `alter table ${t} enable row level security`);
  })().catch(e => { ready = null; throw e });
  return ready;
}

const modeOf = env => (String(env.PAYSTACK_SECRET_KEY || '').startsWith('sk_live_') ? 'live' : 'test');
async function ps(env, method, path, body) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(PS + path, { method, signal: ctl.signal, headers: { Authorization: 'Bearer ' + env.PAYSTACK_SECRET_KEY, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.status === false) { const e = new Error('paystack: ' + (j.message || r.status)); e.ps = j; throw e }
    return j.data;
  } finally { clearTimeout(t) }
}

// the Paystack plan for one price; made in Paystack the first time it's needed (the name carries the price,
// so a new price makes a new plan and people on the old one keep their old price)
async function planCode(env, region, plan) {
  const p = PRICES[region][plan], mode = modeOf(env);
  const name = `Umacut Pro ${plan === 'yearly' ? 'Yearly' : 'Monthly'} ${p.currency} ${p.amount / 100}`;
  const have = await q(env, `select code from pay_plans where mode=$1 and name=$2`, [mode, name]);
  if (have[0]) return have[0].code;
  let code = null;
  for (let page = 1; page <= 5 && !code; page++) {
    const list = await ps(env, 'GET', `/plan?perPage=100&page=${page}`);
    const hit = (list || []).find(x => x.name === name && x.amount === p.amount && x.currency === p.currency && x.interval === PERIOD[plan]);
    if (hit) code = hit.plan_code;
    if (!list || list.length < 100) break;
  }
  if (!code) code = (await ps(env, 'POST', '/plan', { name, amount: p.amount, currency: p.currency, interval: PERIOD[plan], description: 'Umacut Pro on umacut.online' })).plan_code;
  await q(env, `insert into pay_plans(mode,name,code) values($1,$2,$3) on conflict do nothing`, [mode, name, code]);
  return code;
}
async function planOfCode(env, code) {
  const r = await q(env, `select name from pay_plans where mode=$1 and code=$2`, [modeOf(env), code]);
  return r[0] ? (/Yearly/.test(r[0].name) ? 'yearly' : 'monthly') : null;
}

// the signed-in person, from the same sign-in the account server gives out
async function who(env, request) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,})$/.exec(request.headers.get('authorization') || '');
  if (!m) return null;
  const r = await q(env, `select u.id,u.email from sessions s join users u on u.id=s.user_id where s.token_hash=$1 and s.expires_at>now()`, [await sha256(m[1])]);
  return r[0] || null;
}

async function grant(env, userId, until) {
  await q(env, `insert into profiles(user_id,pro_grant,pro_checked) values($1,$2,null)
    on conflict(user_id) do update set pro_grant=greatest(profiles.pro_grant,$2)`, [userId, new Date(until).toISOString()]);
}
async function userExists(env, id) { return !!(await q(env, `select 1 from users where id=$1`, [id]))[0] }
async function trialUsed(env, userId, card) {
  const r = await q(env, `select 1 from pay_trials where user_id=$1 or ($2::text is not null and $2<>'welcome' and $2<>'nocard' and card=$2) limit 1`, [userId, card || null]);
  return !!r[0];
}
async function saveSub(env, s, userId) {
  if (!s || !s.subscription_code || !userId) return;
  const plan = (s.plan && s.plan.plan_code && await planOfCode(env, s.plan.plan_code)) || null;
  await q(env, `insert into pay_subs(mode,code,user_id,plan,status,next_payment,email_token) values($1,$2,$3,$4,$5,$6,$7)
    on conflict(mode,code) do update set status=coalesce($5,pay_subs.status),next_payment=coalesce($6,pay_subs.next_payment),
    email_token=coalesce($7,pay_subs.email_token),plan=coalesce($4,pay_subs.plan),updated_at=now()`,
    [modeOf(env), s.subscription_code, userId, plan, s.status || null, s.next_payment_date || null, s.email_token || null]);
}
async function userOfCustomer(env, code, email) {
  if (!code) return null;
  const r = await q(env, `select user_id from pay_customers where mode=$1 and customer_code=$2`, [modeOf(env), code]);
  if (r[0]) return r[0].user_id;
  // a webhook can come before the first payment is counted: find the account by the email it paid with
  if (!email) return null;
  const u = await q(env, `select id from users where email=$1`, [String(email).trim().toLowerCase()]);
  if (!u[0]) return null;
  await q(env, `insert into pay_customers(mode,customer_code,user_id) values($1,$2,$3) on conflict do nothing`, [modeOf(env), code, u[0].id]);
  return u[0].id;
}
const custOf = d => [d && d.customer && d.customer.customer_code, d && d.customer && d.customer.email];

/* A successful charge, from the webhook or from the page checking after paying. Safe to run twice. */
async function paid(env, tx) {
  if (!tx || tx.status !== 'success') return { ok: false };
  const mode = modeOf(env), meta = (typeof tx.metadata === 'string' ? (() => { try { return JSON.parse(tx.metadata) } catch (e) { return {} } })() : tx.metadata) || {};
  const cust = tx.customer && tx.customer.customer_code;
  // the same Paystack business also takes payments for other sites (Ekeoye): only Umacut's own payments count here
  const planCodeOf = tx.plan && typeof tx.plan === 'object' ? tx.plan.plan_code : (typeof tx.plan === 'string' ? tx.plan : null);
  const ours = meta.app === 'umacut' || (meta.uid && (meta.kind === 'trial' || meta.kind === 'plan')) || (planCodeOf && await planOfCode(env, planCodeOf));
  if (!ours) return { ok: false, why: 'not_umacut' };
  let userId = meta.uid || await userOfCustomer(env, ...custOf(tx));
  if (!userId) return { ok: false, why: 'unknown_customer' };
  if (cust) await q(env, `insert into pay_customers(mode,customer_code,user_id) values($1,$2,$3) on conflict do nothing`, [mode, cust, userId]);
  const first = (await q(env, `insert into pay_done(mode,reference,user_id,kind) values($1,$2,$3,$4) on conflict do nothing returning reference`,
    [mode, tx.reference, userId, meta.kind || 'renewal']))[0];
  if (!first) return { ok: true, again: true };
  try {
    // the account was deleted: stop the plan and give the money back
    if (!(await userExists(env, userId))) {
      const subs = await q(env, `select code,email_token from pay_subs where mode=$1 and user_id=$2 and email_token is not null`, [mode, userId]);
      for (const s of subs) await ps(env, 'POST', '/subscription/disable', { code: s.code, token: s.email_token }).catch(() => {});
      await ps(env, 'POST', '/refund', { transaction: tx.reference }).catch(() => {});
      return { ok: false, why: 'no_account' };
    }
    if (meta.kind === 'trial') {
      // the ₦50 card check for a trial: start the chosen plan in 7 days, give Pro now, give the ₦50 back
      if (tx.amount !== CARD_CHECK) throw new Error('trial amount');
      const auth = tx.authorization || {};
      const tplan = meta.plan === 'monthly' ? 'monthly' : 'yearly';
      const region = meta.region === 'ng' ? 'ng' : 'abroad';
      const end = addDays(new Date(), TRIAL_DAYS);
      if (await trialUsed(env, userId, auth.signature)) {
        // already had a trial (another account on the same card): no free week, the plan starts now
        const sub = await ps(env, 'POST', '/subscription', { customer: cust, plan: await planCode(env, region, tplan), authorization: auth.authorization_code });
        await saveSub(env, sub, userId);
      } else {
        if (!auth.reusable) throw new Error('card not reusable');
        await q(env, `insert into pay_trials(user_id,card) values($1,$2) on conflict do nothing`, [userId, auth.signature || null]);
        const sub = await ps(env, 'POST', '/subscription', { customer: cust, plan: await planCode(env, region, tplan), authorization: auth.authorization_code, start_date: end.toISOString() });
        await saveSub(env, { ...sub, next_payment_date: sub.next_payment_date || end.toISOString(), status: sub.status || 'active' }, userId);
        await grant(env, userId, addDays(end, GRACE_DAYS));
      }
      await ps(env, 'POST', '/refund', { transaction: tx.reference }).catch(() => {});
      return { ok: true, trial: true };
    }
    // a plan payment (the first one, or a renewal): Pro until the end of the paid period
    let plan = meta.plan === 'yearly' || meta.plan === 'monthly' ? meta.plan : null;
    if (!plan && tx.plan) plan = (tx.plan.plan_code && await planOfCode(env, tx.plan.plan_code)) || (tx.plan.interval === 'annually' ? 'yearly' : tx.plan.interval === 'monthly' ? 'monthly' : null);
    if (!plan && tx.plan_object) plan = tx.plan_object.interval === 'annually' ? 'yearly' : 'monthly';
    if (!plan) throw new Error('which plan');
    await grant(env, userId, addDays(addPeriod(tx.paid_at || tx.paidAt || new Date(), plan), GRACE_DAYS));
    return { ok: true };
  } catch (e) {
    // let it be tried again (Paystack sends the webhook again if this didn't finish)
    await q(env, `delete from pay_done where mode=$1 and reference=$2`, [mode, tx.reference]).catch(() => {});
    throw e;
  }
}

const hmac512 = async (secret, text) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']), new TextEncoder().encode(text)));
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d };
// Paystack signs each message two ways: X-Paystack-Signature with the secret key (older), and Paystack-Signature
// (t=time,v1=keyid:signature) with a webhook signing secret (whsec_..., optional PAYSTACK_WEBHOOK_SECRET in Cloudflare).
async function signedOK(env, request, raw) {
  const neu = request.headers.get('paystack-signature'), sec = env.PAYSTACK_WEBHOOK_SECRET;
  if (neu && sec) {
    const parts = neu.split(','), t = ((parts.find(x => x.startsWith('t=')) || '').slice(2));
    if (t && Math.abs(Date.now() / 1000 - Number(t)) <= 300) {
      const want = await hmac512(sec, t + '.' + raw);
      if (parts.filter(x => x.startsWith('v1=')).some(x => same(want, x.slice(3).split(':').pop().toLowerCase()))) return true;
    }
  }
  const old = (request.headers.get('x-paystack-signature') || '').toLowerCase();
  return !!old && same(await hmac512(env.PAYSTACK_SECRET_KEY, raw), old);
}
async function ourSub(env, d) {
  const code = d.subscription_code || (d.subscription && d.subscription.subscription_code);
  const plan = (d.plan && d.plan.plan_code) || (d.subscription && d.subscription.plan && d.subscription.plan.plan_code);
  if (plan && await planOfCode(env, plan)) return true;
  if (code) return !!(await q(env, `select 1 from pay_subs where mode=$1 and code=$2`, [modeOf(env), code]))[0];
  return false;
}
async function webhook(env, request) {
  const raw = await request.text();
  if (!(await signedOK(env, request, raw))) return json(401, { error: 'bad_signature' });
  let ev; try { ev = JSON.parse(raw) } catch (e) { return json(400, { error: 'bad_json' }) }
  await setup(env);
  const d = ev.data || {};
  try {
    if (ev.event === 'charge.success') await paid(env, d);
    else if (/^(subscription|invoice)\./.test(ev.event) && !(await ourSub(env, d))) { /* another site's plan on the same Paystack: not ours */ }
    else if (/^subscription\./.test(ev.event)) {
      const userId = await userOfCustomer(env, ...custOf(d));
      await saveSub(env, ev.event === 'subscription.not_renew' ? { ...d, status: 'non-renewing' } : d, userId);
    } else if (ev.event === 'invoice.payment_failed' || ev.event === 'invoice.update' || ev.event === 'invoice.create') {
      const s = d.subscription || {}, userId = await userOfCustomer(env, ...custOf(d));
      if (s.subscription_code) await saveSub(env, { ...s, status: ev.event === 'invoice.payment_failed' ? 'attention' : s.status }, userId);
    }
  } catch (e) { console.error('pay webhook', ev.event, e && e.message); return json(500, { error: 'retry' }) }
  return json(200, { ok: true });
}

const regionOf = request => ((request.cf && request.cf.country) || request.headers.get('cf-ipcountry') || '').toUpperCase() === 'NG' ? 'ng' : 'abroad';
const ORIGINS = /^https:\/\/(www\.)?umacut\.online$/;

export async function pay(request, env) {
  const origin = request.headers.get('origin') || '';
  const cors = ORIGINS.test(origin) ? { 'access-control-allow-origin': origin, vary: 'origin' } : {};
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'access-control-allow-methods': 'POST, GET', 'access-control-allow-headers': 'content-type, authorization', 'access-control-max-age': '86400' } });
  const set = !!(env.PAYSTACK_SECRET_KEY && env.DATABASE_URL);
  if (request.method === 'GET') {
    // ?check=1: is it set up, and test or real payments (never shows a key)
    return json(200, { paystack: env.PAYSTACK_SECRET_KEY ? modeOf(env) : 'missing', db: env.DATABASE_URL ? 'set' : 'missing' }, cors);
  }
  if (request.method !== 'POST') return json(405, { error: 'post_only' }, cors);
  if (request.headers.get('x-paystack-signature') || request.headers.get('paystack-signature')) { if (!set) return json(503, { error: 'not_set_up' }); return webhook(env, request) }
  if (!set) return json(200, { ok: false, error: 'not_set_up' }, cors);
  let body = {}; try { body = await request.json() } catch (e) {}
  const act = String(body.action || '');
  try {
    await setup(env);
    const me = await who(env, request);
    const region = regionOf(request);
    if (act === 'plans') {
      // signed out: the trial shows too; signing up gives a new account its 2 weeks of Pro (no card), which is its trial
      const used = me ? await trialUsed(env, me.id, null) : false, tr = !used;
      const out = {};
      for (const k of ['monthly', 'yearly']) { const p = PRICES[region][k]; out[k] = { price: money(p.amount, p.currency), amount: p.amount / 100, currency: p.currency, approx: p.approx || null, trial: tr } }
      return json(200, { ok: true, mode: modeOf(env), region, trialDays: me ? TRIAL_DAYS : WELCOME_DAYS, used, signedIn: !!me, check: money(CARD_CHECK, 'NGN'), ...out }, cors);
    }
    if (!me) return json(401, { error: 'signed_out' }, cors);
    if (act === 'welcome') { // the website asks once after sign-up: a new account's free week of Pro
      if (!ORIGINS.test(origin)) return json(403, { error: 'website_only' }, cors);
      const u = (await q(env, `select created_at from users where id=$1`, [me.id]))[0];
      const fresh = u && new Date(u.created_at) >= new Date(WELCOME_FROM) && Date.now() - new Date(u.created_at).getTime() < 2 * 864e5;
      if (!fresh) return json(200, { ok: true, given: false }, cors);
      const first = (await q(env, `insert into pay_trials(user_id,card) values($1,'welcome') on conflict do nothing returning user_id`, [me.id]))[0];
      if (!first) return json(200, { ok: true, given: false }, cors);
      const until = addDays(new Date(u.created_at), WELCOME_DAYS); // counted from when the account was made
      await grant(env, me.id, until);
      return json(200, { ok: true, given: true, days: WELCOME_DAYS, until: until.toISOString() }, cors);
    }
    if (act === 'start') {
      const plan = body.plan === 'yearly' ? 'yearly' : 'monthly';
      if (!me.email) return json(400, { error: 'no_email' }, cors);
      const live = (await q(env, `select status from pay_subs where mode=$1 and user_id=$2 and status in ('active','non-renewing','attention') limit 1`, [modeOf(env), me.id]))[0];
      if (live && live.status === 'active') return json(409, { error: 'already' }, cors);
      const back = new URL(ORIGINS.test(origin) ? origin : 'https://umacut.online');
      const path = String(body.back || '/'); back.pathname = /^\/[a-z0-9\-]*(\.html)?$/i.test(path) ? path : '/'; back.search = '?upay=1';
      // the free trial: 7 days of Pro straight away, no card and no Paystack step. One per account
      // (a new account's 2 weeks of welcome Pro already counts as it). Paying comes only when they pick a plan later.
      if (!(await trialUsed(env, me.id, null))) {
        const first = (await q(env, `insert into pay_trials(user_id,card) values($1,'nocard') on conflict do nothing returning user_id`, [me.id]))[0];
        if (first) { const until = addDays(new Date(), TRIAL_DAYS); await grant(env, me.id, until); return json(200, { ok: true, trial: true, given: true, days: TRIAL_DAYS, until: until.toISOString() }, cors) }
      }
      const meta = { app: 'umacut', uid: me.id, plan, region, kind: 'plan' };
      const init = { email: me.email, amount: PRICES[region][plan].amount, currency: PRICES[region][plan].currency, plan: await planCode(env, region, plan), callback_url: back.toString(), metadata: meta };
      const t = await ps(env, 'POST', '/transaction/initialize', init);
      return json(200, { ok: true, url: t.authorization_url, access: t.access_code, reference: t.reference, trial: false }, cors);
    }
    if (act === 'verify') {
      const ref = String(body.reference || '');
      if (!/^[A-Za-z0-9._=-]{3,100}$/.test(ref)) return json(400, { error: 'bad_reference' }, cors);
      const tx = await ps(env, 'GET', '/transaction/verify/' + encodeURIComponent(ref));
      const meta = (typeof tx.metadata === 'string' ? (() => { try { return JSON.parse(tx.metadata) } catch (e) { return {} } })() : tx.metadata) || {};
      if (meta.uid !== me.id) return json(403, { error: 'not_yours' }, cors);
      if (tx.status !== 'success') return json(200, { ok: false, status: tx.status }, cors);
      const r = await paid(env, tx);
      return json(200, { ok: !!r.ok, trial: !!r.trial }, cors);
    }
    if (act === 'status') {
      const s = (await q(env, `select plan,status,next_payment from pay_subs where mode=$1 and user_id=$2 order by updated_at desc limit 1`, [modeOf(env), me.id]))[0] || null;
      return json(200, { ok: true, sub: s && { plan: s.plan, status: s.status, next: s.next_payment } }, cors);
    }
    if (act === 'manage') { // Paystack's own page to change the card or cancel
      const s = (await q(env, `select code from pay_subs where mode=$1 and user_id=$2 order by updated_at desc limit 1`, [modeOf(env), me.id]))[0];
      if (!s) return json(404, { error: 'no_plan' }, cors);
      const l = await ps(env, 'GET', `/subscription/${encodeURIComponent(s.code)}/manage/link`);
      return json(200, { ok: true, url: l.link }, cors);
    }
    if (act === 'cancel') { // stops renewals (used before deleting an account); Pro runs to the end of the paid time
      const subs = await q(env, `select code,email_token from pay_subs where mode=$1 and user_id=$2 and email_token is not null and coalesce(status,'') not in ('cancelled','complete')`, [modeOf(env), me.id]);
      for (const s of subs) { await ps(env, 'POST', '/subscription/disable', { code: s.code, token: s.email_token }); await q(env, `update pay_subs set status='cancelled',updated_at=now() where mode=$1 and code=$2`, [modeOf(env), s.code]) }
      return json(200, { ok: true, stopped: subs.length }, cors);
    }
    return json(400, { error: 'unknown_action' }, cors);
  } catch (e) {
    console.error('pay', act, e && e.message);
    return json(502, { error: 'payment_server', detail: e && e.ps && e.ps.message ? String(e.ps.message).slice(0, 120) : undefined }, cors);
  }
}
