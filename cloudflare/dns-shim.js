// Cloudflare Workers have no normal "dns" module, so the brand kit's address check asks
// Cloudflare's public DNS service (1.1.1.1) over the web instead. Only lookup() is needed.
async function ask(name, type) {
  const r = await fetch('https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(name) + '&type=' + type, { headers: { accept: 'application/dns-json' } });
  if (!r.ok) throw new Error('dns ' + r.status);
  const j = await r.json();
  return (j.Answer || []).filter(a => a.type === (type === 'A' ? 1 : 28)).map(a => ({ address: a.data, family: type === 'A' ? 4 : 6 }));
}
async function lookup(host) {
  const [a, b] = await Promise.all([ask(host, 'A').catch(() => []), ask(host, 'AAAA').catch(() => [])]);
  const all = a.concat(b);
  if (!all.length) throw new Error('ENOTFOUND');
  return all;
}
const promises = { lookup };
module.exports = { promises, lookup: (h, o, cb) => { const f = typeof o === 'function' ? o : cb; lookup(h).then(all => f(null, all), f); } };
