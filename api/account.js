// Umacut accounts: create an account, sign in (email + password, or Google on the website),
// read and change your profile, sign out, and delete your account.
// The database is the Neon Postgres that Vercel links to this project. Vercel puts its
// address in DATABASE_URL (or POSTGRES_URL), so no password ever goes in the code.
// Passwords are never stored: only a scrambled version (scrypt) that can't be turned back.
// Pro: when REVENUECAT_SECRET_KEY is saved in Vercel, this asks RevenueCat whether the
// signed-in person has Umacut Pro, so Pro bought on an iPhone also works on the website.
const crypto = require('crypto');
const { neon } = require('@neondatabase/serverless');
const { over, ipOf } = require('./_limit');

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED || '';
// Google sign-in on the website: the Umacut website client in Google Cloud (project umacut). A client ID is public
// (Google shows it in every sign-in page), so it can live here; GOOGLE_CLIENT_ID in Netlify overrides it.
const GOOGLE_ID = process.env.GOOGLE_CLIENT_ID || '33402084766-urniqpkp3a9vpbpa4gdd1e411g20s0un.apps.googleusercontent.com';
const RC_KEY = process.env.REVENUECAT_SECRET_KEY || process.env.REVENUECAT_API_KEY || ''; // Netlify has it as REVENUECAT_API_KEY
// News emails: when RESEND_API_KEY (a "Full access" key) is saved in Netlify, people who tick "Email me Umacut news
// and offers" are added to Resend, where the owner writes and sends news. Nobody is added without ticking it.
const RESEND_KEY = process.env.RESEND_API_KEY || '';
const RESEND_SEGMENT = process.env.RESEND_SEGMENT_ID || ''; // optional: if empty, a segment called "Umacut news" is found or made
const DAYS = 90; // how long a sign-in lasts on one device
let sql = null, ready = null;

function db() { if (!sql) sql = neon(DB_URL); return sql; }
// Makes the tables the first time (safe to run again).
function setup() {
  if (ready) return ready;
  const q = db();
  ready = (async () => {
    await q.query(`create table if not exists users(
      id uuid primary key default gen_random_uuid(),
      email text unique,
      pass_hash text,
      google_sub text unique,
      created_at timestamptz not null default now())`);
    await q.query(`create table if not exists profiles(
      user_id uuid primary key references users(id) on delete cascade,
      name text,
      pro_until timestamptz,
      pro_checked timestamptz,
      updated_at timestamptz not null default now())`);
    await q.query(`create table if not exists sessions(
      token_hash text primary key,
      user_id uuid not null references users(id) on delete cascade,
      created_at timestamptz not null default now(),
      expires_at timestamptz not null)`);
    await q.query(`alter table profiles add column if not exists photo text`);
    // Pro the owner gave from the owner page (until when; 2999 = for life). Kept apart from pro_until,
    // which is RevenueCat's answer and is written over every time the server asks RevenueCat again.
    await q.query(`alter table profiles add column if not exists pro_grant timestamptz`);
    // news emails: only true when the person ticked the box or turned the switch on (and when)
    await q.query(`alter table users add column if not exists news boolean not null default false`);
    await q.query(`alter table users add column if not exists news_at timestamptz`);
    await q.query(`alter table users add column if not exists news_asked boolean not null default false`);
    await q.query(`alter table users add column if not exists news_synced boolean not null default false`);
    await q.query(`create index if not exists sessions_user on sessions(user_id)`);
    // how this sign-in was made ('google' or 'password'), so the owner checks can trust a Google sign-in
    await q.query(`alter table sessions add column if not exists via text`);
    // support messages from the Contact support form, and the owner's replies (read only on the owner page)
    await q.query(`create table if not exists support(
      id uuid primary key default gen_random_uuid(),
      user_id uuid references users(id) on delete set null,
      email text not null, name text, message text not null,
      status text not null default 'new', reply text, replied_at timestamptz,
      created_at timestamptz not null default now())`);
    // news emails the owner sent from the owner page (subject and when, for the history list)
    await q.query(`create table if not exists news_log(
      id uuid primary key default gen_random_uuid(), subject text not null, body text not null,
      broadcast_id text, tested_hash text, sent_at timestamptz, created_at timestamptz not null default now())`);
    await q.query(`create table if not exists sign_in_fails(
      key text primary key, n int not null default 0, until timestamptz)`);
    // Lock every table: with row-level security on and no rules, only Umacut's own server (the tables' owner)
    // can read or change them. Neon's built-in web access (Data API) and any other database user get nothing.
    for (const t of ['users', 'profiles', 'sessions', 'sign_in_fails', 'support', 'news_log']) await q.query(`alter table ${t} enable row level security`);
  })().catch(e => { ready = null; throw e; });
  return ready;
}

