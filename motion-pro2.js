/* Umacut "Pro motion" templates, second set.
   Built from the creator's example recordings, as Umacut's own designs.
   Same rules as motion-pro.js: one full-screen layer (kind 'pro'), drawn in a 1080 x 1920 design space,
   every word editable from the Edit sheet. Uses the shared globals X, W, H, U, S, lerp, clamp, rnd
   and the drawing kit from motion-pro.js (pRR, pFont, pTrack, pTW, pFit, pBlurText, pShadow, pNoShadow,
   pGrain, pVignette, pSrc, pCover, pMono, pSilhouette, pOff, pLines, pPair, PF, PE, pp). */

/* ---------- small kit for this set ---------- */
const P2 = { cond: '"Inter Tight"' };
// the person's video or photo inside a rounded box; a soft placeholder when there is none yet
function p2Vid(L, src, x, y, w, h, r, o = {}) {
  const img = pSrc(L, src);
  X.save(); pRR(x, y, w, h, r); X.clip();
  if (img) {
    const z = o.z || 1;
    if (o.zoomAt) { X.translate(o.zoomAt[0], o.zoomAt[1]); X.scale(z, z); X.translate(-o.zoomAt[0], -o.zoomAt[1]); pCover(img, x, y, w, h, 1, o.fy == null ? .3 : o.fy); }
    else pCover(img, x, y, w, h, z, o.fy == null ? .3 : o.fy);
    if (o.mono) pMono(x, y, w, h, o.mono === true ? .25 : o.mono);
  } else {
    const g = X.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.ph1 || '#3a3f4a'); g.addColorStop(1, o.ph2 || '#15171c');
    X.fillStyle = g; X.fillRect(x, y, w, h);
    const s = Math.min(w / 640, h / 620);
    pSilhouette(x + w / 2, y + h + 4, s, o.phc || 'rgba(0,0,0,.55)');
    pFont(Math.max(22, 30 * s), PF.sans, 600); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = 'rgba(255,255,255,.55)';
    X.fillText('your video', x + w / 2, y + h * .16);
  }
  X.restore();
  return !!img;
}
// tall, condensed headline type (squeezed sideways, like a sports or news title)
function p2Cond(s, x, y, size, col, align = 'center', sx = .78, wt = 900) {
  X.save(); X.translate(x, y); X.scale(sx, 1); pFont(size, P2.cond, wt); X.textAlign = align; X.fillStyle = col; X.fillText(s, 0, 0); X.restore();
}
function p2CondW(s, size, sx = .78, wt = 900) { pFont(size, P2.cond, wt); return pTW(s) * sx; }
// a rounded label; returns its width
function p2Pill(s, x, y, size, bg, fg, o = {}) {
  pFont(size, o.fam || PF.sans, o.wt || 700); const tw = pTW(s), pw = tw + size * (o.padX || 1.1), ph = size * (o.padY || 1.7);
  const x0 = o.align === 'left' ? x : o.align === 'right' ? x - pw : x - pw / 2;
  X.save(); if (o.shadow) pShadow('rgba(0,0,0,.35)', 24, 8);
  X.fillStyle = bg; pRR(x0, y - ph / 2, pw, ph, o.r == null ? ph / 2 : o.r); X.fill(); pNoShadow();
  if (o.stroke) { X.strokeStyle = o.stroke; X.lineWidth = o.lw || 3; X.stroke(); }
  X.fillStyle = fg; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, x0 + pw / 2, y + size * .04); X.restore();
  return pw;
}
// wrap a paragraph inside a width; returns the height used
function p2Wrap(s, x, y, maxW, lh, align = 'left') {
  const words = String(s || '').split(/\s+/); let line = '', yy = y; X.textAlign = align;
  words.forEach(w => { const tryL = line ? line + ' ' + w : w; if (pTW(tryL) > maxW && line) { X.fillText(line, x, yy); line = w; yy += lh; } else line = tryL; });
  if (line) X.fillText(line, x, yy);
  return yy - y + lh;
}
// split a time span evenly between items: which one is showing and how far in
function p2Step(t, n, per, start = 0) { const i = Math.max(0, Math.min(n - 1, Math.floor((t - start) / per))); return [i, t - start - i * per]; }
// one bold caption word at a time, taken from a line of words, spread over a time span
function p2Words(text, t, t0, t1) {
  const w = String(text || '').split(/\s+/).filter(Boolean); if (!w.length || t < t0 || t > t1) return ['', 0, -1];
  const per = (t1 - t0) / w.length, i = Math.min(w.length - 1, Math.floor((t - t0) / per));
  return [w[i], (t - t0 - i * per) / per, i];
}
// a soft star burst (comic and promo looks)
function p2Burst(cx, cy, r1, r2, n, col, rot = 0) {
  X.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, r = k % 2 ? r1 : r2; X.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } X.closePath(); X.fillStyle = col; X.fill();
}
function p2Dots(col, gap = 46, sz = 3) { X.fillStyle = col; for (let y = gap / 2; y < 1920; y += gap) for (let x = gap / 2; x < 1080; x += gap) X.fillRect(x, y, sz, sz); }
function p2Swap(g, fn) { const keep = X; X = g; try { fn(); } finally { X = keep; } }

/* ================= 7. Animation styles: one little scene redrawn in many art styles ================= */
const P2_STYLE_WORDS = [
  ['pixel', 'pixel'], ['8-bit', 'pixel'], ['chalk', 'chalk'], ['glow', 'glow'], ['sketch', 'glow'], ['comic', 'comic'], ['lego', 'lego'], ['block', 'lego'], ['brick', 'lego'],
  ['flat', 'flat'], ['vector', 'flat'], ['minimal', 'line'], ['line', 'line'], ['wire', 'line'], ['cgi', 'cgi'], ['3d', 'cgi'], ['blueprint', 'blueprint'],
  ['vhs', 'vhs'], ['retro', 'vhs'], ['synth', 'vhs'], ['halftone', 'halftone'], ['pop art', 'halftone'], ['clay', 'clay'], ['neon', 'neon'], ['ps2', 'ps2'], ['low poly', 'ps2'], ['game', 'ps2']
];
function p2StyleKey(name) { const s = String(name).toLowerCase(); const m = P2_STYLE_WORDS.find(([w]) => s.includes(w)); return m ? m[1] : 'flat'; }
const P2_LOOKS = {
  flat: { sky: ['#1c2a5a', '#3c4f9a'], bld: ['#2b3f86', '#36509f', '#243672'], win: '#ffd76a', ground: '#2f9a54', road: '#3b4256', dash: '#f4f4f4', body: '#e63946', cab: '#c4dcff', wheel: '#1a1a22', lamp: '#d9dde8', spot: true },
  pixel: { sky: ['#2a0f5c', '#e0568a'], bld: ['#3a2a7a', '#4b3796', '#2c1f63'], win: '#ffe066', ground: '#3fae4d', road: '#40405a', dash: '#ffffff', body: '#ff2e4c', cab: '#9fe7ff', wheel: '#111', lamp: '#c9c9d6' },
  chalk: { bg: '#2e4a3b', ink: 'rgba(245,245,240,.88)', lw: 4, stroke: true },
  glow: { bg: '#04060a', ink: '#bff6ff', lw: 3, stroke: true, glow: '#38d8ff' },
  line: { bg: '#050505', ink: '#f2f2f2', lw: 2.4, stroke: true, carInk: '#ff4040' },
  neon: { bg: '#0b0016', ink: '#ff4fd8', lw: 4, stroke: true, glow: '#ff4fd8', carInk: '#32f5ff', carGlow: '#32f5ff' },
  blueprint: { bg: '#1d4f9e', ink: 'rgba(255,255,255,.92)', lw: 2.6, stroke: true, grid: true },
  comic: { sky: ['#7fd3ff', '#bfeaff'], bld: ['#3d7bd8', '#2f63b8', '#5a92e6'], win: '#ffe066', ground: '#5ac15f', road: '#4a4a55', dash: '#fff', body: '#e8262b', cab: '#bfe6ff', wheel: '#151515', lamp: '#9aa0aa', ink: '#111', lw: 6 },
  lego: { sky: ['#57b6ff', '#a9dcff'], bld: ['#1f74ff', '#2b88ff', '#195fd1'], win: '#ffe14a', ground: '#4fc14b', road: '#59606b', dash: '#fff', body: '#e3000b', cab: '#ffd400', wheel: '#151515', lamp: '#bfc5cc', studs: true },
  halftone: { sky: ['#ffe8d1', '#ffd0a8'], bld: ['#ff6b4a', '#f2543a', '#ff8a5c'], win: '#fff4dc', ground: '#1d1d1d', road: '#2b2b2b', dash: '#fff1e0', body: '#1d1d1d', cab: '#fff1e0', wheel: '#000', lamp: '#1d1d1d', ink: '#151515', lw: 4, dots: true },
  clay: { sky: ['#ffd9e6', '#ffeedd'], bld: ['#9ec5ff', '#b7a6ff', '#8fe0c8'], win: '#fff6c8', ground: '#a8e39a', road: '#b9b2c9', dash: '#fff', body: '#ff7a7a', cab: '#e6f4ff', wheel: '#5a4d6b', lamp: '#d8cfe6', soft: true },
  cgi: { sky: ['#05070d', '#1b2a44'], bld: ['#0d1422', '#111a2c', '#0a101b'], win: '#ffcf7a', ground: '#0c0f14', road: '#161a22', dash: '#d9e3ff', body: '#b3121d', cab: '#0d1a2a', wheel: '#050505', lamp: '#3a4050', fog: true, lights: true },
  ps2: { sky: ['#283044', '#6b6f80'], bld: ['#3b4252', '#454c5e', '#323848'], win: '#d8c27a', ground: '#4c5a3c', road: '#3b3d44', dash: '#c9c9c9', body: '#9d2626', cab: '#7f9cb0', wheel: '#151515', lamp: '#6a6d75', fog: true, lowres: 3.2 },
  vhs: { sky: ['#1a0533', '#ff3d8b'], bld: ['#24104a', '#2e1660', '#1b0b38'], win: '#ff9de2', ground: '#160a2e', road: '#0e0620', dash: '#ff7ad9', body: '#18f0ff', cab: '#2a0f4f', wheel: '#000', lamp: '#6b4aa8', sun: true, grid: true }
};
// the little scene: a car driving through a city street at night or day
function p2CarScene(w, h, t, P) {
  const stroke = !!P.stroke, lw = P.lw || 0;
  const fillOr = (c) => { if (stroke) { X.stroke(); } else { X.fillStyle = c; X.fill(); if (P.ink) { X.strokeStyle = P.ink; X.lineWidth = lw; X.stroke(); } } };
  X.lineJoin = 'round'; X.lineCap = 'round';
  // sky
  if (stroke) { X.fillStyle = P.bg; X.fillRect(0, 0, w, h); }
  else { const g = X.createLinearGradient(0, 0, 0, h * .65); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); X.fillStyle = g; X.fillRect(0, 0, w, h); }
  if (P.grid && stroke) { X.strokeStyle = 'rgba(255,255,255,.14)'; X.lineWidth = 1; for (let x = 0; x < w; x += 26) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, h); X.stroke(); } for (let y = 0; y < h; y += 26) { X.beginPath(); X.moveTo(0, y); X.lineTo(w, y); X.stroke(); } }
  if (P.sun) { const cx = w * .5, cy = h * .52, r = w * .26; const sg = X.createLinearGradient(0, cy - r, 0, cy); sg.addColorStop(0, '#ffe45e'); sg.addColorStop(1, '#ff3d8b'); X.save(); X.beginPath(); X.arc(cx, cy, r, Math.PI, 0); X.clip(); X.fillStyle = sg; X.fillRect(cx - r, cy - r, r * 2, r); X.fillStyle = P.sky[1]; for (let k = 0; k < 6; k++) X.fillRect(cx - r, cy - r * .5 + k * r * .1 + ((t * 20) % (r * .1)), r * 2, 2 + k * 1.6); X.restore(); }
  if (!stroke && !P.sun && !P.fog) { X.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 3; k++) { const cx = ((k * 190 + t * 18) % (w + 160)) - 80, cy = 70 + k * 46; X.beginPath(); X.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2); X.ellipse(cx + 34, cy - 12, 34, 20, 0, 0, Math.PI * 2); X.fill(); } }
  if (P.spot) { X.save(); X.globalCompositeOperation = 'lighter'; [[.22, -.1], [.8, .12]].forEach(([fx, a]) => { const g = X.createLinearGradient(0, 0, 0, h * .7); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = g; X.beginPath(); X.moveTo(w * fx, -10); X.lineTo(w * fx - 70 + a * 300, h * .7); X.lineTo(w * fx + 70 + a * 300, h * .7); X.closePath(); X.fill(); }); X.restore(); }
  // buildings
  const base = h * .64;
  if (stroke) { X.strokeStyle = P.ink; X.lineWidth = lw; if (P.glow) pShadow(P.glow, 18); }
  for (let k = 0; k < 8; k++) {
    const bw = w / 7, bx = k * bw - 20 + (rnd(k * 7) * 10), bh = h * (.18 + rnd(k * 3 + 1) * .3);
    X.beginPath(); X.rect(bx, base - bh, bw - 6, bh);
    if (stroke) X.stroke(); else { X.fillStyle = P.bld[k % 3]; X.fill(); if (P.ink) { X.strokeStyle = P.ink; X.lineWidth = lw * .7; X.stroke(); } }
    if (!stroke) { X.fillStyle = P.win; for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) { if (rnd(k * 50 + r * 5 + c) > .55) continue; const wy = base - bh + 14 + r * 26; if (wy > base - 18) continue; X.fillRect(bx + 10 + c * (bw - 22) / 3, wy, 9, 12); } }
  }
  pNoShadow();
  // ground and road
  X.beginPath(); X.rect(-5, base, w + 10, h - base + 5);
  if (stroke) { X.beginPath(); X.moveTo(0, base); X.lineTo(w, base); X.strokeStyle = P.ink; X.lineWidth = lw; X.stroke(); } else { X.fillStyle = P.ground; X.fill(); }
  const ry = h * .72, rh = h * .17;
  if (stroke) { X.beginPath(); X.moveTo(0, ry); X.lineTo(w, ry); X.moveTo(0, ry + rh); X.lineTo(w, ry + rh); X.stroke(); }
  else { X.fillStyle = P.road; X.fillRect(0, ry, w, rh); }
  if (P.grid && !stroke) { X.strokeStyle = 'rgba(255,90,210,.6)'; X.lineWidth = 2; for (let k = 0; k < 9; k++) { X.beginPath(); X.moveTo(w / 2 + (k - 4) * 30, base); X.lineTo(w / 2 + (k - 4) * 160, h); X.stroke(); } }
  const off = (t * 300) % 110; X.fillStyle = stroke ? (P.ink) : P.dash;
  for (let x = -off; x < w + 60; x += 110) X.fillRect(x, ry + rh / 2 - 3, 54, 6);
  if (P.studs) { X.fillStyle = 'rgba(0,0,0,.14)'; for (let x = 8; x < w; x += 26) for (let y = ry + rh + 12; y < h; y += 26) { X.beginPath(); X.arc(x, y, 8, 0, Math.PI * 2); X.fill(); } }
  // street lamp
  const lx = w * .82;
  X.beginPath(); X.moveTo(lx, ry - 4); X.lineTo(lx, base - h * .2); X.quadraticCurveTo(lx, base - h * .24, lx - 30, base - h * .24);
  X.strokeStyle = stroke ? P.ink : P.lamp; X.lineWidth = stroke ? lw : 7; X.stroke();
  if (!stroke) { const lg = X.createRadialGradient(lx - 34, base - h * .225, 2, lx - 34, base - h * .2, 90); lg.addColorStop(0, 'rgba(255,240,180,.9)'); lg.addColorStop(1, 'rgba(255,240,180,0)'); X.fillStyle = lg; X.fillRect(lx - 130, base - h * .33, 200, 200); }
  // the car, gently bouncing, wheels spinning
  const cx = w * .46 + Math.sin(t * 1.3) * 8, cy = ry + rh * .58 + Math.abs(Math.sin(t * 9)) * -2, s = w / 520;
  X.save(); X.translate(cx, cy); X.scale(s, s);
  if (stroke) { X.strokeStyle = P.carInk || P.ink; X.lineWidth = lw * 1.1; if (P.carGlow || P.glow) pShadow(P.carGlow || P.glow, 20); }
  if (P.soft) pShadow('rgba(80,50,120,.35)', 26, 14);
  X.beginPath(); pRR(-125, -58, 250, 60, 22); fillOr(P.body); pNoShadow();
  if (stroke) { X.strokeStyle = P.carInk || P.ink; if (P.carGlow || P.glow) pShadow(P.carGlow || P.glow, 20); }
  X.beginPath(); X.moveTo(-60, -58); X.lineTo(-30, -98); X.lineTo(40, -98); X.lineTo(70, -58); X.closePath(); fillOr(P.cab);
  // driver
  X.beginPath(); X.arc(-6, -84, 14, 0, Math.PI * 2); fillOr(stroke ? '' : '#f1c7a1');
  [-78, 80].forEach(wx => { X.beginPath(); X.arc(wx, 2, 27, 0, Math.PI * 2); fillOr(P.wheel); if (!stroke) { X.save(); X.translate(wx, 2); X.rotate(t * 12); X.fillStyle = '#c9ccd4'; X.fillRect(-12, -3, 24, 6); X.fillRect(-3, -12, 6, 24); X.restore(); } });
  if (P.studs) { X.fillStyle = 'rgba(255,255,255,.3)'; for (let k = -2; k <= 2; k++) { X.beginPath(); X.arc(k * 44, -62, 9, 0, Math.PI * 2); X.fill(); } }
  if (P.lights) { X.save(); X.globalCompositeOperation = 'lighter'; const hg = X.createLinearGradient(125, -30, 420, -10); hg.addColorStop(0, 'rgba(255,240,200,.75)'); hg.addColorStop(1, 'rgba(255,240,200,0)'); X.fillStyle = hg; X.beginPath(); X.moveTo(120, -36); X.lineTo(460, -90); X.lineTo(460, 40); X.closePath(); X.fill(); X.restore(); }
  pNoShadow(); X.restore();
  if (P.fog) { const fg = X.createLinearGradient(0, base - h * .2, 0, base + 40); fg.addColorStop(0, 'rgba(160,180,210,0)'); fg.addColorStop(1, P.lowres ? 'rgba(150,160,170,.45)' : 'rgba(120,150,200,.28)'); X.fillStyle = fg; X.fillRect(0, base - h * .2, w, h * .2 + 40); }
}
// draw the scene in one style into a box on the main canvas
function p2StyleCard(key, x, y, w, h, t) {
  const P = P2_LOOKS[key] || P2_LOOKS.flat;
  const tf = X.getTransform && X.getTransform(), k = (tf ? Math.hypot(tf.a, tf.b) : U) || 1;
  const low = key === 'pixel' ? 7 : (P.lowres || 1);
  const cw = Math.max(8, Math.round(w * k / low)), chh = Math.max(8, Math.round(h * k / low));
  const c = pOff(3, cw, chh), g = c.getContext('2d');
  g.setTransform(cw / w, 0, 0, chh / h, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true;
  p2Swap(g, () => { p2CarScene(w, h, t, P); if (key === 'chalk') { X.save(); X.globalAlpha = .35; X.translate(1.5, 1); p2CarScene(w, h, t, P); X.restore(); } });
  X.save(); pRR(x, y, w, h, 26); X.clip();
  X.imageSmoothingEnabled = low === 1 || key === 'ps2'; X.drawImage(c, x, y, w, h); X.imageSmoothingEnabled = true;
  // after-touches per style
  X.textBaseline = 'alphabetic';
  if (key === 'pixel') { pFont(20, PF.mono, 700); X.fillStyle = '#fff'; X.textAlign = 'left'; X.fillText('ALT 1.5M', x + 18, y + 34); X.fillStyle = '#ff4f6d'; X.textAlign = 'right'; X.fillText('♥♥♥', x + w - 18, y + 34); X.fillStyle = '#ffe066'; X.textAlign = 'center'; X.fillText('ROADSTER', x + w / 2, y + 90); }
  if (key === 'halftone' || key === 'comic') { X.fillStyle = key === 'comic' ? 'rgba(0,0,0,.12)' : 'rgba(220,60,40,.35)'; for (let yy = y; yy < y + h * .62; yy += 14) for (let xx = x + ((yy / 14) % 2) * 7; xx < x + w; xx += 14) { X.beginPath(); X.arc(xx, yy, 3.2, 0, Math.PI * 2); X.fill(); } }
  if (key === 'comic') {
    X.save(); X.translate(x + w * .7, y + h * .2); X.rotate(-.12); p2Burst(0, 0, 70, 120, 12, '#ffd500', t * .3); X.strokeStyle = '#111'; X.lineWidth = 5; X.stroke();
    pFont(46, PF.tight, 900, true); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#e8262b'; X.fillText('WHOOSH!', 0, 0); X.strokeStyle = '#111'; X.lineWidth = 2; X.strokeText('WHOOSH!', 0, 0); X.restore();
    X.fillStyle = '#ffe94d'; X.fillRect(x + 14, y + 14, 240, 40); X.strokeStyle = '#111'; X.lineWidth = 4; X.strokeRect(x + 14, y + 14, 240, 40);
    pFont(20, PF.sans, 800); X.fillStyle = '#111'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText('MEANWHILE, ON THE ROAD...', x + 24, y + 35);
  }
  if (key === 'chalk') { pFont(40, PF.serif, '', true); X.fillStyle = 'rgba(250,250,240,.9)'; X.textAlign = 'center'; X.fillText('Roadster 101', x + w / 2, y + 70); pFont(24, PF.serif, '', true); X.fillText('thrust > weight ✓', x + w / 2, y + 110); }
  if (key === 'blueprint') { X.strokeStyle = 'rgba(255,255,255,.9)'; X.lineWidth = 2; const yy = y + h * .93; X.beginPath(); X.moveTo(x + w * .2, yy); X.lineTo(x + w * .72, yy); X.stroke(); pFont(22, PF.mono, 600); X.fillStyle = '#fff'; X.textAlign = 'center'; X.fillText('4.20 m', x + w * .46, yy - 10); pFont(18, PF.mono, 500); X.textAlign = 'left'; X.fillText('SHEET 01 / ROADSTER', x + 16, y + 30); }
  if (key === 'vhs') {
    X.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = y; yy < y + h; yy += 5) X.fillRect(x, yy, w, 2);
    const band = y + ((t * 220) % h); X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = 'rgba(255,255,255,.08)'; X.fillRect(x, band, w, 26); X.restore();
    pFont(26, PF.mono, 700); X.fillStyle = '#fff'; X.textAlign = 'left'; X.fillText('PLAY ▶', x + 20, y + 42); X.textAlign = 'right'; X.fillStyle = (t * 2 % 1) < .5 ? '#ff3b3b' : 'rgba(255,59,59,.3)'; X.fillText('● REC', x + w - 20, y + 42);
    X.fillStyle = '#fff'; X.textAlign = 'left'; X.fillText('SP 0:' + String(4 + Math.floor(t)).padStart(2, '0') + ':' + String(Math.floor(t * 24) % 60).padStart(2, '0'), x + 20, y + h - 26);
  }
  if (key === 'cgi') { const vg = X.createRadialGradient(x + w / 2, y + h * .6, 40, x + w / 2, y + h * .55, h * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); X.fillStyle = vg; X.fillRect(x, y, w, h); }
  if (key === 'ps2') { pFont(20, PF.mono, 700); X.fillStyle = '#e6e2c8'; X.textAlign = 'left'; X.fillText('LAP 2/3', x + 16, y + 32); X.textAlign = 'right'; X.fillText('142 KM/H', x + w - 16, y + h - 20); }
  X.restore();
}
function proStyles(L, t) {
  const acc = L.accent || '#e0533d';
  X.fillStyle = '#f4f4f6'; X.fillRect(0, 0, 1080, 1920);
  p2Dots('rgba(20,20,30,.07)', 40, 3);
  const items = (L.items || []).map(String).filter(s => s.trim()).slice(0, 9);
  const n = Math.max(1, items.length), per = 1.35, start = .9;
  // title: number, the brand word in a red italic, and the line under it
  const ti = PE.expo(pp(t, 0, .8));
  X.save(); X.globalAlpha = ti; X.translate(0, (1 - ti) * 40); X.textBaseline = 'alphabetic';
  pFont(104, PF.tight, 900); pTrack(-3); const a1 = (L.count || '10') + ' ', w1 = pTW(a1);
  pFont(112, PF.serif, '', true); const w2 = pTW(L.brand || 'Umacut'); const x0 = 540 - (w1 + w2) / 2;
  pFont(104, PF.tight, 900); X.fillStyle = '#121212'; X.textAlign = 'left'; X.fillText(a1, x0, 200);
  pFont(112, PF.serif, '', true); X.fillStyle = acc; X.fillText(L.brand || 'Umacut', x0 + w1, 200); pTrack(0);
  X.textAlign = 'center'; pFit(L.title || 'Animation styles', 92, PF.tight, 800, 980, true); X.fillStyle = '#121212'; X.fillText(L.title || 'Animation styles', 540, 300);
  pFont(48, PF.sans, 500); X.fillStyle = '#333'; X.fillText(L.sub || '( to go viral )', 540, 372);
  X.restore();
  // the list on the left fills in, the current one in colour
  const [i, lt] = p2Step(t, n, per, start), shown = t < start ? -1 : i;
  X.textAlign = 'left'; X.textBaseline = 'middle';
  for (let k = 0; k < n; k++) {
    const y = 520 + k * (n > 7 ? 112 : 130), on = k <= shown && k < n;
    pFont(44, PF.sans, 600); X.fillStyle = '#121212'; X.fillText(String(k + 1).padStart(2, '0'), 40, y);
    if (on) { const q = PE.expo(pp(t, start + k * per, start + k * per + .4)); X.globalAlpha = q; pFit(items[k], 44, PF.sans, 600, 320); X.fillStyle = k === shown ? acc : '#121212'; X.fillText(items[k], 104 + (1 - q) * -20, y); X.globalAlpha = 1; }
  }
  // the card on the right: the same scene, redrawn in the current style
  if (t >= start) {
    const cw = 580, ch = 1080, cx = 460, cy = 450;
    const inQ = PE.expo(pp(lt, 0, .45)), outQ = i < n - 1 ? PE.inn(pp(lt, per - .22, per)) : 0;
    X.save(); X.translate((1 - inQ) * 620 - outQ * 80, 0); X.globalAlpha = 1 - outQ * .9;
    const sc = .92 + .08 * inQ; X.translate(cx + cw / 2, cy + ch / 2); X.scale(sc, sc); X.rotate((1 - inQ) * .08); X.translate(-(cx + cw / 2), -(cy + ch / 2));
    pShadow('rgba(0,0,0,.28)', 50, 24); X.fillStyle = '#111'; pRR(cx, cy, cw, ch, 26); X.fill(); pNoShadow();
    p2StyleCard(p2StyleKey(items[i]), cx, cy, cw, ch, t);
    X.restore();
    // style name under the card
    const q = PE.expo(pp(lt, .15, .55)); X.globalAlpha = q * (1 - outQ); X.textAlign = 'center'; X.textBaseline = 'alphabetic';
    pFit(items[i], 54, PF.tight, 800, 520, true); X.fillStyle = '#121212'; X.fillText(items[i], cx + cw / 2, cy + ch + 90 + (1 - q) * 20); X.globalAlpha = 1;
  }
  pGrain(.02);
}

