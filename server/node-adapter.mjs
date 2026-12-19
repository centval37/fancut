// Runs one of the Vercel-style handlers in /api (handler(req, res)) on a host that speaks the
// standard web Request/Response instead (Cloudflare Workers and Netlify Functions).
// The handlers themselves stay exactly as they are, so Vercel, Cloudflare and Netlify all run the same code.
import { Buffer } from 'node:buffer';

// ip: the visitor's internet address as the host itself saw it. Any address headers the visitor sent
// are thrown away and replaced by this one, so nobody can fake their address to dodge the limits.
export async function runNode(handler, request, ip) {
  const url = new URL(request.url);
  const headers = {};
  request.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  for (const k of ['x-vercel-forwarded-for', 'x-real-ip', 'x-forwarded-for', 'x-umacut-ip', 'x-umacut-proxy-key']) delete headers[k];
  if (ip) headers['x-vercel-forwarded-for'] = ip;
  const method = request.method.toUpperCase();
  const body = method === 'GET' || method === 'HEAD' ? null : Buffer.from(await request.arrayBuffer());
  const req = {
    method, headers, url: url.pathname + url.search,
    query: Object.fromEntries(url.searchParams),
    async *[Symbol.asyncIterator]() { if (body && body.length) yield body; },
  };
  return new Promise((done, fail) => {
    const out = new Headers(); const parts = []; let finished = false;
    const res = {
      statusCode: 200,
      setHeader(k, v) { out.set(k, Array.isArray(v) ? v.join(', ') : String(v)); return res; },
      getHeader(k) { return out.get(k); },
      removeHeader(k) { out.delete(k); },
      status(c) { res.statusCode = c; return res; },
      write(c) { if (c != null) parts.push(typeof c === 'string' ? Buffer.from(c) : Buffer.from(c)); return true; },
      json(o) { if (!out.has('content-type')) out.set('content-type', 'application/json'); return res.end(JSON.stringify(o)); },
      send(c) { if (c !== null && typeof c === 'object' && !Buffer.isBuffer(c) && !(c instanceof Uint8Array)) return res.json(c); return res.end(c); },
      end(c) {
        if (finished) return res; finished = true;
        if (c != null) res.write(c);
        const all = Buffer.concat(parts);
        const empty = res.statusCode === 204 || res.statusCode === 304 || method === 'HEAD';
        done(new Response(empty ? null : all, { status: res.statusCode, headers: out }));
        return res;
      },
    };
    Promise.resolve().then(() => handler(req, res)).then(() => {
      if (!finished) res.end();
    }, (e) => { if (!finished) { finished = true; fail(e); } });
  });
}