/* ---------- small helpers ---------- */
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => e ? no(e) : ok(k)));
async function hashPw(pw) { const salt = crypto.randomBytes(16); return 's1$' + salt.toString('base64') + '$' + (await scrypt(pw, salt)).toString('base64'); }
async function checkPw(pw, stored) {
  if (!stored || !stored.startsWith('s1$')) return false;
  const [, s, h] = stored.split('$'), want = Buffer.from(h, 'base64'), got = await scrypt(pw, Buffer.from(s, 'base64'));
  return want.length === got.length && crypto.timingSafeEqual(want, got);
}
const cleanEmail = e => String(e || '').trim().toLowerCase();
const okEmail = e => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const cleanName = n => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60);

async function newSession(userId, via) {
  const token = crypto.randomBytes(32).toString('base64url');
  await db().query(`insert into sessions(token_hash,user_id,expires_at,via) values($1,$2,now()+($3||' days')::interval,$4)`, [sha(token), userId, String(DAYS), via || null]);
  // tidy old sign-ins now and then
  if (Math.random() < 0.05) db().query(`delete from sessions where expires_at<now()`).catch(() => {});
  return token;
}
async function whoFromToken(req) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,})$/.exec(req.headers.authorization || '');
  if (!m) return null;
  const r = await db().query(`select u.id,u.email,u.pass_hash,u.google_sub,u.news,u.news_asked,u.news_synced,p.name,p.photo,p.pro_until,p.pro_checked,p.pro_grant,s.via
    from sessions s join users u on u.id=s.user_id left join profiles p on p.user_id=u.id
    where s.token_hash=$1 and s.expires_at>now()`, [sha(m[1])]);
  return r[0] ? { row: r[0], tokenHash: sha(m[1]) } : null;
}
async function userRow(id) {
  const r = await db().query(`select u.id,u.email,u.pass_hash,u.google_sub,u.news,u.news_asked,u.news_synced,p.name,p.photo,p.pro_until,p.pro_checked,p.pro_grant
    from users u left join profiles p on p.user_id=u.id where u.id=$1`, [id]);
  return r[0];
}