/* ================= 8. Sports desk: stats on top, you talking below (football commentary) ================= */
// a crest: a round badge with the team's short name
function p2Crest(cx, cy, r, name, col) {
  X.save(); pShadow('rgba(0,0,0,.4)', 20, 6); const g = X.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, col); g.addColorStop(1, '#0b0f1a');
  X.fillStyle = g; X.beginPath(); X.arc(cx, cy, r, 0, Math.PI * 2); X.fill(); pNoShadow();
  X.strokeStyle = 'rgba(255,255,255,.8)'; X.lineWidth = r * .07; X.beginPath(); X.arc(cx, cy, r * .86, 0, Math.PI * 2); X.stroke();
  pFit(String(name || '').toUpperCase().slice(0, 3), r * .7, P2.cond, 900, r * 1.4); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(name || '').toUpperCase().slice(0, 3), cx, cy + 2); X.restore();
}
const P2_TEAM = ['#d4202a', '#1c4fb4', '#c7102e', '#8a1538', '#1b6fd6', '#f2b705', '#0a7a3b'];
// one caption word at the seam between the panel and the video
function p2SeamWord(text, t, t0, t1, y, col = '#fff', hi) {
  const [w, q] = p2Words(text, t, t0, t1); if (!w) return;
  const pop = PE.spring(Math.min(1, q * 4)); X.save(); X.translate(540, y); X.scale(.7 + .3 * pop, .7 + .3 * pop);
  pFont(96, P2.cond, 900); X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  X.scale(.86, 1); X.lineWidth = 16; X.strokeStyle = 'rgba(0,0,0,.85)'; X.strokeText(w.toUpperCase(), 0, 0); X.fillStyle = hi || col; X.fillText(w.toUpperCase(), 0, 0); X.restore();
}
function proSports(L, t, src) {
  const acc = L.accent || '#f2c230';
  const top = 960;
  // you, talking, in the bottom half
  p2Vid(L, src, 0, top, 1080, 1920 - top, 0, { fy: .25, ph1: '#4a2c7a', ph2: '#1b1030' });
  const sh = X.createLinearGradient(0, top, 0, top + 160); sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = sh; X.fillRect(0, top, 1080, 160);
  // the stats panel
  X.save(); X.beginPath(); X.rect(0, 0, 1080, top); X.clip();
  const bg = X.createLinearGradient(0, 0, 0, top); bg.addColorStop(0, '#0d1b3d'); bg.addColorStop(1, '#060a16'); X.fillStyle = bg; X.fillRect(0, 0, 1080, top);
  X.save(); X.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const x = 140 + k * 270 + Math.sin(t * .5 + k) * 30, g = X.createLinearGradient(0, 0, 0, top); g.addColorStop(0, 'rgba(120,170,255,.16)'); g.addColorStop(1, 'rgba(120,170,255,0)'); X.fillStyle = g; X.beginPath(); X.moveTo(x - 20, 0); X.lineTo(x + 20, 0); X.lineTo(x + 160, top); X.lineTo(x - 160, top); X.closePath(); X.fill(); } X.restore();
  const P1 = 4.2, P2e = 8.2;
  const head = t < P1 ? (L.title || 'Northbank are top') : t < P2e ? ((L.home || 'Home') + '   ' + (L.score || '2-1').replace('-', ' – ') + '   ' + (L.away || 'Away')) : (L.title3 || 'This won\'t last');
  const sec = t < P1 ? (L.league || 'PREMIER LEAGUE') : t < P2e ? 'FULL TIME' : 'HOT TAKE';
  const hp = PE.expo(pp(t % 100 < P1 ? t : t < P2e ? t - P1 : t - P2e, 0, .5));
  X.globalAlpha = hp; pFont(30, PF.sans, 800); pTrack(3); X.fillStyle = acc; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(sec, 50, 82); pTrack(0);
  p2Cond(head, 50, 160, 86, '#fff', 'left', .8); X.globalAlpha = 1;
  if (t < P1) {
    // league table: rows slide in, the top row gets the gold frame and a note
    const rows = (L.rows || []).map(s => String(s).split('|').map(x => x.trim())).slice(0, 6);
    const x0 = 40, w = 1000, y0 = 230, rh = 104;
    pFont(24, PF.sans, 700); X.fillStyle = 'rgba(255,255,255,.55)'; X.textAlign = 'left'; X.fillText('NO.', x0 + 24, y0 + 30); X.fillText('TEAM', x0 + 130, y0 + 30); X.textAlign = 'right'; X.fillText('P', x0 + w - 170, y0 + 30); X.fillText('PTS', x0 + w - 40, y0 + 30);
    rows.forEach((r, k) => {
      const q = PE.expo(pp(t, .25 + k * .12, .85 + k * .12)), y = y0 + 52 + k * (rh + 12);
      X.save(); X.globalAlpha = q; X.translate((1 - q) * -120, 0);
      const g = X.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, P2_TEAM[k % P2_TEAM.length]); g.addColorStop(.55, 'rgba(20,28,52,.95)'); g.addColorStop(1, 'rgba(14,20,40,.95)');
      X.fillStyle = g; pRR(x0, y, w, rh, 16); X.fill();
      pFont(40, PF.tight, 800); X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(String(k + 1), x0 + 30, y + rh / 2);
      X.beginPath(); X.arc(x0 + 120, y + rh / 2, 22, 0, Math.PI * 2); X.fillStyle = 'rgba(255,255,255,.9)'; X.fill();
      pFit((r[0] || '').toUpperCase(), 40, P2.cond, 900, 460); X.fillStyle = '#fff'; X.fillText((r[0] || '').toUpperCase(), x0 + 160, y + rh / 2 + 2);
      pFont(40, PF.tight, 700); X.textAlign = 'right'; X.fillText(r[1] || '', x0 + w - 170, y + rh / 2); pFont(44, PF.tight, 900); X.fillText(r[2] || '', x0 + w - 40, y + rh / 2);
      X.restore();
      if (k === 0) { const f = PE.expo(pp(t, 1.5, 1.9)); if (f > 0) { X.save(); X.globalAlpha = f; X.strokeStyle = acc; X.lineWidth = 6; pShadow(acc, 24); pRR(x0 - 4, y - 4, w + 8, rh + 8, 18); X.stroke(); X.restore(); } }
    });
    const nq = PE.spring(pp(t, 2.1, 2.9)); if (nq > 0) { X.save(); X.translate(540, 212); X.scale(nq, nq); p2Pill(L.note || 'Northbank: 6 points clear', 0, 0, 40, '#fff', '#0d1b3d', { r: 14, shadow: true }); X.restore(); }
  } else if (t < P2e) {
    // scoreboard: crests fly in, the score drops, scorers fade under each side
    const lt = t - P1, [hs, as] = String(L.score || '2-1').split(/[-:–]/).map(s => s.trim());
    const cq = PE.expo(pp(lt, .1, .8));
    X.save(); pShadow('rgba(0,0,0,.45)', 40, 16); X.fillStyle = 'rgba(255,255,255,.06)'; pRR(50, 250, 980, 640, 36); X.fill(); pNoShadow(); X.strokeStyle = 'rgba(255,255,255,.14)'; X.lineWidth = 2; X.stroke(); X.restore();
    p2Crest(230 - (1 - cq) * 300, 470, 120, L.home || 'HOME', P2_TEAM[1]); p2Crest(850 + (1 - cq) * 300, 470, 120, L.away || 'AWAY', P2_TEAM[0]);
    const sq = PE.spring(pp(lt, .6, 1.4)); X.save(); X.translate(540, 470); X.scale(sq, sq); pFont(190, PF.tight, 900); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#fff'; X.fillText((hs || '0') + ' – ' + (as || '0'), 0, 8); X.restore();
    const sc = (L.scorers || []).map(String).slice(0, 6); pFont(30, PF.sans, 600); X.textBaseline = 'alphabetic';
    sc.forEach((s, k) => { const q = PE.expo(pp(lt, 1.3 + k * .15, 1.8 + k * .15)); X.globalAlpha = q; const [who, side] = s.startsWith('>') ? [s.slice(1).trim(), 1] : [s, 0]; X.textAlign = side ? 'right' : 'left'; X.fillStyle = 'rgba(255,255,255,.85)'; X.fillText('⚽ ' + who, side ? 990 : 90, 680 + Math.floor(k / 1) * 46); }); X.globalAlpha = 1;
  } else {
    // hot take: a photo with two labels popping on it
    const lt = t - P2e, z = 1.04 + lt * .02;
    p2Vid(L, src, 40, 220, 1000, 700, 26, { z, fy: .25, ph1: '#2b4a7a', ph2: '#0b1428' });
    const q1 = PE.spring(pp(lt, .4, 1.1)), q2 = PE.spring(pp(lt, 1.1, 1.8));
    if (q1 > 0) { X.save(); X.translate(80, 760); X.scale(q1, q1); p2Pill(L.take1 || 'I\'ve got a hot take...', 0, 0, 40, '#fff', '#111', { align: 'left', r: 12, shadow: true }); X.restore(); }
    if (q2 > 0) { X.save(); X.translate(80, 850); X.scale(q2, q2); p2Pill(L.take2 || 'They won\'t finish top four', 0, 0, 40, '#3a8ee8', '#fff', { align: 'left', r: 12, shadow: true }); X.restore(); }
  }
  X.restore();
  p2SeamWord(L.caption, t, .2, 12, top + 10, '#fff');
  pGrain(.03);
}

