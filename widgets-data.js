/* Umacut "Charts and dots": animated data pieces and dot effects for Motion videos and the editor.
   Ring, bar and line charts that grow, a dot heat map, a bubble ranking, an LED sign, a photo in LED dots,
   a photo that builds itself from pixels, a story book that comes off a shelf and opens, and 3D tilting cards.
   Ideas learned from free design libraries (EvilCharts, BoardUI, Bencho, UIArc, Kobra, Libraries.dev, beUI,
   HorizonX); every line here is Umacut's own code, drawn on the canvas so it exports with the video.
   Drawn around the piece's centre in a 1080-wide design space (P = U). */
/* global X, W, H, U, S, E, clamp, lerp, rr, cover, rnd, wgFont, wgLum, SANS, SERIF, drawWidget, WG_GROUPS, WG_FIELDS */
const DPAL = ['#7c5cff', '#22d3ee', '#f59e0b', '#f43f5e', '#34d399', '#60a5fa', '#e879f9', '#facc15', '#fb923c', '#a3e635'];
const DMONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const WG_DATA = [
  ['Ring chart', () => ({ kind: 'wg', wg: 'dring', text: 'Where my views come from', items: ['TikTok | 46', 'YouTube | 31', 'Instagram | 18', 'Facebook | 9'], fill: '#10131a', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Ring chart' })],
  ['Bar chart', () => ({ kind: 'wg', wg: 'dbars', text: 'Views per day', items: ['Mon | 12', 'Tue | 18', 'Wed | 15', 'Thu | 26', 'Fri | 34', 'Sat | 41', 'Sun | 29'], unit: 'k', fill: '#10131a', color: '#7c5cff', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Bar chart' })],
  ['Line chart', () => ({ kind: 'wg', wg: 'dline', text: 'Followers', items: ['Jan | 1.2', 'Feb | 1.9', 'Mar | 1.7', 'Apr | 3.4', 'May | 4.1', 'Jun | 6.8', 'Jul | 9.5'], unit: 'k', fill: '#10131a', color: '#22d3ee', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Line chart' })],
  ['Dot heat map', () => ({ kind: 'wg', wg: 'dheat', text: 'Days I posted', sub: 'last 20 weeks', num: '96', unit: 'days in a row', level: 70, fill: '#10131a', color: '#f97316', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Dot heat map' })],
  ['Bubble ranking', () => ({ kind: 'wg', wg: 'dbub', text: 'Top scorers', items: ['Okafor | 21', 'Mensah | 17', 'Bello | 14', 'Diallo | 11', 'Silva | 9', 'Adams | 7', 'Kone | 6', 'Eze | 4'], fill: '#10131a', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Bubble ranking' })],
  ['LED sign', () => ({ kind: 'wg', wg: 'dled', text: 'BREAKING NEWS', color: '#ff4fd8', x: .5, y: .3, size: 1, at: .05, anim: 'none', loop: 'none', label: 'LED sign' })],
  ['LED photo', () => ({ kind: 'wg', wg: 'dledpic', text: 'LIVE', color: '#ff4fd8', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'LED photo' })],
  ['Pixel build', () => ({ kind: 'wg', wg: 'dpixel', text: 'Loading the story', len: 2.4, fill: '#10131a', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Pixel build' })],
  ['Story book', () => ({ kind: 'wg', wg: 'dbook', text: 'The Last Train', sub: 'a true story', label2: 'Chapter one', line: 'Nobody on the platform knew the train would never reach the city.', items: ['Night Roads', 'Small Town', 'The Letter', 'Old Money', 'Gold Coast', 'River Song', 'Lost Keys', 'Home'], x: .5, y: .5, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Story book' })],
  ['3D cards', () => ({ kind: 'wg', wg: 'dcards', text: 'New this week', items: ['Auto captions | instant', 'Motion videos | 60+', 'Teleprompter | built in', 'Voice changer | 12 voices', 'Colour grades | 34'], x: .5, y: .5, size: 1, at: .05, anim: 'none', loop: 'none', label: '3D cards' })]
];
const DFIELD_LIST = ['items', 'Rows (label | number, one per line)', 'lines'];
Object.assign(WG_FIELDS, {
  dring: [['text', 'Title', 'line'], ['items', 'Rings (label | percent, up to 5)', 'lines'], ['fill', 'Card colour', 'color']],
  dbars: [['text', 'Title', 'line'], ['items', 'Bars (label | number, up to 8)', 'lines'], ['unit', 'After each number (k, %, M)', 'line'], ['color', 'Bar colour', 'color'], ['fill', 'Card colour', 'color']],
  dline: [['text', 'Title', 'line'], ['items', 'Points (label | number, up to 12)', 'lines'], ['unit', 'After the number (k, %, M)', 'line'], ['color', 'Line colour', 'color'], ['fill', 'Card colour', 'color']],
  dheat: [['text', 'Title', 'line'], ['sub', 'Small line', 'line'], ['num', 'Big number', 'line'], ['unit', 'Under the number', 'line'], ['level', 'How full (0 to 100)', 'num', 0, 100, 5], ['color', 'Hot colour', 'color'], ['fill', 'Card colour', 'color']],
  dbub: [['text', 'Title', 'line'], DFIELD_LIST, ['fill', 'Background colour', 'color']],
  dled: [['text', 'Words on the sign', 'line'], ['color', 'Light colour', 'color']],
  dledpic: [['img', 'Your photo or video', 'pic'], ['text', 'Small label', 'line'], ['color', 'Label colour', 'color']],
  dpixel: [['img', 'Your photo or video', 'pic'], ['text', 'Words under it', 'line'], ['len', 'Build time (seconds)', 'num', .8, 6, .1], ['fill', 'Card colour', 'color']],
  dbook: [['text', 'Book title', 'line'], ['sub', 'Under the title', 'line'], ['label2', 'Chapter label', 'line'], ['line', 'First line of the story', 'line'], ['items', 'Other books on the shelf (one per line)', 'lines']],
  dcards: [['text', 'Title', 'line'], ['items', 'Cards (title | small line, up to 6)', 'lines'], ['img', 'Picture on the first card', 'pic']]
});
WG_GROUPS.push(['Charts and dots', WG_DATA]);

/* ---------- small kit ---------- */
const DOFF = {};
function dOff(k, w, h) { let c = DOFF[k]; if (!c) c = DOFF[k] = document.createElement('canvas'); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
function dPair(s) { s = String(s == null ? '' : s); const i = s.indexOf('|'); const a = (i < 0 ? '' : s.slice(0, i)).trim(), b = (i < 0 ? s : s.slice(i + 1)).trim(); const n = parseFloat(b.replace(/[^0-9.\-]/g, '')); return [a || b, isFinite(n) ? n : 0, b]; }
function dRows(L, max) { return (L.items || []).map(dPair).filter(r => r[0] || r[1]).slice(0, max); }
function dFmt(v, ref) { const dec = /\.\d/.test(String(ref)) ? (String(ref).split('.')[1] || '').replace(/\D.*$/, '').length : 0; return v.toFixed(Math.min(2, dec)); }
function dCard(w, h, fill, r) { const dark = wgLum(fill) < .5; X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 50 * U; X.shadowOffsetY = 18 * U; X.fillStyle = fill; rr(-w / 2, -h / 2, w, h, r); X.fill(); X.restore();
  X.save(); rr(-w / 2, -h / 2, w, h, r); X.clip(); const g = X.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.5)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); X.fillStyle = g; X.fillRect(-w / 2, -h / 2, w, h); X.restore();
  X.save(); X.lineWidth = 2 * U; X.strokeStyle = dark ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.08)'; rr(-w / 2, -h / 2, w, h, r); X.stroke(); X.restore(); return dark; }
function dTitle(s, x, y, maxW, dark, px, sub) { if (s) { wgFont('700', s, (px || 52) * U, SANS, maxW); X.fillStyle = dark ? '#ffffff' : '#111318'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(s, x, y); }
  if (sub) { wgFont('500', sub, 30 * U, SANS, maxW); X.fillStyle = dark ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.45)'; X.fillText(sub, x, y + 46 * U); } }
function dAlpha(hex, a) { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return `rgba(124,92,255,${a})`; const n = parseInt(m[1], 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function dMix(h1, h2, q) { const p = h => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '')); const n = m ? parseInt(m[1], 16) : 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }; const a = p(h1), b = p(h2); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(',')})`; }
// the picture for a piece: its own picture, else a soft placeholder person drawn once
function dSrc(L, w, h) {
  if (L.img) return L.img;
  const c = dOff('ph' + Math.round(w) + 'x' + Math.round(h), w, h), g = c.getContext('2d'); if (c._done) return c; c._done = 1;
  const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#ff7ac6'); bg.addColorStop(.5, '#7c5cff'); bg.addColorStop(1, '#22d3ee'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(10,10,20,.85)'; const s = Math.min(w, h) / 600, cx = w / 2, by = h;
  g.beginPath(); g.ellipse(cx, by - 330 * s, 92 * s, 112 * s, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(cx - 50 * s, by - 235 * s); g.lineTo(cx + 50 * s, by - 235 * s); g.lineTo(cx + 58 * s, by - 175 * s); g.bezierCurveTo(cx + 200 * s, by - 150 * s, cx + 250 * s, by - 110 * s, cx + 270 * s, by); g.lineTo(cx - 270 * s, by); g.bezierCurveTo(cx - 250 * s, by - 110 * s, cx - 200 * s, by - 150 * s, cx - 58 * s, by - 175 * s); g.closePath(); g.fill();
  return c;
}
function dSize(im) { return [im.videoWidth || im.naturalWidth || im.width || 1, im.videoHeight || im.naturalHeight || im.height || 1]; }
// draw a picture so it fills w x h on a 2d context g (same framing as cover)
function dCoverTo(g, im, w, h) { const [iw, ih] = dSize(im), s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s; try { g.drawImage(im, (w - dw) / 2, (h - dh) * .4, dw, dh); } catch (e) { /* not ready yet */ } }

const WG_BASE_DATA = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE_DATA(L, o, lt); if (r0) return r0;
  const k = L.wg || ''; if (!/^d(ring|bars|line|heat|bub|led|ledpic|pixel|book|cards)$/.test(k)) return null;
  const tt = Math.max(0, lt - (L.at || 0) * (S.k || 1)), P = U, TAU = Math.PI * 2;
  const out = q => E.out(clamp(q)), back = q => E.back(clamp(q)), spr = q => E.spring(clamp(q)), smooth = q => E.smooth(clamp(q));
  const fill = L.fill || '#10131a';

  /* ----- ring chart: rings that grow round, a number that counts up in the middle ----- */
  if (k === 'dring') {
    const rows = dRows(L, 5), w = 900 * P, h = 1060 * P, cq = back(tt / .5); if (cq <= 0) return { hw: w / 2, hh: h / 2 };
    X.save(); X.globalAlpha *= clamp(tt / .25); X.scale(.9 + .1 * cq, .9 + .1 * cq);
    const dark = dCard(w, h, fill, 48 * P); dTitle(L.text, -w / 2 + 60 * P, -h / 2 + 100 * P, w - 120 * P, dark);
    const cy = -40 * P, R0 = 330 * P, th = 38 * P, gap = 16 * P;
    rows.forEach(([lab, v], i) => {
      const R = R0 - i * (th + gap), col = DPAL[i % DPAL.length], q = smooth((tt - .25 - i * .14) / 1.3), a = TAU * clamp(v / 100) * q;
      X.lineCap = 'round'; X.lineWidth = th; X.strokeStyle = dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'; X.beginPath(); X.arc(0, cy, R, 0, TAU); X.stroke();
      if (a > .01) { let st = col; if (X.createConicGradient) { const g = X.createConicGradient(-Math.PI / 2, 0, cy); g.addColorStop(0, dAlpha(col, .35)); g.addColorStop(Math.max(.02, clamp(v / 100) * q), col); g.addColorStop(1, col); st = g; }
        X.save(); X.shadowColor = dAlpha(col, .55); X.shadowBlur = 24 * P; X.strokeStyle = st; X.beginPath(); X.arc(0, cy, R, -Math.PI / 2, -Math.PI / 2 + a); X.stroke(); X.restore();
        // a bright head on the end of the ring
        const ex = Math.cos(-Math.PI / 2 + a) * R, ey = cy + Math.sin(-Math.PI / 2 + a) * R; X.fillStyle = '#ffffff'; X.globalAlpha *= .9; X.beginPath(); X.arc(ex, ey, th * .2, 0, TAU); X.fill(); X.globalAlpha /= .9; }
    });
    if (rows.length) { const [lab, v, raw] = rows[0], n = v * smooth((tt - .25) / 1.3), unit = '%';
      X.textAlign = 'center'; X.textBaseline = 'middle'; wgFont('800', '100%', 112 * P, SANS); X.fillStyle = dark ? '#ffffff' : '#111318'; X.fillText(Math.round(n) + unit, 0, cy - 10 * P);
      wgFont('500', lab, 32 * P, SANS, (R0 - rows.length * (th + gap)) * 1.6); X.fillStyle = dark ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.5)'; X.fillText(lab, 0, cy + 62 * P); }
    // legend: a dot, the name and the number
    const ly = h / 2 - 150 * P, cols = Math.min(2, rows.length), cw = (w - 120 * P) / cols;
    rows.forEach(([lab, , raw], i) => { const lq = out((tt - .9 - i * .1) / .4); if (lq <= 0) return; const cx = -w / 2 + 60 * P + (i % cols) * cw, yy = ly + Math.floor(i / cols) * 56 * P;
      X.save(); X.globalAlpha *= lq; X.translate(0, (1 - lq) * 14 * P); X.fillStyle = DPAL[i % DPAL.length]; X.beginPath(); X.arc(cx + 10 * P, yy, 10 * P, 0, TAU); X.fill();
      X.textAlign = 'left'; X.textBaseline = 'middle'; wgFont('500', lab, 30 * P, SANS, cw * .62); X.fillStyle = dark ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.7)'; X.fillText(lab, cx + 34 * P, yy);
      wgFont('700', raw, 30 * P, SANS); X.textAlign = 'right'; X.fillStyle = dark ? '#ffffff' : '#111318'; X.fillText(/%$/.test(raw) ? raw : raw + '%', cx + cw - 30 * P, yy); X.restore(); });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- bar chart: bars rise one by one, the tallest one glows ----- */
  if (k === 'dbars') {
    const rows = dRows(L, 8), w = 920 * P, h = 1000 * P, cq = back(tt / .5); if (cq <= 0) return { hw: w / 2, hh: h / 2 };
    X.save(); X.globalAlpha *= clamp(tt / .25); X.scale(.9 + .1 * cq, .9 + .1 * cq);
    const dark = dCard(w, h, fill, 48 * P); dTitle(L.text, -w / 2 + 60 * P, -h / 2 + 100 * P, w - 120 * P, dark);
    const col = L.color || '#7c5cff', base = h / 2 - 130 * P, ch = 560 * P, x0 = -w / 2 + 60 * P, aw = w - 120 * P, max = Math.max(1, ...rows.map(r => r[1])), top = rows.findIndex(r => r[1] === max);
    // light grid lines
    X.lineWidth = 2 * P; X.setLineDash([8 * P, 10 * P]); X.strokeStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)';
    for (let i = 0; i <= 4; i++) { const y = base - ch * i / 4, gq = out((tt - .2 - i * .05) / .5); X.beginPath(); X.moveTo(x0, y); X.lineTo(x0 + aw * gq, y); X.stroke(); }
    X.setLineDash([]);
    const n = Math.max(1, rows.length), slot = aw / n, bw = Math.min(90 * P, slot * .62);
    rows.forEach(([lab, v, raw], i) => {
      const q = spr((tt - .35 - i * .09) / .9), bh = ch * (v / max) * Math.max(0, q), cx = x0 + slot * (i + .5), hot = i === top;
      if (bh > 1) { const g = X.createLinearGradient(0, base - bh, 0, base); g.addColorStop(0, hot ? col : dAlpha(col, .75)); g.addColorStop(1, dAlpha(col, hot ? .35 : .18));
        X.save(); if (hot) { X.shadowColor = dAlpha(col, .7); X.shadowBlur = 40 * P; } X.fillStyle = g; rr(cx - bw / 2, base - bh, bw, bh, Math.min(18 * P, bh / 2)); X.fill(); X.restore();
        if (hot) { X.fillStyle = 'rgba(255,255,255,.35)'; rr(cx - bw / 2 + 8 * P, base - bh + 8 * P, bw - 16 * P, 6 * P, 3 * P); X.fill(); } }
      const vq = clamp((tt - .7 - i * .09) / .3); if (vq > 0) { X.save(); X.globalAlpha *= vq; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; wgFont(hot ? '800' : '600', raw + (L.unit || ''), (hot ? 36 : 30) * P, SANS, slot * .98);
        X.fillStyle = hot ? (dark ? '#ffffff' : '#111318') : (dark ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.6)'); X.fillText(dFmt(v * Math.max(0, Math.min(1, q)), raw) + (L.unit || ''), cx, base - bh - 18 * P); X.restore(); }
      X.textAlign = 'center'; X.textBaseline = 'top'; wgFont('500', lab, 28 * P, SANS, slot * .95); X.fillStyle = dark ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.5)'; X.fillText(lab, cx, base + 22 * P);
    });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- line chart: the line draws itself with a glowing dot and a value that follows it ----- */
  if (k === 'dline') {
    const rows = dRows(L, 12), w = 920 * P, h = 1000 * P, cq = back(tt / .5); if (cq <= 0 || rows.length < 2) return { hw: w / 2, hh: h / 2 };
    X.save(); X.globalAlpha *= clamp(tt / .25); X.scale(.9 + .1 * cq, .9 + .1 * cq);
    const dark = dCard(w, h, fill, 48 * P), col = L.color || '#22d3ee';
    const x0 = -w / 2 + 70 * P, aw = w - 140 * P, top = -h / 2 + 290 * P, ah = 590 * P, base = top + ah;
    const vs = rows.map(r => r[1]), mn = Math.min(...vs), mx = Math.max(...vs), rg = (mx - mn) || 1;
    const pts = rows.map((r, i) => [x0 + aw * i / (rows.length - 1), base - ah * ((r[1] - mn) / rg * .85 + .08)]);
    const q = smooth((tt - .3) / 2.2), f = q * (rows.length - 1), i0 = Math.min(rows.length - 2, Math.floor(f)), fr = f - i0;
    const hx = lerp(pts[i0][0], pts[i0 + 1][0], fr), hy = lerp(pts[i0][1], pts[i0 + 1][1], fr), cur = lerp(vs[i0], vs[i0 + 1], fr);
    // title with the live number on the right
    dTitle(L.text, -w / 2 + 60 * P, -h / 2 + 100 * P, w * .5, dark);
    X.textAlign = 'right'; X.textBaseline = 'alphabetic'; wgFont('800', '00000', 96 * P, SANS); X.fillStyle = dark ? '#ffffff' : '#111318'; X.fillText(dFmt(cur, rows[rows.length - 1][2]) + (L.unit || ''), w / 2 - 60 * P, -h / 2 + 130 * P);
    const ch0 = vs[0] ? (cur - vs[0]) / Math.abs(vs[0]) * 100 : 0; wgFont('700', '+000%', 30 * P, SANS); X.fillStyle = ch0 >= 0 ? '#34d399' : '#f43f5e'; X.fillText((ch0 >= 0 ? '+' : '') + Math.round(ch0) + '%', w / 2 - 60 * P, -h / 2 + 180 * P);
    // grid
    X.lineWidth = 2 * P; X.strokeStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; for (let i = 0; i <= 3; i++) { const y = top + ah * i / 3; X.beginPath(); X.moveTo(x0, y); X.lineTo(x0 + aw, y); X.stroke(); }
    const path = () => { X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx2 = (ax + bx) / 2; X.bezierCurveTo(mx2, ay, mx2, by, bx, by); } };
    X.save(); X.beginPath(); X.rect(x0 - 20 * P, top - 60 * P, (hx - x0) + 20 * P, ah + 80 * P); X.clip();
    path(); X.lineTo(pts[pts.length - 1][0], base); X.lineTo(pts[0][0], base); X.closePath(); const ag = X.createLinearGradient(0, top, 0, base); ag.addColorStop(0, dAlpha(col, .35)); ag.addColorStop(1, dAlpha(col, 0)); X.fillStyle = ag; X.fill();
    path(); X.lineWidth = 8 * P; X.lineJoin = 'round'; X.lineCap = 'round'; X.strokeStyle = col; X.shadowColor = dAlpha(col, .8); X.shadowBlur = 26 * P; X.stroke(); X.restore();
    // the moving dot, a pulse ring and a small value tag
    if (q > 0) { const pr = (tt * 1.4) % 1; X.strokeStyle = dAlpha(col, (1 - pr) * .7); X.lineWidth = 4 * P; X.beginPath(); X.arc(hx, hy, (14 + pr * 30) * P, 0, TAU); X.stroke();
      X.fillStyle = '#ffffff'; X.beginPath(); X.arc(hx, hy, 13 * P, 0, TAU); X.fill(); X.fillStyle = col; X.beginPath(); X.arc(hx, hy, 7 * P, 0, TAU); X.fill();
      const tag = rows[Math.round(f)][0]; wgFont('700', tag, 28 * P, SANS); const tw = X.measureText(tag).width + 36 * P, tx2 = clamp(hx, x0 + tw / 2, x0 + aw - tw / 2);
      X.fillStyle = dark ? '#ffffff' : '#111318'; rr(tx2 - tw / 2, hy - 92 * P, tw, 50 * P, 25 * P); X.fill(); X.fillStyle = dark ? '#111318' : '#ffffff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(tag, tx2, hy - 66 * P); }
    // first and last labels under the chart
    X.textBaseline = 'top'; wgFont('500', 'x', 28 * P, SANS); X.fillStyle = dark ? 'rgba(255,255,255,.45)' : 'rgba(0,0,0,.45)';
    X.textAlign = 'left'; X.fillText(rows[0][0], x0, base + 30 * P); X.textAlign = 'right'; X.fillText(rows[rows.length - 1][0], x0 + aw, base + 30 * P);
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- dot heat map: a grid of dots heats up in a wave, a pointer warms the dots it passes ----- */
  if (k === 'dheat') {
    const w = 940 * P, h = 900 * P, cq = back(tt / .5); if (cq <= 0) return { hw: w / 2, hh: h / 2 };
    X.save(); X.globalAlpha *= clamp(tt / .25); X.scale(.9 + .1 * cq, .9 + .1 * cq);
    const dark = dCard(w, h, fill, 48 * P), hot = L.color || '#f97316', lvl = clamp((L.level == null ? 70 : +L.level) / 100);
    dTitle(L.text, -w / 2 + 60 * P, -h / 2 + 100 * P, w * .6, dark, 52, L.sub);
    const C = 20, R = 7, pitch = 40 * P, gx = -pitch * (C - 1) / 2, gy = -60 * P;
    const cold = dark ? '#262a35' : '#e7e5ee', mid = dMix(cold, hot, .45), ramp = v => v < .5 ? dMix(cold, mid, v * 2) : dMix(mid, hot, (v - .5) * 2);
    // the pointer drifts over the grid after the wave
    const pt = Math.max(0, tt - 1.6), px = gx + pitch * (C - 1) * (.5 + .42 * Math.sin(pt * .9)), py = gy + pitch * (R - 1) * (.5 + .45 * Math.sin(pt * 1.7 + 1)), pOn = clamp(pt / .4);
    for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) {
      const id = c * 7 + r, base = rnd(id * 3 + 11), v = clamp(Math.pow(base, 1.6 - lvl) * (.35 + .65 * lvl) * 1.15 + (c / C) * .25 * lvl);
      const wq = smooth((tt - .3 - (c + r * .6) * .04) / .45), x = gx + c * pitch, y = gy + r * pitch;
      const d = Math.hypot(x - px, y - py), near = pOn * clamp(1 - d / (130 * P)), heat = clamp(v * wq + near * .6), rad = (13 + near * 6) * P * (.4 + .6 * wq);
      X.fillStyle = ramp(heat); if (heat > .75) { X.save(); X.shadowColor = dAlpha(hot, .8); X.shadowBlur = 18 * P; }
      X.beginPath(); X.arc(x, y, rad, 0, TAU); X.fill(); if (heat > .75) X.restore();
    }
    if (pOn > 0) { X.save(); X.globalAlpha *= pOn; X.strokeStyle = dark ? '#ffffff' : '#111318'; X.lineWidth = 4 * P; X.beginPath(); X.arc(px, py, 22 * P, 0, TAU); X.stroke(); X.restore(); }
    // the number that counts up, a small legend on the right
    const nq = smooth((tt - .6) / 1.4), raw = String(L.num || ''), nv = parseFloat(raw.replace(/[^0-9.]/g, ''));
    if (raw) { X.textAlign = 'left'; X.textBaseline = 'alphabetic'; wgFont('800', '0000', 110 * P, SANS); X.fillStyle = dark ? '#ffffff' : '#111318'; X.fillText(isFinite(nv) ? Math.round(nv * nq) + raw.replace(/[0-9.]/g, '') : raw, -w / 2 + 60 * P, h / 2 - 110 * P);
      wgFont('500', L.unit || '', 32 * P, SANS, w * .45); X.fillStyle = dark ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.5)'; X.fillText(L.unit || '', -w / 2 + 60 * P, h / 2 - 60 * P); }
    [0, .33, .66, 1].forEach((v, i) => { X.fillStyle = ramp(v); X.beginPath(); X.arc(w / 2 - 200 * P + i * 40 * P, h / 2 - 90 * P, 13 * P, 0, TAU); X.fill(); });
    wgFont('500', 'Less', 24 * P, SANS); X.fillStyle = dark ? 'rgba(255,255,255,.45)' : 'rgba(0,0,0,.45)'; X.textAlign = 'right'; X.textBaseline = 'middle'; X.fillText('Less', w / 2 - 228 * P, h / 2 - 90 * P); X.textAlign = 'left'; X.fillText('More', w / 2 - 66 * P, h / 2 - 90 * P);
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- bubble ranking: tiny stars swirl in and gather into bubbles sized by number ----- */
  if (k === 'dbub') {
    const rows = dRows(L, 10), w = 1000 * P, h = 1300 * P; if (!rows.length) return { hw: w / 2, hh: h / 2 };
    const key = JSON.stringify(rows.map(r => r[1])); let pk = L._pk;
    if (!pk || pk.key !== key) { // pack once: biggest first, each one as close to the middle as it fits
      const max = Math.max(1, ...rows.map(r => r[1])), order = rows.map((r, i) => i).sort((a, b) => rows[b][1] - rows[a][1]), C = [];
      order.forEach(i => { const r = Math.max(52, 200 * Math.sqrt(Math.max(0, rows[i][1]) / max)); let best = null;
        for (let s = 0; s < 2400 && !best; s++) { const a = s * .38, d = s * 1.1, x = Math.cos(a) * d, y = Math.sin(a) * d * 1.15; if (C.every(c => Math.hypot(c.x - x, c.y - y) >= c.r + r + 10)) best = { x, y }; }
        C[i] = { x: best ? best.x : 0, y: best ? best.y : 0, r }; });
      const cyc = C.reduce((a, c) => a + c.y, 0) / C.length, cxc = C.reduce((a, c) => a + c.x, 0) / C.length; C.forEach(c => { c.x -= cxc; c.y -= cyc; });
      pk = L._pk = { key, C, top: order[0] }; try { Object.defineProperty(L, '_pk', { enumerable: false, writable: true, value: pk }); } catch (e) { /* plain property is fine */ }
    }
    const dark = wgLum(fill) < .5;
    if (L.fill !== 'none') { X.save(); X.globalAlpha *= clamp(tt / .3); X.fillStyle = fill; rr(-w / 2, -h / 2, w, h, 56 * P); X.fill(); X.restore(); }
    dTitle(L.text, -w / 2 + 60 * P, -h / 2 + 110 * P, w - 120 * P, dark, 60);
    const oy = 80 * P;
    // the swirl of stars that gathers into the bubbles
    for (let i = 0; i < 160; i++) { const b = pk.C[i % pk.C.length], a0 = rnd(i) * TAU, d0 = 200 + rnd(i + 7) * 380, sp = tt * (1.2 + rnd(i + 3)) + a0, g = smooth((tt - .3 - rnd(i + 5) * .5) / 1.1);
      const sx = Math.cos(sp) * d0 * P, sy = Math.sin(sp) * d0 * .7 * P + oy, ex = b.x * P + Math.cos(a0) * b.r * .5 * P, ey = b.y * P + oy + Math.sin(a0) * b.r * .5 * P;
      const al = (1 - g) * clamp(tt / .3); if (al <= .01) continue; X.fillStyle = dark ? `rgba(255,255,255,${al * .8})` : `rgba(20,20,40,${al * .6})`; X.beginPath(); X.arc(lerp(sx, ex, g), lerp(sy, ey, g), (2 + rnd(i + 9) * 3) * P, 0, TAU); X.fill(); }
    rows.forEach(([lab, , raw], i) => { const b = pk.C[i], q = spr((tt - .9 - i * .08) / .8); if (q <= 0) return; const col = DPAL[i % DPAL.length], r = b.r * P * Math.max(0, q), x = b.x * P, y = b.y * P + oy + Math.sin(tt * 1.3 + i) * 5 * P;
      const g = X.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, dMix(col, '#ffffff', .35)); g.addColorStop(1, col);
      X.save(); X.shadowColor = dAlpha(col, .5); X.shadowBlur = 30 * P; X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); X.restore();
      if (i === pk.top && tt > 1.8) { const pr = ((tt - 1.8) * .8) % 1; X.strokeStyle = dAlpha(col, (1 - pr) * .8); X.lineWidth = 5 * P; X.beginPath(); X.arc(x, y, r + pr * 50 * P, 0, TAU); X.stroke(); }
      if (b.r >= 70 && q > .6) { X.save(); X.globalAlpha *= clamp((q - .6) / .3); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#ffffff';
        wgFont('800', raw, Math.min(72, b.r * .42) * P, SANS, r * 1.5); X.fillText(raw, x, y - b.r * .1 * P); wgFont('600', lab, Math.min(34, b.r * .2) * P, SANS, r * 1.6); X.fillStyle = 'rgba(255,255,255,.85)'; X.fillText(lab, x, y + b.r * .3 * P); X.restore(); }
    });
    { const i = pk.top, b = pk.C[i], q = spr((tt - .9 - i * .08) / .8), x = b.x * P, y = b.y * P + oy + Math.sin(tt * 1.3 + i) * 5 * P, r = b.r * P * Math.max(0, q);
      if (q > .9) { const tq = back((tt - 1.6) / .4); if (tq > 0) { X.save(); X.translate(x, y - r - 30 * P); X.scale(tq, tq); wgFont('800', '#1', 34 * P, SANS); X.fillStyle = '#ffffff'; rr(-48 * P, -28 * P, 96 * P, 56 * P, 28 * P); X.fill(); X.fillStyle = '#111318'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('#1', 0, 2 * P); X.restore(); } }
    }
    // small names list for the bubbles too small to hold words
    const small = rows.map((r, i) => [r, i]).filter(([, i]) => pk.C[i].r < 70); if (small.length) { const sy0 = h / 2 - 60 * P - Math.ceil(small.length / 3) * 50 * P;
      small.forEach(([[lab, , raw], i], j) => { const lq = out((tt - 1.6 - j * .08) / .4); if (lq <= 0) return; const cx = -w / 2 + 60 * P + (j % 3) * (w - 120 * P) / 3, cy = sy0 + Math.floor(j / 3) * 50 * P;
        X.save(); X.globalAlpha *= lq; X.fillStyle = DPAL[i % DPAL.length]; X.beginPath(); X.arc(cx + 10 * P, cy, 10 * P, 0, TAU); X.fill(); X.textAlign = 'left'; X.textBaseline = 'middle'; wgFont('500', lab + ' ' + raw, 28 * P, SANS, (w - 120 * P) / 3 - 40 * P); X.fillStyle = dark ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.65)'; X.fillText(lab + '  ' + raw, cx + 30 * P, cy); X.restore(); }); }
    return { hw: w / 2, hh: h / 2 };
  }

  /* ----- LED sign: words in glowing dots on a dark panel, sliding in or scrolling when long ----- */
  if (k === 'dled') {
    const s = String(L.text || '').toUpperCase(), col = L.color || '#ff4fd8', cols = 56, rows = 13, pitch = 16 * P, w = cols * pitch + 60 * P, h = rows * pitch + 60 * P;
    const cq = back(tt / .45); if (cq <= 0) return { hw: w / 2, hh: h / 2 };
    // the words as a tiny picture: one pixel per dot
    const fc = dOff('ledtxt', 8, rows), fg = fc.getContext('2d'); fg.font = 'bold 11px ' + DMONO; const tw = Math.ceil(fg.measureText(s).width) + 2;
    const tc = dOff('ledtxt', Math.max(8, tw), rows), g = tc.getContext('2d'); g.clearRect(0, 0, tc.width, rows); g.font = 'bold 11px ' + DMONO; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 1, rows / 2 + 1);
    let lit = null; try { lit = g.getImageData(0, 0, tc.width, rows).data; } catch (e) { lit = null; }
    const scroll = tw > cols - 2, off = scroll ? Math.floor(tt * 16) % (tw + cols) - cols : Math.round(lerp(-cols, -(cols - tw) / 2, out((tt - .2) / .9)));
    X.save(); X.scale(.92 + .08 * cq, .92 + .08 * cq); X.globalAlpha *= clamp(tt / .2);
    X.fillStyle = '#07070b'; rr(-w / 2, -h / 2, w, h, 26 * P); X.fill(); X.strokeStyle = 'rgba(255,255,255,.1)'; X.lineWidth = 3 * P; rr(-w / 2, -h / 2, w, h, 26 * P); X.stroke();
    const x0 = -(cols - 1) * pitch / 2, y0 = -(rows - 1) * pitch / 2, flick = .88 + .12 * Math.sin(tt * 37) * Math.sin(tt * 13);
    X.fillStyle = 'rgba(255,255,255,.07)'; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { X.beginPath(); X.arc(x0 + c * pitch, y0 + r * pitch, pitch * .32, 0, TAU); X.fill(); }
    const on = []; if (lit) for (let c = 0; c < cols; c++) { const sx = c + off; if (sx < 0 || sx >= tc.width) continue; for (let r = 0; r < rows; r++) if (lit[(r * tc.width + sx) * 4 + 3] > 110) on.push([x0 + c * pitch, y0 + r * pitch]); }
    X.globalAlpha *= flick; X.fillStyle = dAlpha(col, .22); on.forEach(([x, y]) => { X.beginPath(); X.arc(x, y, pitch * .75, 0, TAU); X.fill(); });
    X.fillStyle = col; on.forEach(([x, y]) => { X.beginPath(); X.arc(x, y, pitch * .38, 0, TAU); X.fill(); });
    X.fillStyle = 'rgba(255,255,255,.75)'; on.forEach(([x, y]) => { X.beginPath(); X.arc(x - pitch * .08, y - pitch * .08, pitch * .14, 0, TAU); X.fill(); });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- LED photo: your picture as coloured LED dots, lit by a sweep from the top ----- */
  if (k === 'dledpic') {
    const w = 860 * P, h = 1080 * P, cols = 46, pitch = w / cols, rows = Math.round(h / pitch), cq = back(tt / .45); if (cq <= 0) return { hw: w / 2, hh: h / 2 };
    const sm = dOff('ledpic', cols, rows), g = sm.getContext('2d'); g.clearRect(0, 0, cols, rows); dCoverTo(g, dSrc(L, 600, 760), cols, rows);
    let px = null; try { px = g.getImageData(0, 0, cols, rows).data; } catch (e) { px = null; }
    X.save(); X.scale(.92 + .08 * cq, .92 + .08 * cq); X.globalAlpha *= clamp(tt / .2);
    X.fillStyle = '#050507'; rr(-w / 2 - 24 * P, -h / 2 - 24 * P, w + 48 * P, h + 48 * P, 34 * P); X.fill();
    const sweep = out((tt - .15) / 1.3) * (rows + 6), x0 = -w / 2 + pitch / 2, y0 = -h / 2 + pitch / 2;
    if (!px) { X.save(); X.imageSmoothingEnabled = false; X.drawImage(sm, -w / 2, -h / 2, w, h); X.restore(); }
    else for (let r = 0; r < rows; r++) { const rq = clamp(sweep - r), edge = clamp(1 - Math.abs(sweep - r - 2) / 3);
      for (let c = 0; c < cols; c++) { const i = (r * cols + c) * 4, R = px[i], G = px[i + 1], B = px[i + 2], lum = (R * .3 + G * .59 + B * .11) / 255, x = x0 + c * pitch, y = y0 + r * pitch;
        if (rq <= 0) { X.fillStyle = 'rgba(255,255,255,.05)'; X.beginPath(); X.arc(x, y, pitch * .3, 0, TAU); X.fill(); continue; }
        const br = Math.min(255, 40 + edge * 120), k2 = 1 + edge * .6; X.fillStyle = `rgb(${Math.min(255, R * k2 + br * edge)},${Math.min(255, G * k2 + br * edge)},${Math.min(255, B * k2 + br * edge)})`;
        X.beginPath(); X.arc(x, y, pitch * (.2 + .26 * Math.max(lum, .25)) * rq, 0, TAU); X.fill(); } }
    if (L.text) { const lq = back((tt - 1.2) / .4); if (lq > 0) { X.save(); X.translate(-w / 2 + 40 * P, -h / 2 + 40 * P); X.scale(lq, lq); wgFont('800', L.text, 34 * P, SANS); const tw = X.measureText(L.text).width;
      X.fillStyle = L.color || '#ff4fd8'; rr(0, 0, tw + 72 * P, 60 * P, 30 * P); X.fill(); X.fillStyle = '#ffffff'; X.beginPath(); X.arc(28 * P, 30 * P, 9 * P * (.6 + .4 * Math.abs(Math.sin(tt * 3))), 0, TAU); X.fill();
      X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(L.text, 50 * P, 32 * P); X.restore(); } }
    X.restore(); return { hw: w / 2 + 24 * P, hh: h / 2 + 24 * P };
  }

  /* ----- pixel build: big blocks that sharpen step by step into your picture, with a loading bar ----- */
  if (k === 'dpixel') {
    const w = 820 * P, ih = 1000 * P, h = ih + 200 * P, len = Math.max(.6, +L.len || 2.4), cq = back(tt / .45); if (cq <= 0) return { hw: w / 2 + 30 * P, hh: h / 2 + 30 * P };
    X.save(); X.scale(.92 + .08 * cq, .92 + .08 * cq); X.globalAlpha *= clamp(tt / .2);
    const dark = dCard(w + 60 * P, h + 60 * P, fill, 52 * P), src = dSrc(L, 600, 740), q = clamp((tt - .3) / len);
    const steps = [48, 32, 22, 14, 9, 5, 3, 1], st = steps[Math.min(steps.length - 1, Math.floor(q * steps.length))];
    const iy = -h / 2, ix = -w / 2; X.save(); rr(ix, iy, w, ih, 36 * P); X.clip();
    if (q >= 1) { const c = dOff('pxfull', 600, 740), g = c.getContext('2d'); g.clearRect(0, 0, 600, 740); dCoverTo(g, src, 600, 740); X.drawImage(c, ix, iy, w, ih); }
    else { const cw = Math.max(1, Math.round(60 / st * 2)), chh = Math.max(1, Math.round(cw * ih / w)), sm = dOff('pxsm', cw, chh), g = sm.getContext('2d'); g.clearRect(0, 0, cw, chh); dCoverTo(g, src, cw, chh);
      X.imageSmoothingEnabled = false; X.drawImage(sm, ix, iy, w, ih); X.imageSmoothingEnabled = true; }
    const fl = clamp(1 - (tt - .3 - len) / .35); if (q >= 1 && fl > 0) { X.fillStyle = `rgba(255,255,255,${fl * .55})`; X.fillRect(ix, iy, w, ih); }
    X.restore();
    // the loading line and the words under it
    const by = iy + ih + 70 * P; X.fillStyle = dark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.08)'; rr(ix, by, w, 14 * P, 7 * P); X.fill();
    const bg = X.createLinearGradient(ix, 0, ix + w, 0); bg.addColorStop(0, '#7c5cff'); bg.addColorStop(1, '#22d3ee'); X.fillStyle = bg; rr(ix, by, Math.max(14 * P, w * q), 14 * P, 7 * P); X.fill();
    X.textBaseline = 'alphabetic'; X.textAlign = 'left'; wgFont('600', L.text || '', 34 * P, SANS, w * .75); X.fillStyle = dark ? 'rgba(255,255,255,.8)' : 'rgba(0,0,0,.75)'; X.fillText(q >= 1 ? (L.text || '') : (L.text || '') + '.'.repeat(1 + Math.floor(tt * 3) % 3), ix, by + 72 * P);
    X.textAlign = 'right'; wgFont('700', '100%', 34 * P, DMONO); X.fillStyle = dark ? '#ffffff' : '#111318'; X.fillText(Math.round(q * 100) + '%', ix + w, by + 72 * P);
    X.restore(); return { hw: w / 2 + 30 * P, hh: h / 2 + 30 * P };
  }

  /* ----- story book: books drop onto a shelf, one comes out, turns to its cover and opens on the first line ----- */
  if (k === 'dbook') {
    const BW = 980 * P, BH = 1500 * P, title = String(L.text || 'Your Story'), names = (L.items || []).map(s2 => String(s2).trim()).filter(s2 => s2 && s2.toLowerCase() !== title.trim().toLowerCase()).slice(0, 8);
    const CLOTH = ['#7a2e2e', '#1f3b5c', '#2f4f3a', '#b8902a', '#5b3a6b', '#8a4b2a', '#264653', '#a23b4a', '#3d405b'];
    const mid = Math.min(names.length, 4), list = names.slice(); list.splice(mid, 0, title); if (list.length > 9) list.length = 9;
    const pick = list.indexOf(title), n = list.length, sw = 92 * P, shelfY = 330 * P, ph = t2 => pp2(tt, t2[0], t2[1]);
    function pp2(t, a, b) { return clamp((t - a) / (b - a)); }
    const out1 = smooth(ph([1.1, 1.9])), turn = smooth(ph([2.0, 3.0])), open = smooth(ph([4.0, 5.2])), zoom = smooth(ph([7.6, 9.0]));
    X.save(); X.globalAlpha *= clamp(tt / .3); rr(-BW / 2, -BH / 2, BW, BH, 40 * P); X.clip();
    X.translate(-zoom * 150 * P, zoom * 60 * P); X.scale(1 + zoom * .3, 1 + zoom * .3);
    // a warm back wall and the wooden shelf
    const wall = X.createRadialGradient(0, -200 * P, 50 * P, 0, 0, BH * .8); wall.addColorStop(0, '#3a2a20'); wall.addColorStop(1, '#120c09'); X.fillStyle = wall; rr(-BW / 2, -BH / 2, BW, BH, 40 * P); X.fill();
    X.globalAlpha *= 1; const shelfA = 1 - turn * .85;
    X.save(); X.globalAlpha *= shelfA; X.fillStyle = '#5a3a22'; X.fillRect(-BW / 2 + 30 * P, shelfY, BW - 60 * P, 34 * P); X.fillStyle = '#3b2515'; X.fillRect(-BW / 2 + 30 * P, shelfY + 34 * P, BW - 60 * P, 18 * P); X.restore();
    const x0 = -n * (sw + 6 * P) / 2;
    list.forEach((nm, i) => { if (i === pick) return; const hgt = (420 + rnd(i + 3) * 120) * P, dq = spr((tt - i * .06) / .6), x = x0 + i * (sw + 6 * P), col = CLOTH[i % CLOTH.length];
      if (dq <= 0) return; X.save(); X.globalAlpha *= shelfA * (1 - out1 * .35); X.translate(x + sw / 2, shelfY - (1 - dq) * 300 * P);
      X.fillStyle = col; rr(-sw / 2, -hgt, sw, hgt, 8 * P); X.fill(); X.fillStyle = 'rgba(255,255,255,.08)'; X.fillRect(-sw / 2 + 8 * P, -hgt, 10 * P, hgt);
      X.fillStyle = 'rgba(230,200,120,.8)'; X.fillRect(-sw / 2, -hgt + 40 * P, sw, 5 * P); X.fillRect(-sw / 2, -60 * P, sw, 5 * P);
      X.rotate(-Math.PI / 2); wgFont('600', nm, 34 * P, SERIF, hgt - 140 * P); X.fillStyle = 'rgba(245,230,200,.92)'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(nm, hgt / 2, 0); X.restore(); });
    // the chosen book: out of the shelf, turned to face us, then opened
    const hgt = 520 * P, bx0 = x0 + pick * (sw + 6 * P) + sw / 2, dq = spr((tt - pick * .06) / .6), cw = 430 * P, chh = 620 * P, col = '#8c1d2c';
    if (dq > 0) {
      const bx = lerp(bx0, open * cw / 2, turn), by = lerp(shelfY - (1 - dq) * 300 * P - out1 * 90 * P, chh / 2 + 60 * P, turn), bw = lerp(sw, cw, turn), bh = lerp(hgt, chh, turn);
      X.save(); X.translate(bx, by); X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = (20 + 40 * out1) * P; X.shadowOffsetY = 20 * P;
      if (turn < .5) { // still the spine, getting wider as it turns
        X.scale(Math.max(.02, 1 - turn * 2), 1); X.fillStyle = col; rr(-sw / 2, -hgt * (1 + out1 * .08), sw, hgt * (1 + out1 * .08), 8 * P); X.fill(); X.shadowColor = 'transparent';
        X.fillStyle = 'rgba(240,200,110,.9)'; X.fillRect(-sw / 2, -hgt + 40 * P, sw, 6 * P); X.rotate(-Math.PI / 2); wgFont('700', title, 36 * P, SERIF, hgt - 140 * P); X.fillStyle = '#f6e3b8'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(title, hgt / 2, 0);
      } else {
        const fx = (turn - .5) * 2; // the cover comes round
        X.translate(-bw / 2, 0); // everything from here hangs on the book's left edge (the hinge)
        if (open > 0) { // the right page under the cover
          X.fillStyle = '#f4ecdc'; rr(0, -bh, cw, bh, 10 * P); X.fill(); X.shadowColor = 'transparent';
          const pg = X.createLinearGradient(0, 0, 60 * P, 0); pg.addColorStop(0, 'rgba(0,0,0,.18)'); pg.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = pg; X.fillRect(0, -bh, 60 * P, bh);
          // the chapter label and the first line typing in
          const tq = clamp((tt - 5.4) / .5); X.save(); X.globalAlpha *= tq; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; wgFont('400', 'x', 28 * P, SANS); X.fillStyle = '#9a7b4f'; X.fillText(String(L.label2 || 'Chapter one').toUpperCase(), cw / 2, -bh + 100 * P);
          X.fillStyle = '#9a7b4f'; X.fillRect(cw / 2 - 30 * P, -bh + 128 * P, 60 * P, 3 * P);
          const line = String(L.line || ''), shown = line.slice(0, Math.floor(clamp((tt - 5.8) / Math.max(1.5, line.length * .045)) * line.length));
          wgFont('400', 'x', 38 * P, SERIF); X.fillStyle = '#2b2118'; X.textAlign = 'left'; const words = shown.split(' '), lines = []; let ln = '';
          words.forEach(wd => { const tr = ln ? ln + ' ' + wd : wd; if (X.measureText(tr).width > cw - 100 * P && ln) { lines.push(ln); ln = wd; } else ln = tr; }); if (ln) lines.push(ln);
          lines.forEach((s2, j) => X.fillText(s2, 50 * P, -bh + 220 * P + j * 54 * P)); X.restore();
        }
        // the cover, swinging open around its left edge
        const sx = open > 0 ? Math.cos(open * Math.PI) : fx;
        X.save(); const sk = open > 0 ? Math.sin(open * Math.PI) * .12 : 0; X.transform(sx, -sk, 0, 1, 0, 0); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 40 * P;
        if (sx >= 0) { X.fillStyle = col; rr(0, -bh, bw, bh, 12 * P); X.fill(); X.shadowColor = 'transparent';
          const cg = X.createLinearGradient(0, -bh, bw, 0); cg.addColorStop(0, 'rgba(255,255,255,.12)'); cg.addColorStop(1, 'rgba(0,0,0,.25)'); X.fillStyle = cg; rr(0, -bh, bw, bh, 12 * P); X.fill();
          X.strokeStyle = 'rgba(240,200,110,.85)'; X.lineWidth = 4 * P; rr(36 * P, -bh + 36 * P, bw - 72 * P, bh - 72 * P, 6 * P); X.stroke();
          X.textAlign = 'center'; X.textBaseline = 'middle'; const ttl = title.split(' '), half = Math.ceil(ttl.length / 2), l1 = ttl.length > 2 ? ttl.slice(0, half).join(' ') : title, l2 = ttl.length > 2 ? ttl.slice(half).join(' ') : '';
          wgFont('400', l1, 76 * P, SERIF, bw - 110 * P); X.fillStyle = '#f6e3b8'; X.fillText(l1, bw / 2, -bh * .6); if (l2) { wgFont('400', l2, 76 * P, SERIF, bw - 110 * P); X.fillText(l2, bw / 2, -bh * .6 + 84 * P); }
          X.fillRect(bw / 2 - 40 * P, -bh * .6 + (l2 ? 140 : 70) * P, 80 * P, 3 * P); wgFont('400', 'x', 28 * P, SANS); X.fillStyle = 'rgba(246,227,184,.8)'; X.fillText(String(L.sub || '').toUpperCase(), bw / 2, -bh * .6 + (l2 ? 190 : 120) * P);
        } else { X.fillStyle = '#6e1622'; rr(0, -bh, bw, bh, 12 * P); X.fill(); X.shadowColor = 'transparent'; X.fillStyle = '#efe4cf'; rr(14 * P, -bh + 14 * P, bw - 28 * P, bh - 28 * P, 6 * P); X.fill(); }
        X.restore();
      }
      X.restore();
    }
    // a soft vignette and dust in the light
    X.save(); rr(-BW / 2, -BH / 2, BW, BH, 40 * P); X.clip(); const vg = X.createRadialGradient(0, 0, BH * .25, 0, 0, BH * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); X.fillStyle = vg; X.fillRect(-BW / 2, -BH / 2, BW, BH);
    for (let i = 0; i < 40; i++) { const x = (rnd(i) - .5) * BW, y = ((rnd(i + 4) + tt * .02 * (1 + rnd(i + 8))) % 1 - .5) * BH; X.fillStyle = `rgba(255,230,180,${.15 + rnd(i + 2) * .25})`; X.beginPath(); X.arc(x, y, (1.5 + rnd(i + 6) * 2.5) * P, 0, TAU); X.fill(); }
    X.restore(); X.restore(); return { hw: BW / 2, hh: BH / 2 };
  }

  /* ----- 3D cards: glass cards on a turning ring, the front one steps forward ----- */
  if (k === 'dcards') {
    const rows = (L.items || []).map(String).filter(Boolean).slice(0, 6), n = Math.max(3, rows.length), w = 1000 * P, h = 1400 * P;
    const step = 1.7, s0 = Math.max(0, tt - .6), si = Math.floor(s0 / step), sf = smooth((s0 - si * step) / .7), base = -(si + sf) * TAU / n, cq = out(tt / .6);
    if (L.text) { const hq = out((tt - .1) / .5); X.save(); X.globalAlpha *= hq; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; wgFont('800', L.text, 76 * P, SANS, w * .9); X.fillStyle = '#ffffff'; X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 20 * P; X.fillText(L.text, 0, -h / 2 + 90 * P + (1 - hq) * 30 * P); X.restore(); }
    const cards = []; for (let i = 0; i < n; i++) { const a = i * TAU / n + base, z = Math.cos(a); cards.push({ i, a, z, x: Math.sin(a) * 340 * P }); }
    cards.sort((a, b) => a.z - b.z).forEach(({ i, a, z, x }) => {
      const sc = (.62 + .38 * (z + 1) / 2) * (.7 + .3 * cq), cw = 480 * P, chh = 640 * P, col = DPAL[i % DPAL.length], row = String(rows[i % Math.max(1, rows.length)] || ''), bar = row.indexOf('|'), tl = (bar < 0 ? row : row.slice(0, bar)).trim(), sm = bar < 0 ? '' : row.slice(bar + 1).trim();
      X.save(); X.globalAlpha *= clamp(cq * 1.5) * (.35 + .65 * (z + 1) / 2); X.translate(x, 60 * P - (z + 1) * 20 * P); const ca = Math.cos(a), sa = Math.sin(a);
      X.transform(ca * sc, -sa * .16 * sc, 0, sc, 0, 0);
      X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 50 * P; X.shadowOffsetY = 30 * P;
      if (ca < 0) { X.fillStyle = dMix(col, '#000000', .6); rr(-cw / 2, -chh / 2, cw, chh, 40 * P); X.fill(); X.restore(); return; }
      const g = X.createLinearGradient(-cw / 2, -chh / 2, cw / 2, chh / 2); g.addColorStop(0, dMix(col, '#ffffff', .25)); g.addColorStop(1, dMix(col, '#0b0b14', .45)); X.fillStyle = g; rr(-cw / 2, -chh / 2, cw, chh, 40 * P); X.fill(); X.shadowColor = 'transparent';
      // picture area: their picture on the first card, soft light blobs on the others
      const ix = -cw / 2 + 26 * P, iy = -chh / 2 + 26 * P, iw = cw - 52 * P, ihh = chh * .56;
      X.save(); rr(ix, iy, iw, ihh, 26 * P); X.clip(); if (i === 0 && L.img) cover(L.img, ix, iy, iw, ihh); else { X.fillStyle = 'rgba(0,0,0,.25)'; X.fillRect(ix, iy, iw, ihh);
        for (let b = 0; b < 3; b++) { const bx = ix + iw * (.2 + .3 * b + .1 * Math.sin(tt + b + i)), by = iy + ihh * (.4 + .2 * Math.cos(tt * .8 + b * 2 + i)), rg = X.createRadialGradient(bx, by, 0, bx, by, iw * .45); rg.addColorStop(0, dAlpha(DPAL[(i + b + 1) % DPAL.length], .9)); rg.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = rg; X.fillRect(ix, iy, iw, ihh); } }
      X.restore();
      // a light sweep across the glass
      const sw2 = ((tt * .35 + i * .2) % 1.6 - .3) * cw; X.save(); rr(-cw / 2, -chh / 2, cw, chh, 40 * P); X.clip(); const lg = X.createLinearGradient(sw2 - 120 * P, 0, sw2 + 120 * P, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,.18)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = lg; X.fillRect(-cw / 2, -chh / 2, cw, chh); X.restore();
      X.strokeStyle = 'rgba(255,255,255,.28)'; X.lineWidth = 3 * P; rr(-cw / 2, -chh / 2, cw, chh, 40 * P); X.stroke();
      X.textAlign = 'left'; X.textBaseline = 'alphabetic'; wgFont('800', tl, 50 * P, SANS, cw - 60 * P); X.fillStyle = '#ffffff'; X.fillText(tl, -cw / 2 + 32 * P, -chh / 2 + ihh + 110 * P);
      if (sm) { wgFont('700', sm, 30 * P, SANS); const pw = X.measureText(sm).width + 40 * P; X.fillStyle = 'rgba(255,255,255,.2)'; rr(-cw / 2 + 32 * P, chh / 2 - 100 * P, pw, 56 * P, 28 * P); X.fill(); X.fillStyle = '#ffffff'; X.textBaseline = 'middle'; X.fillText(sm, -cw / 2 + 52 * P, chh / 2 - 71 * P); }
      X.restore();
    });
    return { hw: w / 2, hh: h / 2 };
  }
  return null;
};