// Asks RevenueCat (at most every 10 minutes per person) whether this account has Pro.
async function refreshPro(row) {
  if (!RC_KEY) return row;
  const fresh = row.pro_checked && (Date.now() - new Date(row.pro_checked).getTime() < 10 * 60e3);
  if (fresh) return row;
  try {
    const r = await fetch('https://api.revenuecat.com/v1/subscribers/' + encodeURIComponent(row.id), { headers: { Authorization: 'Bearer ' + RC_KEY } });
    if (!r.ok) return { ...row, _rc: 'error ' + r.status };
    const j = await r.json(), ents = (j.subscriber && j.subscriber.entitlements) || {};
    let until = null, life = false;
    for (const k in ents) {
      const e = ents[k];
      if (!e.expires_date) { life = true; continue; }
      if (new Date(e.expires_date) > new Date() && (!until || new Date(e.expires_date) > until)) until = new Date(e.expires_date);
    }
    if (life) until = new Date('2999-01-01T00:00:00Z');
    await db().query(`update profiles set pro_until=$2,pro_checked=now() where user_id=$1`, [row.id, until]);
    const seen = Object.keys(ents).map(k => k + ': ' + (ents[k].expires_date ? 'until ' + ents[k].expires_date : 'no end date') + (ents[k].product_identifier ? ' (' + ents[k].product_identifier + ')' : ''));
    return { ...row, pro_until: until, pro_checked: new Date(), _rc: seen.length ? seen.join('; ') : 'no Pro in RevenueCat' };
  } catch (e) { return { ...row, _rc: 'could not reach RevenueCat' }; }
}
// The app owner has Pro for life. Only the email's fingerprint is stored here, and it only counts on an account that
// signs in with Google (Google has checked the email) and has no password, so nobody else can claim it by signing up with it.
const OWNERS = new Set(['a392c0f116000b53de1297df9e5c1ef4e34b764f62882e5e3f2ae3ae5819feb5']); // centval37 only. frenzyval4 taken off 22 Dec 2026 (owner's word): it is the App Review demo login and must see Pro as a normal user.
// Who can open the owner page (admin.html): same rule (Google sign-in, no password), its own list of email fingerprints.
// The owner chose centval37's Gmail for this on 22 Dec 2026; Pro for life above stays on its own list.
const ADMINS = new Set(['a392c0f116000b53de1297df9e5c1ef4e34b764f62882e5e3f2ae3ae5819feb5']);
// Counts only for a Google sign-in: either this sign-in was made with Google, or the account has no password at all.
// (Someone who made a password account with the owner's email first can only sign in with that password, so it never counts.)
const onList = (row, list) => !!(row && row.email && row.google_sub && (row.via === 'google' || !row.pass_hash) && list.has(crypto.createHash('sha256').update(String(row.email).toLowerCase()).digest('hex')));
const isAdmin = row => onList(row, ADMINS);
const isOwner = row => onList(row, OWNERS);
function pub(row) {
  const owner = isOwner(row);
  const dates = [row.pro_until, row.pro_grant].filter(Boolean).map(d => new Date(d));
  const until = owner ? new Date('2999-01-01T00:00:00Z') : dates.length ? new Date(Math.max(...dates)) : null;
  return {
    id: row.id, email: row.email, name: row.name || '', photo: row.photo || null,
    pro: !!(until && until > new Date()), proUntil: until && until.getFullYear() < 2999 ? until.toISOString() : null,
    google: !!row.google_sub, password: !!row.pass_hash,
    news: !!row.news, newsAsked: !!row.news_asked
  };
}