/* ================= 9. Tech desk: neon tutorial cards on top, you below ================= */
function p2Wave(x, y, w, h, t, col, n = 48, seed = 0) {
  X.fillStyle = col; const bw = w / n;
  for (let k = 0; k < n; k++) { const e = Math.sin(k * .45 + t * 6 + seed) * .5 + .5, f = Math.sin(k * .13 + t * 2.3) * .5 + .5, a = .12 + .88 * e * f * (1 - Math.abs(k / n - .5) * 1.2); X.fillRect(x + k * bw + bw * .2, y - h * a / 2, bw * .6, h * a); }
}
function proTechDesk(L, t, src) {
  const acc = L.accent || '#2fe6ff', red = '#ff3d5a', green = '#2fe07a', top = 900;
  p2Vid(L, src, 0, top, 1080, 1920 - top, 0, { fy: .22, ph1: '#3b4766', ph2: '#121624' });
  X.save(); X.beginPath(); X.rect(0, 0, 1080, top); X.clip();
  X.fillStyle = '#06080d'; X.fillRect(0, 0, 1080, top);
  X.strokeStyle = 'rgba(47,230,255,.07)'; X.lineWidth = 2; for (let x = 0; x <= 1080; x += 60) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, top); X.stroke(); } for (let y = 0; y <= top; y += 60) { X.beginPath(); X.moveTo(0, y); X.lineTo(1080, y); X.stroke(); }
  const glow = X.createRadialGradient(540, 420, 20, 540, 420, 600); glow.addColorStop(0, 'rgba(47,230,255,.10)'); glow.addColorStop(1, 'rgba(47,230,255,0)'); X.fillStyle = glow; X.fillRect(0, 0, 1080, top);
  const seg = [0, 2.4, 5.4, 8.4, 11.4, 14], si = seg.findIndex((s, k) => t >= s && t < seg[k + 1]), s = si < 0 ? 4 : si, lt = t - seg[s];
  const inQ = PE.expo(pp(lt, 0, .5)), outQ = s < 4 ? PE.inn(pp(lt, seg[s + 1] - seg[s] - .3, seg[s + 1] - seg[s])) : 0;
  X.save(); X.globalAlpha = inQ * (1 - outQ); X.translate(0, (1 - inQ) * 60 - outQ * 40);
  const neonBox = (x, y, w, h, col) => { X.save(); pShadow(col, 30); X.strokeStyle = col; X.lineWidth = 4; pRR(x, y, w, h, 22); X.stroke(); X.restore(); X.fillStyle = 'rgba(10,16,24,.85)'; pRR(x, y, w, h, 22); X.fill(); X.strokeStyle = col; X.lineWidth = 3; pRR(x, y, w, h, 22); X.stroke(); };
  X.textBaseline = 'alphabetic';
  if (s === 0) {
    const q = PE.spring(pp(lt, .1, .9)); X.save(); X.translate(540, 420); X.scale(q, q); X.rotate(-.03);
    const hook = String(L.hook || 'Free voice tool?'); pFont(84, PF.tight, 900); const hw = Math.min(940, pTW(hook) + 90);
    X.fillStyle = red; pShadow('rgba(255,61,90,.6)', 40); pRR(-hw / 2, -90, hw, 180, 30); X.fill(); pNoShadow();
    pFit(hook, 84, PF.tight, 900, hw - 70); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(hook, 0, 4); X.restore();
  } else if (s === 1) {
    neonBox(90, 160, 900, 600, acc);
    pFont(28, PF.mono, 700); pTrack(4); X.fillStyle = acc; X.textAlign = 'left'; X.fillText(L.promptLabel || 'VOICE DESIGN PROMPT', 140, 225); pTrack(0);
    X.strokeStyle = 'rgba(47,230,255,.55)'; X.lineWidth = 3; pRR(140, 260, 800, 130, 16); X.stroke();
    const pr = String(L.prompt || '"Deep, warm movie-trailer narrator"'), nch = Math.floor(pp(lt, .3, 1.8) * pr.length);
    pFit(pr, 40, PF.sans, 600, 740); X.fillStyle = '#fff'; X.fillText(pr.slice(0, nch) + ((t * 2) % 1 < .5 ? '|' : ''), 170, 340);
    p2Wave(160, 540, 760, 180, t, acc, 52);
    pFont(26, PF.mono, 700); pTrack(3); X.fillStyle = 'rgba(47,230,255,.8)'; X.fillText(L.output || 'OUTPUT: CUSTOM VOICE', 140, 720); pTrack(0);
  } else if (s === 2) {
    const card = (x, ok, title, text, q) => {
      X.save(); X.translate(0, (1 - q) * 80); X.globalAlpha *= q; const col = ok ? green : red; neonBox(x, 200, 430, 520, col);
      X.beginPath(); X.arc(x + 80, 290, 44, 0, Math.PI * 2); X.fillStyle = col; X.fill(); X.strokeStyle = '#06080d'; X.lineWidth = 9; X.lineCap = 'round'; X.beginPath();
      if (ok) { X.moveTo(x + 58, 290); X.lineTo(x + 75, 308); X.lineTo(x + 104, 272); } else { X.moveTo(x + 64, 274); X.lineTo(x + 96, 306); X.moveTo(x + 96, 274); X.lineTo(x + 64, 306); } X.stroke();
      pFit(title, 60, PF.tight, 900, 360); X.fillStyle = col; X.textAlign = 'left'; X.fillText(title, x + 40, 420);
      pFont(38, PF.sans, 500); X.fillStyle = '#e8eef5'; p2Wrap(text, x + 40, 490, 360, 50); X.restore();
    };
    card(70, false, L.badTitle || 'Browser', L.badText || 'can\'t touch your files', PE.expo(pp(lt, .05, .6)));
    card(580, true, L.goodTitle || 'Desktop app', L.goodText || 'works right on your computer', PE.expo(pp(lt, .7, 1.3)));
  } else if (s === 3) {
    neonBox(70, 150, 940, 380, acc);
    const tot = parseFloat(String(L.ring || '21').replace(/[^0-9.]/g, '')) || 21, pr = PE.out(pp(lt, .2, 2.4)), cur = Math.round(tot * pr);
    X.save(); X.lineCap = 'round'; X.strokeStyle = 'rgba(47,230,255,.18)'; X.lineWidth = 18; X.beginPath(); X.arc(250, 340, 120, 0, Math.PI * 2); X.stroke();
    pShadow(acc, 20); X.strokeStyle = acc; X.beginPath(); X.arc(250, 340, 120, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); X.stroke(); X.restore();
    pFont(76, PF.tight, 800); X.fillStyle = '#fff'; X.textAlign = 'center'; X.fillText('0:' + String(cur).padStart(2, '0'), 250, 360);
    pFont(22, PF.mono, 700); pTrack(3); X.fillStyle = acc; X.fillText((L.ringLabel || 'audio sample').toUpperCase(), 250, 410); pTrack(0);
    X.textAlign = 'left'; pFont(26, PF.mono, 700); pTrack(3); X.fillText('YOUR SAMPLE', 430, 240); pTrack(0); p2Wave(430, 310, 520, 90, t * .7, 'rgba(230,240,255,.85)', 40, 2);
    pFont(26, PF.mono, 700); pTrack(3); X.fillStyle = acc; X.fillText('RESULT', 430, 410); pTrack(0); p2Wave(430, 460, 520 * pr, 50, t, acc, Math.max(4, Math.round(40 * pr)), 5);
    (L.checks || []).map(String).slice(0, 3).forEach((c, k) => {
      const q = PE.expo(pp(lt, 1 + k * .35, 1.5 + k * .35)), y = 590 + k * 100; X.globalAlpha = inQ * (1 - outQ) * q;
      X.fillStyle = 'rgba(20,28,40,.92)'; pRR(70, y, 940, 82, 18); X.fill(); X.strokeStyle = 'rgba(255,255,255,.12)'; X.lineWidth = 2; X.stroke();
      X.strokeStyle = q > .95 ? green : 'rgba(255,255,255,.4)'; X.lineWidth = 4; X.beginPath(); X.arc(120, y + 41, 18, 0, Math.PI * 2); X.stroke();
      pFont(36, PF.sans, 600); X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(c, 160, y + 42); X.textBaseline = 'alphabetic';
    });
  } else {
    const q = PE.spring(pp(lt, 0, .9)); X.save(); X.translate(540, 420); X.scale(q, q);
    const name = String(L.folder || 'AI Editor'); pFont(80, PF.tight, 800); const nw = pTW(name) + 230;
    neonBox(-nw / 2, -95, nw, 190, '#ff6b81');
    X.fillStyle = acc; X.beginPath(); X.moveTo(-nw / 2 + 50, -40); X.lineTo(-nw / 2 + 95, -40); X.lineTo(-nw / 2 + 110, -24); X.lineTo(-nw / 2 + 160, -24); X.lineTo(-nw / 2 + 160, 45); X.lineTo(-nw / 2 + 50, 45); X.closePath(); X.fill();
    X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(name, -nw / 2 + 190, 4); X.restore();
    const tq = PE.expo(pp(lt, .7, 1.2)); X.globalAlpha = inQ * tq; p2Pill((L.tag || 'runs on your computer').toUpperCase(), 540, 600, 32, 'rgba(47,230,255,.12)', acc, { fam: PF.mono, stroke: acc, r: 14 });
  }
  X.restore();
  X.restore();
  // captions at the seam: one short line at a time, last word lit up
  const caps = (L.caps || []).map(String).filter(Boolean); if (caps.length) {
    const [ci, cl] = p2Step(t, caps.length, 14 / caps.length), words = caps[ci].toUpperCase().split(/\s+/), last = words.pop() || '', first = words.join(' ');
    const q = PE.expo(pp(cl, 0, .25)); X.save(); X.globalAlpha = q; X.translate(540, top - 30 + (1 - q) * 20);
    const sz = 78, wA = first ? p2CondW(first + ' ', sz, .8) : 0, wB = p2CondW(last, sz, .8), sx0 = -(wA + wB) / 2;
    X.lineJoin = 'round'; X.save(); X.scale(.8, 1); pFont(sz, P2.cond, 900); X.textAlign = 'left'; X.textBaseline = 'middle'; X.lineWidth = 14; X.strokeStyle = '#000';
    if (first) { X.strokeText(first + ' ', sx0 / .8, 0); X.fillStyle = '#fff'; X.fillText(first + ' ', sx0 / .8, 0); }
    X.strokeText(last, (sx0 + wA) / .8, 0); X.fillStyle = acc; X.fillText(last, (sx0 + wA) / .8, 0); X.restore(); X.restore();
  }
  pGrain(.025);
}

