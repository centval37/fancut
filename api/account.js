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
    // news emails: only true when the person ticked the box or turned the switch on (and when)
    await q.query(`alter table users add column if not exists news boolean not null default false`);
    await q.query(`alter table users add column if not exists news_at timestamptz`);
    await q.query(`alter table users add column if not exists news_asked boolean not null default false`);
    await q.query(`alter table users add column if not exists news_synced boolean not null default false`);
    await q.query(`create index if not exists sessions_user on sessions(user_id)`);
    await q.query(`create table if not exists sign_in_fails(
      key text primary key, n int not null default 0, until timestamptz)`);
    // Lock every table: with row-level security on and no rules, only Umacut's own server (the tables' owner)
    // can read or change them. Neon's built-in web access (Data API) and any other database user get nothing.
    for (const t of ['users', 'profiles', 'sessions', 'sign_in_fails']) await q.query(`alter table ${t} enable row level security`);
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

async function newSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  await db().query(`insert into sessions(token_hash,user_id,expires_at) values($1,$2,now()+($3||' days')::interval)`, [sha(token), userId, String(DAYS)]);
  // tidy old sign-ins now and then
  if (Math.random() < 0.05) db().query(`delete from sessions where expires_at<now()`).catch(() => {});
  return token;
}
async function whoFromToken(req) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,})$/.exec(req.headers.authorization || '');
  if (!m) return null;
  const r = await db().query(`select u.id,u.email,u.pass_hash,u.google_sub,u.news,u.news_asked,u.news_synced,p.name,p.photo,p.pro_until,p.pro_checked
    from sessions s join users u on u.id=s.user_id left join profiles p on p.user_id=u.id
    where s.token_hash=$1 and s.expires_at>now()`, [sha(m[1])]);
  return r[0] ? { row: r[0], tokenHash: sha(m[1]) } : null;
}
async function userRow(id) {
  const r = await db().query(`select u.id,u.email,u.pass_hash,u.google_sub,u.news,u.news_asked,u.news_synced,p.name,p.photo,p.pro_until,p.pro_checked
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
    if (!r.ok) return row;
    const j = await r.json(), ents = (j.subscriber && j.subscriber.entitlements) || {};
    let until = null, life = false;
    for (const k in ents) {
      const e = ents[k];
      if (!e.expires_date) { life = true; continue; }
      if (new Date(e.expires_date) > new Date() && (!until || new Date(e.expires_date) > until)) until = new Date(e.expires_date);
    }
    if (life) until = new Date('2999-01-01T00:00:00Z');
    await db().query(`update profiles set pro_until=$2,pro_checked=now() where user_id=$1`, [row.id, until]);
    return { ...row, pro_until: until, pro_checked: new Date() };
  } catch (e) { return row; }
}
// The app owner has Pro for life. Only the email's fingerprint is stored here, and it only counts on an account that
// signs in with Google (Google has checked the email) and has no password, so nobody else can claim it by signing up with it.
const OWNERS = new Set(['a689881bbae7816e44a9caaa89dce3ac36f820cd58f1434526f39d7e44db6154']);
const isOwner = row => !!(row && row.email && row.google_sub && !row.pass_hash && OWNERS.has(crypto.createHash('sha256').update(String(row.email).toLowerCase()).digest('hex')));
function pub(row) {
  const owner = isOwner(row);
  const until = owner ? new Date('2999-01-01T00:00:00Z') : row.pro_until ? new Date(row.pro_until) : null;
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
      const token = await newSession(u[0].id);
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
      const token = await newSession(r[0].id);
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
      const token = await newSession(id);
      return send(200, { token, user: pub(await refreshPro(await userRow(id))) });
    }

    // everything below needs a signed-in person
    const who = await whoFromToken(req);
    if (!who) return send(401, { error: 'signed_out' });
    const me = who.row;

    if (act === 'me') { await catchUpNews(me); return send(200, { user: pub(await refreshPro(me)) }); }

    if (act === 'news') { // the profile switch, or the one-time question: yes or no to news emails
      if (!me.email) return send(400, { error: 'no_email' });
      const on = b.on === true;
      await db().query(`update users set news=$2,news_at=now(),news_asked=true,news_synced=false where id=$1`, [me.id, on]);
      const row = await userRow(me.id);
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
      return send(200, { user: pub(await userRow(me.id)) });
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