/* ---------- news emails (Resend) ---------- */
// Every call has a time limit and never stops a sign-in or a save if Resend is slow or down.
async function resend(method, path, body) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
  try {
    const r = await fetch('https://api.resend.com' + path, { method, signal: ctl.signal,
      headers: { Authorization: 'Bearer ' + RESEND_KEY, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, j };
  } catch (e) { return { ok: false, status: 0, j: {} }; } finally { clearTimeout(t); }
}
let segmentId = RESEND_SEGMENT;
async function newsSegment() {
  if (segmentId) return segmentId;
  const l = await resend('GET', '/segments');
  const have = l.ok && Array.isArray(l.j.data) && l.j.data.find(x => x && x.name === 'Umacut news');
  if (have) return (segmentId = have.id);
  const c = await resend('POST', '/segments', { name: 'Umacut news' });
  return c.ok && c.j.id ? (segmentId = c.j.id) : '';
}
// Puts Resend in step with what the person chose. Returns true when Resend has it.
async function syncNews(row) {
  if (!RESEND_KEY || !row || !row.email) return false;
  const email = encodeURIComponent(row.email);
  if (row.news) {
    const up = await resend('PATCH', '/contacts/' + email, { unsubscribed: false });
    if (!up.ok) {
      const seg = await newsSegment();
      const add = await resend('POST', '/contacts', { email: row.email, first_name: row.name || undefined, unsubscribed: false, segments: seg ? [{ id: seg }] : undefined });
      if (!add.ok) return false;
    }
  } else {
    const off = await resend('PATCH', '/contacts/' + email, { unsubscribed: true });
    if (!off.ok && off.status !== 404) return false;
  }
  await db().query(`update users set news_synced=true where id=$1`, [row.id]).catch(() => {});
  return true;
}
// Someone who said yes before the Resend key was saved is added the next time the app checks in.
const catchUpNews = async row => { if (RESEND_KEY && row && row.news && !row.news_synced) await syncNews(row).catch(() => {}); };

/* ---------- owner page: news emails, support replies ---------- */
const NEWS_FROM = 'Umacut <news@umacut.online>', HELP_FROM = 'Umacut Support <support@umacut.online>';
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// The owner writes plain text: blank lines start a new paragraph, and https:// addresses become links.
function mailHtml(body, footer) {
  const paras = String(body).trim().split(/\n\s*\n/).map(p => '<p style="margin:0 0 16px">' +
    esc(p).replace(/\n/g, '<br>').replace(/https:\/\/[^\s<]+[^\s<.,;:!?)]/g, u => `<a href="${u}" style="color:#4f46e5">${u}</a>`) + '</p>').join('');
  return `<div style="font:16px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;max-width:560px;margin:0 auto;padding:24px">` +
    `<div style="font:900 22px/1 sans-serif;margin:0 0 20px">Umacut</div>${paras}` +
    `<div style="margin-top:28px;padding-top:14px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b">${footer}</div></div>`;
}
const newsFooter = unsub => `You get this because you chose Umacut news emails. <a href="${unsub}" style="color:#64748b">Unsubscribe</a> or turn off News emails in your Umacut profile.`;
const sendMail = msg => resend('POST', '/emails', msg);
const newsHash = (subject, body) => sha(String(subject).trim() + '\n' + String(body).trim());

// Slows down guessing: after too many wrong tries, that email (or device) waits 15 minutes.
async function blocked(key) {
  const r = await db().query(`select until from sign_in_fails where key=$1`, [key]);
  return r[0] && r[0].until && new Date(r[0].until) > new Date();
}
async function failed(key, limit) {
  await db().query(`insert into sign_in_fails(key,n) values($1,1) on conflict(key) do update set
    n=case when sign_in_fails.until is not null and sign_in_fails.until<now() then 1 else sign_in_fails.n+1 end,
    until=case when (case when sign_in_fails.until is not null and sign_in_fails.until<now() then 1 else sign_in_fails.n+1 end)>=$2 then now()+interval '15 minutes' else null end`, [key, limit]);
}
const cleared = key => db().query(`delete from sign_in_fails where key=$1`, [key]);