/* ================= 10. Brand story: white editorial, money, badges and selection boxes ================= */
function p2Bill(x, y, w, rot, a) {
  X.save(); X.translate(x, y); X.rotate(rot); X.globalAlpha *= a; const h = w * .43;
  X.fillStyle = '#e9ece4'; pShadow('rgba(0,0,0,.2)', 14, 6); X.fillRect(-w / 2, -h / 2, w, h); pNoShadow();
  X.strokeStyle = '#6f7d69'; X.lineWidth = Math.max(1, w * .02); X.strokeRect(-w / 2 + w * .04, -h / 2 + h * .08, w * .92, h * .84);
  X.fillStyle = '#9aa591'; X.beginPath(); X.ellipse(0, 0, w * .14, h * .3, 0, 0, Math.PI * 2); X.fill();
  pFont(h * .3, PF.serif, ''); X.fillStyle = '#56624f'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('100', -w * .36, -h * .22); X.fillText('100', w * .36, h * .22); X.restore();
}
function p2Coin(x, y, r, rot) {
  X.save(); X.translate(x, y); X.rotate(rot); pShadow('rgba(0,0,0,.3)', 26, 10);
  const g = X.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#f4f4f4'); g.addColorStop(.6, '#b9b9b9'); g.addColorStop(1, '#7c7c7c');
  X.fillStyle = g; X.beginPath(); X.arc(0, 0, r, 0, Math.PI * 2); X.fill(); pNoShadow();
  X.strokeStyle = 'rgba(80,80,80,.6)'; X.lineWidth = r * .04; X.beginPath(); X.arc(0, 0, r * .84, 0, Math.PI * 2); X.stroke();
  X.fillStyle = 'rgba(90,90,90,.45)'; X.beginPath(); X.ellipse(0, r * .05, r * .32, r * .42, 0, 0, Math.PI * 2); X.fill();
  pFont(r * .16, PF.serif, ''); X.fillStyle = 'rgba(70,70,70,.8)'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('LIBERTY', 0, -r * .62); X.restore();
}
function p2Blob(cx, cy, r, rot, t) {
  X.save(); X.translate(cx, cy); X.rotate(rot); X.fillStyle = '#0b0b0b'; X.beginPath();
  for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2, rr = r * (1 + .16 * Math.sin(a * 3 + t * 1.6) + .1 * Math.cos(a * 5 - t)) * (a > Math.PI * .8 && a < Math.PI * 1.2 ? 1.5 : 1); X.lineTo(Math.cos(a) * rr * 1.6, Math.sin(a) * rr * .8); }
  X.closePath(); X.fill(); X.restore();
}
function p2SelBox(x, y, w, h, q) {
  X.save(); X.globalAlpha *= q; X.setLineDash([10, 8]); X.strokeStyle = '#111'; X.lineWidth = 3; X.strokeRect(x, y, w, h); X.setLineDash([]);
  X.fillStyle = '#111'; [[x, y], [x + w, y], [x, y + h], [x + w, y + h], [x + w / 2, y], [x + w / 2, y + h]].forEach(([a, b]) => X.fillRect(a - 7, b - 7, 14, 14)); X.restore();
}
function proBrand(L, t, src) {
  const acc = L.accent || '#111111';
  X.fillStyle = '#fbfbfa'; X.fillRect(0, 0, 1080, 1920);
  const pairs = pLines(L).map(pPair), n = Math.max(1, pairs.length), per = 2.4, [i, lt] = p2Step(t, n, per), [small, big] = pairs[i] || ['', ''];
  const kind = i % 5, inQ = PE.expo(pp(lt, 0, .55)), outQ = i < n - 1 ? PE.inn(pp(lt, per - .25, per)) : 0, img = pSrc(L, src);
  X.save(); X.globalAlpha = 1 - outQ;
  // the picture of the thing the story is about: their photo in a circle, or a drawn can
  const badge = (cx, cy, r, q) => {
    X.save(); X.translate(cx, cy); X.scale(q, q);
    X.save(); pShadow('rgba(0,0,0,.18)', 40, 16); X.fillStyle = '#fff'; X.beginPath(); X.arc(0, 0, r, 0, Math.PI * 2); X.fill(); X.restore();
    X.save(); X.beginPath(); X.arc(0, 0, r * .92, 0, Math.PI * 2); X.clip();
    if (img) pCover(img, -r, -r, r * 2, r * 2, 1, .3); else { X.fillStyle = '#eceae6'; X.fillRect(-r, -r, r * 2, r * 2); X.fillStyle = '#151515'; pRR(-r * .28, -r * .62, r * .56, r * 1.24, r * .08); X.fill(); X.fillStyle = '#fff'; pFont(r * .13, PF.tight, 900); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.brandName || 'BRAND').toUpperCase().slice(0, 8), 0, -r * .1); }
    X.restore();
    X.save(); X.rotate(t * .4); X.setLineDash([6, 12]); X.strokeStyle = '#222'; X.lineWidth = 3; X.beginPath(); X.arc(0, 0, r * 1.14, 0, Math.PI * 2); X.stroke(); X.restore(); X.restore();
  };
  const words = (y, q) => {
    X.textAlign = 'center'; X.textBaseline = 'alphabetic';
    if (small) { pFont(68, PF.serif, '', true); X.globalAlpha = (1 - outQ) * q; X.fillStyle = '#222'; X.fillText(small, 540, y - 150 + (1 - q) * 30); }
    const bs = pFit(big, 170, PF.tight, 900, 960); pTrack(-6); const bq = PE.expo(pp(lt, .2, .8)); X.globalAlpha = (1 - outQ) * bq;
    pBlurText(big, 540, y + (1 - bq) * 60, 0, (1 - bq) * 40, acc); pTrack(0); X.globalAlpha = 1 - outQ; return bs;
  };
  if (kind === 0) { badge(540, 1060, 250, PE.spring(pp(lt, .1, .9))); words(640, inQ); }
  else if (kind === 1) {
    for (let k = 0; k < 16; k++) { const a = rnd(k * 9) * Math.PI * 2, sp = 300 + rnd(k * 3) * 700, d = PE.out(pp(lt, .2 + rnd(k) * .3, 2.4)); p2Bill(540 + Math.cos(a) * sp * d, 1150 + Math.sin(a) * sp * d * .8 - d * 200, 170 + rnd(k + 4) * 90, a + d * 3 * (rnd(k + 7) - .5), Math.min(1, d * 4)); }
    X.save(); X.translate(540, 1200); const bq = PE.spring(pp(lt, 0, .7)); X.scale(bq, bq); X.fillStyle = '#1b1b1b'; pRR(-200, -110, 400, 230, 22); X.fill(); X.fillStyle = '#3a3a3a'; X.fillRect(-200, -30, 400, 14); X.strokeStyle = '#1b1b1b'; X.lineWidth = 18; X.beginPath(); X.arc(0, -120, 60, Math.PI, 0); X.stroke(); X.restore();
    words(520, inQ);
  } else if (kind === 2) {
    p2Bill(540 + (1 - inQ) * 900, 1350, 1100, -.35, 1);
    const num = String(L.amount || '1 billion dollar'), m = num.match(/[\d.,]+/), v = m ? parseFloat(m[0].replace(/,/g, '')) : 0, cur = v * PE.out(pp(lt, .1, 1.6));
    const shownN = m ? num.replace(m[0], (v % 1 ? cur.toFixed(1) : Math.round(cur).toLocaleString())) : num;
    pFit(shownN, 120, PF.tight, 900, 960); X.fillStyle = acc; X.textAlign = 'center'; X.globalAlpha = (1 - outQ) * inQ; X.fillText(shownN, 540, 760);
    words(1000, inQ);
  } else if (kind === 3) {
    const cq = PE.expo(pp(lt, 0, .9)); p2Coin(240 - (1 - cq) * 400, 420, 230, t * .3); p2Coin(860 + (1 - cq) * 400, 1560, 250, -t * .25);
    X.strokeStyle = '#222'; X.lineWidth = 2.5; X.beginPath(); X.moveTo(-20, 700); X.bezierCurveTo(300, 560 + (1 - cq) * 200, 700, 600, 1100, 420); X.stroke(); X.beginPath(); X.moveTo(-20, 1380); X.bezierCurveTo(400, 1300, 760, 1520 - (1 - cq) * 200, 1100, 1260); X.stroke();
    words(1040, inQ);
    pFont(30, PF.sans, 500); X.fillStyle = '#444'; X.textAlign = 'center'; X.globalAlpha = (1 - outQ) * PE.expo(pp(lt, .7, 1.2)); p2Wrap(L.note || 'A short line that explains the idea in one breath, small and quiet under the big word.', 540, 1150, 780, 40, 'center');
  } else {
    const bq = PE.out(pp(lt, 0, 1.2)); p2Blob(1080 - bq * 180, 160, 170, .8, t); p2Blob(bq * 170, 1800, 190, -2.3, t + 2); p2Blob(1080 + 60 - bq * 120, 1660, 120, 2.4, t + 4);
    X.textAlign = 'center'; X.textBaseline = 'alphabetic';
    if (small) { pFont(58, PF.serif, '', true); const sw = pTW(small) + 60; X.fillStyle = '#222'; X.globalAlpha = (1 - outQ) * inQ; X.fillText(small, 540, 820); p2SelBox(540 - sw / 2, 760, sw, 84, inQ); }
    const bq2 = PE.expo(pp(lt, .3, .9)); pFit(big, 160, PF.tight, 900, 900); pTrack(-5); const bw = pTW(big) + 80; X.globalAlpha = (1 - outQ) * bq2; X.fillStyle = acc; X.fillText(big, 540, 1030); pTrack(0); p2SelBox(540 - bw / 2, 900, bw, 170, bq2);
  }
  X.restore();
  pGrain(.02);
}

