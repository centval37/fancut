// Umacut sign-in and profiles on Netlify. Same code as Vercel runs (api/account.js).
// Visitors reach it through www.umacut.online/api/account: Cloudflare passes the request on and says
// which internet address it came from. That address is only believed when the shared ACCOUNT_PROXY_KEY
// matches, so nobody calling Netlify directly can fake an address to dodge the sign-up limit.
import crypto from 'node:crypto';
import { runNode } from '../../server/node-adapter.mjs';
import account from '../../api/account.js';

function sameKey(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y);
}

export default async (request, context) => {
  const key = process.env.ACCOUNT_PROXY_KEY || '';
  const fromCloudflare = key && sameKey(request.headers.get('x-umacut-proxy-key'), key);
  const ip = (fromCloudflare && request.headers.get('x-umacut-ip')) || context.ip || '';
  try {
    const res = await runNode(account, request, ip);
    // tells Cloudflare's /api/health whether the shared key matched (never the key itself)
    if (new URL(request.url).searchParams.get('check')) res.headers.set('x-umacut-link', fromCloudflare ? 'ok' : 'direct');
    return res;
  }
  catch (e) { return new Response(JSON.stringify({ error: 'failed' }), { status: 500, headers: { 'content-type': 'application/json' } }); }
};

export const config = { path: '/api/account' };
