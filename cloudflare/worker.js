// Umacut on Cloudflare. The website files are served straight from Cloudflare's storage (free).
// This small program only runs for /api/... addresses and for folder addresses like "/".
// Captions, football, sounds and brand kit run here with the same code Vercel runs (in /api).
// Sign-in and profiles (/api/account) are passed on to Netlify, because checking a password
// needs more computer work than Cloudflare's free plan allows for one request.
import { runNode } from '../server/node-adapter.mjs';
import transcribe from '../api/transcribe.js';
import football from '../api/football.js';
import sfx from '../api/sfx.js';
import brand from '../api/brand.js';
import { neon } from '@neondatabase/serverless';
import { pay } from './pay.js';

const API = { transcribe, football, sfx, brand };
const json = (code, o) => new Response(JSON.stringify(o), { status: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function account(request, env, ip) {
  const target = env.ACCOUNT_API_URL;
  if (!target) return json(503, { error: 'not_set_up' });
  const url = new URL(request.url); const to = new URL(target); to.search = url.search;
  const h = new Headers();
  for (const k of ['content-type', 'authorization', 'origin', 'accept', 'access-control-request-method', 'access-control-request-headers']) { const v = request.headers.get(k); if (v) h.set(k, v); }
  h.set('x-umacut-ip', ip || '');
  if (env.ACCOUNT_PROXY_KEY) h.set('x-umacut-proxy-key', env.ACCOUNT_PROXY_KEY);
  const m = request.method.toUpperCase();
  try {
    const r = await fetch(to, { method: m, headers: h, body: m === 'GET' || m === 'HEAD' ? undefined : await request.arrayBuffer(), redirect: 'manual' });
    return new Response(r.body, r);
  } catch (e) { return json(502, { error: 'account_unreachable' }); }
}

// /api/health: says which settings are in place on Cloudflare and whether the database answers.
// It never shows a key, only "set" or "missing".
async function health(env) {
  const set = k => (env[k] ? 'set' : 'missing');
  let db = 'missing';
  if (env.DATABASE_URL) { try { await neon(env.DATABASE_URL)`select 1`; db = 'works'; } catch (e) { db = 'error'; } }
  // account_link: asks Netlify whether the shared ACCOUNT_PROXY_KEY matches ("works" or "key_mismatch")
  let account_link = 'missing';
  if (env.ACCOUNT_API_URL && env.ACCOUNT_PROXY_KEY) {
    try {
      const r = await fetch(env.ACCOUNT_API_URL + '?check=1', { headers: { 'x-umacut-proxy-key': env.ACCOUNT_PROXY_KEY } });
      const l = r.headers.get('x-umacut-link');
      account_link = l === 'ok' ? 'works' : l === 'direct' ? 'key_mismatch' : 'error';
    } catch (e) { account_link = 'error'; }
  }
  return json(200, { db, groq: set('GROQ_API_KEY'), football: set('FOOTBALL_DATA_KEY'), account_api: set('ACCOUNT_API_URL'), proxy_key: set('ACCOUNT_PROXY_KEY'), account_link });
}

// /api/media?u=...: Script to video gets free pictures and clips straight from the free sources on the phone.
// When a source doesn't let a phone read its files directly, the phone asks here and this passes the file on.
// Only these free, open sources are allowed, and only pictures, videos and the sources' search answers.
const MEDIA_HOSTS = /(^|\.)(wikimedia\.org|openverse\.org|nasa\.gov|archive\.org|staticflickr\.com)$/;
async function media(request) {
  const cors = { 'access-control-allow-origin': '*' };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'access-control-allow-methods': 'GET', 'access-control-max-age': '86400' } });
  if (request.method !== 'GET') return json(405, { error: 'get_only' });
  let u;
  try { u = new URL(new URL(request.url).searchParams.get('u') || ''); } catch (e) { return json(400, { error: 'bad_address' }); }
  if (!/^https?:$/.test(u.protocol) || !MEDIA_HOSTS.test(u.hostname)) return json(403, { error: 'not_allowed' });
  u.protocol = 'https:';
  let r;
  try {
    r = await fetch(u.toString(), { redirect: 'follow', headers: { 'user-agent': 'Umacut/1.0 (+https://umacut.online)' }, cf: { cacheTtl: 86400, cacheEverything: true } });
  } catch (e) { return json(502, { error: 'source_unreachable' }); }
  // after any redirect the file must still come from one of the allowed sources
  if (!MEDIA_HOSTS.test(new URL(r.url).hostname)) return json(403, { error: 'not_allowed' });
  const type = (r.headers.get('content-type') || '').toLowerCase();
  if (!/^(image\/|video\/|application\/json|application\/octet-stream)/.test(type)) return json(415, { error: 'not_media' });
  const len = +r.headers.get('content-length') || 0;
  if (len > 60e6) return json(413, { error: 'too_big' });
  const h = { ...cors, 'content-type': type, 'cache-control': 'public, max-age=86400' };
  if (len) h['content-length'] = String(len);
  return new Response(r.body, { status: r.status, headers: h });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const ip = request.headers.get('cf-connecting-ip') || '';
    const m = /^\/api\/([a-z]+)\/?$/.exec(url.pathname);
    if (m) {
      if (m[1] === 'account') return account(request, env, ip);
      if (m[1] === 'health') return health(env);
      if (m[1] === 'media') return media(request);
      if (m[1] === 'pay') return pay(request, env); // website Pro by card (Paystack), see cloudflare/pay.js
      const h = API[m[1]];
      if (!h) return json(404, { error: 'not_found' });
      // football answers are shared for 5 minutes (like Vercel's edge cache), so the football
      // services get far fewer requests and are less likely to refuse with "too many requests"
      // live football data needs FOOTBALL_DATA_KEY; the free backup service refuses Cloudflare,
      // so without the key say plainly that it's not available instead of failing upstream
      if (m[1] === 'football' && !env.FOOTBALL_DATA_KEY) return json(200, { error: 'unsupported' });
      const shared = m[1] === 'football' && request.method === 'GET' && typeof caches !== 'undefined';
      if (shared) { const hit = await caches.default.match(request); if (hit) return hit; }
      try {
        const r = await runNode(h, request, ip);
        if (shared && r.status === 200) ctx.waitUntil(caches.default.put(request, r.clone()));
        return r;
      } catch (e) { return json(500, { error: 'failed' }); }
    }
    if (url.pathname.startsWith('/api/')) return json(404, { error: 'not_found' });
    // folder addresses: "/" -> "/index.html", like Vercel does
    if (url.pathname.endsWith('/')) {
      const r = await env.ASSETS.fetch(new Request(new URL(url.pathname + 'index.html', url), request));
      if (r.status !== 404) return r;
    }
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
  },
};