/* ================= 11. Minimal poster: big colour circle, black and white photo, mixed-weight words ================= */
function proPoster(L, t, src) {
  const acc = L.accent || '#e3262f', img = pSrc(L, src);
  const pairs = pLines(L).map(pPair), n = Math.max(1, pairs.length), per = 2.6, [i, lt] = p2Step(t, n, per), [light, heavy] = pairs[i] || ['', ''];
  const kind = i % 4, inQ = PE.expo(pp(lt, 0, .6)), outQ = i < n - 1 ? PE.inn(pp(lt, per - .25, per)) : 0;
  const dark = kind === 2;
  X.fillStyle = dark ? '#060606' : '#ececea'; X.fillRect(0, 0, 1080, 1920);
  X.save(); X.globalAlpha = 1 - outQ * .85;
  const mixed = (x, y, align, lc, hc, q) => {
    X.textAlign = align; X.textBaseline = 'alphabetic';
    pFont(70, PF.sans, 300); pTrack(-2); X.globalAlpha = (1 - outQ) * q; X.fillStyle = lc; if (light) X.fillText(light, x, y - 120 + (1 - q) * 20);
    const hq = PE.expo(pp(lt, .25, .85)); pFit(heavy, 150, PF.tight, 900, 960); pTrack(-6); X.globalAlpha = (1 - outQ) * hq;
    pBlurText(heavy, x, y + (1 - hq) * 50, 0, (1 - hq) * 40, hc); pTrack(0); X.globalAlpha = 1 - outQ;
  };
  const labels = (col) => { pFont(22, PF.mono, 600); X.fillStyle = col; X.textAlign = 'left'; X.fillText(L.tag || 'ARCH / VOL 01', 50, 1080); X.textAlign = 'right'; X.fillText('— ' + String(i + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'), 1030, 120); };
  if (kind === 0) {
    const cq = PE.out(pp(lt, 0, .9)); X.fillStyle = acc; X.beginPath(); X.arc(360, 1180, 400 * cq, 0, Math.PI * 2); X.fill();
    X.save(); X.setLineDash([4, 14]); X.strokeStyle = acc; X.lineWidth = 4; X.beginPath(); X.arc(360, 1180, 470, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cq); X.stroke(); X.restore();
    if (img) { X.save(); X.globalAlpha = (1 - outQ) * PE.expo(pp(lt, .2, .8)); pFadeImg(img, 260, 760, 820, 1160, .25, true); X.restore(); } else pSilhouette(640, 1920, 1.6, '#1a1a1a');
    mixed(1020, 520, 'right', '#111', '#111', inQ); labels('#333');
  } else if (kind === 1) {
    X.fillStyle = acc; X.fillRect(0, 0, 1080, 1920);
    const q1 = PE.spring(pp(lt, 0, .7)), q2 = PE.spring(pp(lt, .5, 1.2));
    X.save(); X.translate(540, 360); X.scale(q1, q1); X.fillStyle = '#0b0b0b'; pShadow('rgba(0,0,0,.35)', 30, 12); pRR(-300, -90, 600, 180, 10); X.fill(); pNoShadow();
    pFit(light || heavy, 80, PF.sans, 500, 520); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(light || heavy, 0, 4); X.restore();
    if (img) p2Vid(L, src, 390, 480, 300, 900, 150, { mono: .3 }); else { X.fillStyle = 'rgba(0,0,0,.25)'; pRR(390, 480, 300, 900, 150); X.fill(); }
    X.save(); X.translate(540, 1500); X.scale(q2, q2); X.fillStyle = '#fff'; pShadow('rgba(0,0,0,.3)', 30, 12); pRR(-320, -110, 640, 220, 10); X.fill(); pNoShadow();
    pFit(heavy, 92, PF.sans, 600, 560); X.fillStyle = '#0b0b0b'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(heavy, 0, 4); X.restore();
  } else if (kind === 2) {
    const bg = String(L.bg || 'MOMENTUM').toLowerCase(); pFont(420, PF.tight, 900); pTrack(-14); X.textBaseline = 'alphabetic';
    const bw = pTW(bg), off = -((t * 90) % (bw + 120)); X.fillStyle = 'rgba(255,255,255,.12)'; for (let k = 0; k < 3; k++) X.fillText(bg, off + k * (bw + 120), 1500); X.strokeStyle = 'rgba(255,255,255,.16)'; X.lineWidth = 3; for (let k = 0; k < 3; k++) X.strokeText(bg, -off - 600 + k * (bw + 120), 1860); pTrack(0);
    if (img) { X.save(); X.globalAlpha = (1 - outQ) * PE.expo(pp(lt, .1, .8)); pFadeImg(img, 300, 700, 900, 1220, .25, true); X.restore(); } else { const g = X.createRadialGradient(780, 1700, 40, 780, 1700, 700); g.addColorStop(0, '#5c6370'); g.addColorStop(1, '#060606'); X.fillStyle = g; X.beginPath(); X.arc(780, 1800, 640, 0, Math.PI * 2); X.fill(); }
    mixed(80, 700, 'left', '#f2f2f2', '#9a9a9a', inQ);
    X.globalAlpha = 1 - outQ; pFont(150, PF.tight, 900); pTrack(-6); X.textAlign = 'left'; const hq = PE.expo(pp(lt, .25, .85)), part = Math.ceil(heavy.length * .45); X.globalAlpha = (1 - outQ) * hq; X.fillStyle = '#fff'; pFit(heavy, 150, PF.tight, 900, 960); X.fillText(heavy.slice(0, part), 80, 700 + (1 - hq) * 50); pTrack(0);
    labels('rgba(255,255,255,.55)');
  } else {
    X.fillStyle = '#f7f7f5'; X.fillRect(0, 0, 1080, 1920);
    const sq = PE.out(pp(lt, 0, 1)); X.fillStyle = L.accent2 || '#f4a93a'; X.beginPath(); X.arc(540, 1200, 360 * sq, 0, Math.PI * 2); X.fill();
    X.fillStyle = acc; X.beginPath(); X.moveTo(0, 1460); X.bezierCurveTo(300, 1360, 780, 1360, 1080, 1460); X.lineTo(1080, 1920); X.lineTo(0, 1920); X.closePath(); X.fill();
    const rq = PE.out(pp(lt, .4, 1.6)); X.save(); X.beginPath(); X.rect(0, 1920 - rq * 560, 1080, 560); X.clip();
    X.strokeStyle = '#111'; X.lineWidth = 70; X.lineCap = 'butt'; X.beginPath(); X.moveTo(560, 1440); X.bezierCurveTo(760, 1540, 380, 1660, 520, 1940); X.stroke(); X.restore();
    const gq = PE.spring(pp(lt, 1, 1.6)); X.save(); X.translate(330, 1500); X.scale(gq, gq); X.fillStyle = '#ddd'; X.fillRect(-4, 0, 8, 140); X.rotate(-.12); X.fillStyle = '#ffd400'; X.fillRect(-90, -50, 200, 60); pFont(16, PF.sans, 700); X.fillStyle = '#111'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(L.sign || 'enjoy the ride', 10, -20); X.restore();
    mixed(540, 620, 'center', '#1a1a1a', acc, inQ);
  }
  X.restore();
  pGrain(.03);
}

/* ================= 12. Documentary: bank note, name reveal, a giant glowing number ================= */
function proDocu(L, t, src) {
  const acc = L.accent || '#2bd96b', img = pSrc(L, src);
  X.fillStyle = '#050505'; X.fillRect(0, 0, 1080, 1920);
  const A = 3, B = 6.6, C = 10.2;
  if (t < A) {
    // a bank note slides in; your photo is revealed through a growing circle
    X.fillStyle = '#e9e9e6'; X.fillRect(0, 560, 1080, 800);
    const q = PE.expo(pp(t, 0, .9)); X.save(); X.translate(540 - (1 - q) * 900, 960); X.rotate(-.04 * (1 - q));
    pShadow('rgba(0,0,0,.35)', 40, 18); X.fillStyle = '#d9dfcf'; X.fillRect(-470, -230, 940, 460); pNoShadow();
    X.strokeStyle = '#7b8a6c'; X.lineWidth = 4; X.strokeRect(-450, -210, 900, 420); X.setLineDash([3, 6]); X.strokeRect(-430, -190, 860, 380); X.setLineDash([]);
    pFont(80, PF.tight, 900); X.fillStyle = '#58654c'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(L.note || '2000', -420, -110);
    X.fillStyle = '#b3bda6'; for (let k = 0; k < 7; k++) X.fillRect(-420, -60 + k * 30, 260 - k * 20, 10);
    X.save(); X.beginPath(); X.rect(-120, -200, 540, 400); X.clip(); p2Vid(L, src, -120, -200, 540, 400, 0, { mono: .3 }); X.restore();
    X.restore();
    const cr = PE.inn(pp(t, 1.6, A)) * 1600; X.fillStyle = '#050505'; X.beginPath(); X.arc(1000, 1300, cr, 0, Math.PI * 2); X.fill();
  } else if (t < B) {
    // name types in on a pale wall, with a short bio underneath
    const lt = t - A, g = X.createLinearGradient(0, 560, 1080, 1360); g.addColorStop(0, '#f1f1ef'); g.addColorStop(1, '#bdbdbb'); X.fillStyle = g; X.fillRect(0, 560, 1080, 800);
    X.save(); X.beginPath(); X.rect(0, 560, 1080, 800); X.clip(); if (img) { pFadeImg(img, 480, 600, 620, 760, .22, true); } else pSilhouette(800, 1370, 1.05, '#1c1c1c'); X.restore();
    const name = String(L.name || 'Your Name'), nch = Math.floor(pp(lt, .2, 1.4) * name.length);
    pFit(name, 96, PF.tight, 900, 560); X.fillStyle = '#0a0a0a'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(name.slice(0, nch), 60, 860);
    const bq = PE.expo(pp(lt, 1.2, 1.9)); X.globalAlpha = bq; pFont(28, PF.sans, 500); X.fillStyle = '#222'; p2Wrap(L.bio || 'A short line about who this is and why the story matters.', 60, 920, 470, 38); X.globalAlpha = 1;
  } else if (t < C) {
    // the number: a giant green figure counting up, glowing behind
    const lt = t - B; X.save(); X.beginPath(); X.rect(0, 560, 1080, 800); X.clip();
    if (img) { pCover(img, 0, 560, 1080, 800, 1.06 + lt * .02, .25); pMono(0, 560, 1080, 800, .4); X.fillStyle = 'rgba(0,0,0,.55)'; X.fillRect(0, 560, 1080, 800); } else { const g = X.createRadialGradient(540, 1000, 20, 540, 1000, 600); g.addColorStop(0, '#2a2a2a'); g.addColorStop(1, '#050505'); X.fillStyle = g; X.fillRect(0, 560, 1080, 800); pSilhouette(540, 1380, 1.1, '#000'); }
    const v = parseFloat(String(L.amount || '3000000000').replace(/[^0-9.]/g, '')) || 0, cur = Math.round(v * PE.out(pp(lt, .2, 2.6)));
    const s = (L.prefix == null ? '$' : L.prefix) + cur.toLocaleString('en-US');
    X.save(); X.globalCompositeOperation = 'screen'; pFit(s, 160, PF.tight, 900, 1040); X.textAlign = 'center'; X.textBaseline = 'middle';
    pShadow(acc, 50); X.fillStyle = acc; X.globalAlpha = .9; X.fillText(s, 540 + Math.sin(lt * 8) * (1 - pp(lt, 0, 1)) * 6, 960); pNoShadow(); X.restore();
    X.restore();
  } else {
    // closing captions over your video: a small line, then a big stacked word
    const lt = t - C, pairs = pLines(L).map(pPair), n = Math.max(1, pairs.length), [i, il] = p2Step(lt, n, 1.6), [sm, bg] = pairs[i] || ['', ''];
    p2Vid(L, src, 0, 0, 1080, 1920, 0, { mono: .3, fy: .3 }); X.fillStyle = 'rgba(0,0,0,.3)'; X.fillRect(0, 0, 1080, 1920);
    const q = PE.expo(pp(il, 0, .45)); X.textAlign = 'center'; X.textBaseline = 'alphabetic';
    pFont(64, PF.sans, 500); X.globalAlpha = q; X.fillStyle = '#fff'; X.fillText(sm, 540, 1080 + (1 - q) * 20);
    const q2 = PE.expo(pp(il, .2, .7)); pFit(bg, 170, PF.tight, 900, 980); pTrack(-6); X.globalAlpha = q2 * .9; pBlurText(bg, 540, 1240 + (1 - q2) * 40, 0, (1 - q2) * 30, 'rgba(255,255,255,.55)'); pTrack(0); X.globalAlpha = 1;
  }
  pVignette(.6); pGrain(.06);
}

/* ================= 13. Talking head, clean retention edit ================= */
function proRetention(L, t, src) {
  const acc = L.accent || '#d4252f';
  const pairs = pLines(L).map(pPair), n = Math.max(1, pairs.length), per = 1.7, [i, lt] = p2Step(t, n, per), [w1, w2] = pairs[i] || ['', ''];
  const kind = [0, 1, 2, 0, 3, 4][i % 6], inQ = PE.expo(pp(lt, 0, .35));
  // your video, slowly pushing in, with a quick punch on each new line
  const punch = 1 + .05 * (1 - PE.out(pp(lt, 0, .35))) * (i % 2);
  p2Vid(L, src, 0, 0, 1080, 1920, 0, { z: (1.04 + t * .004) * punch, fy: .3, ph1: '#2e2a28', ph2: '#0c0b0a' });
  const vg = X.createLinearGradient(0, 900, 0, 1920); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); X.fillStyle = vg; X.fillRect(0, 900, 1080, 1020);
  const caption = (y, q) => {
    X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.save(); pShadow('rgba(0,0,0,.6)', 18, 4);
    if (w1) { pFit(w1, 62, PF.sans, 700, 900); X.globalAlpha = q; X.fillStyle = '#fff'; X.fillText(w1, 540 + (i % 2 ? -40 : 40), y - 70 + (1 - q) * 14); }
    if (w2) { const q2 = PE.expo(pp(lt, .12, .5)); pFit(w2, 118, PF.serif, '', 960, true); X.globalAlpha = q2; pBlurText(w2, 540 + (i % 2 ? 30 : -30), y + 40 + (1 - q2) * 30, 0, (1 - q2) * 30, acc); }
    X.restore(); X.globalAlpha = 1;
  };
  if (kind === 0) caption(1320, inQ);
  else if (kind === 1) {
    caption(1320, inQ);
    // little app pop-ups: a message and some counts
    const a = PE.spring(pp(lt, .1, .7)); X.save(); X.translate(540, 200 - (1 - a) * 200);
    X.fillStyle = 'rgba(235,235,240,.95)'; pShadow('rgba(0,0,0,.35)', 30, 10); pRR(-420, -70, 840, 140, 34); X.fill(); pNoShadow();
    X.fillStyle = '#34c759'; pRR(-390, -42, 84, 84, 20); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.ellipse(-348, 0, 26, 22, 0, 0, Math.PI * 2); X.fill();
    pFont(30, PF.sans, 700); X.fillStyle = '#111'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(L.from || 'Your editor', -280, -18); pFont(28, PF.sans, 400); X.fillStyle = '#333'; X.fillText(L.msg || 'Are you done with the video?', -280, 22); X.restore();
    const b = PE.spring(pp(lt, .35, .95)); X.save(); X.translate(250, 420); X.scale(b, b); X.fillStyle = '#ff2d55'; pRR(-200, -48, 400, 96, 30); X.fill();
    pFont(36, PF.sans, 800); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('💬 12   ♥ ' + Math.round(23 * pp(lt, .4, 1.2)) + '   👤 16', 0, 2); X.restore();
  } else if (kind === 2) {
    // a full red card cuts in with kinetic words
    X.fillStyle = acc; X.fillRect(0, 0, 1080, 1920); const g = X.createRadialGradient(540, 860, 50, 540, 960, 1100); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); X.fillStyle = g; X.fillRect(0, 0, 1080, 1920);
    X.textAlign = 'center'; X.textBaseline = 'alphabetic';
    pFit(w1 || 'how', 150, PF.tight, 800, 960); X.globalAlpha = inQ; X.fillStyle = '#fff'; X.fillText(w1, 540, 860 + (1 - inQ) * 40);
    const q2 = PE.expo(pp(lt, .2, .6)); pFit(w2, 120, PF.serif, '', 960, true); X.globalAlpha = q2; X.fillText(w2, 540 + (1 - q2) * 200, 1000);
    const q3 = PE.expo(pp(lt, .5, 1)); pFit(L.big2 || 'more', 140, PF.tight, 900, 960); X.globalAlpha = q3 * .75; pBlurText(L.big2 || 'more', 540 - (1 - q3) * 300, 1160, (1 - q3) * 80, 0, 'rgba(255,255,255,.7)'); X.globalAlpha = 1;
  } else if (kind === 3) {
    // a pale black-and-white pause with a big question
    pMono(0, 0, 1080, 1920, 0); X.fillStyle = 'rgba(255,255,255,.72)'; X.fillRect(0, 0, 1080, 1920);
    const q = PE.spring(pp(lt, 0, .6)); X.save(); X.translate(150, 560); X.scale(q, q); pFont(400, PF.tight, 900); X.fillStyle = acc; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('?', 0, 0); X.restore();
    X.textAlign = 'left'; X.textBaseline = 'alphabetic'; pFit(w2 || w1, 110, PF.tight, 800, 760); X.globalAlpha = inQ; X.fillStyle = acc; X.fillText(w2 || w1, 230, 640); X.globalAlpha = 1;
  } else {
    // a giant red word stamped at the top, words underneath
    const q = PE.expo(pp(lt, 0, .3)); X.save(); X.translate(540, 300); X.scale(1.4 - .4 * q, 1.4 - .4 * q); pFit(L.big || 'NEVER', 260, PF.tight, 900, 1040); pTrack(-8); X.textAlign = 'center'; X.textBaseline = 'middle'; X.globalAlpha = q;
    pShadow('rgba(0,0,0,.4)', 30, 10); X.fillStyle = acc; X.fillText(L.big || 'NEVER', 0, 0); pTrack(0); X.restore();
    caption(1320, inQ);
  }
  pGrain(.035);
}

/* ================= 14. Product launch, clean and minimal ================= */
function p2AppCard(x, y, w, h, kind, t, s = 1) {
  X.save(); X.translate(x, y); X.scale(s, s); X.translate(-w / 2, -h / 2);
  const cols = [['#ff6a5c', '#d23a2f'], ['#1d8c8c', '#0f5d63'], ['#10261c', '#1f4a33'], ['#6b1a1a', '#3d0d0d'], ['#f3e9a8', '#e0d27a']][kind % 5];
  pShadow('rgba(0,0,0,.25)', 40, 18); const g = X.createLinearGradient(0, 0, w, h); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); X.fillStyle = g; pRR(0, 0, w, h, w * .14); X.fill(); pNoShadow();
  X.fillStyle = 'rgba(255,255,255,.9)'; pFont(w * .1, PF.sans, 600); X.textAlign = 'left'; X.textBaseline = 'alphabetic';
  if (kind % 5 === 0) { X.fillText('Calories', w * .1, h * .2); pFont(w * .2, PF.tight, 800); X.fillText(Math.round(820 * pp(t % 6, 0, 2)) + '', w * .1, h * .55); pFont(w * .08, PF.sans, 500); X.fillText('kcal today', w * .1, h * .7); }
  else if (kind % 5 === 1) { X.fillText('Savings', w * .1, h * .2); pFont(w * .16, PF.tight, 800); X.fillText('+1,236', w * .1, h * .45); for (let k = 0; k < 6; k++) { const bh = h * .3 * (.3 + .7 * Math.abs(Math.sin(k * 1.7 + t))); X.fillStyle = k === 5 ? '#ffd166' : 'rgba(255,255,255,.55)'; pRR(w * .1 + k * w * .14, h * .9 - bh, w * .09, bh, 4); X.fill(); } }
  else if (kind % 5 === 2) { X.fillText('Steps', w * .1, h * .2); X.strokeStyle = '#7dff9b'; X.lineWidth = w * .03; X.beginPath(); for (let k = 0; k <= 20; k++) { const xx = w * .1 + k * w * .04, yy = h * .7 - Math.sin(k * .6 + t * 2) * h * .12 - k * h * .01; k ? X.lineTo(xx, yy) : X.moveTo(xx, yy); } X.stroke(); }
  else if (kind % 5 === 3) { X.beginPath(); X.arc(w / 2, h / 2, w * .3, 0, Math.PI * 2); X.strokeStyle = 'rgba(255,255,255,.3)'; X.lineWidth = w * .05; X.stroke(); X.beginPath(); X.arc(w / 2, h / 2, w * .3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.4 * pp(t % 4, 0, 2)); X.strokeStyle = '#fff'; X.stroke(); }
  else { X.fillStyle = '#3a3420'; X.fillText('Notes', w * .1, h * .2); for (let k = 0; k < 4; k++) X.fillRect(w * .1, h * (.35 + k * .14), w * (.75 - k * .1), h * .05); }
  X.restore();
}
function proLaunch(L, t) {
  const acc = L.accent || '#1a73ff';
  X.fillStyle = '#ffffff'; X.fillRect(0, 0, 1080, 1920);
  X.textBaseline = 'middle'; const seg = [0, 2.8, 5.4, 7.2, 9.2, 11.2, 13.4], si = Math.max(0, seg.findIndex((s, k) => t >= s && t < seg[k + 1])), s = t >= seg[6] ? 5 : si, lt = t - seg[s];
  const inQ = PE.expo(pp(lt, 0, .5)), outQ = s < 5 ? PE.inn(pp(lt, seg[s + 1] - seg[s] - .3, seg[s + 1] - seg[s])) : 0;
  X.save(); X.globalAlpha = 1 - outQ; const zs = s === 0 ? 1.3 : 1.45; X.translate(540, 960); X.scale(zs, zs); X.translate(-540, -960);
  if (s === 0) {
    // "Imagine building [ a search box that types ] anything"
    const a = String(L.w1 || 'Imagine building'), b = String(L.w2 || 'anything'), typed = String(L.pill || 'a habit tracker');
    const open = PE.spring(pp(lt, .5, 1.3)); pFont(46, PF.sans, 500); const wa = pTW(a), wb = pTW(b), pw = 250 * open, gap = 22 * open + 14;
    const x0 = 540 - (wa + wb + pw + gap * 2) / 2; X.globalAlpha = inQ; X.fillStyle = '#111'; X.textAlign = 'left'; X.fillText(a, x0, 960); X.fillText(b, x0 + wa + gap * 2 + pw, 960);
    if (pw > 6) { X.fillStyle = '#1c1c1e'; pRR(x0 + wa + gap, 930, pw, 60, 30); X.fill(); const nch = Math.floor(pp(lt, 1.2, 2.3) * typed.length); X.save(); pRR(x0 + wa + gap, 930, pw, 60, 30); X.clip(); pFont(24, PF.sans, 500); X.fillStyle = '#fff'; X.fillText(typed.slice(0, nch), x0 + wa + gap + 24, 961); X.restore(); X.fillStyle = '#fff'; X.beginPath(); X.arc(x0 + wa + gap + pw - 30, 960, 18 * open, 0, Math.PI * 2); X.fill(); }
  } else if (s === 1) {
    // cards float around the words
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + lt * .5, rx = 250, ry = 330, d = Math.sin(a) * .5 + .5, q = PE.spring(pp(lt, k * .12, .7 + k * .12)); X.globalAlpha = (1 - outQ) * q; p2AppCard(540 + Math.cos(a) * rx, 960 + Math.sin(a) * ry * .9, 230, 290, k, t, (.6 + .5 * d) * q); }
    X.globalAlpha = (1 - outQ) * inQ; pFont(64, PF.sans, 500); X.fillStyle = '#111'; X.textAlign = 'center'; X.fillText(L.mid || 'just type', 540, 960);
  } else if (s === 2) {
    const [wd, wq] = p2Words(L.mid2 || 'it\'s that simple', lt, 0, seg[3] - seg[2]); const q = PE.expo(Math.min(1, wq * 4)); X.globalAlpha = (1 - outQ) * q; pFont(64, PF.sans, 500); X.fillStyle = '#9a9aa0'; X.textAlign = 'center'; X.fillText(wd, 540, 960 + (1 - q) * 16);
  } else if (s === 3) {
    // a dark watch-style widget springs in with a short list
    const q = PE.spring(pp(lt, 0, .8)); X.save(); X.translate(540, 960); X.scale(q, q); pShadow('rgba(0,0,0,.35)', 50, 20); X.fillStyle = '#0d0f10'; pRR(-230, -230, 460, 460, 90); X.fill(); pNoShadow();
    X.strokeStyle = '#2f3a2e'; X.lineWidth = 8; pRR(-210, -210, 420, 420, 76); X.stroke();
    pFont(84, PF.tight, 800); X.fillStyle = '#c8ff6a'; X.textAlign = 'left'; X.fillText(L.big || '912', -170, -110); pFont(30, PF.sans, 600); X.fillStyle = '#8bd35a'; X.fillText(L.bigLabel || 'steps left', -170, -45);
    (L.items || []).map(String).slice(0, 4).forEach((it, k) => { const iq = PE.expo(pp(lt, .5 + k * .15, .9 + k * .15)); X.globalAlpha = iq; pFont(28, PF.sans, 500); X.fillStyle = '#e8e8e8'; X.fillText(it, -170, 30 + k * 46); X.fillStyle = '#8bd35a'; X.textAlign = 'right'; X.fillText('✓', 170, 30 + k * 46); X.textAlign = 'left'; });
    X.restore();
  } else if (s === 4) {
    for (let k = 0; k < 5; k++) { const q = PE.spring(pp(lt, k * .1, .7 + k * .1)), fx = (k - 2) * 108; X.globalAlpha = (1 - outQ) * Math.min(1, q); p2AppCard(540 + fx * q, 960 + Math.abs(k - 2) * 20, 200, 240, k, t, .9 * q); }
  } else {
    const a = String(L.end1 || 'Just add it to'), b = ' ' + String(L.end2 || 'your phone'); pFont(54, PF.sans, 500); const wa = pTW(a), wb = pTW(b), x0 = 540 - (wa + wb) / 2;
    X.globalAlpha = inQ; X.textAlign = 'left'; X.fillStyle = '#111'; X.fillText(a, x0, 960); const bq = PE.expo(pp(lt, .4, 1)); X.globalAlpha = bq; X.fillStyle = acc; X.fillText(b, x0 + wa, 960 + (1 - bq) * 16);
  }
  X.restore();
}