// Checks a Google sign-in with Google itself, and that it was made for Umacut's Google client.
async function googleCheck(credential) {
  if (!GOOGLE_ID) return null;
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
  if (!r.ok) return null;
  const t = await r.json();
  if (t.aud !== GOOGLE_ID) return null;
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(t.iss)) return null;
  if (Number(t.exp) * 1000 < Date.now()) return null;
  return { sub: String(t.sub), email: cleanEmail(t.email), verified: t.email_verified === true || t.email_verified === 'true', name: cleanName(t.name) };
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 300000) return {}; chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch (e) { return {}; }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  // the iPhone and Android apps call this from their own built-in pages
  const origin = req.headers.origin || '';
  if (/^(capacitor|ionic):\/\/localhost$|^https?:\/\/localhost(:\d+)?$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  const send = (code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };

  // GET ?check=1 says whether accounts are switched on (it never shows any key or address)
  if (req.method === 'GET') {
    if (!DB_URL) return send(200, { db: 'missing', google: GOOGLE_ID || null, pro: !!RC_KEY, news: !!RESEND_KEY });
    try { await setup(); return send(200, { db: 'works', google: GOOGLE_ID || null, pro: !!RC_KEY, news: !!RESEND_KEY }); }
    catch (e) { return send(200, { db: 'error', google: GOOGLE_ID || null, pro: !!RC_KEY, news: !!RESEND_KEY }); }
  }
  if (req.method !== 'POST') return send(405, { error: 'post_only' });
  if (!DB_URL) return send(503, { error: 'no_db' });

  try {
    await setup();
    const b = await readBody(req), act = String(b.action || '');
    const ip = ipOf(req);

    if (act === 'signup') {
      const email = cleanEmail(b.email), pw = String(b.password || ''), name = cleanName(b.name);
      if (!okEmail(email)) return send(400, { error: 'bad_email' });
      if (pw.length < 8 || pw.length > 200) return send(400, { error: 'short_password' });
      if (await blocked('ip:' + ip)) return send(429, { error: 'wait' });
      // at most 20 new accounts an hour from one internet address, so bots can't fill the database
      if (await over('signup:' + ip, 20, 60)) return send(429, { error: 'too_many_signups' });
      const have = await db().query(`select id from users where email=$1`, [email]);
      if (have[0]) { await failed('ip:' + ip, 30); return send(409, { error: 'email_taken' }); }
      const news = b.news === true; // the tick box starts empty; only a tick counts as a yes
      const u = await db().query(`insert into users(email,pass_hash,news,news_at,news_asked) values($1,$2,$3,case when $3 then now() end,true) returning id`, [email, await hashPw(pw), news]);
      await db().query(`insert into profiles(user_id,name) values($1,$2)`, [u[0].id, name || null]);
      const token = await newSession(u[0].id, 'password');
      const row = await userRow(u[0].id);
      if (news) await syncNews(row);
      return send(200, { token, user: pub(row) });
    }

    if (act === 'login') {
      const email = cleanEmail(b.email), pw = String(b.password || '');
      if (!okEmail(email) || !pw) return send(400, { error: 'wrong' });
      if (await blocked('e:' + email) || await blocked('ip:' + ip)) return send(429, { error: 'wait' });
      const r = await db().query(`select id,pass_hash from users where email=$1`, [email]);
      const ok = r[0] && await checkPw(pw, r[0].pass_hash);
      if (!ok) { await failed('e:' + email, 8); await failed('ip:' + ip, 30); return send(401, { error: 'wrong' }); }
      await cleared('e:' + email);
      const token = await newSession(r[0].id, 'password');
      return send(200, { token, user: pub(await refreshPro(await userRow(r[0].id))) });
    }

    if (act === 'google') {
      const g = await googleCheck(String(b.credential || ''));
      if (!g) return send(401, { error: 'google_failed' });
      let r = await db().query(`select id from users where google_sub=$1`, [g.sub]);
      let id = r[0] && r[0].id;
      if (!id && g.verified && g.email) {
        // same email already signed up with a password: join them up (Google has checked the email)
        r = await db().query(`update users set google_sub=$2 where email=$1 and google_sub is null returning id`, [g.email, g.sub]);
        id = r[0] && r[0].id;
      }
      if (!id) {
        r = await db().query(`insert into users(email,google_sub) values($1,$2) returning id`, [g.verified ? g.email : null, g.sub]);
        id = r[0].id;
        await db().query(`insert into profiles(user_id,name) values($1,$2)`, [id, g.name || null]);
      }
      const token = await newSession(id, 'google');
      return send(200, { token, user: pub({ ...(await refreshPro(await userRow(id))), via: 'google' }) });
    }

    if (act === 'support') { // Contact support form: anyone can send one, signed in or not
      if (String(b.website || '')) return send(200, { ok: true }); // a hidden box only robots fill in
      const email = cleanEmail(b.email), name = cleanName(b.name), message = String(b.message || '').replace(/\u0000/g, '').trim();
      if (!okEmail(email)) return send(400, { error: 'bad_email' });
      if (message.length < 5 || message.length > 4000) return send(400, { error: 'bad_message' });
      if (await over('support:' + ip, 5, 60)) return send(429, { error: 'too_many' });
      const w = await whoFromToken(req).catch(() => null);
      await db().query(`insert into support(user_id,email,name,message) values($1,$2,$3,$4)`, [w ? w.row.id : null, email, name || null, message]);
      return send(200, { ok: true });
    }

    // everything below needs a signed-in person
    const who = await whoFromToken(req);
    if (!who) return send(401, { error: 'signed_out' });
    const me = who.row;

    if (act === 'me') { await catchUpNews(me); return send(200, { user: pub(await refreshPro(me)) }); }

    // ----- owner page (admin.html). The server checks every time that this is the owner's account. -----
    if (act.startsWith('admin_')) {
      if (!isAdmin(me)) return send(403, { error: 'not_owner' });
      if (act === 'admin_stats') {
        const n = await db().query(`select
          (select count(*) from users)::int users,
          (select count(*) from users where news and email is not null)::int news,
          (select count(*) from profiles where pro_until>now() or pro_grant>now())::int pro,
          (select count(*) from users where created_at>now()-interval '1 day')::int today,
          (select count(*) from users where created_at>now()-interval '7 days')::int week7,
          (select count(*) from users where created_at>now()-interval '30 days')::int month30,
          (select count(*) from support where status='new')::int support_new`);
        const recent = await db().query(`select u.email,u.created_at,(u.google_sub is not null) google,u.news,(p.pro_until>now() or p.pro_grant>now()) pro,p.name
          from users u left join profiles p on p.user_id=u.id order by u.created_at desc limit 30`);
        return send(200, { stats: n[0], recent, mail: !!RESEND_KEY });
      }
      if (act === 'admin_find') { // look people up by email (part of it is enough) to give or take away Pro
        const q = String(b.q || '').trim().toLowerCase().slice(0, 100);
        if (q.length < 2) return send(400, { error: 'short_search' });
        const rows = await db().query(`select u.id,u.email,u.created_at,(u.google_sub is not null) google,p.name,p.pro_until,p.pro_grant
          from users u left join profiles p on p.user_id=u.id where u.email like '%'||$1||'%' order by u.created_at desc limit 20`,
          [q.replace(/[\\%_]/g, c => '\\' + c)]);
        return send(200, { users: rows });
      }
      if (act === 'admin_grant') { // give Pro for a time, or take a given Pro away (length 'off')
        const LEN = { month: 1, '3months': 3, year: 12, life: 0, off: -1 }, len = String(b.length || '');
        if (!(len in LEN)) return send(400, { error: 'bad_length' });
        const u = await db().query(`select id,email from users where id=$1`, [String(b.id || '')]).catch(() => []);
        if (!u[0]) return send(404, { error: 'not_found' });
        let until = null;
        if (LEN[len] === 0) until = new Date('2999-01-01T00:00:00Z');
        else if (LEN[len] > 0) { until = new Date(); until.setMonth(until.getMonth() + LEN[len]); }
        await db().query(`insert into profiles(user_id,pro_grant,pro_checked) values($1,$2,null)
          on conflict(user_id) do update set pro_grant=$2,pro_checked=null${until ? '' : ',pro_until=null'}`, [u[0].id, until]);
        // also tell RevenueCat, so it shows there and in the iPhone app's own Pro check (best effort)
        let rc = false;
        if (RC_KEY) {
          const base = 'https://api.revenuecat.com/v1/subscribers/' + encodeURIComponent(u[0].id) + '/entitlements/' + encodeURIComponent('Umacut Pro');
          try {
            const r = until ? await fetch(base + '/promotional', { method: 'POST', headers: { Authorization: 'Bearer ' + RC_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify(LEN[len] === 0 ? { duration: 'lifetime' } : { end_time_ms: until.getTime() }) })
              : await fetch(base + '/revoke_promotionals', { method: 'POST', headers: { Authorization: 'Bearer ' + RC_KEY } });
            rc = r.ok;
          } catch (e) { rc = false; }
        }
        return send(200, { ok: true, until: until && until.toISOString(), rc });
      }
      if (act === 'admin_why') { // where this account's Pro comes from (asks RevenueCat again now)
        const row0 = await userRow(String(b.id || '')).catch(() => null);
        if (!row0) return send(404, { error: 'not_found' });
        const row = await refreshPro({ ...row0, pro_checked: null });
        const listed = !!(row.email && OWNERS.has(sha(String(row.email).toLowerCase())));
        const now = new Date();
        return send(200, { why: {
          ownerList: listed ? (row.pass_hash ? 'yes, but only when they sign in with Google' : 'yes') : 'no',
          password: !!row.pass_hash, google: !!row.google_sub,
          given: row.pro_grant && new Date(row.pro_grant) > now ? new Date(row.pro_grant).toISOString() : 'no',
          revenuecat: row._rc || (RC_KEY ? 'not checked' : 'no RevenueCat key on the server'),
          pro: pub(row).pro } });
      }
      if (act === 'admin_support') {
        const rows = await db().query(`select id,email,name,message,status,reply,replied_at,created_at from support order by (status='new') desc, created_at desc limit 200`);
        return send(200, { messages: rows });
      }
      if (act === 'admin_reply') { // sends the owner's answer to the person who wrote in
        const text = String(b.text || '').trim();
        if (!text || text.length > 8000) return send(400, { error: 'bad_text' });
        const r = await db().query(`select id,email,name,message from support where id=$1`, [String(b.id || '')]).catch(() => []);
        if (!r[0]) return send(404, { error: 'not_found' });
        if (!RESEND_KEY) return send(503, { error: 'no_mail' });
        const m = r[0], quote = m.message.split('\n').map(l => '> ' + l).join('\n');
        const out = await sendMail({ from: HELP_FROM, to: [m.email], reply_to: me.email, subject: 'Re: your Umacut support message',
          text: text + '\n\n--\nUmacut Support\n\nYou wrote:\n' + quote,
          html: mailHtml(text + '\n\nUmacut Support', 'You wrote:<br>' + esc(m.message).replace(/\n/g, '<br>')) });
        if (!out.ok) return send(502, { error: 'mail_failed', detail: (out.j && out.j.message) || '' });
        await db().query(`update support set status='replied',reply=$2,replied_at=now() where id=$1`, [m.id, text]);
        return send(200, { ok: true });
      }
      if (act === 'admin_close') { // mark a message done without replying (or open it again)
        await db().query(`update support set status=$2 where id=$1`, [String(b.id || ''), b.open ? 'new' : 'closed']).catch(() => {});
        return send(200, { ok: true });
      }
      const subject = String(b.subject || '').trim(), body = String(b.body || '').trim();
      if (act === 'admin_news_test' || act === 'admin_news_send') {
        if (!subject || subject.length > 150 || body.length < 2 || body.length > 50000) return send(400, { error: 'bad_text' });
        if (!RESEND_KEY) return send(503, { error: 'no_mail' });
      }
      if (act === 'admin_news_test') { // a copy to the owner's own email only
        const out = await sendMail({ from: NEWS_FROM, to: [me.email], reply_to: me.email, subject: '[Test] ' + subject,
          html: mailHtml(body, newsFooter('#') + '<br>(Test copy: only you got this. The unsubscribe link works in the real email.)') });
        if (!out.ok) return send(502, { error: 'mail_failed', detail: (out.j && out.j.message) || '' });
        await db().query(`insert into news_log(subject,body,tested_hash) values($1,$2,$3)`, [subject, body, newsHash(subject, body)]);
        return send(200, { ok: true, to: me.email });
      }
      if (act === 'admin_news_send') { // to everyone in "Umacut news" (only people who said yes), after a test of the same email
        const h = newsHash(subject, body);
        const t = await db().query(`select id from news_log where tested_hash=$1 and sent_at is null and created_at>now()-interval '2 days' order by created_at desc limit 1`, [h]);
        if (!t[0]) return send(409, { error: 'test_first' });
        const seg = await newsSegment();
        if (!seg) return send(502, { error: 'no_list' });
        const out = await resend('POST', '/broadcasts', { segment_id: seg, from: NEWS_FROM, reply_to: me.email, subject,
          name: 'Owner page: ' + subject.slice(0, 60), html: mailHtml(body, newsFooter('{{{RESEND_UNSUBSCRIBE_URL}}}')), send: true });
        if (!out.ok) return send(502, { error: 'mail_failed', detail: (out.j && out.j.message) || '' });
        await db().query(`update news_log set sent_at=now(),broadcast_id=$2 where id=$1`, [t[0].id, out.j.id || null]);
        return send(200, { ok: true });
      }
      if (act === 'admin_news_list') {
        const rows = await db().query(`select subject,sent_at from news_log where sent_at is not null order by sent_at desc limit 30`);
        return send(200, { sent: rows });
      }
      return send(400, { error: 'unknown_action' });
    }

    if (act === 'news') { // the profile switch, or the one-time question: yes or no to news emails
      if (!me.email) return send(400, { error: 'no_email' });
      const on = b.on === true;
      await db().query(`update users set news=$2,news_at=now(),news_asked=true,news_synced=false where id=$1`, [me.id, on]);
      const row = { ...(await userRow(me.id)), via: me.via };
      await syncNews(row);
      return send(200, { user: pub(row) });
    }

    if (act === 'update') {
      const name = b.name === undefined ? me.name : cleanName(b.name);
      // profile photo: a small square JPEG the app makes on the phone (about 20 KB), kept in the profile itself.
      // null removes it; leaving it out keeps the current one.
      let photo = me.photo || null;
      if (b.photo === null) photo = null;
      else if (b.photo !== undefined) {
        const p = String(b.photo);
        if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p) || p.length > 200000) return send(400, { error: 'bad_photo' });
        photo = p;
      }
      await db().query(`insert into profiles(user_id,name,photo,updated_at) values($1,$2,$3,now())
        on conflict(user_id) do update set name=$2,photo=$3,updated_at=now()`, [me.id, name || null, photo]);
      return send(200, { user: pub({ ...(await userRow(me.id)), via: me.via }) });
    }

    if (act === 'password') {
      const pw = String(b.password || ''), old = String(b.old || '');
      if (pw.length < 8 || pw.length > 200) return send(400, { error: 'short_password' });
      if (me.pass_hash && !(await checkPw(old, me.pass_hash))) return send(401, { error: 'wrong' });
      await db().query(`update users set pass_hash=$2 where id=$1`, [me.id, await hashPw(pw)]);
      // sign out every other device
      await db().query(`delete from sessions where user_id=$1 and token_hash<>$2`, [me.id, who.tokenHash]);
      return send(200, { ok: true });
    }

    if (act === 'pro') { // the app says it just bought or restored Pro: check again now
      return send(200, { user: pub(await refreshPro({ ...me, pro_checked: null })) });
    }

    if (act === 'logout') {
      await db().query(`delete from sessions where token_hash=$1`, [who.tokenHash]);
      return send(200, { ok: true });
    }

    if (act === 'delete') {
      // removes the account, the profile and every sign-in. Apple subscriptions are cancelled in iPhone Settings.
      // also takes the email off the news list in Resend
      if (RESEND_KEY && me.email) await resend('DELETE', '/contacts/' + encodeURIComponent(me.email));
      await db().query(`delete from users where id=$1`, [me.id]);
      return send(200, { ok: true });
    }

    return send(400, { error: 'unknown_action' });
  } catch (e) {
    console.error('account', e && e.message);
    return send(500, { error: 'server' });
  }
};
