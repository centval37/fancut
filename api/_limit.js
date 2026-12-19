// Simple limits, kept in the same Neon database as accounts: "at most N times per hour from one device".
// Files in /api that start with _ are helpers, not web addresses, so nobody can call this directly.
// If the database can't be reached, the request is let through, so a database hiccup never breaks captions.
const { neon } = require('@neondatabase/serverless');

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED || '';
let sql = null, ready = null;
const db = () => { if (!sql) sql = neon(DB_URL); return sql; };

function setup() {
  if (ready) return ready;
  ready = (async () => {
    await db().query(`create table if not exists rate_counts(
      key text primary key, n int not null default 0, reset_at timestamptz not null)`);
    // only Umacut's own server may read or change this table (see api/account.js for the same lock)
    await db().query(`alter table rate_counts enable row level security`);
  })().catch(e => { ready = null; throw e; });
  return ready;
}

// The device's internet address, as Vercel sees it (Vercel sets these, so a visitor can't fake them).
function ipOf(req) {
  const h = req.headers || {};
  return String(h['x-vercel-forwarded-for'] || h['x-real-ip'] || h['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
}

// Counts one use of `key`. Returns true when the key has gone over `limit` uses in the current window.
async function over(key, limit, minutes) {
  if (!DB_URL) return false;
  try {
    await setup();
    const r = await db().query(`insert into rate_counts(key,n,reset_at) values($1,1,now()+($2||' minutes')::interval)
      on conflict(key) do update set
        n=case when rate_counts.reset_at<now() then 1 else rate_counts.n+1 end,
        reset_at=case when rate_counts.reset_at<now() then now()+($2||' minutes')::interval else rate_counts.reset_at end
      returning n`, [key, String(minutes || 60)]);
    // tidy old rows now and then
    if (Math.random() < 0.02) db().query(`delete from rate_counts where reset_at<now()-interval '1 day'`).catch(() => {});
    return r[0] && r[0].n > limit;
  } catch (e) {
    console.error('limit', e && e.message);
    return false;
  }
}

module.exports = { over, ipOf };