/* ================= 15. Podcast to explainer: your talk cut with bold explainer cards ================= */
function p2Gear(cx, cy, r, teeth, rot, col) {
  X.save(); X.translate(cx, cy); X.rotate(rot); X.fillStyle = col; X.beginPath();
  for (let k = 0; k < teeth * 2; k++) { const a = k * Math.PI / teeth, rr = k % 2 ? r * .82 : r; X.lineTo(Math.cos(a - .12) * rr, Math.sin(a - .12) * rr); X.lineTo(Math.cos(a + .12) * rr, Math.sin(a + .12) * rr); }
  X.closePath(); X.fill(); X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.arc(0, 0, r * .3, 0, Math.PI * 2); X.fill(); X.restore();
}
function proPodcast(L, t, src) {
  const acc = L.accent || '#e21b2d';
  const caps = (L.caps || []).map(String).filter(Boolean), cards = pLines(L).map(pPair), nc = Math.max(1, cards.length);
  const VID = 1.7, CARD = 2.3, cyc = VID + CARD, k = Math.floor(t / cyc), lt = t - k * cyc, onCard = lt >= VID && k < nc;
  if (!onCard) {
    p2Vid(L, src, 0, 0, 1080, 1920, 0, { z: 1.05 + (k % 2) * .08, fy: .3 });
    const vg = X.createLinearGradient(0, 1100, 0, 1920); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); X.fillStyle = vg; X.fillRect(0, 1100, 1080, 820);
    const cap = caps.length ? caps[k % caps.length] : ''; const q = PE.expo(pp(lt, 0, .3));
    if (cap) { const wds = cap.toUpperCase().split(/\s+/), last = wds.pop(), first = wds.join(' '); X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.globalAlpha = q; X.save(); pShadow('rgba(0,0,0,.6)', 16, 4);
      if (first) { pFit(first, 64, PF.tight, 800, 940); X.fillStyle = '#fff'; X.fillText(first, 540, 1400); } pFit(last, 132, PF.tight, 900, 960); pTrack(-4); X.fillStyle = '#fff'; X.fillText(last, 540, 1530 + (1 - q) * 20); pTrack(0); X.restore(); X.globalAlpha = 1; }
  } else {
    const ct = lt - VID, [small, big] = cards[k] || ['', ''], kind = k % 5, inQ = PE.expo(pp(ct, 0, .45));
    const red = kind === 0 || kind === 3, darkK = kind === 4;
    X.fillStyle = red ? acc : darkK ? '#121826' : '#f4f1ea'; X.fillRect(0, 0, 1080, 1920);
    if (red) { const g = X.createRadialGradient(700, 900, 50, 540, 960, 1200); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); X.fillStyle = g; X.fillRect(0, 0, 1080, 1920); }
    if (kind === 2) { X.strokeStyle = 'rgba(0,0,0,.06)'; X.lineWidth = 2; for (let x = 0; x < 1080; x += 72) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, 1920); X.stroke(); } for (let y = 0; y < 1920; y += 72) { X.beginPath(); X.moveTo(0, y); X.lineTo(1080, y); X.stroke(); } }
    const ink = red || darkK ? '#fff' : '#111', bigCol = red || darkK ? '#fff' : acc;
    X.textAlign = 'left'; X.textBaseline = 'alphabetic';
    const txt = (x, y, maxW) => { pFont(46, PF.sans, 500); X.globalAlpha = inQ; X.fillStyle = ink; X.fillText(small, x, y - 100); const q2 = PE.expo(pp(ct, .15, .6)); pFit(big, 120, PF.tight, 900, maxW); pTrack(-4); X.globalAlpha = q2; pBlurText(big, x + (1 - q2) * -40, y, (1 - q2) * 40, 0, bigCol); pTrack(0); X.globalAlpha = 1; };
    if (kind === 0) { txt(80, 900, 520); const pq = PE.spring(pp(ct, .2, .9)); X.save(); X.translate(820, 960 + (1 - pq) * 600); X.rotate(.08); pShadow('rgba(0,0,0,.35)', 40, 20); X.fillStyle = '#fff'; pRR(-150, -300, 300, 600, 44); X.fill(); pNoShadow(); X.fillStyle = '#f2f2f2'; pRR(-130, -270, 260, 540, 30); X.fill(); for (let r = 0; r < 7; r++) { X.fillStyle = r === 0 ? acc : '#d9d9d9'; pRR(-110, -240 + r * 72, 220, r === 0 ? 50 : 40, 10); X.fill(); } X.restore(); }
    else if (kind === 1) { for (let c = 0; c < 9; c++) { const a = c / 9 * Math.PI * 2 + ct * .4, rr = 380 + 40 * Math.sin(c + ct), q = PE.spring(pp(ct, c * .05, .6 + c * .05)); X.globalAlpha = q; X.fillStyle = '#f4c542'; X.beginPath(); X.arc(540 + Math.cos(a) * rr, 960 + Math.sin(a) * rr * .8, 34, 0, Math.PI * 2); X.fill(); X.fillStyle = '#d99a1e'; X.beginPath(); X.arc(540 + Math.cos(a) * rr, 960 + Math.sin(a) * rr * .8, 20, 0, Math.PI * 2); X.fill(); } X.globalAlpha = 1;
      X.textAlign = 'center'; pFont(46, PF.sans, 500); X.globalAlpha = inQ; X.fillStyle = '#111'; X.fillText(small, 540, 860); const m = String(big).match(/[\d.,]+/), v = m ? parseFloat(m[0].replace(/,/g, '')) : 0, sh = m ? big.replace(m[0], Math.round(v * PE.out(pp(ct, .1, 1.4))).toLocaleString('en-US')) : big; pFit(sh, 150, PF.tight, 900, 900); X.fillStyle = acc; X.fillText(sh, 540, 1010); X.globalAlpha = 1; }
    else if (kind === 2) { txt(80, 640, 900); const sq = PE.out(pp(ct, .3, 1.8)); X.save(); X.strokeStyle = acc; X.lineWidth = 10; X.lineJoin = 'round'; X.beginPath(); const pts = []; for (let s2 = 0; s2 < 6; s2++) { pts.push([120 + s2 * 150, 1500 - s2 * 110], [270 + s2 * 150, 1500 - s2 * 110]); } const m2 = Math.max(1, Math.floor(sq * pts.length)); pts.slice(0, m2).forEach(([x, y], j) => { j ? X.lineTo(x, y) : X.moveTo(x, y); if (j && j % 2 === 0) X.lineTo(x, y - 110); }); X.stroke(); const [ex, ey] = pts[m2 - 1]; X.fillStyle = acc; pRR(ex - 26, ey - 76, 52, 52, 10); X.fill(); X.restore(); }
    else if (kind === 3) { txt(80, 900, 520); const dq = PE.out(pp(ct, 0, 1.2)); X.save(); X.translate(800, 960); X.strokeStyle = 'rgba(255,255,255,.5)'; X.lineWidth = 3; X.setLineDash([4, 10]); X.beginPath(); X.arc(0, 0, 210, 0, Math.PI * 2 * dq); X.stroke(); X.setLineDash([]); X.rotate(ct * .6); for (let j = 0; j < 12; j++) { X.rotate(Math.PI / 6); X.fillStyle = 'rgba(255,255,255,.7)'; X.fillRect(150, -2, 24, 4); } X.restore(); X.fillStyle = '#fff'; pRR(740, 900, 120, 120, 26); X.fill(); X.fillStyle = acc; [[765, 925], [815, 925], [765, 975], [815, 975]].forEach(([x, y]) => { pRR(x, y, 30, 30, 6); X.fill(); }); }
    else { p2Gear(380, 1250, 190, 12, ct * .8, '#c8923a'); p2Gear(660, 1210, 130, 9, -ct * 1.15, '#8d96a6'); txt(80, 760, 920); }
  }
  pGrain(.025);
}

/* ================= 16. Map explainer: a drawn satellite map, a glowing river, big titles ================= */
let p2MapC = null;
const P2_RIVER = [[1500, 300], [1380, 520], [1240, 640], [1150, 880], [980, 1040], [860, 1180], [780, 1420], [700, 1600], [760, 1820], [720, 2080], [620, 2300], [560, 2560]];
const P2_TRIB = [[[200, 900], [420, 950], [640, 1010], [860, 1180]], [[300, 1700], [480, 1660], [700, 1600]], [[1500, 1500], [1200, 1480], [960, 1500], [780, 1420]]];
function p2Spline(pts, upto) {
  const n = pts.length - 1, m = Math.max(0, Math.min(n, upto * n)); X.beginPath(); X.moveTo(pts[0][0], pts[0][1]);
  for (let k = 1; k <= Math.ceil(m); k++) { const f = Math.min(1, m - (k - 1)), [ax, ay] = pts[k - 1], [bx, by] = pts[k], px = ax + (bx - ax) * f, py = ay + (by - ay) * f; X.lineTo(px, py); }
}
function p2MapBase() {
  if (p2MapC) return p2MapC; const c = document.createElement('canvas'); c.width = 900; c.height = 1500; const g = c.getContext('2d');
  p2Swap(g, () => {
    X.scale(.5, .5);
    X.fillStyle = '#3f6b3a'; X.fillRect(0, 0, 1800, 3000);
    // farm plots: small tilted fields in many greens and browns, then fine speckle like trees
    for (let k = 0; k < 1400; k++) { const x = rnd(k * 3) * 1800, y = rnd(k * 3 + 1) * 3000, w = 30 + rnd(k * 3 + 2) * 90, h = 20 + rnd(k * 5 + 7) * 70, c2 = ['#2f5a2c', '#4b7a3e', '#5d7f45', '#6e8a50', '#365f33', '#7a8656', '#8a7a4e', '#2a4f2a'][k % 8];
      X.save(); X.translate(x, y); X.rotate((rnd(Math.floor(x / 300) + Math.floor(y / 300) * 7) - .5) * .9); X.globalAlpha = .55; X.fillStyle = c2; X.fillRect(-w / 2, -h / 2, w, h); X.restore(); }
    X.globalAlpha = .5; for (let k = 0; k < 9000; k++) { X.fillStyle = k % 3 ? '#1f3d1f' : '#86945e'; X.fillRect(rnd(k * 7 + 1) * 1800, rnd(k * 7 + 2) * 3000, 4, 4); }
    X.globalAlpha = 1;
    for (let k = 0; k < 220; k++) { const x = rnd(k * 11) * 1800, y = 1800 + rnd(k * 11 + 1) * 1200, r = 20 + rnd(k * 7) * 70; X.globalAlpha = .3; X.fillStyle = ['#b89a5c', '#c9ac6e', '#a5864e'][k % 3]; X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fill(); }
    X.globalAlpha = 1; const sea = X.createLinearGradient(0, 0, 0, 420); sea.addColorStop(0, '#0d3b6e'); sea.addColorStop(1, '#1b5d92'); X.fillStyle = sea; X.beginPath(); X.moveTo(0, 0); X.lineTo(1800, 0); X.lineTo(1800, 300); for (let x = 1800; x >= 0; x -= 60) X.lineTo(x, 260 + Math.sin(x * .01) * 60 + rnd(x) * 30); X.closePath(); X.fill();
    X.strokeStyle = 'rgba(120,180,200,.55)'; X.lineWidth = 7; X.lineJoin = 'round'; P2_TRIB.forEach(p => { p2Spline(p, 1); X.stroke(); }); X.strokeStyle = 'rgba(150,120,80,.7)'; X.lineWidth = 16; p2Spline(P2_RIVER, 1); X.stroke();
  });
  p2MapC = c; return c;
}
function proMap(L, t) {
  const acc = L.accent || '#ffc93c';
  const steps = pLines(L).map(pPair), n = Math.max(1, steps.length), per = 3, [i, lt] = p2Step(t, n, per), [title, place] = steps[i] || ['', ''];
  const notes = (L.notes || []).map(String), caps = (L.caps || []).map(String);
  // camera: each step looks at a different part of the river
  const spots = [[1300, 560, 1.15], [1000, 1060, 1.5], [820, 1380, 1.9], [720, 1700, 1.4], [660, 2200, 1.6], [900, 1300, .75]];
  const a = spots[(i) % spots.length], b = spots[(i + 1) % spots.length], m = PE.quint(pp(lt, per - .7, per)) * (i < n - 1 ? 1 : 0);
  const cx = lerp(a[0], b[0], m), cy = lerp(a[1], b[1], m), z = lerp(a[2], b[2], m) * (1 + lt * .02) * (1 + .4 * Math.sin(Math.PI * m));
  const base = p2MapBase();
  X.save(); X.translate(540, 1000); X.scale(z, z); X.translate(-cx, -cy);
  X.drawImage(base, 0, 0, 1800, 3000);
  // the river lights up step by step
  const prog = Math.min(1, (i + PE.out(pp(lt, .2, 2))) / n);
  X.save(); X.lineJoin = 'round'; X.lineCap = 'round'; pShadow(acc, 30); X.strokeStyle = acc; X.lineWidth = 16 / Math.max(.8, z * .7); p2Spline(P2_RIVER, prog); X.stroke();
  X.strokeStyle = '#7fe6ff'; pShadow('#7fe6ff', 20); X.lineWidth = 7; P2_TRIB.forEach((p, j) => { if (i >= j) { p2Spline(p, j < i ? 1 : PE.out(pp(lt, .4, 1.8))); X.stroke(); } }); X.restore();
  // a ring that marks the spot
  const rq = PE.spring(pp(lt, .5, 1.2)); X.strokeStyle = '#fff'; X.lineWidth = 5 / z; X.beginPath(); X.ellipse(a[0], a[1], 70 * rq, 50 * rq, 0, 0, Math.PI * 2); X.stroke();
  X.restore();
  // motion blur feel while the camera moves
  if (m > 0 && m < 1) { X.fillStyle = `rgba(255,255,255,${.08 * Math.sin(Math.PI * m)})`; X.fillRect(0, 0, 1080, 1920); }
  const top = X.createLinearGradient(0, 0, 0, 520); top.addColorStop(0, 'rgba(0,0,0,.55)'); top.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = top; X.fillRect(0, 0, 1080, 520);
  const inQ = PE.expo(pp(lt, 0, .5));
  X.globalAlpha = inQ; X.save(); pShadow('rgba(0,0,0,.6)', 20, 6); p2Cond(String(title).toUpperCase(), 540, 250 + (1 - inQ) * 20, 150, acc, 'center', .82); X.restore();
  if (place) p2Pill('📍 ' + place, 540, 330, 32, 'rgba(10,14,20,.8)', '#fff', { r: 30, stroke: 'rgba(255,255,255,.25)', lw: 2 });
  X.globalAlpha = 1;
  if (notes[i]) { const q = PE.spring(pp(lt, .8, 1.5)); X.save(); X.translate(560, 1180); X.scale(q, q); const [n1, n2] = pPair(notes[i]); pFont(36, PF.tight, 800); const w = Math.max(pTW(n1 || n2), 200) + 60;
    X.fillStyle = 'rgba(8,10,14,.85)'; pRR(-w / 2, -50, w, n1 ? 110 : 80, 14); X.fill(); X.strokeStyle = acc; X.lineWidth = 4; X.stroke(); X.fillStyle = acc; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(n1 || n2, 0, n1 ? -12 : -10); if (n1 && n2) { pFont(24, PF.sans, 500); X.fillStyle = '#fff'; X.fillText(n2, 0, 30); } X.restore(); }
  if (caps.length) { const [w2, q2] = p2Words(caps[i % caps.length], lt, .2, per - .1); X.textAlign = 'center'; X.textBaseline = 'middle'; X.save(); pShadow('rgba(0,0,0,.7)', 16, 4); pFont(64, PF.tight, 800); X.fillStyle = acc; X.globalAlpha = Math.min(1, q2 * 5); X.fillText(w2, 540, 1560); X.restore(); }
  pVignette(.4);
}

/* ================= 17. Transitions pack: glitch, glass break, zoom, spin and whip on your video ================= */
function p2Base(L, src, z, rot, dx) {
  X.save(); X.translate(540 + (dx || 0), 960); X.rotate(rot || 0); X.scale(z, z); X.translate(-540, -960); p2Vid(L, src, -60, -60, 1200, 2040, 0, { fy: .3, ph1: '#5a4a6a', ph2: '#141018' }); X.restore();
}
function proVfx(L, t, src) {
  const FX = ['glitch', 'glass', 'zoom', 'spin', 'whip', 'flash'], per = 1.6, k = Math.floor(t / per), lt = t - k * per, fx = FX[k % FX.length];
  const peak = Math.sin(Math.PI * pp(lt, per - .7, per)) , hit = pp(lt, 0, .35);
  if (fx === 'zoom' || fx === 'spin' || fx === 'whip') {
    const amt = peak + (1 - PE.out(hit)) * .8; const nn = amt > .05 ? 7 : 1;
    for (let j = 0; j < nn; j++) { X.globalAlpha = j === 0 ? 1 : .22; const f = j / 7;
      if (fx === 'zoom') p2Base(L, src, 1.05 + f * amt * .6, 0, 0); else if (fx === 'spin') p2Base(L, src, 1.15, f * amt * .5, 0); else p2Base(L, src, 1.08, 0, (f - .5) * amt * 500); }
    X.globalAlpha = 1;
  } else p2Base(L, src, 1.05 + t * .004, 0, 0);
  if (fx === 'glitch') {
    const g = Math.max(peak, 1 - PE.out(hit)); if (g > .05) {
      for (let j = 0; j < 9; j++) { const y = rnd(k * 40 + j + Math.floor(t * 12)) * 1920, h = 30 + rnd(j * 7 + k) * 140, dx = (rnd(j + Math.floor(t * 20)) - .5) * 160 * g; X.save(); X.beginPath(); X.rect(0, y, 1080, h); X.clip(); p2Base(L, src, 1.05, 0, dx); X.restore(); }
      X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = .5 * g; X.fillStyle = '#ff0050'; X.fillRect(-10 * g, 0, 1080, 1920); X.fillStyle = '#00e5ff'; X.globalAlpha = .25 * g; X.fillRect(14 * g, 0, 1080, 1920); X.restore();
      X.fillStyle = 'rgba(255,255,255,.9)'; for (let j = 0; j < 14; j++) X.fillRect(rnd(j + k * 3) * 1080, rnd(j * 5 + Math.floor(t * 15)) * 1920, 40 + rnd(j) * 220, 8);
    }
    const sq = PE.spring(pp(lt, .2, .7)) * (1 - pp(lt, 1.2, 1.5)); if (sq > 0) { X.save(); X.translate(740, 520); X.scale(sq, sq); X.rotate(-.06); X.fillStyle = '#111'; X.fillRect(-150, -90, 300, 180); X.strokeStyle = '#fff'; X.lineWidth = 6; X.strokeRect(-150, -90, 300, 180); p2Cond(String(L.sticker || 'HALF').toUpperCase(), 0, 30, 110, '#fff', 'center', .8); X.restore(); }
  }
  if (fx === 'glass') {
    const cq = PE.out(pp(lt, .15, .5)), sp = PE.inn(pp(lt, .9, per)), ix = 560, iy = 820;
    if (sp > 0) {
      for (let j = 0; j < 16; j++) { const a0 = j / 16 * Math.PI * 2, a1 = (j + 1) / 16 * Math.PI * 2, d = sp * (300 + rnd(j) * 900);
        X.save(); X.translate(Math.cos((a0 + a1) / 2) * d, Math.sin((a0 + a1) / 2) * d + sp * sp * 600); X.translate(ix, iy); X.rotate(sp * (rnd(j + 3) - .5) * 2); X.translate(-ix, -iy);
        X.beginPath(); X.moveTo(ix, iy); X.lineTo(ix + Math.cos(a0) * 2400, iy + Math.sin(a0) * 2400); X.lineTo(ix + Math.cos(a1) * 2400, iy + Math.sin(a1) * 2400); X.closePath(); X.clip(); X.fillStyle = '#000'; X.fillRect(0, 0, 1080, 1920); X.restore(); }
    }
    if (cq > 0) { X.save(); X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 3; X.globalAlpha = 1 - sp;
      for (let j = 0; j < 22; j++) { const a = rnd(j * 13) * Math.PI * 2, len = (300 + rnd(j * 5) * 1300) * cq; X.beginPath(); X.moveTo(ix, iy); let px = ix, py = iy; for (let s2 = 1; s2 <= 5; s2++) { px = ix + Math.cos(a + (rnd(j * 9 + s2) - .5) * .2) * len * s2 / 5; py = iy + Math.sin(a + (rnd(j * 9 + s2) - .5) * .2) * len * s2 / 5; X.lineTo(px, py); } X.stroke(); }
      for (let r = 1; r < 5; r++) { X.beginPath(); X.arc(ix, iy, r * 90 * cq, 0, Math.PI * 2); X.stroke(); } X.restore(); }
  }
  if (fx === 'flash') { const f = Math.max(0, 1 - lt / .35) + peak * .9; X.fillStyle = `rgba(255,255,255,${Math.min(1, f)})`; X.fillRect(0, 0, 1080, 1920); }
  if (L.caption) { const [w, q] = p2Words(L.caption, t, 0, 9.6); if (w) { X.save(); X.globalAlpha = Math.min(1, q * 5); pShadow('rgba(0,0,0,.7)', 14, 4); X.fillStyle = 'rgba(20,20,22,.8)'; pFont(62, PF.sans, 800); const tw = pTW(w) + 56; pRR(540 - tw / 2, 1440, tw, 96, 14); X.fill(); pNoShadow(); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(w, 540, 1490); X.restore(); } }
  pGrain(.05);
}

