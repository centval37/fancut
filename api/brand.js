// Brand kit: someone types a website address in the editor, and this reads that page's colours,
// fonts, name and logo, so they can design their video in the same style. Read only: it fetches the
// public page (and up to two of its style sheets and its logo) and sends back a short summary.
// Only public web addresses: anything that points at a private or local network is refused.
const dns = require('dns').promises;
const net = require('net');

function privateIp(ip) {
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase();
    if (v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe8') || v.startsWith('fe9') || v.startsWith('fea') || v.startsWith('feb')) return true;
    const m = v.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/); return m ? privateIp(m[1]) : false;
  }
  const p = ip.split('.').map(Number); if (p.length !== 4 || p.some(n => isNaN(n))) return true;
  return p[0] === 10 || p[0] === 127 || p[0] === 0 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) || p[0] >= 224;
}
async function safeUrl(u) {
  let url; try { url = new URL(u); } catch (e) { return null; }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) return null;
  if (url.port && !['80', '443', ''].includes(url.port)) return null;
  const host = url.hostname.replace(/^\[|\]$/g, ''); if (!host.includes('.') && !net.isIP(host)) return null;
  try { const all = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true }); if (!all.length || all.some(a => privateIp(a.address))) return null; } catch (e) { return null; }
  return url;
}
// fetch with a time limit, a size limit and checked redirects
async function get(u, max, accept) {
  let url = await safeUrl(u); if (!url) throw new Error('bad_url');
  for (let hop = 0; hop < 4; hop++) {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 7000);
    let r; try { r = await fetch(url, { redirect: 'manual', signal: ac.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; UmacutBrandKit/1.0)', Accept: accept || '*/*' } }); } finally { clearTimeout(tm); }
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = await safeUrl(new URL(r.headers.get('location'), url).href); if (!url) throw new Error('bad_url'); continue; }
    if (!r.ok) throw new Error('http_' + r.status);
    const reader = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; n += value.length; if (n > max) { try { reader.cancel(); } catch (e) {} break; } parts.push(value); }
    return { buf: Buffer.concat(parts), type: r.headers.get('content-type') || '', url };
  }
  throw new Error('too_many_redirects');
}
const hex2 = h => { h = h.toLowerCase(); if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return h.length === 7 ? h : null; };
function hsl(h) { const n = parseInt(h.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; return { s: d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), l }; }
const GENERIC = /^(sans-serif|serif|monospace|cursive|fantasy|system-ui|ui-sans-serif|ui-serif|ui-monospace|-apple-system|blinkmacsystemfont|segoe ui|helvetica neue|helvetica|arial|inherit|initial|unset|apple color emoji|segoe ui emoji|segoe ui symbol|noto color emoji|emoji|math|var\(.*)$/i;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const origin = req.headers.origin || '';
  if (/^(capacitor|ionic):\/\/localhost$|^https?:\/\/localhost$/.test(origin)) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); }
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  const send = (code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };
  let q = ''; try { q = new URL(req.url, 'http://x').searchParams.get('url') || ''; } catch (e) {}
  q = q.trim(); if (!q) return send(400, { error: 'no_url' }); if (q.length > 300) return send(400, { error: 'bad_url' });
  // people can type just a name ("nike"), a site ("nike.com") or a full address
  if (!/^https?:\/\//i.test(q)) { q = q.replace(/\s+/g, ''); const host = q.split(/[/?#]/)[0]; if (!host.includes('.')) q = host.toLowerCase().replace(/[^a-z0-9-]/g, '') + '.com' + q.slice(host.length); q = 'https://' + q; }
  const tries = [q]; try { const u = new URL(q); if (!/^www\./i.test(u.hostname)) { u.hostname = 'www.' + u.hostname; tries.push(u.href); } } catch (e) {}
  let page, err = 'bad_url';
  for (const t of tries) { try { page = await get(t, 1500000, 'text/html'); break; } catch (e) { if (e.message !== 'bad_url') err = 'unreachable'; } }
  if (!page) return send(200, { error: err });
  const html = page.buf.toString('utf8'), base = page.url;
  const attr = (tag, a) => { const m = new RegExp(a + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')', 'i').exec(tag); return m ? (m[2] != null ? m[2] : m[3]) : ''; };
  const tags = (name) => html.match(new RegExp('<' + name + '\\b[^>]*>', 'gi')) || [];
  const abs = u => { try { return new URL(u, base).href; } catch (e) { return ''; } };
  let css = (html.match(/<style\b[^>]*>([\s\S]*?)<\/style>/gi) || []).join('\n') + '\n' + (html.match(/style\s*=\s*"[^"]*"/gi) || []).join('\n');
  const sheets = tags('link').filter(t => /rel\s*=\s*["']?stylesheet/i.test(t)).map(t => abs(attr(t, 'href'))).filter(u => u && !/fonts\.googleapis/.test(u)).slice(0, 2);
  for (const s of sheets) { try { const r = await get(s, 400000, 'text/css'); css += '\n' + r.buf.toString('utf8'); } catch (e) {} }
  // colours: count each one, then keep the clear brand colours first and one dark and one light
  const cnt = new Map(), add = (c, w) => { const h = hex2(c); if (h) cnt.set(h, (cnt.get(h) || 0) + w); };
  (css.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || []).forEach(c => add(c, 1));
  (css.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/gi) || []).forEach(c => { const [r, g, b] = c.match(/\d+/g).map(Number); add('#' + [r, g, b].map(v => Math.min(255, v).toString(16).padStart(2, '0')).join(''), 1); });
  tags('meta').forEach(t => { if (/name\s*=\s*["']theme-color/i.test(t)) add(attr(t, 'content'), 40); });
  const all = [...cnt.entries()].sort((a, b) => b[1] - a[1]).map(([h]) => h);
  const brand = all.filter(h => { const x = hsl(h); return x.s > .28 && x.l > .12 && x.l < .9; }).slice(0, 4);
  const dark = all.find(h => hsl(h).l < .2), light = all.find(h => hsl(h).l > .92);
  const colors = [...brand, dark, light].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).slice(0, 6);
  // fonts: from the style sheets and from any Google Fonts link
  const fc = new Map();
  (css.match(/font-family\s*:\s*[^;}"]+/gi) || []).forEach(d => { const f = d.replace(/font-family\s*:\s*/i, '').split(',')[0].trim().replace(/^['"]|['"]$/g, '').replace(/\s*!important/, ''); if (f && !GENERIC.test(f) && f.length < 40 && !/^--/.test(f)) fc.set(f, (fc.get(f) || 0) + 1); });
  tags('link').forEach(t => { const h = attr(t, 'href'); if (/fonts\.googleapis\.com/.test(h)) (h.match(/family=([^&:]+)/g) || []).forEach(m => { const f = decodeURIComponent(m.slice(7)).replace(/\+/g, ' '); fc.set(f, (fc.get(f) || 0) + 50); }); });
  const fonts = [...fc.entries()].sort((a, b) => b[1] - a[1]).map(([f]) => f).slice(0, 3);
  // name and logo
  let name = ''; tags('meta').forEach(t => { if (!name && /property\s*=\s*["']og:site_name/i.test(t)) name = attr(t, 'content'); });
  if (!name) { const m = /<title[^>]*>([^<]{1,80})/i.exec(html); if (m) name = m[1].split(/[|\-–·]/)[0].trim(); }
  let logoUrl = ''; const icons = tags('link').filter(t => /rel\s*=\s*["'][^"']*(apple-touch-icon|icon)/i.test(t));
  const apple = icons.find(t => /apple-touch-icon/i.test(t)); const logoImg = tags('img').find(t => /logo/i.test(attr(t, 'src') + ' ' + attr(t, 'alt') + ' ' + attr(t, 'class')));
  if (logoImg && /\.(svg|png|webp)(\?|$)/i.test(attr(logoImg, 'src'))) logoUrl = abs(attr(logoImg, 'src'));
  if (!logoUrl && apple) logoUrl = abs(attr(apple, 'href')); if (!logoUrl && icons[0]) logoUrl = abs(attr(icons[0], 'href'));
  let logo = '';
  if (logoUrl) { try { const r = await get(logoUrl, 600000, 'image/*'); const t = (r.type.split(';')[0] || '').trim(); if (/^image\/(png|jpeg|webp|svg\+xml|gif|x-icon|vnd\.microsoft\.icon)$/.test(t)) logo = 'data:' + t + ';base64,' + r.buf.toString('base64'); } catch (e) {} }
  send(200, { name: String(name).replace(/&amp;/g, '&').slice(0, 60), site: base.hostname, colors, fonts, logo });
};