/* ================= 18. Before and after showcase ================= */
function p2Chunky(s, x, y, size, top, bot, sx = .9) {
  X.save(); X.translate(x, y); X.scale(sx, 1); pFont(size, PF.tight, 900); X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  for (let d = 8; d > 0; d--) { X.fillStyle = 'rgba(10,20,60,.9)'; X.fillText(s, 0, d); }
  const g = X.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, top); g.addColorStop(1, bot); X.fillStyle = g; X.fillText(s, 0, 0);
  X.strokeStyle = 'rgba(255,255,255,.7)'; X.lineWidth = 2; X.strokeText(s, 0, 0); X.restore();
}
function proBeforeAfter(L, t, src) {
  const acc = L.accent || '#ffb020';
  const bg = X.createLinearGradient(0, 0, 1080, 1920); bg.addColorStop(0, '#242c3e'); bg.addColorStop(1, '#3d4a68'); X.fillStyle = bg; X.fillRect(0, 0, 1080, 1920);
  const sp = X.createRadialGradient(800, 300, 50, 800, 300, 900); sp.addColorStop(0, 'rgba(140,120,255,.25)'); sp.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = sp; X.fillRect(0, 0, 1080, 1920);
  const inA = PE.expo(pp(t, 0, .7)), inB = PE.expo(pp(t, .3, 1));
  X.globalAlpha = inA; X.save(); X.translate(0, (1 - inA) * 30); pFont(70, PF.tight, 900, true); X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(String(L.before || 'BEFORE').toUpperCase(), 30, 590); X.restore();
  X.save(); X.translate(-(1 - inA) * 300, 0); p2Vid(L, src, 30, 620, 320, 560, 20, { mono: .5, fy: .3 }); X.restore();
  X.globalAlpha = inB; X.save(); X.translate(0, (1 - inB) * -30); pFont(130, PF.tight, 900, true); X.fillStyle = '#fff'; X.textAlign = 'right'; X.fillText(String(L.after || 'AFTER').toUpperCase(), 1050, 180); X.restore();
  // the after card: your video with the edits playing on top
  const ax = 380, ay = 220, aw = 670, ah = 1040;
  X.save(); X.translate((1 - inB) * 500, 0); pShadow('rgba(0,0,0,.45)', 50, 20); X.fillStyle = '#000'; pRR(ax, ay, aw, ah, 40); X.fill(); pNoShadow();
  X.save(); pRR(ax, ay, aw, ah, 40); X.clip(); p2Vid(L, src, ax, ay, aw, ah, 0, { z: 1.05 + t * .006, fy: .3 });
  const lines = (L.lines || []).map(String).filter(Boolean), tiles = (L.tiles || []).map(String).filter(Boolean), slots = lines.length + (tiles.length ? 1 : 0), per = 2.1, [i, lt] = p2Step(t - .8, Math.max(1, slots), per);
  const cxA = ax + aw / 2, q = PE.spring(pp(lt, 0, .6)), outQ = i < slots - 1 ? PE.inn(pp(lt, per - .2, per)) : 0;
  X.globalAlpha = 1 - outQ;
  if (t > .8 && i < lines.length) {
    const words = lines[i].toUpperCase().split(/\s+/), half = Math.ceil(words.length / 2), l1 = words.slice(0, half).join(' '), l2 = words.slice(half).join(' ');
    X.save(); X.translate(cxA, ay + ah * .45); X.scale(q, q);
    if (i % 2) { p2Pill(l1, 0, -60, 44, 'rgba(255,255,255,.95)', '#1a1a2a', { r: 12, wt: 900, fam: PF.tight }); if (l2) p2Pill(l2, 0, 30, 44, '#e33bd6', '#fff', { r: 12, wt: 900, fam: PF.tight }); }
    else { p2Chunky(l1, 0, -50, 76, '#ffffff', '#cfe8ff'); if (l2) p2Chunky(l2, 0, 40, 76, '#7fd6ff', '#2a72ff'); }
    X.restore();
  } else if (t > .8 && tiles.length) {
    const cols = [['#3a63ff', '#1a2c8a'], ['#e8e23a', '#8a8a10'], ['#e8344a', '#7a1020'], ['#3ad66a', '#137a35']];
    tiles.slice(0, 4).forEach((tl, j) => { const tq = PE.spring(pp(lt, j * .12, .6 + j * .12)), tx = ax + 60 + (j % 2) * 290, ty = ay + 260 + Math.floor(j / 2) * 290;
      X.save(); X.translate(tx + 130, ty + 130); X.scale(tq, tq); const g = X.createLinearGradient(0, -130, 0, 130); g.addColorStop(0, cols[j][0]); g.addColorStop(1, cols[j][1]); pShadow('rgba(0,0,0,.5)', 30, 10); X.fillStyle = g; pRR(-130, -130, 260, 260, 28); X.fill(); pNoShadow();
      X.strokeStyle = 'rgba(255,255,255,.5)'; X.lineWidth = 4; X.stroke(); const [a1, a2] = pPair(tl); p2Chunky((a1 || a2).toUpperCase(), 0, -16, 46, '#fff', '#e0e0ff', .85); pFont(36, PF.tight, 900); X.fillStyle = 'rgba(255,255,255,.85)'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(a1 ? a2.toUpperCase() : '#' + (j + 1), 0, 70); X.restore(); });
  }
  X.globalAlpha = 1; X.restore(); X.restore();
  // a timeline strip under the cards, with a glowing word
  const ty = 1330, tq = PE.expo(pp(t, .6, 1.3)); X.save(); X.globalAlpha = tq; X.translate(0, (1 - tq) * 80);
  X.fillStyle = 'rgba(10,12,20,.92)'; pRR(30, ty, 1020, 360, 28); X.fill();
  const tc = ['#7b5cff', '#2fbf71', '#2f8bff', '#ff8a2f', '#e33bd6'];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { if (rnd(r * 20 + c) < .25) continue; X.fillStyle = tc[(r + c) % 5]; X.globalAlpha = tq * .85; pRR(60 + c * 108 + rnd(r * 9 + c) * 20, ty + 40 + r * 60, 70 + rnd(r + c * 3) * 40, 40, 6); X.fill(); }
  X.globalAlpha = tq; const ph = 60 + ((t * 90) % 960); X.fillStyle = '#ff3b3b'; X.fillRect(ph, ty + 20, 4, 320);
  X.save(); pShadow(acc, 40); pFont(110, PF.tight, 800); X.fillStyle = acc; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(L.word || 'Timeline', 540, ty + 180); pShadow('#fff', 10); X.fillStyle = 'rgba(255,240,200,.9)'; X.fillText(L.word || 'Timeline', 540, ty + 180); X.restore();
  X.restore();
  pGrain(.03);
}

/* ================= 19. Promo offer: big words over you, a price reveal, highlighted captions ================= */
function proPromo(L, t, src) {
  const acc = L.accent || '#ffd23f', pink = '#ff3fa4';
  const pairs = pLines(L).map(pPair), P = [0, 2.4, 4.8, 7.4, 9.6];
  p2Vid(L, src, 0, 0, 1080, 1920, 0, { z: 1.04 + t * .005, fy: .3, ph1: '#6b4b34', ph2: '#1e140d' });
  const vg = X.createLinearGradient(0, 700, 0, 1920); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); X.fillStyle = vg; X.fillRect(0, 700, 1080, 1220);
  X.textAlign = 'center'; X.textBaseline = 'alphabetic';
  if (t < P[1]) {
    const [sm, bg] = pairs[0] || ['', 'BIG'], q = PE.expo(pp(t, .1, .6)); X.save(); pShadow('rgba(0,0,0,.45)', 24, 6);
    pFont(52, PF.sans, 700); X.globalAlpha = q; X.fillStyle = '#fff'; if (sm) X.fillText(sm, 540, 900);
    pFit(bg.toUpperCase(), 230, PF.tight, 900, 1000); pTrack(-8); pBlurText(bg.toUpperCase(), 540, 1100 + (1 - q) * 60, 0, (1 - q) * 40, '#fff'); pTrack(0); X.restore();
  } else if (t < P[2]) {
    const lt = t - P[1], [sm, bg] = pairs[1] || ['', ''], q = PE.expo(pp(lt, 0, .5)), q2 = PE.expo(pp(lt, .25, .8)), iq = PE.spring(pp(lt, .5, 1.1));
    X.save(); pShadow('rgba(0,0,0,.4)', 20, 6); pFont(56, PF.sans, 800); X.globalAlpha = q; X.fillStyle = '#fff'; X.fillText(sm, 540, 560); X.restore();
    X.save(); X.translate(760, 520); X.scale(iq, iq); pShadow(pink, 40); X.strokeStyle = pink; X.lineWidth = 10; X.beginPath(); X.arc(0, 0, 80, 0, Math.PI * 2); X.stroke(); pFont(90, PF.tight, 900); X.fillStyle = pink; X.textBaseline = 'middle'; X.fillText('%', 0, 4); X.restore();
    X.save(); X.globalAlpha = q2; pShadow('rgba(0,0,0,.5)', 20, 6); pFit(bg, 170, PF.serif, '', 980, true); X.fillStyle = acc; X.fillText(bg, 540 - (1 - q2) * 120, 1180); X.restore();
  } else if (t < P[3]) {
    // the price card slides up over the video
    const lt = t - P[2], q = PE.expo(pp(lt, 0, .6)), cq = PE.out(pp(lt, .3, 1.4));
    X.save(); X.translate(0, (1 - q) * 1920); const g = X.createLinearGradient(0, 260, 0, 1660); g.addColorStop(0, '#f0d4b3'); g.addColorStop(1, '#d9a979'); pShadow('rgba(0,0,0,.35)', 60, 20); X.fillStyle = g; pRR(110, 260, 860, 1400, 50); X.fill(); pNoShadow();
    const v = parseFloat(String(L.price || '$4.99').replace(/[^0-9.]/g, '')) || 0, pre = String(L.price || '$4.99').replace(/[0-9.,]+.*/, ''), cur = (v * cq).toFixed(String(L.price || '').includes('.') ? 2 : 0);
    X.save(); pShadow('rgba(120,70,30,.5)', 30, 10); pFit(pre + cur, 250, PF.tight, 900, 800); X.fillStyle = '#fff'; X.fillText(pre + cur, 540, 980); X.restore();
    pFont(64, PF.sans, 600); X.fillStyle = '#3a2412'; X.fillText(L.unit || 'per pound', 540, 1100); X.restore();
  } else if (t < P[4]) {
    const lt = t - P[3], q = PE.spring(pp(lt, 0, .7)); X.save(); X.translate(540, 520); X.scale(q, q); pShadow('rgba(0,0,0,.5)', 30, 8); pFit(L.price2 || '$5.99', 240, PF.tight, 900, 900); X.fillStyle = '#fff'; X.textBaseline = 'middle'; X.fillText(L.price2 || '$5.99', 0, 0); X.restore();
    pFont(48, PF.sans, 700); X.fillStyle = '#fff'; X.globalAlpha = PE.expo(pp(lt, .4, .9)); X.fillText(L.unit2 || 'everywhere else', 540, 680); X.globalAlpha = 1;
  } else {
    // captions: plain words with one word in yellow italic
    const rest = pairs.slice(2), n = Math.max(1, rest.length), [i, lt] = p2Step(t - P[4], n, 1.6), [a, b] = rest[i] || ['', ''], q = PE.expo(pp(lt, 0, .35));
    X.save(); X.globalAlpha = q; pShadow('rgba(0,0,0,.6)', 14, 4); pFont(76, PF.sans, 800); const wa = pTW(a ? a + ' ' : ''); pFont(96, PF.serif, '', true); const wb = pTW(b); const x0 = 540 - (wa + wb) / 2;
    X.textAlign = 'left'; pFont(76, PF.sans, 800); X.fillStyle = '#fff'; X.fillText(a ? a + ' ' : '', x0, 1500); pFont(96, PF.serif, '', true); X.fillStyle = acc; X.fillText(b, x0 + wa, 1500 + (1 - q) * 10); X.restore();
  }
  pGrain(.03);
}

/* ================= 17. Phone promo: a phone that does the work, chat asks that build cards, a wall of cards ================= */
// a phone body; draws the screen with fn(x, y, w, h) inside a clip
function p2Phone(cx, cy, w, fn, o = {}) {
  const h = w * 2.06, x = cx - w / 2, y = cy - h / 2, r = w * .17, b = w * .045;
  X.save(); if (o.rot) { X.translate(cx, cy); X.rotate(o.rot); X.translate(-cx, -cy); }
  pShadow('rgba(30,20,10,.28)', 70, 30); X.fillStyle = '#121212'; pRR(x, y, w, h, r); X.fill(); pNoShadow();
  X.strokeStyle = '#3a3a3c'; X.lineWidth = Math.max(2, w * .008); pRR(x + 1, y + 1, w - 2, h - 2, r); X.stroke();
  const sx = x + b, sy = y + b, sw = w - b * 2, shh = h - b * 2;
  X.save(); pRR(sx, sy, sw, shh, r - b); X.clip(); fn(sx, sy, sw, shh); X.restore();
  X.fillStyle = '#050505'; pRR(cx - w * .16, sy + w * .035, w * .32, w * .085, w * .045); X.fill();
  X.restore();
}
// the home screen wallpaper: soft colour bands in the main colour
function p2Wall(x, y, w, h, acc) {
  const g = X.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#16231b'); g.addColorStop(.55, '#1f3a2a'); g.addColorStop(1, '#0d1410'); X.fillStyle = g; X.fillRect(x, y, w, h);
  X.save(); X.globalAlpha = .55; const rg = X.createRadialGradient(x + w * .7, y + h * .28, 10, x + w * .7, y + h * .28, w * 1.1); rg.addColorStop(0, acc); rg.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = rg; X.fillRect(x, y, w, h); X.restore();
}
// one home screen card: a title, a big value and a little moving chart
const P2_TILE_COLS = [['#34d27b', '#0f3d25'], ['#ffd166', '#3d2f0b'], ['#7aa7ff', '#13234a'], ['#ff7a6b', '#47150f'], ['#c79bff', '#2c1747'], ['#f2eee8', '#2a2622']];
function p2Tile(x, y, w, h, k, title, val, t, s = 1) {
  const [c1, c2] = P2_TILE_COLS[k % P2_TILE_COLS.length];
  X.save(); X.translate(x + w / 2, y + h / 2); X.scale(s, s); X.translate(-w / 2, -h / 2);
  pShadow('rgba(0,0,0,.3)', 30, 12); X.fillStyle = c2; pRR(0, 0, w, h, w * .16); X.fill(); pNoShadow();
  X.textAlign = 'left'; X.textBaseline = 'alphabetic';
  pFit(String(title || ''), Math.min(w * .1, h * .13), PF.sans, 600, w * .8); X.fillStyle = 'rgba(255,255,255,.72)'; X.fillText(String(title || ''), w * .1, h * .22);
  pFit(String(val || ''), Math.min(w * .22, h * .3), PF.tight, 800, w * .8); X.fillStyle = c1; X.fillText(String(val || ''), w * .1, h * .56);
  X.strokeStyle = c1; X.lineWidth = Math.max(2, w * .03); X.lineJoin = 'round'; X.lineCap = 'round'; X.beginPath();
  for (let j = 0; j <= 16; j++) { const xx = w * .1 + j * w * .05, yy = h * .86 - (Math.sin(j * .7 + t * 2 + k) * .4 + j / 16) * h * .12; j ? X.lineTo(xx, yy) : X.moveTo(xx, yy); } X.stroke();
  X.restore();
}
function proPhonePromo(L, t, src) {
  const acc = L.accent || '#34d27b', ink = '#1d1a17';
  const chats = (L.chats || []).map(String).filter(s => s.trim()).slice(0, 3), tiles = (L.tiles || []).map(String).filter(s => s.trim()).slice(0, 3).map(pPair);
  X.fillStyle = '#f4f2ef'; X.fillRect(0, 0, 1080, 1920);
  X.save(); X.globalAlpha = .07; X.fillStyle = acc; X.beginPath(); X.arc(900, 300, 520, 0, Math.PI * 2); X.fill(); X.beginPath(); X.arc(120, 1650, 420, 0, Math.PI * 2); X.fill(); X.restore();
  const seg = [0, 3.4, 6.2, 10.8, 14.2], s = Math.min(3, Math.max(0, seg.findIndex((v, k) => t >= v && t < seg[k + 1]) < 0 ? 3 : seg.findIndex((v, k) => t >= v && t < seg[k + 1]))), lt = t - seg[s];
  const img = pSrc(L, src);
  // the app screen inside the phone: your picture as the preview, a timeline and a big button
  const appScreen = (x, y, w, h, press) => {
    X.fillStyle = '#0d0c0b'; X.fillRect(x, y, w, h);
    const px = x + w * .07, py = y + h * .1, pw = w * .86, ph = h * .5;
    X.save(); pRR(px, py, pw, ph, w * .05); X.clip();
    if (img) pCover(img, px, py, pw, ph, 1 + t * .01, .3);
    else { const g = X.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#2c2925'); g.addColorStop(1, '#1a1816'); X.fillStyle = g; X.fillRect(px, py, pw, ph); pSilhouette(px + pw / 2, py + ph + 4, pw / 640, 'rgba(255,255,255,.16)'); }
    X.restore();
    for (let r = 0; r < 3; r++) { X.fillStyle = r === 1 ? acc : '#2c2925'; for (let c = 0; c < 6; c++) { const bw = pw / 6 - w * .015; pRR(px + c * (pw / 6), py + ph + h * .04 + r * h * .045, bw * (r === 1 && c > 3 ? .6 : 1), h * .03, w * .01); X.fill(); } }
    const bx = px, by = y + h * .8, bw = pw, bh = h * .075, q = press ? 1 - .06 * Math.sin(Math.PI * Math.min(1, press)) : 1;
    X.save(); X.translate(bx + bw / 2, by + bh / 2); X.scale(q, q); X.fillStyle = acc; pRR(-bw / 2, -bh / 2, bw, bh, bh / 2); X.fill();
    pFit(String(L.button || 'Make video'), bh * .4, PF.sans, 700, bw * .8); X.fillStyle = '#03140a'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.button || 'Make video'), 0, 2); X.restore();
    if (press > 0 && press < 1) { X.save(); X.globalAlpha = 1 - press; X.strokeStyle = '#fff'; X.lineWidth = 4; X.beginPath(); X.arc(bx + bw / 2, by + bh / 2, 20 + press * w * .3, 0, Math.PI * 2); X.stroke(); X.fillStyle = 'rgba(255,255,255,.5)'; X.beginPath(); X.arc(bx + bw / 2, by + bh / 2, 26, 0, Math.PI * 2); X.fill(); X.restore(); }
  };
  if (s === 0) {
    // headline on the left, phone rises in on the right, the button gets a tap
    const h1 = String(L.head1 || 'Make it'), h2 = String(L.head2 || 'in one tap');
    const q1 = PE.expo(pp(lt, .1, .8)), q2 = PE.expo(pp(lt, .4, 1.1));
    X.textAlign = 'left'; X.textBaseline = 'alphabetic';
    X.globalAlpha = q1; pFit(h1, 104, PF.serif, 400, 480); X.fillStyle = ink; X.fillText(h1, 80, 880 + (1 - q1) * 40);
    X.globalAlpha = q2; pFit(h2, 104, PF.serif, 400, 480, true); X.fillStyle = acc; X.fillText(h2, 80, 990 + (1 - q2) * 40); X.globalAlpha = 1;
    const pq = PE.spring(pp(lt, .3, 1.4));
    p2Phone(790, 960 + (1 - pq) * 1300, 380, (x, y, w, h) => appScreen(x, y, w, h, pp(lt, 2.2, 2.9)), { rot: (1 - pq) * .2 });
  } else if (s === 1) {
    // the phone comes to the middle and a sheet pops up with the finished video
    const zq = PE.quint(pp(lt, 0, .8)), cx = lerp(790, 540, zq), w = lerp(380, 560, zq);
    X.globalAlpha = 1 - pp(lt, 0, .3); pFit(String(L.head2 || 'in one tap'), 104, PF.serif, 400, 480, true); X.textAlign = 'left'; X.fillStyle = acc; X.fillText(String(L.head2 || 'in one tap'), 80 - zq * 300, 990); X.globalAlpha = 1;
    p2Phone(cx, 900, w, (x, y, ww, h) => {
      appScreen(x, y, ww, h, 0);
      const sq = PE.spring(pp(lt, .7, 1.6)), fly = PE.inn(pp(lt, 2.2, 2.8));
      X.fillStyle = `rgba(0,0,0,${.45 * sq * (1 - fly)})`; X.fillRect(x, y, ww, h);
      const shy = y + h - h * .52 * sq;
      X.save(); X.translate(0, fly * -h * .9); X.globalAlpha = 1 - fly * .8;
      X.fillStyle = '#f4f2ef'; pRR(x + ww * .02, shy, ww * .96, h * .6, ww * .08); X.fill();
      X.fillStyle = '#cfc9c0'; pRR(x + ww / 2 - ww * .08, shy + h * .015, ww * .16, h * .008, 4); X.fill();
      pFit(String(L.sheet || 'Your video is ready'), ww * .07, PF.sans, 700, ww * .8); X.fillStyle = ink; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.sheet || 'Your video is ready'), x + ww / 2, shy + h * .06);
      const cw = ww * .5, chh = cw * 1.5, cx2 = x + ww / 2 - cw / 2, cy2 = shy + h * .1;
      X.save(); pShadow('rgba(0,0,0,.25)', 30, 10); X.fillStyle = '#222'; pRR(cx2, cy2, cw, chh, ww * .05); X.fill(); pNoShadow(); pRR(cx2, cy2, cw, chh, ww * .05); X.clip();
      if (img) pCover(img, cx2, cy2, cw, chh, 1.05, .3); else { X.fillStyle = '#2c2925'; X.fillRect(cx2, cy2, cw, chh); pSilhouette(cx2 + cw / 2, cy2 + chh + 4, cw / 640, 'rgba(255,255,255,.2)'); }
      X.fillStyle = acc; pRR(cx2 + cw * .1, cy2 + chh * .8, cw * .8, chh * .06, 6); X.fill(); X.restore();
      X.restore();
    });
    const mq = PE.expo(pp(lt, 1, 1.6)); X.globalAlpha = mq; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; pFit(String(L.mid || 'Edited, captioned, ready to post'), 56, PF.sans, 600, 920); X.fillStyle = ink; X.fillText(String(L.mid || 'Edited, captioned, ready to post'), 540, 1600 + (1 - mq) * 20); X.globalAlpha = 1;
  } else if (s === 2) {
    // chat asks on the left; each one adds a card to the home screen on the right
    const n = Math.max(1, chats.length), per = (seg[3] - seg[2] - .6) / n;
    const pin = PE.expo(pp(lt, 0, .6));
    p2Phone(lerp(540, 800, pin), 960, lerp(560, 400, pin), (x, y, w, h) => {
      p2Wall(x, y, w, h, acc);
      pFont(w * .16, PF.tight, 300); X.fillStyle = 'rgba(255,255,255,.92)'; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillText('9:41', x + w / 2, y + h * .16);
      const tw = w * .84, th = h * .2;
      tiles.forEach(([a, b], k) => { const q = PE.spring(pp(lt, .4 + k * per + per * .45, .4 + k * per + per * .45 + .8)); if (q <= 0) return; X.globalAlpha = Math.min(1, q * 1.5); p2Tile(x + w * .08, y + h * .22 + k * (th + h * .03), tw, th, k, a, b, t, q); X.globalAlpha = 1; });
      for (let k = 0; k < 4; k++) { X.fillStyle = 'rgba(255,255,255,.18)'; pRR(x + w * .1 + k * w * .21, y + h * .88, w * .16, w * .16, w * .045); X.fill(); }
    });
    chats.forEach((c, k) => {
      const t0 = .4 + k * per, q = PE.expo(pp(lt, t0, t0 + .5)); if (q <= 0) return;
      const nch = Math.floor(pp(lt, t0 + .1, t0 + per * .5) * c.length), shown = c.slice(0, Math.max(1, nch));
      pFont(38, PF.sans, 500); const lines = []; let line = '';
      c.split(/\s+/).forEach(wd => { const tr = line ? line + ' ' + wd : wd; if (pTW(tr) > 380 && line) { lines.push(line); line = wd; } else line = tr; }); if (line) lines.push(line);
      const bh = 40 + lines.length * 50, by = 560 + k * 300, bx = 50, bw = 460;
      pFont(38, PF.sans, 500);
      X.save(); X.globalAlpha = q * (k < chats.length - 1 && lt > .4 + (k + 1) * per + per * .9 ? .55 : 1); X.translate(0, (1 - q) * 30);
      pShadow('rgba(30,20,10,.12)', 24, 8); X.fillStyle = '#ffffff'; pRR(bx, by, bw, bh, 34); X.fill(); pNoShadow();
      X.strokeStyle = '#e3ded7'; X.lineWidth = 2; pRR(bx, by, bw, bh, 34); X.stroke();
      X.fillStyle = ink; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; let left = shown.length;
      lines.forEach((ln, j) => { const part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1; X.fillText(part, bx + 34, by + 66 + j * 50); });
      X.restore();
    });
  } else {
    // a wall of cards drifts by, then the last line on a clean card
    const wq = PE.out(pp(lt, 0, 1)), fade = PE.inn(pp(lt, 1.6, 2.2));
    X.save(); X.globalAlpha = 1 - fade * .85; X.translate(540, 960); X.rotate(-.12); X.scale(1.1 - wq * .1, 1.1 - wq * .1); X.translate(-540, -960);
    const all = tiles.length ? tiles : [['Views', '12.4k']];
    for (let r = -2; r < 9; r++) for (let c = -1; c < 4; c++) { const k = (r * 5 + c + 20) % 6, [a, b] = all[(r + c + 20) % all.length], dx = c * 330 + (r % 2) * 120 - lt * 60, dy = r * 260 + lt * 30, q = PE.spring(pp(lt, ((r + c + 4) % 7) * .06, .6 + ((r + c + 4) % 7) * .06)); if (q > 0) p2Tile(dx, dy, 300, 230, k, a, b, t, q); }
    X.restore();
    const eq = PE.spring(pp(lt, 1.7, 2.5)); if (eq > 0) {
      X.save(); X.translate(540, 960); X.scale(eq, eq); pShadow('rgba(30,20,10,.25)', 60, 20); X.fillStyle = '#f4f2ef'; pRR(-430, -170, 860, 340, 60); X.fill(); pNoShadow();
      const a = String(L.end1 || 'Made in'), b = ' ' + String(L.end2 || 'Umacut'); pFont(84, PF.serif, 400); let wa = pTW(a); pFont(84, PF.serif, 400, true); let wb = pTW(b);
      const k2 = Math.min(1, 760 / (wa + wb)); X.scale(k2, k2); X.textAlign = 'left'; X.textBaseline = 'middle';
      pFont(84, PF.serif, 400); X.fillStyle = ink; X.fillText(a, -(wa + wb) / 2, 0); pFont(84, PF.serif, 400, true); X.fillStyle = acc; X.fillText(b, -(wa + wb) / 2 + wa, 0);
      X.restore();
    }
  }
  pGrain(.02);
}

/* register this set with the editor */
Object.assign(PRO_DRAW, { styles: proStyles, sports: proSports, techdesk: proTechDesk, brand: proBrand, poster: proPoster, docu: proDocu, retention: proRetention, launch: proLaunch, podcast: proPodcast, map: proMap, vfx: proVfx, beforeafter: proBeforeAfter, promo: proPromo, phone: proPhonePromo });
Object.assign(PRO_FIELDS, {
  styles: [['count', 'Number in the title', 'line'], ['brand', 'Coloured word in the title', 'line'], ['title', 'Title', 'line'], ['sub', 'Under the title', 'line'], ['items', 'Styles to show (one per line, e.g. Pixel art, Comic, Chalkboard, Glow sketch, Lego, Flat vector, Minimal line, CGI, Blueprint, Retro VHS, Halftone, Clay, Neon, PS2)', 'lines']],
  sports: [['league', 'League name', 'line'], ['title', 'Table headline', 'line'], ['rows', 'Table rows (Team | Played | Points)', 'lines'], ['note', 'Label over the table', 'line'], ['home', 'Home team', 'line'], ['away', 'Away team', 'line'], ['score', 'Score (like 2-1)', 'line'], ['scorers', 'Scorers (start with > for the away side)', 'lines'], ['title3', 'Headline for your take', 'line'], ['take1', 'First label', 'line'], ['take2', 'Second label', 'line'], ['caption', 'Caption words (what you say)', 'text'], ['img', 'Photo for your take', 'pic']],
  techdesk: [['hook', 'Opening question', 'line'], ['promptLabel', 'Prompt card title', 'line'], ['prompt', 'Prompt that types', 'line'], ['output', 'Under the sound wave', 'line'], ['badTitle', 'Red card title', 'line'], ['badText', 'Red card words', 'line'], ['goodTitle', 'Green card title', 'line'], ['goodText', 'Green card words', 'line'], ['ring', 'Timer seconds', 'num'], ['ringLabel', 'Under the timer', 'line'], ['checks', 'Checklist (up to 3)', 'lines'], ['folder', 'Folder name', 'line'], ['tag', 'Tag under the folder', 'line'], ['caps', 'Captions (one per line, last word lights up)', 'lines']],
  brand: [['lines', 'Lines (small words | BIG WORD, one pair per line)', 'pairs'], ['amount', 'Number that counts up', 'line'], ['note', 'Small explainer line', 'line'], ['brandName', 'Name on the drawn can', 'line'], ['img', 'Product photo', 'pic']],
  poster: [['lines', 'Lines (light words | HEAVY WORDS, one pair per line)', 'pairs'], ['bg', 'Giant word in the back', 'line'], ['tag', 'Small corner label', 'line'], ['sign', 'Words on the road sign', 'line'], ['img', 'Your photo', 'pic']],
  docu: [['note', 'Number on the bank note', 'line'], ['name', 'Name that types in', 'line'], ['bio', 'Short bio', 'text'], ['prefix', 'Before the number ($, ₦, £)', 'line'], ['amount', 'Big number', 'num'], ['lines', 'Closing lines (small | BIG, one pair per line)', 'pairs'], ['img', 'Photo of the person', 'pic']],
  retention: [['lines', 'Captions (white words | red words, one pair per line)', 'pairs'], ['big', 'Giant red word', 'line'], ['big2', 'Last word on the red card', 'line'], ['from', 'Message pop-up name', 'line'], ['msg', 'Message pop-up words', 'line']],
  launch: [['w1', 'First words', 'line'], ['pill', 'Words typed in the box', 'line'], ['w2', 'Word after the box', 'line'], ['mid', 'Words in the middle of the cards', 'line'], ['mid2', 'Words one by one', 'line'], ['big', 'Number on the dark card', 'line'], ['bigLabel', 'Under the number', 'line'], ['items', 'List on the dark card', 'lines'], ['end1', 'Last line', 'line'], ['end2', 'Last line, coloured part', 'line']],
  podcast: [['caps', 'Captions over your video (one per line)', 'lines'], ['lines', 'Explainer cards (small line | BIG, one per line)', 'pairs']],
  map: [['lines', 'Steps (TITLE | place, one per line)', 'pairs'], ['notes', 'Label box for each step (title | small line)', 'lines'], ['caps', 'Caption for each step', 'lines']],
  vfx: [['sticker', 'Sticker word', 'line'], ['caption', 'Caption words', 'text']],
  beforeafter: [['before', 'Left label', 'line'], ['after', 'Right label', 'line'], ['lines', 'Big captions on the after side (one per line)', 'lines'], ['tiles', 'Coloured tiles (BIG | small, up to 4)', 'lines'], ['word', 'Glowing word', 'line']],
  promo: [['lines', 'Lines (small | BIG; first two are the big words, the rest are captions with one word in yellow)', 'pairs'], ['price', 'Price', 'line'], ['unit', 'Under the price', 'line'], ['price2', 'Second price', 'line'], ['unit2', 'Under the second price', 'line']],
  phone: [['head1', 'Headline, first line', 'line'], ['head2', 'Headline, second line (coloured)', 'line'], ['button', 'Button on the phone screen', 'line'], ['sheet', 'Pop-up title on the phone', 'line'], ['mid', 'Line under the phone', 'line'], ['chats', 'Chat messages (up to 3, one per line)', 'lines'], ['tiles', 'Cards on the phone (Title | number, up to 3)', 'lines'], ['end1', 'Last line', 'line'], ['end2', 'Last line, coloured part', 'line'], ['img', 'Picture on the phone screen', 'pic']]
});
