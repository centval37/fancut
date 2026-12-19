/* Umacut widgets: small animated pieces you can drop on any edit (colour swatches, a floating card,
   a name pill, a profile card, a growing dot list, a chapter card, an emoji pop, a tag with words,
   a glow title). They are drawn by Motion videos' engine (motion.html), so they work in Motion videos
   and as overlays in the main editor. All of this is Umacut's own code. */
/* global X, W, H, U, S, E, FONT, clamp, rr, cover */
const WG_LIST = [
  ['Colour swatches', () => ({ kind: 'wg', wg: 'swatch', items: ['Bottle green #1f4d3a', 'Bone #ece6d8', 'Vermilion #e0301e'], gap: .55, x: .78, y: .28, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Colour swatches' })],
  ['Floating card', () => ({ kind: 'wg', wg: 'shot', text: 'my-project', sub: '9.2k', step: 1.6, fill: '#ffffff', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'float', label: 'Floating card' })],
  ['Name pill', () => ({ kind: 'wg', wg: 'pill', text: 'your-name', fill: '#ffffff', color: '#111111', x: .5, y: .22, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Name pill' })],
  ['Profile card', () => ({ kind: 'wg', wg: 'profile', text: 'Your Name', sub: 'creator', items: ['designer', 'editor', 'storyteller', 'coach'], gap: .45, fill: '#4b1f5c', color: '#ffffff', x: .5, y: .42, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Profile card' })],
  ['Growing dot list', () => ({ kind: 'wg', wg: 'dots', items: ['doctor', 'astronaut', 'plumber', 'teacher'], gap: .45, color: '#2a1630', fill: '#2a1630', x: .35, y: .55, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Growing dot list' })],
  ['Chapter card', () => ({ kind: 'wg', wg: 'chapter', label: 'Tip', num: 1, total: 10, text: 'Your chapter title', fill: '#d9674e', color: '#1d1b19', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'none' })],
  ['Emoji pop', () => ({ kind: 'wg', wg: 'emoji', text: '🔥', fill: '#ffd23f', x: .72, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Emoji pop' })],
  ['Tag and words', () => ({ kind: 'wg', wg: 'tag', text: 'YOU', sub: 'can do it all', fill: '#4b1f5c', color: '#ffffff', x: .5, y: .2, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Tag and words' })],
  ['Glow title', () => ({ kind: 'wg', wg: 'glowt', text: 'EDIT LIKE THIS', sub: 'TUTORIAL', color: '#e8ff2a', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Glow title' })],
  ['Before and after labels', () => ({ kind: 'wg', wg: 'ba', text: 'Before', sub: 'After', color: '#111111', x: .5, y: .15, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Before and after' })]
];
const WG_FIELDS = {
  swatch: [['items', 'Colours (up to 8)', 'swatches'], ['gap', 'Time between cards', 'num', .1, 1.5, .05]],
  shot: [['text', 'Words at the top', 'line'], ['sub', 'Small words on the right', 'line'], ['img', 'Picture 1', 'pic'], ['img1', 'Picture 2', 'pic'], ['img2', 'Picture 3', 'pic'], ['step', 'Time on each picture', 'num', .6, 5, .1], ['fill', 'Card colour', 'color']],
  pill: [['text', 'Name', 'line'], ['fill', 'Pill colour', 'color'], ['color', 'Text colour', 'color']],
  profile: [['text', 'Name', 'line'], ['sub', 'Small line', 'line'], ['items', 'List (one per line, up to 8)', 'lines'], ['img', 'Your photo', 'pic'], ['fill', 'Card colour', 'color'], ['color', 'Name colour', 'color'], ['gap', 'Time between items', 'num', .1, 1.5, .05]],
  dots: [['items', 'Items (one per line, up to 10)', 'lines'], ['color', 'Text colour', 'color'], ['fill', 'Line and dot colour', 'color'], ['gap', 'Time between items', 'num', .1, 1.5, .05]],
  chapter: [['label', 'Small word on top', 'line'], ['num', 'Number', 'line'], ['ofw', 'Word between the numbers', 'line'], ['total', 'Out of', 'line'], ['text', 'Title', 'line'], ['fill', 'Tile colour', 'color'], ['color', 'Text colour', 'color']],
  emoji: [['text', 'Emoji', 'line'], ['fill', 'Burst colour', 'color']],
  tag: [['text', 'Words in the tag', 'line'], ['sub', 'Words after it (one by one)', 'line'], ['fill', 'Tag colour', 'color'], ['color', 'Tag text colour', 'color']],
  glowt: [['text', 'Title', 'line'], ['sub', 'Small spaced words', 'line'], ['color', 'Glow colour', 'color']],
  ba: [['text', 'Left label', 'line'], ['sub', 'Right label', 'line'], ['color', 'Text colour', 'color']]
};
function wgLum(hex) { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); if (!m) return 1; const n = parseInt(m[1], 16); return ((n >> 16 & 255) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; }
function wgSwatch(s) { const m = String(s).match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/i); let c = m ? m[0] : '#888888'; if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const name = String(s).replace(/#[0-9a-f]{3,6}\b/i, '').trim(); return [name || c.toUpperCase(), c]; }
function wgPh(x, y, w, h) { X.save(); rr(x, y, w, h, 16 * U); X.fillStyle = '#eceae6'; X.fill(); X.fillStyle = '#d6d2cc'; const n = 3; for (let i = 0; i < n; i++) { rr(x + w * .08, y + h * (.2 + i * .25), w * (.84 - i * .18), h * .1, 6 * U); X.fill(); } X.restore(); }
function drawWidget(L, o, lt) {
  const tt = lt - (L.at || 0) * (S.k || 1), k = L.wg, P = U;
  if (tt < 0) return { hw: 60 * P, hh: 60 * P };
  if (k === 'swatch') {
    const list = (L.items || []).slice(0, 8).map(wgSwatch), cw = 210 * P, ch = 250 * P, gp = 22 * P, n = Math.max(1, list.length), h = n * ch + (n - 1) * gp;
    list.forEach(([name, col], i) => {
      const q = clamp((tt - i * (L.gap || .55)) / .32); if (q <= 0) return; const e = E.back(q), y = -h / 2 + i * (ch + gp);
      X.save(); X.globalAlpha *= clamp(q * 3); X.translate(0, y + ch / 2); X.scale(e, e); X.translate(0, -(1 - q) * 30 * P);
      X.shadowColor = 'rgba(0,0,0,.28)'; X.shadowBlur = 24 * P; X.shadowOffsetY = 8 * P; rr(-cw / 2, -ch / 2, cw, ch, 10 * P); X.fillStyle = col; X.fill(); X.shadowColor = 'transparent';
      const tc = wgLum(col) > .55 ? 'rgba(0,0,0,.78)' : 'rgba(255,255,255,.92)'; X.fillStyle = tc; X.textAlign = 'left'; X.textBaseline = 'alphabetic';
      X.font = `600 ${26 * P}px Inter, system-ui, sans-serif`; X.fillText(name.slice(0, 18), -cw / 2 + 16 * P, ch / 2 - 46 * P);
      X.font = `500 ${18 * P}px Inter, system-ui, sans-serif`; X.globalAlpha *= .8; X.fillText(col.toUpperCase(), -cw / 2 + 16 * P, ch / 2 - 18 * P); X.restore();
    });
    return { hw: cw / 2, hh: h / 2 };
  }
  if (k === 'shot') {
    const w = 780 * P, h = 520 * P, q = clamp(tt / .45), e = E.back(q); X.save(); X.globalAlpha *= clamp(q * 2.5); X.scale(.6 + .4 * e, .6 + .4 * e); X.translate(0, (1 - q) * 40 * P);
    X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 14 * P; rr(-w / 2, -h / 2, w, h, 34 * P); X.fillStyle = L.fill || '#ffffff'; X.fill(); X.shadowColor = 'transparent';
    const dark = wgLum(L.fill || '#ffffff') < .5, tc = dark ? '#ffffff' : '#1d1b19';
    X.fillStyle = tc; X.beginPath(); X.arc(-w / 2 + 44 * P, -h / 2 + 44 * P, 14 * P, 0, 7); X.fill();
    X.font = `600 ${26 * P}px Inter, system-ui, sans-serif`; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(String(L.text || '').slice(0, 30), -w / 2 + 70 * P, -h / 2 + 45 * P);
    X.textAlign = 'right'; X.globalAlpha *= .6; X.fillText(String(L.sub || '').slice(0, 12), w / 2 - 34 * P, -h / 2 + 45 * P); X.globalAlpha /= .6;
    const ix = -w / 2 + 28 * P, iy = -h / 2 + 86 * P, iw = w - 56 * P, ih = h - 114 * P, pics = ['img', 'img1', 'img2'].map(p => L[p]).filter(Boolean);
    X.save(); rr(ix, iy, iw, ih, 18 * P); X.clip();
    if (!pics.length) wgPh(ix, iy, iw, ih);
    else { const st = Math.max(.5, L.step || 1.6), idx = Math.floor(Math.max(0, tt - .3) / st) % pics.length, f = (Math.max(0, tt - .3) % st) / st, sl = f > .85 ? E.inOut((f - .85) / .15) : 0;
      cover(pics[idx], ix - sl * iw, iy, iw, ih); if (sl > 0) cover(pics[(idx + 1) % pics.length], ix + iw - sl * iw, iy, iw, ih); }
    X.restore(); X.restore();
    return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'pill') {
    const px = 44 * P; X.font = `700 ${px}px Inter, system-ui, sans-serif`; const tw = X.measureText(String(L.text || ' ')).width, w = tw + px * 2.4, h = px * 1.9, q = clamp(tt / .35), e = E.back(q);
    X.save(); X.globalAlpha *= clamp(q * 3); X.scale(e, e); X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowBlur = 18 * P; X.shadowOffsetY = 6 * P;
    rr(-w / 2, -h / 2, w, h, h / 2); X.fillStyle = L.fill || '#ffffff'; X.fill(); X.shadowColor = 'transparent';
    X.fillStyle = L.color || '#111111'; X.beginPath(); X.arc(-w / 2 + h * .5, 0, px * .36, 0, 7); X.fill();
    const iq = clamp((tt - .15) / .3); X.textAlign = 'left'; X.textBaseline = 'middle'; X.save(); X.beginPath(); X.rect(-w / 2 + h * .85, -h / 2, (w - h * .85) * iq, h); X.clip(); X.fillText(String(L.text || ''), -w / 2 + h * .9, px * .04); X.restore(); X.restore();
    return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'profile') {
    const w = 820 * P, h = 520 * P, q = clamp(tt / .55), e = E.out(q), items = (L.items || []).slice(0, 8), gap = L.gap || .45, rowH = 74 * P, lh = items.length * rowH;
    X.save(); X.translate(-(1 - e) * W * .7, -lh / 2); X.rotate((1 - e) * -.25); X.scale(Math.max(.05, Math.abs(Math.cos((1 - e) * 1.2))), 1);
    X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 36 * P; X.shadowOffsetY = 12 * P; rr(-w / 2, -h / 2, w, h, 26 * P);
    const gr = X.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gr.addColorStop(0, L.fill || '#4b1f5c'); gr.addColorStop(1, '#000000'); X.fillStyle = L.fill || '#4b1f5c'; X.fill(); X.shadowColor = 'transparent';
    X.save(); X.globalAlpha *= .45; X.fillStyle = gr; X.fill(); X.restore();
    if (L.img) { X.save(); rr(-w / 2, -h / 2, w, h, 26 * P); X.clip(); X.filter = 'grayscale(1) contrast(1.1)'; cover(L.img, -w * .3, -h / 2, w * .6, h, 1, .5, .3); X.filter = 'none'; X.restore(); }
    const nq = clamp((tt - .35) / .4); if (nq > 0) {
      X.save(); X.globalAlpha *= nq; X.fillStyle = L.color || '#ffffff'; X.textAlign = 'center'; X.textBaseline = 'middle'; let fs = 120 * P; X.font = `italic 900 ${fs}px "Inter Tight", Inter, sans-serif`;
      const nm = String(L.text || ''), mw = X.measureText(nm).width; if (mw > w * .9) { fs *= w * .9 / mw; X.font = `italic 900 ${fs}px "Inter Tight", Inter, sans-serif`; }
      X.fillText(nm, 0, -h / 2 + fs * .75 + (1 - E.out(nq)) * 30 * P);
      X.font = `500 ${30 * P}px Inter, sans-serif`; X.textAlign = 'right'; X.fillText(String(L.sub || ''), w / 2 - 40 * P, -h / 2 + fs * 1.35); X.restore(); }
    X.restore();
    // the line drops from the card and the list grows one item at a time
    const ly0 = h / 2 - lh / 2, lx = -w / 2 + 50 * P, t2 = tt - .9;
    if (t2 > 0 && items.length) {
      const grow = clamp(t2 / (gap * items.length + .2)); X.save(); X.strokeStyle = L.fill || '#4b1f5c'; X.lineWidth = 5 * P; X.beginPath(); X.moveTo(lx, ly0); X.lineTo(lx, ly0 + lh * grow); X.stroke();
      items.forEach((s, i) => { const iq = clamp((t2 - i * gap) / .3); if (iq <= 0) return; const y = ly0 + rowH * (i + .6);
        X.globalAlpha = clamp(iq * 2); X.fillStyle = L.fill || '#4b1f5c'; X.beginPath(); X.arc(lx, y, 13 * P * E.back(iq), 0, 7); X.fill();
        X.fillStyle = '#1d1b19'; X.font = `500 ${40 * P}px Inter, sans-serif`; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(s, lx + 40 * P + (1 - iq) * 30 * P, y); });
      X.restore(); }
    return { hw: w / 2, hh: (h + lh) / 2 };
  }
  if (k === 'dots') {
    const items = (L.items || []).slice(0, 10), gap = L.gap || .45, rowH = 84 * P, h = Math.max(1, items.length) * rowH, w = 560 * P, lx = -w / 2 + 20 * P;
    const grow = clamp(tt / (gap * items.length + .2)); X.save(); X.strokeStyle = L.fill || '#2a1630'; X.lineWidth = 5 * P; X.lineCap = 'round'; X.beginPath(); X.moveTo(lx, -h / 2); X.lineTo(lx, -h / 2 + h * grow); X.stroke();
    items.forEach((s, i) => { const iq = clamp((tt - i * gap) / .3); if (iq <= 0) return; const y = -h / 2 + rowH * (i + .5);
      X.globalAlpha = clamp(iq * 2); X.fillStyle = L.fill || '#2a1630'; X.beginPath(); X.arc(lx, y, 15 * P * E.back(iq), 0, 7); X.fill();
      X.fillStyle = L.color || '#2a1630'; X.font = `500 ${46 * P}px Inter, sans-serif`; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(s, lx + 46 * P + (1 - iq) * 30 * P, y); });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'chapter') {
    const tc = L.color || '#1d1b19', tot = Math.max(1, Math.min(20, parseInt(L.total, 10) || 10)), num = String(L.num == null ? 1 : L.num), cur = Math.max(1, Math.min(tot, parseInt(num, 10) || 1));
    const ts = 300 * P, w = 820 * P, h = 640 * P, top = -h / 2;
    // progress dashes along the top
    const dw = 34 * P, dg = 10 * P, dt = tot * dw + (tot - 1) * dg; for (let i = 0; i < tot; i++) { const q = clamp((tt - i * .03) / .25); X.save(); X.globalAlpha *= q; rr(-dt / 2 + i * (dw + dg), top, dw, 10 * P, 5 * P); X.fillStyle = i < cur ? (L.fill || '#d9674e') : 'rgba(0,0,0,.12)'; X.fill(); X.restore(); }
    const lq = clamp((tt - .1) / .3); X.save(); X.globalAlpha *= lq; X.fillStyle = tc; X.font = `500 ${44 * P}px Inter, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.label || ''), 0, top + 80 * P); X.restore();
    const q = clamp((tt - .2) / .5), e = E.back(q), cy = top + 130 * P + ts / 2;
    X.save(); X.globalAlpha *= clamp(q * 3); X.translate(-70 * P, cy); X.scale(e, e); X.rotate((1 - e) * -.4);
    X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowBlur = 30 * P; X.shadowOffsetY = 14 * P; rr(-ts / 2, -ts / 2, ts, ts, 56 * P);
    const gr = X.createLinearGradient(0, -ts / 2, 0, ts / 2); gr.addColorStop(0, L.fill || '#d9674e'); gr.addColorStop(1, '#00000033'); X.fillStyle = L.fill || '#d9674e'; X.fill(); X.shadowColor = 'transparent'; X.fillStyle = gr; X.fill();
    X.fillStyle = '#ffffff'; X.font = `italic 400 ${ts * .78}px "Instrument Serif", "Playfair Display", serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(num.slice(0, 2), 0, ts * .04); X.restore();
    const oq = clamp((tt - .45) / .3); X.save(); X.globalAlpha *= oq; X.fillStyle = tc; X.textAlign = 'left'; X.textBaseline = 'alphabetic';
    X.font = `400 ${56 * P}px Inter, sans-serif`; X.globalAlpha *= .5; X.fillText(String(L.ofw == null ? 'of' : L.ofw), 110 * P, cy + ts * .4); X.globalAlpha /= .5;
    X.font = `800 ${120 * P}px "Inter Tight", Inter, sans-serif`; X.fillText(String(tot), 170 * P, cy + ts * .4); X.restore();
    const tq = clamp((tt - .6) / .35); X.save(); X.globalAlpha *= tq; X.fillStyle = tc; X.textAlign = 'center'; X.textBaseline = 'middle'; let fs = 66 * P; X.font = `600 ${fs}px Inter, sans-serif`;
    const tw = X.measureText(String(L.text || '')).width; if (tw > w) { fs *= w / tw; X.font = `600 ${fs}px Inter, sans-serif`; }
    X.fillText(String(L.text || ''), 0, cy + ts / 2 + 80 * P + (1 - E.out(tq)) * 24 * P); X.restore();
    return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'emoji') {
    const q = clamp(tt / .4), e = E.back(q), r = 120 * P, bq = clamp((tt - .08) / .5);
    if (bq > 0 && bq < 1) { X.save(); X.strokeStyle = L.fill || '#ffd23f'; X.lineWidth = 10 * P * (1 - bq); X.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r1 = r * (.9 + bq * .7), r2 = r * (1.1 + bq * 1.1); X.beginPath(); X.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); X.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); X.stroke(); } X.restore(); }
    X.save(); X.globalAlpha *= clamp(q * 3); X.rotate(Math.sin(tt * 4) * .1 * (1 - q * .5)); X.scale(e, e); X.font = `${r * 1.6}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.text || '🔥'), 0, 0); X.restore();
    return { hw: r * 1.1, hh: r * 1.1 };
  }
  if (k === 'tag') {
    const px = 66 * P; X.font = `italic 900 ${px}px "Inter Tight", Inter, sans-serif`; const tag = String(L.text || ''), tw = X.measureText(tag).width, pw = tw + px * .9, ph = px * 1.35;
    X.font = `italic 500 ${px * .8}px "Inter Tight", Inter, sans-serif`; const words = String(L.sub || '').split(/\s+/).filter(Boolean), ww = words.map(s => X.measureText(s + ' ').width), total = pw + px * .3 + ww.reduce((a, b) => a + b, 0), x0 = -total / 2;
    const q = clamp(tt / .35), e = E.back(q); X.save(); X.translate(x0 + pw / 2, 0); X.scale(e, e); X.globalAlpha *= clamp(q * 3); X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowBlur = 16 * P; X.shadowOffsetY = 6 * P;
    rr(-pw / 2, -ph / 2, pw, ph, 18 * P); X.fillStyle = L.fill || '#4b1f5c'; X.fill(); X.shadowColor = 'transparent'; X.fillStyle = L.color || '#ffffff'; X.font = `italic 900 ${px}px "Inter Tight", Inter, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(tag, 0, px * .04); X.restore();
    let x = x0 + pw + px * .3; X.font = `italic 500 ${px * .8}px "Inter Tight", Inter, sans-serif`; X.textAlign = 'left'; X.textBaseline = 'middle';
    words.forEach((s, i) => { const wq = clamp((tt - .35 - i * .22) / .25); if (wq > 0) { X.save(); X.globalAlpha *= wq; X.fillStyle = L.fill || '#4b1f5c'; X.fillText(s, x, (1 - E.out(wq)) * 30 * P); X.restore(); } x += ww[i]; });
    return { hw: total / 2, hh: ph / 2 };
  }
  if (k === 'glowt') {
    const col = L.color || '#e8ff2a', q = clamp(tt / .7), e = E.out(q); let fs = 104 * P; X.font = `900 ${fs}px "Inter Tight", Inter, sans-serif`; const t = String(L.text || ''), tw = X.measureText(t).width, mx = W * .88; if (tw > mx) { fs *= mx / tw; X.font = `900 ${fs}px "Inter Tight", Inter, sans-serif`; }
    X.textAlign = 'center'; X.textBaseline = 'middle'; X.save(); X.globalAlpha *= clamp(q * 1.8); X.scale(1.25 - .25 * e, 1.25 - .25 * e);
    X.save(); X.globalAlpha *= .55; X.filter = `blur(${(fs * (.22 + .35 * (1 - e))).toFixed(1)}px)`; X.fillStyle = col; X.fillText(t, 0, 0); X.restore();
    if (1 - e > .02) X.filter = `blur(${(fs * .4 * (1 - e)).toFixed(1)}px)`; X.fillStyle = col; X.shadowColor = col; X.shadowBlur = fs * .3; X.fillText(t, 0, 0); X.filter = 'none'; X.restore();
    const sq = clamp((tt - .5) / .4); if (sq > 0 && L.sub) { X.save(); X.globalAlpha *= sq; X.fillStyle = '#ffffff'; X.font = `700 ${fs * .32}px Inter, sans-serif`; const sp = String(L.sub).split('').join('\u2009\u2009'); X.fillText(sp, 0, fs * .8); X.restore(); }
    return { hw: Math.min(tw, mx) / 2 + fs * .2, hh: fs };
  }
  if (k === 'ba') {
    const px = 76 * P, gapx = 330 * P; X.font = `800 ${px}px "Inter Tight", Inter, sans-serif`; X.fillStyle = L.color || '#111111'; X.textAlign = 'center'; X.textBaseline = 'middle';
    [[String(L.text || 'Before'), -gapx / 2, 0], [String(L.sub || 'After'), gapx / 2, .25]].forEach(([s, x, d]) => { const q = clamp((tt - d) / .35); if (q <= 0) return; X.save(); X.globalAlpha *= q; X.translate(x, (1 - E.back(q)) * 40 * P); X.fillText(s, 0, 0); X.restore(); });
    return { hw: gapx / 2 + px * 2, hh: px };
  }
  return null;
}

/* ---------- Frames: full-screen layouts with spots for your own videos, photos and words ---------- */
const WG_FRAMES = [
  ['Explainer frame', () => ({ kind: 'wg', wg: 'fexp', hold: 'Your video here', text: 'Built for explainers', sub: 'Step one', fill: '#d9674e', bg: '#f3efe9', x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Explainer frame' })],
  ['Split screen frame', () => ({ kind: 'wg', wg: 'fsplit', hold: 'Your video here', fill: '#d9674e', bg: '#f3efe9', x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Split screen frame' })],
  ['Prompt to scene', () => ({ kind: 'wg', wg: 'fprompt', text: 'Explain how a prism splits light', sub: 'Animated explainer', fill: '#d9674e', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Prompt to scene' })],
  ['Graph that moves', () => ({ kind: 'wg', wg: 'fgraph', text: 'y = sin(x)', sub: 'Maths', fill: '#d9674e', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Graph that moves' })],
  ['Falling balls', () => ({ kind: 'wg', wg: 'fphys', text: 'Physics', sub: '9.81 m/s²', fill: '#d9674e', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Falling balls' })],
  ['Pose and keyframes', () => ({ kind: 'wg', wg: 'fpose', text: 'Animation', fill: '#d9674e', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Pose and keyframes' })],
  ['Info card', () => ({ kind: 'wg', wg: 'finfo', text: 'Your tool', sub: 'a short line about it', items: ['The one thing it does best'], tag: 'NEW', fill: '#d9674e', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Info card' })],
  ['Folder checklist', () => ({ kind: 'wg', wg: 'ffolder', text: 'The first steps', label: 'Part one', items: ['Plan the video', 'Record it', 'Edit it'], gap: .5, fill: '#d9674e', x: .5, y: .25, size: 1, at: .1, anim: 'none', loop: 'none' })]
];
/* ---------- Animated icons: drawn here, all original ---------- */
const WG_ICONS = [
  ['Buddy (mascot)', () => ({ kind: 'wg', wg: 'imascot', text: 'wave', fill: '#d9674e', x: .25, y: .62, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Buddy' })],
  ['Idea bulb', () => ({ kind: 'wg', wg: 'ibulb', fill: '#ffd23f', x: .5, y: .4, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Idea bulb' })],
  ['Fire', () => ({ kind: 'wg', wg: 'ifire', fill: '#ff6a1a', x: .5, y: .4, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Fire' })],
  ['Heart burst', () => ({ kind: 'wg', wg: 'iheart', fill: '#ff3d6e', x: .5, y: .4, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Heart burst' })],
  ['Tick drawn', () => ({ kind: 'wg', wg: 'icheck', fill: '#2bd96b', x: .5, y: .4, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Tick drawn' })],
  ['Sparkles', () => ({ kind: 'wg', wg: 'ispark', fill: '#ffd23f', x: .5, y: .4, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Sparkles' })],
  ['Rocket launch', () => ({ kind: 'wg', wg: 'irocket', fill: '#4f7dff', x: .5, y: .5, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Rocket launch' })],
  ['Bell ring', () => ({ kind: 'wg', wg: 'ibell', fill: '#ffb020', x: .5, y: .4, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Bell ring' })],
  ['Pointing arrow', () => ({ kind: 'wg', wg: 'iarrow', fill: '#ffffff', x: .5, y: .55, size: 1, rot: 0, at: .1, anim: 'none', loop: 'none', label: 'Pointing arrow' })]
];
/* ---------- Kinetic titles: words that move with weight ---------- */
const WG_TITLES = [
  ['Slam title', () => ({ kind: 'wg', wg: 'tslam', text: 'NO WAY', color: '#ffffff', fill: '#e0301e', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Slam title' })],
  ['Serif accent', () => ({ kind: 'wg', wg: 'tserif', text: 'just give', sub: 'it a try', color: '#1d1b19', fill: '#d9674e', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Serif accent' })],
  ['Marker sweep', () => ({ kind: 'wg', wg: 'tmark', text: 'the important part', color: '#111111', fill: '#ffd23f', x: .5, y: .5, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Marker sweep' })],
  ['Rise from a line', () => ({ kind: 'wg', wg: 'tmask', text: 'CHAPTER ONE', sub: 'how it started', color: '#ffffff', fill: '#ffffff', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Rise from a line' })],
  ['Number count up', () => ({ kind: 'wg', wg: 'tcount', text: '10000', sub: 'followers', len: 1.6, color: '#ffffff', fill: '#2bd96b', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Number count up' })],
  ['Stacked words', () => ({ kind: 'wg', wg: 'tstack', text: 'make it move', color: '#ffffff', fill: '#d9674e', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Stacked words' })]
];
const WG_GROUPS = [['Widgets', WG_LIST], ['Frames', WG_FRAMES], ['Animated icons', WG_ICONS], ['Kinetic titles', WG_TITLES]];
Object.assign(WG_FIELDS, {
  fexp: [['img', 'Your talking video (bottom)', 'pic'], ['hold', 'Words shown before you add a video', 'line'], ['img1', 'Picture or video in the top card', 'pic'], ['text', 'Title on the card', 'line'], ['sub', 'Small word on top', 'line'], ['fill', 'Glow colour', 'color'], ['bg', 'Background', 'color']],
  fsplit: [['img1', 'Top video or picture', 'pic'], ['img', 'Bottom video (you talking)', 'pic'], ['hold', 'Words shown before you add a video', 'line'], ['fill', 'Border colour', 'color'], ['bg', 'Background', 'color']],
  fprompt: [['text', 'What you asked', 'line'], ['img', 'The scene (your picture or video)', 'pic'], ['sub', 'Tag under it', 'line'], ['fill', 'Colour', 'color']],
  fgraph: [['text', 'Equation on top', 'line'], ['sub', 'Small label', 'line'], ['fill', 'Line colour', 'color']],
  fphys: [['text', 'Small label', 'line'], ['sub', 'Gravity tag', 'line'], ['fill', 'Main ball colour', 'color']],
  fpose: [['text', 'Small label', 'line'], ['fill', 'Body colour', 'color']],
  finfo: [['text', 'Big title', 'line'], ['sub', 'Small line', 'line'], ['items', 'Points to highlight (up to 4)', 'lines'], ['tag', 'Tag on the corner', 'line'], ['img', 'Small picture (optional)', 'pic'], ['fill', 'Colour', 'color']],
  ffolder: [['label', 'Small word on top', 'line'], ['text', 'Title', 'line'], ['items', 'Checklist (one per line, up to 5)', 'lines'], ['img', 'Picture on the folder (optional)', 'pic'], ['fill', 'Colour', 'color'], ['gap', 'Time between items', 'num', .2, 1.5, .05]],
  imascot: [['fill', 'Body colour', 'color']],
  ibulb: [['fill', 'Light colour', 'color']], ifire: [['fill', 'Flame colour', 'color']], iheart: [['fill', 'Heart colour', 'color']], icheck: [['fill', 'Circle colour', 'color']],
  ispark: [['fill', 'Sparkle colour', 'color']], irocket: [['fill', 'Rocket colour', 'color']], ibell: [['fill', 'Bell colour', 'color']], iarrow: [['fill', 'Arrow colour', 'color']],
  tslam: [['text', 'Words', 'line'], ['color', 'Text colour', 'color'], ['fill', 'Box colour', 'color']],
  tserif: [['text', 'Plain words', 'line'], ['sub', 'Fancy words', 'line'], ['color', 'Plain colour', 'color'], ['fill', 'Fancy colour', 'color']],
  tmark: [['text', 'Words', 'line'], ['color', 'Text colour', 'color'], ['fill', 'Marker colour', 'color']],
  tmask: [['text', 'Title', 'line'], ['sub', 'Small line', 'line'], ['color', 'Text colour', 'color'], ['fill', 'Line colour', 'color']],
  tcount: [['text', 'Number to count to', 'line'], ['sub', 'Words under it', 'line'], ['len', 'Time to count', 'num', .3, 6, .1], ['color', 'Number colour', 'color'], ['fill', 'Bar colour', 'color']],
  tstack: [['text', 'Words (each word gets its own line)', 'line'], ['color', 'Text colour', 'color'], ['fill', 'Accent colour', 'color']]
});
const WG_BASE = drawWidget;
function wgCard(x, y, w, h, r, fill, sh) { X.save(); if (sh !== false) { X.shadowColor = 'rgba(0,0,0,.18)'; X.shadowBlur = 30 * U; X.shadowOffsetY = 10 * U; } rr(x, y, w, h, r); X.fillStyle = fill || '#ffffff'; X.fill(); X.restore(); }
function wgTagPill(s, x, y, col, px) { X.save(); X.font = `600 ${px}px Inter, sans-serif`; const w = X.measureText(s).width + px * 1.4, h = px * 1.7; rr(x - w / 2, y - h / 2, w, h, h / 2); X.fillStyle = col; X.fill(); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, x, y + px * .05); X.restore(); return w; }
function wgPhys(n, t) { // balls dropped one after another into a box, simple and the same every time for a given t
  const B = [], g = 2600, dt = 1 / 120, R = [44, 56, 38, 50, 42, 60], wall = 300, floor = 330; let tt = 0;
  for (let i = 0; i < n; i++) B.push({ x: -200 + ((i * 97) % 400), y: -520 - i * 40, vx: (i % 2 ? 1 : -1) * 120, vy: 0, r: R[i % R.length], born: i * .28 });
  while (tt < t) { tt += dt; B.forEach(b => { if (tt < b.born) return; b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y + b.r > floor) { b.y = floor - b.r; b.vy *= -.55; b.vx *= .9; } if (b.x - b.r < -wall) { b.x = -wall + b.r; b.vx *= -.7; } if (b.x + b.r > wall) { b.x = wall - b.r; b.vx *= -.7; } });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = B[i], c = B[j]; if (tt < a.born || tt < c.born) continue; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + c.r; if (d < m) { const nx = dx / d, ny = dy / d, p = (m - d) / 2; a.x -= nx * p; a.y -= ny * p; c.x += nx * p; c.y += ny * p; const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (rv < 0) { const k = -rv * .8; a.vx -= k * nx; a.vy -= k * ny; c.vx += k * nx; c.vy += k * ny; } } } }
  return B.filter(b => t >= b.born); }
function wgFont(w, s, px, fam, max) { X.font = `${w} ${px}px ${fam}`; const m = X.measureText(s).width; if (max && m > max) { px *= max / m; X.font = `${w} ${px}px ${fam}`; } return px; }
const SERIF = '"Instrument Serif", "Playfair Display", serif', SANS = '"Inter Tight", Inter, sans-serif';
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE(L, o, lt); if (r0) return r0;
  const tt = lt - (L.at || 0) * (S.k || 1), k = L.wg, P = U, A = L.fill || '#d9674e';
  if (tt < 0) return { hw: 60 * P, hh: 60 * P };
  if (k === 'fexp' || k === 'fsplit') {
    X.fillStyle = L.bg || '#f3efe9'; X.fillRect(-W / 2, -H / 2, W, H);
    const bw = W * .9, bh = H * (k === 'fsplit' ? .44 : .38), by = H / 2 - bh - H * .06, q = clamp(tt / .5), e = E.out(q);
    // your talking video in a rounded frame with a soft glow border
    X.save(); X.translate(0, (1 - e) * H * .2); X.shadowColor = A; X.shadowBlur = 50 * P; rr(-bw / 2, by, bw, bh, 34 * P); X.fillStyle = '#ffffff'; X.fill(); X.shadowColor = 'transparent';
    X.lineWidth = 8 * P; X.strokeStyle = A; X.stroke(); X.save(); rr(-bw / 2, by, bw, bh, 34 * P); X.clip(); if (L.img) cover(L.img, -bw / 2, by, bw, bh); else { X.fillStyle = '#c9c3bb'; X.fillRect(-bw / 2, by, bw, bh); X.fillStyle = '#8f877d'; X.font = `600 ${40 * P}px Inter, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.hold == null ? 'Your video here' : L.hold), 0, by + bh / 2); } X.restore(); X.restore();
    const tq = clamp((tt - .2) / .5), te = E.back(tq), ch = H * (k === 'fsplit' ? .4 : .34), cw = W * .9, cy = -H / 2 + H * .07;
    X.save(); X.globalAlpha *= clamp(tq * 2); X.translate(0, cy + ch / 2); X.scale(.85 + .15 * te, .85 + .15 * te); X.translate(0, -ch / 2);
    wgCard(-cw / 2, 0, cw, ch, 30 * P, '#ffffff'); X.lineWidth = 3 * P; X.strokeStyle = A + '88'; rr(-cw / 2, 0, cw, ch, 30 * P); X.stroke();
    const pad = 24 * P, iw = k === 'fsplit' ? cw - pad * 2 : cw * .5, ih = ch - pad * 2;
    X.save(); rr(-cw / 2 + pad, pad, iw, ih, 20 * P); X.clip(); if (L.img1) cover(L.img1, -cw / 2 + pad, pad, iw, ih); else wgPh(-cw / 2 + pad, pad, iw, ih); X.restore();
    if (k === 'fexp') { const tx = -cw / 2 + pad * 2 + iw, mw = cw - iw - pad * 3; X.fillStyle = A; X.textAlign = 'left'; X.textBaseline = 'top'; X.font = `700 ${26 * P}px Inter, sans-serif`; X.fillText(String(L.sub || '').toUpperCase(), tx, pad * 2.2);
      X.fillStyle = '#1d1b19'; const words = String(L.text || '').split(/\s+/); let line = '', y = pad * 2.2 + 46 * P; const fs = 50 * P; X.font = `800 ${fs}px ${SANS}`;
      words.forEach(w => { const tst = line ? line + ' ' + w : w; if (X.measureText(tst).width > mw && line) { X.fillText(line, tx, y); y += fs * 1.1; line = w; } else line = tst; }); if (line) X.fillText(line, tx, y); }
    X.restore();
    return { hw: W / 2, hh: H / 2 };
  }
  if (k === 'fprompt') {
    const w = 820 * P, q = clamp(tt / .4), e = E.back(q), px = 36 * P; X.save(); X.globalAlpha *= clamp(q * 3); X.scale(.8 + .2 * e, .8 + .2 * e);
    const ph = 96 * P, top = -330 * P; wgCard(-w / 2, top, w, ph, 30 * P, '#ffffff'); X.fillStyle = A; X.beginPath(); X.arc(-w / 2 + 50 * P, top + ph / 2, 20 * P, 0, 7); X.fill();
    const s = String(L.text || ''), n = Math.floor(clamp((tt - .3) / Math.max(.5, s.length * .03)) * s.length); X.fillStyle = '#1d1b19'; X.font = `600 ${px}px Inter, sans-serif`; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(s.slice(0, n), -w / 2 + 90 * P, top + ph / 2);
    const aq = clamp((tt - .3 - s.length * .03) / .3); if (aq > 0) { X.strokeStyle = A; X.lineWidth = 5 * P; X.beginPath(); X.moveTo(0, top + ph + 10 * P); X.lineTo(0, top + ph + 10 * P + 40 * P * aq); X.stroke(); }
    const wq = clamp((tt - .5 - s.length * .03) / .4), wy = top + ph + 60 * P, wh = 440 * P; if (wq > 0) { X.save(); X.globalAlpha *= wq; X.translate(0, (1 - E.out(wq)) * 30 * P); wgCard(-w / 2, wy, w, wh, 26 * P, '#1b1a1f');
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { X.fillStyle = c; X.beginPath(); X.arc(-w / 2 + (30 + i * 26) * P, wy + 28 * P, 8 * P, 0, 7); X.fill(); });
      const ix = -w / 2 + 24 * P, iy = wy + 54 * P, iw = w - 48 * P, ih = wh - 110 * P; X.save(); rr(ix, iy, iw, ih, 14 * P); X.clip();
      if (L.img) cover(L.img, ix, iy, iw, ih); else { const cx = 0, cy = iy + ih / 2, tr = 90 * P; X.strokeStyle = '#ffffff'; X.lineWidth = 5 * P; X.beginPath(); X.moveTo(cx, cy - tr); X.lineTo(cx + tr, cy + tr * .7); X.lineTo(cx - tr, cy + tr * .7); X.closePath(); X.stroke();
        const lq = clamp((tt - 1.4 - s.length * .03) / .8); X.lineWidth = 6 * P; X.beginPath(); X.moveTo(ix, cy + 10 * P); X.lineTo(ix + (cx - ix) * Math.min(1, lq * 2), cy + 10 * P); X.stroke();
        if (lq > .5) ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#af52de'].forEach((c, i) => { X.strokeStyle = c; X.beginPath(); X.moveTo(cx + tr * .4, cy + 10 * P); X.lineTo(cx + tr * .4 + (iw / 2) * (lq - .5) * 2, cy - 30 * P + i * 16 * P); X.stroke(); }); }
      X.restore(); const pq = clamp((tt - 1 - s.length * .03) / 3); X.fillStyle = '#ffffff44'; rr(ix, wy + wh - 34 * P, iw, 6 * P, 3 * P); X.fill(); X.fillStyle = '#ffffff'; X.beginPath(); X.arc(ix + iw * pq, wy + wh - 31 * P, 10 * P, 0, 7); X.fill(); X.restore();
      if (L.sub) wgTagPill(String(L.sub), 0, wy + wh + 50 * P, A, 26 * P); }
    X.restore(); return { hw: w / 2, hh: 400 * P };
  }
  if (k === 'fgraph' || k === 'fphys' || k === 'fpose') {
    const w = 760 * P, h = 560 * P, q = clamp(tt / .4), e = E.back(q); X.save(); X.globalAlpha *= clamp(q * 3); X.scale(.85 + .15 * e, .85 + .15 * e);
    wgCard(-w / 2, -h / 2, w, h, 26 * P, k === 'fphys' ? '#f6f1ea' : '#ffffff'); if (L.text && k !== 'fgraph') wgTagPill(String(L.text), -w / 2 + 110 * P, -h / 2 + 40 * P, '#1d1b19', 24 * P);
    const t2 = Math.max(0, tt - .4);
    if (k === 'fgraph') { if (L.sub) wgTagPill(String(L.sub), -w / 2 + 90 * P, -h / 2 + 40 * P, '#1d1b19', 24 * P);
      X.fillStyle = '#1d1b19'; X.font = `italic 400 ${64 * P}px ${SERIF}`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.text || ''), 0, -h / 2 - 60 * P);
      const R = 110 * P, cx = -w / 2 + 170 * P, cy = 30 * P, ang = t2 * 2.4; X.strokeStyle = '#e2ddd6'; X.lineWidth = 2 * P; for (let gx = -w / 2 + 40 * P; gx < w / 2; gx += 60 * P) { X.beginPath(); X.moveTo(gx, -h / 2 + 80 * P); X.lineTo(gx, h / 2 - 20 * P); X.stroke(); }
      X.strokeStyle = '#1d1b19'; X.lineWidth = 4 * P; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.stroke(); X.beginPath(); X.moveTo(cx + R + 20 * P, cy); X.lineTo(w / 2 - 20 * P, cy); X.moveTo(cx + R + 40 * P, cy - R - 20 * P); X.lineTo(cx + R + 40 * P, cy + R + 20 * P); X.stroke();
      const px0 = cx + R + 40 * P, span = w / 2 - 40 * P - px0, len = Math.min(span, t2 * 140 * P); X.strokeStyle = A; X.lineWidth = 6 * P; X.beginPath();
      for (let x = 0; x <= len; x += 3 * P) { const a2 = ang - x / (60 * P), y = cy - Math.sin(a2) * R; x ? X.lineTo(px0 + x, y) : X.moveTo(px0 + x, y); } X.stroke();
      const dx = cx + Math.cos(ang) * R, dy = cy - Math.sin(ang) * R; X.fillStyle = A; X.beginPath(); X.arc(dx, dy, 12 * P, 0, 7); X.fill(); X.strokeStyle = A + '99'; X.setLineDash([8 * P, 8 * P]); X.lineWidth = 3 * P; X.beginPath(); X.moveTo(dx, dy); X.lineTo(px0, dy); X.stroke(); X.setLineDash([]); }
    if (k === 'fphys') { if (L.sub) { X.save(); X.font = `700 ${26 * P}px Inter, sans-serif`; X.fillStyle = '#e0301e'; X.textAlign = 'right'; X.textBaseline = 'middle'; X.fillText('↓ ' + L.sub, w / 2 - 30 * P, -h / 2 + 40 * P); X.restore(); }
      const s = P * .8, cols = [A, '#1d1b19', '#f2c94c', '#9b8cf0', '#7fd18b', '#1d1b19']; X.save(); X.translate(0, 40 * P); X.strokeStyle = '#1d1b19'; X.lineWidth = 6 * P; X.beginPath(); X.moveTo(-300 * s, -260 * s); X.lineTo(-300 * s, 330 * s); X.lineTo(300 * s, 330 * s); X.lineTo(300 * s, -260 * s); X.stroke();
      X.beginPath(); X.rect(-300 * s, -320 * s, 600 * s, 650 * s); X.clip(); wgPhys(6, t2).forEach((b, i) => { X.fillStyle = cols[i % cols.length]; X.beginPath(); X.arc(b.x * s, b.y * s, b.r * s, 0, 7); X.fill(); }); X.restore(); }
    if (k === 'fpose') { const ph = (Math.sin(t2 * 2.2) + 1) / 2, cx = 0, cy = -20 * P, sc = P * 1.1, j = (a, b) => a + (b - a) * ph;
      const pose = { la: [j(-1.5, -.6), j(1.5, .9)], ra: [j(1.5, .5), j(-1.5, -.8)], ll: [j(.25, -.45), j(.1, .5)], rl: [j(-.25, .5), j(-.1, -.2)] };
      X.strokeStyle = A; X.fillStyle = '#fff'; X.lineWidth = 16 * sc; X.lineCap = 'round'; X.lineJoin = 'round';
      const limb = (x, y, a1, a2, l1) => { const x1 = x + Math.sin(a1) * l1, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a1 + a2) * l1, y2 = y1 + Math.cos(a1 + a2) * l1; X.beginPath(); X.moveTo(x, y); X.lineTo(x1, y1); X.lineTo(x2, y2); X.stroke(); [[x1, y1], [x2, y2]].forEach(([a, b]) => { X.beginPath(); X.arc(a, b, 9 * sc, 0, 7); X.fill(); X.lineWidth = 4 * sc; X.stroke(); X.lineWidth = 16 * sc; }); };
      X.beginPath(); X.moveTo(cx, cy - 90 * sc); X.lineTo(cx, cy + 40 * sc); X.stroke();
      limb(cx, cy - 80 * sc, Math.PI / 2 + pose.la[0], pose.la[1] * .4, 60 * sc); limb(cx, cy - 80 * sc, -Math.PI / 2 + pose.ra[0], pose.ra[1] * .4, 60 * sc);
      limb(cx, cy + 40 * sc, pose.ll[0], pose.ll[1], 70 * sc); limb(cx, cy + 40 * sc, pose.rl[0], pose.rl[1], 70 * sc);
      X.lineWidth = 6 * sc; X.beginPath(); X.arc(cx, cy - 135 * sc, 40 * sc, 0, 7); X.fill(); X.stroke();
      const ky = h / 2 - 50 * P, kx0 = -w / 2 + 70 * P, kd = (w - 140 * P) / 6, head = (t2 * .8) % 1; X.strokeStyle = '#1d1b19'; X.lineWidth = 3 * P; X.beginPath(); X.moveTo(kx0, ky); X.lineTo(kx0 + kd * 6, ky); X.stroke();
      for (let i = 0; i <= 6; i++) { const x = kx0 + i * kd, on = i / 6 <= head; X.save(); X.translate(x, ky); X.rotate(Math.PI / 4); X.fillStyle = on ? A : '#ffffff'; X.fillRect(-10 * P, -10 * P, 20 * P, 20 * P); X.strokeRect(-10 * P, -10 * P, 20 * P, 20 * P); X.restore(); }
      X.fillStyle = '#1d1b19'; X.fillRect(kx0 + kd * 6 * head - 2 * P, ky - 26 * P, 4 * P, 52 * P); }
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'finfo') {
    const w = 800 * P, h = 360 * P + Math.min(4, (L.items || []).length) * 56 * P, q = clamp(tt / .4), e = E.back(q); X.save(); X.globalAlpha *= clamp(q * 3); X.scale(.85 + .15 * e, .85 + .15 * e);
    wgCard(-w / 2, -h / 2, w, h, 22 * P, '#ffffff'); X.lineWidth = 3 * P; X.strokeStyle = A; rr(-w / 2, -h / 2, w, h, 22 * P); X.stroke();
    if (L.tag) { X.save(); X.font = `700 ${22 * P}px Inter, sans-serif`; const tw = X.measureText(L.tag).width + 30 * P; rr(w / 2 - tw - 24 * P, -h / 2 + 22 * P, tw, 40 * P, 8 * P); X.fillStyle = A; X.fill(); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(L.tag, w / 2 - tw / 2 - 24 * P, -h / 2 + 43 * P); X.restore(); }
    let lx = -w / 2 + 40 * P; if (L.img) { X.save(); rr(lx, -h / 2 + 80 * P, 120 * P, 120 * P, 20 * P); X.clip(); cover(L.img, lx, -h / 2 + 80 * P, 120 * P, 120 * P); X.restore(); lx += 150 * P; }
    const tq = clamp((tt - .2) / .4); X.save(); X.globalAlpha *= tq; X.fillStyle = '#1d1b19'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; wgFont('italic 400', String(L.text || ''), 120 * P, SERIF, w / 2 - lx + w / 2 - 60 * P); X.fillText(String(L.text || ''), lx, -h / 2 + 190 * P);
    X.font = `500 ${28 * P}px "JetBrains Mono", ui-monospace, monospace`; X.fillStyle = '#6b655e'; X.fillText(String(L.sub || ''), lx, -h / 2 + 245 * P); X.restore();
    const its = (L.items || []).slice(0, 4), ih = 56 * P, h2 = its.length * ih; its.forEach((it, n) => { const iq = clamp((tt - .7 - n * .45) / .8), y = h / 2 - 50 * P - (its.length - 1 - n) * ih; X.save(); X.fillStyle = A; X.beginPath(); X.arc(-w / 2 + 60 * P, y, 20 * P, 0, 7); X.fill(); X.fillStyle = '#fff'; X.font = `700 ${22 * P}px Inter, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(n + 1), -w / 2 + 60 * P, y + 1 * P);
      X.font = `600 ${34 * P}px Inter, sans-serif`; X.textAlign = 'left'; const tw = X.measureText(it).width; X.fillStyle = A + '33'; X.fillRect(-w / 2 + 100 * P, y - 22 * P, tw * iq, 44 * P); X.fillStyle = '#1d1b19'; X.fillText(it, -w / 2 + 100 * P, y + 2 * P); X.restore(); });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'ffolder') {
    const w = 840 * P, h = 330 * P, q = clamp(tt / .4), e = E.back(q), items = (L.items || []).slice(0, 5), gap = L.gap || .5; X.save(); X.globalAlpha *= clamp(q * 3); X.scale(.85 + .15 * e, .85 + .15 * e);
    wgCard(-w / 2, -h / 2, w, h, 20 * P, '#ffffff'); X.lineWidth = 3 * P; X.strokeStyle = A + 'aa'; rr(-w / 2, -h / 2, w, h, 20 * P); X.stroke();
    const fx = -w / 2 + 30 * P, fy = -h / 2 + 70 * P, fw = 270 * P, fh = 190 * P; X.fillStyle = A; rr(fx, fy - 22 * P, fw * .45, 40 * P, 10 * P); X.fill(); rr(fx, fy, fw, fh, 16 * P); X.fill();
    if (L.img) { X.save(); rr(fx + 16 * P, fy + 16 * P, fw - 32 * P, fh - 32 * P, 10 * P); X.clip(); cover(L.img, fx + 16 * P, fy + 16 * P, fw - 32 * P, fh - 32 * P); X.restore(); }
    const tx = fx + fw + 40 * P; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillStyle = A; X.font = `700 ${22 * P}px Inter, sans-serif`; X.fillText(String(L.label || '').toUpperCase(), tx, -h / 2 + 70 * P);
    X.fillStyle = '#1d1b19'; wgFont('800', String(L.text || ''), 46 * P, SANS, w / 2 - tx - 30 * P); X.fillText(String(L.text || ''), tx, -h / 2 + 125 * P);
    items.forEach((s, i) => { const iq = clamp((tt - .5 - i * gap) / .3), y = -h / 2 + 175 * P + i * 44 * P; X.save(); X.globalAlpha *= .35 + .65 * iq; X.fillStyle = iq > 0 ? A : '#d6d2cc'; X.beginPath(); X.arc(tx + 12 * P, y, 12 * P, 0, 7); X.fill();
      if (iq > 0) { X.strokeStyle = '#fff'; X.lineWidth = 4 * P; X.beginPath(); X.moveTo(tx + 6 * P, y); X.lineTo(tx + 11 * P, y + 5 * P); X.lineTo(tx + 19 * P, y - 5 * P); X.stroke(); }
      X.fillStyle = '#1d1b19'; X.font = `500 ${28 * P}px Inter, sans-serif`; X.textBaseline = 'middle'; if (iq > 0) X.fillText(s, tx + 38 * P, y + 1 * P); else { X.fillStyle = '#e8e4de'; rr(tx + 38 * P, y - 8 * P, 240 * P, 16 * P, 8 * P); X.fill(); } X.restore(); });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  // ----- animated icons -----
  if (k[0] === 'i') {
    const q = clamp(tt / .4), e = E.back(q), s = 120 * P; X.save(); X.globalAlpha *= clamp(q * 3); X.scale(e, e);
    if (k === 'imascot') { const hop = Math.abs(Math.sin(tt * 3)) * 26 * P, sq = 1 + Math.sin(tt * 6) * .04, blink = (tt % 3) > 2.85; X.translate(0, -hop); X.scale(1 / sq, sq);
      X.fillStyle = 'rgba(0,0,0,.15)'; X.beginPath(); X.ellipse(0, s * 1.02 + hop, s * .8, s * .12, 0, 0, 7); X.fill();
      X.fillStyle = A; rr(-s * .9, -s * .7, s * 1.8, s * 1.5, s * .45); X.fill(); X.fillStyle = 'rgba(255,255,255,.25)'; rr(-s * .7, -s * .6, s * .6, s * .3, s * .15); X.fill();
      X.fillStyle = A; [-1, 1].forEach(d => { X.save(); X.translate(d * s * .95, s * .05); X.rotate(d * (d > 0 ? Math.sin(tt * 8) * .6 - .3 : .25)); rr(-s * .12, -s * .45, s * .24, s * .5, s * .12); X.fill(); X.restore(); });
      [-.55, -.2, .2, .55].forEach(x => { rr(s * x - s * .1, s * .7, s * .2, s * .28, s * .08); X.fill(); });
      X.fillStyle = '#1d1b19'; [-1, 1].forEach(d => { if (blink) X.fillRect(d * s * .35 - s * .12, -s * .1, s * .24, s * .05); else { X.beginPath(); X.ellipse(d * s * .35, -s * .08, s * .1, s * .14, 0, 0, 7); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(d * s * .35 + s * .03, -s * .13, s * .035, 0, 7); X.fill(); X.fillStyle = '#1d1b19'; } });
      X.strokeStyle = '#1d1b19'; X.lineWidth = s * .05; X.lineCap = 'round'; X.beginPath(); X.arc(0, s * .18, s * .16, .2, Math.PI - .2); X.stroke();
      X.fillStyle = '#ff7a8a88'; [-1, 1].forEach(d => { X.beginPath(); X.ellipse(d * s * .58, s * .15, s * .12, s * .07, 0, 0, 7); X.fill(); }); }
    if (k === 'ibulb') { const gl = .5 + .5 * Math.sin(tt * 4), on = clamp((tt - .2) / .3); X.save(); X.globalAlpha *= on; const gr = X.createRadialGradient(0, -s * .2, s * .2, 0, -s * .2, s * (1.6 + gl * .3)); gr.addColorStop(0, A + 'cc'); gr.addColorStop(1, A + '00'); X.fillStyle = gr; X.beginPath(); X.arc(0, -s * .2, s * 2, 0, 7); X.fill();
        X.strokeStyle = A; X.lineWidth = s * .08; X.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI * .9 + i * Math.PI * .8 / 6 * 1, r1 = s * 1.05, r2 = s * (1.3 + gl * .12); X.beginPath(); X.moveTo(Math.cos(a) * r1, -s * .2 + Math.sin(a) * r1); X.lineTo(Math.cos(a) * r2, -s * .2 + Math.sin(a) * r2); X.stroke(); } X.restore();
      X.fillStyle = on > .5 ? A : '#e8e4de'; X.beginPath(); X.arc(0, -s * .25, s * .72, Math.PI * .8, Math.PI * .2); X.lineTo(s * .3, s * .55); X.lineTo(-s * .3, s * .55); X.closePath(); X.fill(); X.strokeStyle = '#1d1b19'; X.lineWidth = s * .06; X.stroke();
      X.fillStyle = '#8a8f99'; for (let i = 0; i < 3; i++) { rr(-s * .32, s * .6 + i * s * .14, s * .64, s * .1, s * .04); X.fill(); } }
    if (k === 'ifire') { const fl = (a, b, c) => { X.beginPath(); X.moveTo(0, s * .9); for (let i = 0; i <= 20; i++) { const u = i / 20, ang = Math.PI * u, r = s * a * (1 + .12 * Math.sin(tt * 9 + u * 7 + c)), y = s * .9 - Math.sin(ang) * r * .7 - (u > .3 && u < .7 ? 0 : 0); X.lineTo(Math.cos(ang) * r * .7, y - Math.pow(Math.sin(ang), 6) * s * b * (1 + .15 * Math.sin(tt * 11 + c))); } X.closePath(); X.fill(); };
      X.fillStyle = A; fl(1, 1.3, 0); X.fillStyle = '#ffb020'; fl(.7, .9, 1.7); X.fillStyle = '#fff1b0'; fl(.4, .5, 3.1);
      for (let i = 0; i < 6; i++) { const p = ((tt * .8 + i / 6) % 1); X.fillStyle = `rgba(255,180,60,${1 - p})`; X.beginPath(); X.arc(Math.sin(i * 7 + tt * 3) * s * .5, s * .4 - p * s * 1.8, s * .05, 0, 7); X.fill(); } }
    if (k === 'iheart') { const beat = 1 + .12 * Math.max(0, Math.sin(tt * 7)) , bq = clamp((tt - .1) / .6); X.save(); X.scale(beat, beat); X.fillStyle = A; X.beginPath(); X.moveTo(0, s * .8); X.bezierCurveTo(-s * 1.3, -s * .1, -s * .7, -s * 1.1, 0, -s * .45); X.bezierCurveTo(s * .7, -s * 1.1, s * 1.3, -s * .1, 0, s * .8); X.fill(); X.fillStyle = 'rgba(255,255,255,.35)'; X.beginPath(); X.ellipse(-s * .45, -s * .45, s * .16, s * .1, -.6, 0, 7); X.fill(); X.restore();
      if (bq < 1) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = s * (1 + bq * 1.2); X.save(); X.globalAlpha *= 1 - bq; X.fillStyle = i % 2 ? A : '#ffd23f'; X.beginPath(); X.arc(Math.cos(a) * r, Math.sin(a) * r, s * .1, 0, 7); X.fill(); X.restore(); } }
    if (k === 'icheck') { const dq = clamp((tt - .2) / .45); X.fillStyle = A; X.beginPath(); X.arc(0, 0, s, 0, 7); X.fill(); X.strokeStyle = '#fff'; X.lineWidth = s * .2; X.lineCap = 'round'; X.lineJoin = 'round';
      const pts = [[-s * .45, 0], [-s * .12, s * .32], [s * .5, -s * .35]], l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]), L0 = (l1 + l2) * dq;
      X.beginPath(); X.moveTo(...pts[0]); if (L0 <= l1) X.lineTo(pts[0][0] + (pts[1][0] - pts[0][0]) * L0 / l1, pts[0][1] + (pts[1][1] - pts[0][1]) * L0 / l1); else { X.lineTo(...pts[1]); const u = (L0 - l1) / l2; X.lineTo(pts[1][0] + (pts[2][0] - pts[1][0]) * u, pts[1][1] + (pts[2][1] - pts[1][1]) * u); } X.stroke();
      const rq = clamp((tt - .6) / .5); if (rq > 0 && rq < 1) { X.strokeStyle = A; X.globalAlpha *= 1 - rq; X.lineWidth = s * .08; X.beginPath(); X.arc(0, 0, s * (1 + rq * .6), 0, 7); X.stroke(); } }
    if (k === 'ispark') { const star = (x, y, r, a) => { X.save(); X.translate(x, y); X.rotate(a); X.beginPath(); for (let i = 0; i < 8; i++) { const rr2 = i % 2 ? r * .28 : r, an = i * Math.PI / 4; X.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } X.closePath(); X.fill(); X.restore(); };
      X.fillStyle = A; [[0, 0, 1, 0], [-.9, -.7, .5, 1.3], [.85, -.5, .4, 2.1], [.7, .8, .35, .7], [-.8, .7, .3, 2.7]].forEach(([x, y, r, p]) => { const tw = .6 + .4 * Math.abs(Math.sin(tt * 3 + p * 2)); star(x * s, y * s, r * s * tw, tt * .5 + p); }); }
    if (k === 'irocket') { const lq = clamp((tt - .8) / 1.2), ly = -E.inOut(lq) * H * .5, sh = lq < .01 ? Math.sin(tt * 60) * 3 * P : 0; X.translate(sh, ly);
      for (let i = 0; i < 8; i++) { const p = (tt * 2 + i / 8) % 1; X.fillStyle = `rgba(${i % 2 ? '255,170,60' : '255,230,150'},${1 - p})`; X.beginPath(); X.arc((Math.sin(i * 5 + tt * 9)) * s * .15, s * .9 + p * s * (1 + lq * 2), s * (.18 - p * .12), 0, 7); X.fill(); }
      X.fillStyle = '#f2f2f2'; X.beginPath(); X.moveTo(0, -s * 1.1); X.bezierCurveTo(s * .5, -s * .7, s * .45, s * .3, s * .3, s * .7); X.lineTo(-s * .3, s * .7); X.bezierCurveTo(-s * .45, s * .3, -s * .5, -s * .7, 0, -s * 1.1); X.fill();
      X.fillStyle = A; X.beginPath(); X.moveTo(-s * .3, s * .3); X.lineTo(-s * .65, s * .85); X.lineTo(-s * .3, s * .7); X.fill(); X.beginPath(); X.moveTo(s * .3, s * .3); X.lineTo(s * .65, s * .85); X.lineTo(s * .3, s * .7); X.fill();
      X.fillStyle = A; X.beginPath(); X.arc(0, -s * .2, s * .2, 0, 7); X.fill(); X.fillStyle = '#bfe3ff'; X.beginPath(); X.arc(0, -s * .2, s * .12, 0, 7); X.fill(); }
    if (k === 'ibell') { const sw = Math.sin(tt * 14) * .35 * Math.max(0, Math.sin(tt * 1.5)); X.translate(0, -s * .9); X.rotate(sw); X.translate(0, s * .9);
      X.fillStyle = A; X.beginPath(); X.moveTo(-s * .85, s * .55); X.quadraticCurveTo(-s * .7, s * .35, -s * .65, -s * .2); X.quadraticCurveTo(-s * .6, -s * .85, 0, -s * .85); X.quadraticCurveTo(s * .6, -s * .85, s * .65, -s * .2); X.quadraticCurveTo(s * .7, s * .35, s * .85, s * .55); X.closePath(); X.fill();
      X.fillStyle = '#1d1b19'; X.beginPath(); X.arc(-sw * s * .4, s * .7, s * .16, 0, 7); X.fill(); X.fillStyle = A; X.beginPath(); X.arc(0, -s * .9, s * .1, 0, 7); X.fill();
      X.strokeStyle = A; X.lineWidth = s * .07; X.lineCap = 'round'; if (Math.abs(sw) > .1) [-1, 1].forEach(d => { X.beginPath(); X.arc(d * s * 1.05, -s * .2, s * .3, d > 0 ? -.8 : Math.PI - .8 + 0, d > 0 ? .8 : Math.PI + .8); X.stroke(); }); }
    if (k === 'iarrow') { const b = Math.sin(tt * 6) * s * .25; X.translate(0, b); X.fillStyle = A; X.strokeStyle = '#1d1b19'; X.lineWidth = s * .08; X.lineJoin = 'round'; X.beginPath(); X.moveTo(0, s * .9); X.lineTo(-s * .75, 0); X.lineTo(-s * .3, 0); X.lineTo(-s * .3, -s * .9); X.lineTo(s * .3, -s * .9); X.lineTo(s * .3, 0); X.lineTo(s * .75, 0); X.closePath(); X.fill(); X.stroke(); }
    X.restore(); return { hw: s * 1.2, hh: s * 1.2 };
  }
  // ----- kinetic titles -----
  if (k === 'tslam') { const q = clamp(tt / .22), land = tt > .22, shk = land ? Math.max(0, 1 - (tt - .22) / .35) : 0, s0 = 3 - 2 * E.out(q); let fs = 170 * P;
    X.save(); X.translate(Math.sin(tt * 70) * 14 * P * shk, Math.cos(tt * 61) * 10 * P * shk); X.scale(s0, s0); X.globalAlpha *= clamp(q * 2); fs = wgFont(`italic 900`, String(L.text || ''), fs, SANS, W * .85);
    const tw = X.measureText(String(L.text || '')).width; X.save(); X.rotate(-.04); rr(-tw / 2 - 30 * P, -fs * .62, tw + 60 * P, fs * 1.2, 14 * P); X.fillStyle = A; X.fill(); X.restore();
    X.fillStyle = L.color || '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.text || ''), 0, fs * .04); X.restore();
    if (land) { const dq = clamp((tt - .22) / .6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = (tw / 2 + 40 * P) * (1 + dq * .5); X.save(); X.globalAlpha *= 1 - dq; X.fillStyle = A; X.beginPath(); X.arc(Math.cos(a) * r, Math.sin(a) * r * .5, 10 * P * (1 - dq), 0, 7); X.fill(); X.restore(); } }
    return { hw: tw / 2 + 40 * P, hh: fs * .7 }; }
  if (k === 'tserif') { const a = String(L.text || ''), b = String(L.sub || ''), fs = 92 * P; X.font = `800 ${fs}px ${SANS}`; const wa = X.measureText(a + ' ').width; X.font = `italic 400 ${fs * 1.25}px ${SERIF}`; const wb = X.measureText(b).width, tot = wa + wb, x0 = -tot / 2;
    const q1 = clamp(tt / .35), q2 = clamp((tt - .35) / .45); X.textAlign = 'left'; X.textBaseline = 'alphabetic';
    X.save(); X.globalAlpha *= q1; X.fillStyle = L.color || '#1d1b19'; X.font = `800 ${fs}px ${SANS}`; X.fillText(a, x0, fs * .35 + (1 - E.out(q1)) * 30 * P); X.restore();
    if (q2 > 0) { X.save(); X.beginPath(); X.rect(x0 + wa - 10 * P, -fs * 1.4, (wb + 40 * P) * E.out(q2), fs * 2.4); X.clip(); X.fillStyle = A; X.font = `italic 400 ${fs * 1.25}px ${SERIF}`; X.fillText(b, x0 + wa, fs * .35); X.restore(); }
    return { hw: tot / 2 + 20 * P, hh: fs }; }
  if (k === 'tmark') { const s = String(L.text || ''); let fs = 88 * P; fs = wgFont('800', s, fs, SANS, W * .85); const tw = X.measureText(s).width, mq = clamp((tt - .15) / .5);
    X.save(); X.fillStyle = L.fill || '#ffd23f'; X.globalAlpha *= .95; X.beginPath(); const mx = -tw / 2 - 16 * P, mw = (tw + 32 * P) * E.inOut(mq); X.moveTo(mx, -fs * .35); X.lineTo(mx + mw, -fs * .42); X.lineTo(mx + mw + 6 * P, fs * .42); X.lineTo(mx - 4 * P, fs * .5); X.closePath(); X.fill(); X.restore();
    X.fillStyle = L.color || '#111'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.globalAlpha *= clamp(tt / .2); X.fillText(s, 0, fs * .04); return { hw: tw / 2 + 20 * P, hh: fs * .6 }; }
  if (k === 'tmask') { const s = String(L.text || ''); let fs = 120 * P; fs = wgFont('900', s, fs, SANS, W * .85); const tw = X.measureText(s).width, lq = clamp(tt / .4), rq = clamp((tt - .25) / .5), sq = clamp((tt - .6) / .4);
    X.fillStyle = L.fill || '#fff'; X.fillRect(-tw / 2 * E.out(lq), fs * .45, tw * E.out(lq), 6 * P);
    X.save(); X.beginPath(); X.rect(-W, -fs * 1.2, W * 2, fs * 1.65); X.clip(); X.fillStyle = L.color || '#fff'; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillText(s, 0, fs * .4 + (1 - E.out(rq)) * fs * 1.2); X.restore();
    if (L.sub && sq > 0) { X.save(); X.beginPath(); X.rect(-W, fs * .5, W * 2, fs); X.clip(); X.fillStyle = L.color || '#fff'; X.font = `500 ${fs * .32}px Inter, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'top'; X.globalAlpha *= .85; X.fillText(String(L.sub), 0, fs * .62 - (1 - E.out(sq)) * fs * .5); X.restore(); }
    return { hw: tw / 2 + 10 * P, hh: fs }; }
  if (k === 'tcount') { const target = parseFloat(String(L.text || '0').replace(/[^0-9.]/g, '')) || 0, q = clamp(tt / Math.max(.2, L.len || 1.6)), v = target * E.out(q), dec = /\./.test(String(L.text)) ? 1 : 0;
    const s = v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); let fs = 150 * P; fs = wgFont('900', s.replace(/\d/g, '8'), fs, SANS, W * .85); X.fillStyle = L.color || '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle';
    const pop = q >= 1 ? 1 + .1 * Math.max(0, 1 - (tt - (L.len || 1.6)) / .25) : 1; X.save(); X.scale(pop, pop); X.fillText(s, 0, 0); X.restore();
    const bw = 520 * P; X.fillStyle = 'rgba(255,255,255,.2)'; rr(-bw / 2, fs * .62, bw, 12 * P, 6 * P); X.fill(); X.fillStyle = A; rr(-bw / 2, fs * .62, bw * q, 12 * P, 6 * P); X.fill();
    if (L.sub) { X.font = `600 ${fs * .26}px Inter, sans-serif`; X.globalAlpha *= clamp((tt - .3) / .3); X.fillStyle = L.color || '#fff'; X.fillText(String(L.sub), 0, fs * .95); }
    return { hw: Math.max(bw / 2, X.measureText(s).width / 2), hh: fs * 1.1 }; }
  if (k === 'tstack') { const ws = String(L.text || '').split(/\s+/).filter(Boolean).slice(0, 5), sizes = [1, 1.5, .9, 1.3, 1.1], base = 96 * P; let y = 0; const rows = ws.map((w, i) => { const fs = base * sizes[i % sizes.length]; const r = { w, fs, y: y + fs * .5 }; y += fs * .95; return r; }), tot = y;
    rows.forEach((r, i) => { const q = clamp((tt - i * .22) / .3); if (q <= 0) return; X.save(); X.globalAlpha *= clamp(q * 2); X.translate((i % 2 ? 1 : -1) * (1 - E.out(q)) * W * .4, r.y - tot / 2); X.rotate((i % 2 ? .03 : -.03) * (1 - q)); const it = i % 2 === 1;
      X.font = it ? `italic 400 ${r.fs * 1.1}px ${SERIF}` : `900 ${r.fs}px ${SANS}`; X.fillStyle = it ? A : (L.color || '#fff'); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(it ? r.w : r.w.toUpperCase(), 0, 0); X.restore(); });
    return { hw: W * .4, hh: tot / 2 }; }
  return null;
};

/* ---------- Tiles and 3D: tiles that pop in, connected cubes with a stat card, an animated phone, 3D bars ---------- */
const WG_TILES = [
  ['Four tiles', () => ({ kind: 'wg', wg: 'etiles', items: ['CUT', 'ZOOM', 'TEXT', 'SOUND'], c1: '#3d5cf5', c2: '#d9c93a', c3: '#d9434b', c4: '#4fbf5f', nums: 'y', gap: .3, x: .5, y: .42, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Four tiles' })],
  ['Cubes and stat card', () => ({ kind: 'wg', wg: 'ecubes', text: 'TEXT', sub: 'CHARTS', tag: 'Views this month', num: '+9%', fill: '#c8664e', bg: '#fbf8f2', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Cubes and stat card' })],
  ['Animated phone', () => ({ kind: 'wg', wg: 'ephone', text: 'Make video', sub: 'Your video is ready', mid: 'Edited, captioned, ready to post', items: ['Your title here', 'A highlighted line', 'One more line'], fill: '#34d27b', x: .5, y: .46, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Animated phone' })],
  ['3D bar chart', () => ({ kind: 'wg', wg: 'ebars', items: ['Mon 30', 'Tue 55', 'Wed 42', 'Thu 80', 'Fri 100'], text: 'Weekly views', fill: '#4f7dff', x: .5, y: .5, size: 1, at: .1, anim: 'none', loop: 'none', label: '3D bar chart' })],
  ['Spinning 3D card', () => ({ kind: 'wg', wg: 'ecard3d', text: 'NEW DROP', sub: 'out now', fill: '#e0301e', color: '#ffffff', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Spinning 3D card' })],
  ['Word ring', () => ({ kind: 'wg', wg: 'ering', text: 'EDIT • CUT • ZOOM • POST • ', fill: '#ffd23f', color: '#ffffff', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Word ring' })]
];
/* ---------- Stickers (Pro): richer animated stickers ---------- */
const WG_STICKERS = [
  ['Boom burst', () => ({ kind: 'wg', wg: 'sboom', text: 'BOOM!', fill: '#ffd23f', color: '#e0301e', x: .5, y: .4, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Boom burst' })],
  ['Speech bubble', () => ({ kind: 'wg', wg: 'sbubble', text: 'Wait for it…', fill: '#ffffff', color: '#111111', x: .5, y: .3, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Speech bubble' })],
  ['Confetti pop', () => ({ kind: 'wg', wg: 'sconf', fill: '#ff3d6e', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Confetti pop' })],
  ['Circle and arrow', () => ({ kind: 'wg', wg: 'sscrib', text: 'look here', fill: '#e0301e', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Circle and arrow' })],
  ['Stamp', () => ({ kind: 'wg', wg: 'sstamp', text: 'DONE', fill: '#e0301e', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Stamp' })],
  ['Spinning badge', () => ({ kind: 'wg', wg: 'sbadge', text: 'NEW', sub: 'MUST SEE • MUST SEE • ', fill: '#ffd23f', color: '#111111', x: .72, y: .3, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Spinning badge' })],
  ['Lightning', () => ({ kind: 'wg', wg: 'sbolt', fill: '#ffe14d', x: .5, y: .4, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Lightning' })],
  ['Bubble letters', () => ({ kind: 'wg', wg: 'swow', text: 'WOW', fill: '#ff7ac6', color: '#ffffff', x: .5, y: .4, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Bubble letters' })],
  ['Crown drop', () => ({ kind: 'wg', wg: 'scrown', fill: '#ffc83d', x: .5, y: .3, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Crown drop' })],
  ['Sound bars', () => ({ kind: 'wg', wg: 'swave', fill: '#2bd96b', x: .5, y: .8, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Sound bars' })],
  ['Progress ring', () => ({ kind: 'wg', wg: 'sring', text: '100', sub: 'done', len: 2, fill: '#2bd96b', color: '#ffffff', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Progress ring' })],
  ['Glossy smiley', () => ({ kind: 'wg', wg: 'ssmile', fill: '#ffcf33', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none', label: 'Glossy smiley' })]
];
WG_GROUPS.push(['Tiles and 3D', WG_TILES], ['Stickers', WG_STICKERS]);
Object.assign(WG_FIELDS, {
  etiles: [['items', 'Words on the tiles (up to 4)', 'lines'], ['c1', 'Tile 1 colour', 'color'], ['c2', 'Tile 2 colour', 'color'], ['c3', 'Tile 3 colour', 'color'], ['c4', 'Tile 4 colour', 'color'], ['nums', 'Numbers under the words', 'sel', [['y', 'Show'], ['n', 'Hide']]], ['gap', 'Time between tiles', 'num', .1, 1, .05]],
  ecubes: [['text', 'Left cube word', 'line'], ['sub', 'Right cube word', 'line'], ['tag', 'Card title', 'line'], ['num', 'Big number', 'line'], ['fill', 'Main cube colour', 'color'], ['bg', 'Card colour', 'color']],
  ephone: [['img', 'Your video or picture on the screen', 'pic'], ['text', 'Button words', 'line'], ['sub', 'Pop-up words', 'line'], ['items', 'Lines on the screen (up to 3, one per line)', 'lines'], ['mid', 'Words under the phone (leave empty for none)', 'line'], ['fill', 'Button and highlight colour', 'color'], ['color', 'Screen text colour', 'color']],
  ebars: [['text', 'Title', 'line'], ['items', 'Bars: a name then a number (up to 6)', 'lines'], ['fill', 'Bar colour', 'color']],
  ecard3d: [['text', 'Big words', 'line'], ['sub', 'Small words', 'line'], ['img', 'Picture on the back (optional)', 'pic'], ['fill', 'Card colour', 'color'], ['color', 'Text colour', 'color']],
  ering: [['text', 'Words around the ring', 'line'], ['fill', 'Centre colour', 'color'], ['color', 'Text colour', 'color']],
  sboom: [['text', 'Word', 'line'], ['fill', 'Burst colour', 'color'], ['color', 'Text colour', 'color']],
  sbubble: [['text', 'Words in the bubble', 'line'], ['fill', 'Bubble colour', 'color'], ['color', 'Text colour', 'color']],
  sconf: [['fill', 'Main colour', 'color']],
  sscrib: [['text', 'Hand-written words', 'line'], ['fill', 'Pen colour', 'color']],
  sstamp: [['text', 'Stamp word', 'line'], ['fill', 'Ink colour', 'color']],
  sbadge: [['text', 'Middle word', 'line'], ['sub', 'Words around it', 'line'], ['fill', 'Badge colour', 'color'], ['color', 'Text colour', 'color']],
  sbolt: [['fill', 'Bolt colour', 'color']],
  swow: [['text', 'Word', 'line'], ['fill', 'Letter colour', 'color'], ['color', 'Shine colour', 'color']],
  scrown: [['fill', 'Crown colour', 'color']],
  swave: [['fill', 'Bar colour', 'color']],
  sring: [['text', 'Number to count to', 'line'], ['sub', 'Word under it', 'line'], ['len', 'Time to fill', 'num', .3, 6, .1], ['fill', 'Ring colour', 'color'], ['color', 'Number colour', 'color']],
  ssmile: [['fill', 'Face colour', 'color']]
});
function wgShade(hex, f) { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return hex; const n = parseInt(m[1], 16); let r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
  if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; } return `rgb(${r | 0},${g | 0},${b | 0})`; }
// an iso cube centred at (cx, cy) with edge s; top, left and right faces
function wgCube(cx, cy, s, col, ln) {
  const dx = s * .866, dy = s * .5; X.save(); X.lineJoin = 'round'; X.lineWidth = Math.max(1, s * .02); X.strokeStyle = ln || 'rgba(0,0,0,.35)';
  const face = (pts, f) => { X.beginPath(); pts.forEach(([x, y], i) => i ? X.lineTo(cx + x, cy + y) : X.moveTo(cx + x, cy + y)); X.closePath(); X.fillStyle = f; X.fill(); X.stroke(); };
  face([[0, -s], [dx, -s + dy], [0, -s + 2 * dy], [-dx, -s + dy]], wgShade(col, .18));
  face([[-dx, -s + dy], [0, -s + 2 * dy], [0, s], [-dx, s - dy]], col);
  face([[0, -s + 2 * dy], [dx, -s + dy], [dx, s - dy], [0, s]], wgShade(col, -.18)); X.restore();
}
function wgStar(n, r1, r2) { X.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; i ? X.lineTo(Math.cos(a) * r, Math.sin(a) * r) : X.moveTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); }
const WG_BASE3 = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE3(L, o, lt); if (r0) return r0;
  const tt = lt - (L.at || 0) * (S.k || 1), k = L.wg, P = U, A = L.fill || '#d9674e', TAU = Math.PI * 2;
  if (!/^(e|s)[a-z0-9]+$/.test(k || '')) return null;
  if (tt < 0) return { hw: 60 * P, hh: 60 * P };
  if (k === 'etiles') {
    const it = (L.items || []).map(String).filter(s => s.trim()).slice(0, 4), cols = [L.c1, L.c2, L.c3, L.c4], n = Math.max(1, it.length), ts = 250 * P, gp = 26 * P;
    const cn = n === 1 ? 1 : 2, rn = Math.ceil(n / cn), tw = cn * ts + (cn - 1) * gp, th = rn * ts + (rn - 1) * gp, all = (n - 1) * (L.gap || .3) + .5;
    it.forEach((s, i) => { const q = clamp((tt - i * (L.gap || .3)) / .45); if (q <= 0) return; const cx = -tw / 2 + (i % cn) * (ts + gp) + ts / 2, cy = -th / 2 + Math.floor(i / cn) * (ts + gp) + ts / 2;
      const hot = tt > all ? Math.floor((tt - all) / .7) % n === i : false, hp = hot ? Math.sin(((tt - all) % .7) / .7 * Math.PI) : 0, sc = E.back(q) * (1 + hp * .06), c = cols[i] || ['#3d5cf5', '#d9c93a', '#d9434b', '#4fbf5f'][i];
      X.save(); X.translate(cx, cy + (1 - q) * 60 * P); X.scale(sc, sc); X.globalAlpha *= clamp(q * 2.5);
      X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 26 * P; X.shadowOffsetY = 12 * P; rr(-ts / 2, -ts / 2, ts, ts, 30 * P);
      const g = X.createLinearGradient(0, -ts / 2, 0, ts / 2); g.addColorStop(0, wgShade(c, .14)); g.addColorStop(1, wgShade(c, -.22)); X.fillStyle = g; X.fill(); X.shadowColor = 'transparent';
      X.lineWidth = 4 * P; X.strokeStyle = `rgba(255,255,255,${.55 + hp * .45})`; X.stroke();
      const fs = wgFont('900', s, 64 * P, SANS, ts * .8); X.textAlign = 'center'; X.textBaseline = 'middle'; const ty = L.nums === 'n' ? 0 : -18 * P;
      X.fillStyle = 'rgba(20,20,40,.85)'; X.fillText(s, 3 * P, ty + 6 * P); X.fillStyle = '#ffffff'; X.fillText(s, 0, ty);
      if (L.nums !== 'n') { X.font = `800 ${40 * P}px ${SANS}`; X.globalAlpha *= .9; X.fillText(String(i + 1), 0, ts * .26); }
      X.restore(); });
    return { hw: tw / 2, hh: th / 2 };
  }
  if (k === 'ecubes') {
    const bob = Math.sin(tt * 1.6) * 6 * P, qa = clamp((tt - .1) / .5), qb = clamp((tt - .3) / .5), qm = clamp((tt - .6) / .55), qc = clamp((tt - 1) / .6), qn = clamp((tt - 1.3) / 1.2);
    const ink = '#2a2622', small = (cx, cy, q, label, glyph) => { if (q <= 0) return; X.save(); X.globalAlpha *= clamp(q * 2); X.translate(cx, cy + (1 - E.back(q)) * 40 * P); wgCube(0, 0, 70 * P, '#ece6da', 'rgba(60,50,40,.55)');
      X.fillStyle = ink; X.font = `600 ${30 * P}px ${SERIF}`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.save(); X.transform(1, .5, 0, 1, -30 * P, 6 * P); X.fillText(glyph, 0, 0); X.restore();
      X.font = `700 ${20 * P}px ${SANS}`; X.fillStyle = 'rgba(42,38,34,.7)'; X.fillText(String(label || '').toUpperCase().split('').join(' '), 0, 108 * P); X.restore(); };
    // lines from the small cubes to the big one
    X.save(); X.strokeStyle = 'rgba(42,38,34,.45)'; X.lineWidth = 2.4 * P; const lq = clamp((tt - .5) / .5);
    [[-210, -260], [210, -260]].forEach(([x0, y0]) => { X.beginPath(); X.moveTo(x0 * P, y0 * P + 40 * P); X.lineTo((x0 + (0 - x0) * .78 * lq) * P, (y0 + 40 + (-60 - y0 - 40) * lq) * P); X.stroke(); }); X.restore();
    small(-210 * P, -260 * P + bob, qa, L.text, 'Aa'); small(210 * P, -260 * P - bob, qb, L.sub, '▮▮');
    if (qm > 0) { X.save(); X.globalAlpha *= clamp(qm * 2); X.translate(0, -40 * P + (1 - E.back(qm)) * 50 * P + bob * .5); wgCube(0, 0, 100 * P, A, 'rgba(60,20,10,.45)');
      X.save(); X.transform(1, .5, 0, 1, -50 * P, 18 * P); rr(-26 * P, -26 * P, 52 * P, 52 * P, 8 * P); X.fillStyle = '#3fbf5a'; X.fill(); X.fillStyle = '#fff'; wgStar(6, 16 * P, 6 * P); X.fill(); X.restore(); X.restore(); }
    if (qc > 0) { const cw = 560 * P, ch = 330 * P, cy = 260 * P; X.save(); X.globalAlpha *= clamp(qc * 2); X.translate(0, cy + (1 - E.out(qc)) * 50 * P); wgCard(-cw / 2, -ch / 2, cw, ch, 22 * P, L.bg || '#fbf8f2');
      X.strokeStyle = wgShade(A, .3); X.lineWidth = 2 * P; rr(-cw / 2, -ch / 2, cw, ch, 22 * P); X.stroke();
      X.fillStyle = ink; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; wgFont('400', String(L.tag || ''), 30 * P, SERIF, cw * .8); X.fillText(String(L.tag || ''), -cw / 2 + 40 * P, -ch / 2 + 70 * P);
      const raw = String(L.num || '+9%'), m = /(-?[\d.,]+)/.exec(raw), shown = m ? raw.replace(m[1], (() => { const v = parseFloat(m[1].replace(/,/g, '')), d = (m[1].split('.')[1] || '').length; return (v * E.out(qn)).toFixed(d); })()) : raw;
      X.fillStyle = A; wgFont('400', shown, 110 * P, SERIF, cw * .55); X.fillText(shown, -cw / 2 + 36 * P, ch / 2 - 70 * P);
      [.5, .8, .6, .55].forEach((h, i) => { const bq = clamp((tt - 1.4 - i * .12) / .5); X.fillStyle = wgShade(A, .55); const bw = 30 * P, bh = 60 * P * h * E.back(bq); X.fillRect(cw / 2 - 180 * P + i * 40 * P, ch / 2 - 62 * P - bh, bw, bh); });
      X.fillStyle = 'rgba(42,38,34,.18)'; X.fillRect(-cw / 2 + 36 * P, ch / 2 - 50 * P, cw - 72 * P, 2 * P); X.restore(); }
    return { hw: 300 * P, hh: 460 * P };
  }
  if (k === 'ephone') {
    const w = 380 * P, h = w * 2.06, pq = E.spring(clamp(tt / 1.1)), float = tt > 1.2 ? Math.sin((tt - 1.2) * 1.4) * 10 * P : 0, yaw = tt > 1.2 ? Math.sin((tt - 1.2) * .9) * .08 : 0;
    const press = clamp((tt - 1.6) / .5), sq = E.spring(clamp((tt - 2.2) / .9)), mq = clamp((tt - 2.8) / .5), acc = A;
    X.save(); X.translate(0, (1 - pq) * 900 * P + float); X.rotate((1 - pq) * .25); X.scale(Math.cos(yaw), 1); X.transform(1, yaw * .6, 0, 1, 0, 0);
    const x = -w / 2, y = -h / 2, r = w * .17, b = w * .045;
    X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 60 * P; X.shadowOffsetY = 26 * P; X.fillStyle = '#121212'; rr(x, y, w, h, r); X.fill(); X.shadowColor = 'transparent';
    X.strokeStyle = '#3a3a3c'; X.lineWidth = 3 * P; rr(x + 2, y + 2, w - 4, h - 4, r); X.stroke();
    const sx = x + b, sy = y + b, sw = w - 2 * b, sh = h - 2 * b; X.save(); rr(sx, sy, sw, sh, r - b); X.clip(); X.fillStyle = '#0d0c0b'; X.fillRect(sx, sy, sw, sh);
    const px = sx + sw * .07, py = sy + sh * .1, pw = sw * .86, ph = sh * .5; X.save(); rr(px, py, pw, ph, sw * .05); X.clip();
    if (L.img) cover(L.img, px, py, pw, ph); else { const g = X.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#2c2925'); g.addColorStop(1, '#1a1816'); X.fillStyle = g; X.fillRect(px, py, pw, ph);
      X.fillStyle = 'rgba(255,255,255,.16)'; X.beginPath(); X.arc(px + pw / 2, py + ph * .42, pw * .16, 0, TAU); X.fill(); X.beginPath(); X.ellipse(px + pw / 2, py + ph * 1.02, pw * .34, ph * .34, 0, Math.PI, TAU); X.fill(); }
    X.restore();
    { const ln = (L.items === undefined ? ['Your title here', 'A highlighted line', 'One more line'] : L.items).map(String).filter(s => s.trim()).slice(0, 3);
      const tc = L.color || '#ffffff', lq = clamp((tt - .9) / .6);
      ln.forEach((s, i) => { const q = clamp(lq * 3 - i); if (q <= 0) return; X.save(); X.globalAlpha *= q; X.fillStyle = i === 1 ? acc : i === 2 ? 'rgba(255,255,255,.6)' : tc;
        wgFont(i === 0 ? '800' : '600', s, sh * (i === 0 ? .04 : .033), SANS, pw); X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(s, px + (1 - q) * 14 * P, py + ph + sh * .055 + i * sh * .05); X.restore(); }); }
    const bx = px, by = sy + sh * .8, bh = sh * .075, bs = press > 0 && press < 1 ? 1 - .07 * Math.sin(Math.PI * press) : 1;
    X.save(); X.translate(bx + pw / 2, by + bh / 2); X.scale(bs, bs); X.fillStyle = acc; rr(-pw / 2, -bh / 2, pw, bh, bh / 2); X.fill(); X.fillStyle = wgLum(acc) > .5 ? '#03140a' : '#ffffff';
    wgFont('700', String(L.text || ''), bh * .42, SANS, pw * .8); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.text || ''), 0, 2 * P); X.restore();
    if (press > 0 && press < 1) { X.save(); X.globalAlpha *= 1 - press; X.strokeStyle = '#fff'; X.lineWidth = 4 * P; X.beginPath(); X.arc(bx + pw / 2, by + bh / 2, 20 * P + press * sw * .3, 0, TAU); X.stroke(); X.restore(); }
    if (sq > 0) { X.fillStyle = `rgba(0,0,0,${.45 * Math.min(1, sq)})`; X.fillRect(sx, sy, sw, sh); const shy = sy + sh - sh * .55 * sq;
      X.fillStyle = '#f4f2ef'; rr(sx + sw * .02, shy, sw * .96, sh * .62, sw * .08); X.fill(); X.fillStyle = '#cfc9c0'; rr(sx + sw / 2 - sw * .08, shy + sh * .015, sw * .16, sh * .008, 4 * P); X.fill();
      X.fillStyle = '#1d1a17'; wgFont('700', String(L.sub || ''), sw * .07, SANS, sw * .84); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.sub || ''), sx + sw / 2, shy + sh * .06);
      const cw = sw * .5, ch = cw * 1.5, cx2 = sx + sw / 2 - cw / 2, cy2 = shy + sh * .1; X.save(); X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowBlur = 24 * P; X.fillStyle = '#222'; rr(cx2, cy2, cw, ch, sw * .05); X.fill(); X.shadowColor = 'transparent'; rr(cx2, cy2, cw, ch, sw * .05); X.clip();
      if (L.img) cover(L.img, cx2, cy2, cw, ch); else { X.fillStyle = '#2c2925'; X.fillRect(cx2, cy2, cw, ch); }
      X.fillStyle = acc; rr(cx2 + cw * .1, cy2 + ch * .82, cw * .8 * clamp((tt - 2.6) / 1.2), ch * .05, 6 * P); X.fill(); X.restore(); }
    X.restore(); X.fillStyle = '#050505'; rr(-w * .16, sy + w * .035, w * .32, w * .085, w * .045); X.fill(); X.restore();
    if (mq > 0 && String(L.mid || '').trim()) { X.save(); X.globalAlpha *= mq; X.fillStyle = '#ffffff'; X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 12 * P; wgFont('700', String(L.mid), 40 * P, SANS, 820 * P); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.mid), 0, h / 2 + 70 * P + (1 - mq) * 20 * P); X.restore(); }
    return { hw: w / 2 + 20 * P, hh: h / 2 + 100 * P };
  }
  if (k === 'ebars') {
    const it = (L.items || []).map(String).filter(s => s.trim()).slice(0, 6).map(s => { const m = /(-?[\d.]+)\s*$/.exec(s); return [m ? s.slice(0, m.index).trim() : s, m ? parseFloat(m[1]) : 50]; }), n = Math.max(1, it.length);
    const mx = Math.max(1, ...it.map(v => v[1])), bw = 80 * P, gp = 34 * P, tot = n * bw + (n - 1) * gp, H0 = 420 * P, d = 26 * P;
    X.fillStyle = '#ffffff'; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 10 * P; wgFont('800', String(L.text || ''), 46 * P, SANS, tot + 80 * P); X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.globalAlpha *= clamp(tt / .4); X.fillText(String(L.text || ''), 0, -H0 / 2 - 50 * P); X.shadowColor = 'transparent';
    it.forEach(([nm, v], i) => { const q = E.back(clamp((tt - .3 - i * .15) / .7)), hh = Math.max(2, H0 * v / mx * q), x = -tot / 2 + i * (bw + gp), yb = H0 / 2;
      X.fillStyle = wgShade(A, -.25); X.beginPath(); X.moveTo(x + bw, yb); X.lineTo(x + bw + d, yb - d); X.lineTo(x + bw + d, yb - hh - d); X.lineTo(x + bw, yb - hh); X.closePath(); X.fill();
      X.fillStyle = wgShade(A, .3); X.beginPath(); X.moveTo(x, yb - hh); X.lineTo(x + d, yb - hh - d); X.lineTo(x + bw + d, yb - hh - d); X.lineTo(x + bw, yb - hh); X.closePath(); X.fill();
      const g = X.createLinearGradient(0, yb - hh, 0, yb); g.addColorStop(0, A); g.addColorStop(1, wgShade(A, -.15)); X.fillStyle = g; X.fillRect(x, yb - hh, bw, hh);
      X.fillStyle = '#ffffff'; X.font = `800 ${26 * P}px ${SANS}`; X.textAlign = 'center'; if (q > .6) X.fillText(String(Math.round(v * Math.min(1, q))), x + bw / 2, yb - hh - d - 12 * P);
      wgFont('600', nm, 24 * P, SANS, bw + gp); X.globalAlpha *= .85; X.fillText(nm, x + bw / 2, yb + 38 * P); X.globalAlpha /= .85; });
    return { hw: tot / 2 + 50 * P, hh: H0 / 2 + 100 * P };
  }
  if (k === 'ecard3d') {
    const w = 520 * P, h = 680 * P, q = E.back(clamp(tt / .6)), ang = tt < .6 ? (1 - q) * 1.2 : (tt - .6) * 1.6, c = Math.cos(ang), front = c >= 0;
    X.save(); X.globalAlpha *= clamp(tt * 4); X.scale(Math.max(.02, Math.abs(c)) * (.7 + .3 * q), .7 + .3 * q); X.transform(1, Math.sin(ang) * .12, 0, 1, 0, 0);
    X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 20 * P; rr(-w / 2, -h / 2, w, h, 40 * P);
    const g = X.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, wgShade(A, .25)); g.addColorStop(1, wgShade(A, -.25)); X.fillStyle = g; X.fill(); X.shadowColor = 'transparent';
    if (front) { X.fillStyle = L.color || '#ffffff'; X.textAlign = 'center'; X.textBaseline = 'middle'; const ws = String(L.text || '').split(/\s+/).filter(Boolean).slice(0, 3);
      ws.forEach((s, i) => { wgFont('900', s, 120 * P, SANS, w * .82); X.fillText(s, 0, (i - (ws.length - 1) / 2) * 120 * P - 30 * P); });
      wgFont('600', String(L.sub || ''), 40 * P, SANS, w * .8); X.globalAlpha *= .85; X.fillText(String(L.sub || ''), 0, h / 2 - 80 * P);
    } else { X.save(); rr(-w / 2 + 24 * P, -h / 2 + 24 * P, w - 48 * P, h - 48 * P, 26 * P); X.clip(); X.scale(-1, 1); if (L.img) cover(L.img, -w / 2 + 24 * P, -h / 2 + 24 * P, w - 48 * P, h - 48 * P); else { X.fillStyle = 'rgba(255,255,255,.15)'; for (let i = -6; i < 8; i++) { X.fillRect(i * 80 * P, -h, 30 * P, h * 2); } } X.restore(); }
    const sh = X.createLinearGradient(-w / 2 + Math.sin(ang) * w, 0, w / 2 + Math.sin(ang) * w, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.22)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = sh; rr(-w / 2, -h / 2, w, h, 40 * P); X.fill();
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'ering') {
    const s = String(L.text || 'EDIT • '), R = 230 * P, q = E.back(clamp(tt / .6)), rot = tt * .6;
    X.save(); X.scale(q, q); X.globalAlpha *= clamp(tt * 3); X.fillStyle = A; X.beginPath(); X.arc(0, 0, R * .62, 0, TAU); X.fill();
    X.fillStyle = wgLum(A) > .5 ? '#111' : '#fff'; X.font = `900 ${110 * P}px ${SANS}`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.save(); X.rotate(Math.sin(tt * 2) * .15); X.fillText('★', 0, 6 * P); X.restore();
    X.font = `800 ${44 * P}px ${SANS}`; X.fillStyle = L.color || '#ffffff'; const ch = [...s], per = TAU / Math.max(ch.length, 1);
    ch.forEach((c, i) => { X.save(); X.rotate(rot + i * per); X.translate(0, -R); X.fillText(c, 0, 0); X.restore(); }); X.restore();
    return { hw: R + 40 * P, hh: R + 40 * P };
  }
  /* ---- stickers ---- */
  if (k === 'sboom') {
    const q = clamp(tt / .35), sc = E.back(q) * (1 + Math.sin(tt * 8) * .02), sh = tt < .6 ? Math.sin(tt * 70) * 8 * P * (1 - tt / .6) : 0;
    X.save(); X.translate(sh, 0); X.scale(sc, sc); X.rotate(-.08);
    X.fillStyle = '#111'; wgStar(14, 330 * P, 210 * P); X.fill(); X.fillStyle = A; X.save(); X.scale(.9, .9); wgStar(14, 330 * P, 210 * P); X.fill();
    X.clip(); X.fillStyle = 'rgba(0,0,0,.12)'; for (let i = -8; i < 9; i++) for (let j = -8; j < 9; j++) { X.beginPath(); X.arc(i * 40 * P, j * 40 * P, 7 * P, 0, TAU); X.fill(); } X.restore();
    const s = String(L.text || 'BOOM!'); wgFont('900', s, 150 * P, '"Bangers", "Anton", Impact, sans-serif', 480 * P); X.textAlign = 'center'; X.textBaseline = 'middle';
    X.lineWidth = 18 * P; X.lineJoin = 'round'; X.strokeStyle = '#111'; X.strokeText(s, 0, 10 * P); X.fillStyle = L.color || '#e0301e'; X.fillText(s, 0, 10 * P); X.restore();
    return { hw: 340 * P, hh: 340 * P };
  }
  if (k === 'sbubble') {
    const q = E.back(clamp(tt / .4)), s = String(L.text || ''), typ = clamp((tt - .9) / Math.max(.3, s.length * .05)), dots = tt > .35 && tt < .9;
    X.font = `700 ${54 * P}px ${SANS}`; const tw = Math.max(240 * P, Math.min(800 * P, X.measureText(s).width + 90 * P)), th = 140 * P;
    X.save(); X.translate(-tw * .3, th * .7); X.scale(q, q); X.translate(tw * .3, -th * .7);
    X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 24 * P; X.shadowOffsetY = 10 * P; X.fillStyle = A; rr(-tw / 2, -th / 2, tw, th, th / 2); X.fill();
    X.beginPath(); X.moveTo(-tw * .3, th * .3); X.lineTo(-tw * .38, th * .78); X.lineTo(-tw * .12, th * .4); X.closePath(); X.fill(); X.shadowColor = 'transparent';
    X.fillStyle = L.color || '#111'; X.textAlign = 'center'; X.textBaseline = 'middle';
    if (dots) for (let i = 0; i < 3; i++) { X.globalAlpha = .4 + .6 * Math.max(0, Math.sin(tt * 9 - i * .9)); X.beginPath(); X.arc((i - 1) * 34 * P, 0, 11 * P, 0, TAU); X.fill(); }
    X.globalAlpha = 1; if (tt >= .9) { wgFont('700', s, 54 * P, SANS, tw - 70 * P); X.fillText([...s].slice(0, Math.ceil(typ * s.length)).join(''), 0, 2 * P); }
    X.restore(); return { hw: tw / 2, hh: th };
  }
  if (k === 'sconf') {
    const cols = [A, '#ffd23f', '#2bd96b', '#4f7dff', '#ff8a00', '#b07bc4'];
    for (let i = 0; i < 70; i++) { const a = (i / 70) * TAU + rnd(i) * .5, sp = (500 + rnd(i + 9) * 600) * P, t2 = Math.min(tt, 3), x = Math.cos(a) * sp * (1 - Math.exp(-t2 * 3)) * .55, y = Math.sin(a) * sp * (1 - Math.exp(-t2 * 3)) * .45 + 380 * P * t2 * t2 * .35;
      X.save(); X.globalAlpha *= clamp(3.2 - tt); X.translate(x, y); X.rotate(tt * (4 + rnd(i + 3) * 8)); X.scale(1, Math.cos(tt * 6 + i)); X.fillStyle = cols[i % cols.length]; X.fillRect(-12 * P, -6 * P, 24 * P, 12 * P); X.restore(); }
    if (tt < .3) { X.save(); X.globalAlpha *= 1 - tt / .3; X.fillStyle = '#fff'; X.beginPath(); X.arc(0, 0, 80 * P * (tt / .3 + .3), 0, TAU); X.fill(); X.restore(); }
    return { hw: 420 * P, hh: 420 * P };
  }
  if (k === 'sscrib') {
    const q = E.inOut(clamp(tt / .8)), aq = E.out(clamp((tt - .7) / .4)); X.save(); X.strokeStyle = A; X.lineCap = 'round'; X.lineJoin = 'round'; X.lineWidth = 12 * P;
    X.beginPath(); for (let i = 0; i <= 80 * q; i++) { const a = -2.2 + i / 80 * TAU * 1.08, r = 1 + Math.sin(i * .4) * .03; const x = Math.cos(a) * 240 * P * r, y = Math.sin(a) * 140 * P * r; i ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke();
    if (aq > 0) { X.beginPath(); X.moveTo(330 * P, 260 * P); X.quadraticCurveTo(320 * P, 170 * P, 330 * P - 100 * P * aq, 260 * P - 140 * P * aq); X.stroke();
      if (aq > .9) { X.beginPath(); X.moveTo(230 * P, 120 * P); X.lineTo(232 * P, 172 * P); X.moveTo(230 * P, 120 * P); X.lineTo(276 * P, 136 * P); X.stroke(); } }
    const s = String(L.text || ''); if (s && tt > 1) { X.fillStyle = A; X.font = `700 ${50 * P}px "Caveat", "Comic Sans MS", cursive`; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText([...s].slice(0, Math.ceil((tt - 1) * 14)).join(''), 300 * P, 320 * P); }
    X.restore(); return { hw: 380 * P, hh: 360 * P };
  }
  if (k === 'sstamp') {
    const q = clamp(tt / .28), sc = q < 1 ? 2.4 - 1.4 * E.out(q) : 1 + Math.max(0, .06 - (tt - .28) * .3), s = String(L.text || 'DONE');
    X.save(); X.rotate(-.18); X.scale(sc, sc); X.globalAlpha *= clamp(q * 3) * .92; X.strokeStyle = A; X.fillStyle = A; X.lineWidth = 12 * P;
    X.font = `900 ${110 * P}px ${SANS}`; const tw = Math.max(260 * P, X.measureText(s).width + 80 * P), th = 180 * P; rr(-tw / 2, -th / 2, tw, th, 22 * P); X.stroke(); X.lineWidth = 4 * P; rr(-tw / 2 + 16 * P, -th / 2 + 16 * P, tw - 32 * P, th - 32 * P, 14 * P); X.stroke();
    wgFont('900', s, 110 * P, SANS, tw - 70 * P); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, 0, 6 * P);
    X.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { X.beginPath(); X.arc((rnd(i) - .5) * tw, (rnd(i + 50) - .5) * th, (2 + rnd(i + 7) * 6) * P, 0, TAU); X.fill(); }
    X.restore(); return { hw: 320 * P, hh: 160 * P };
  }
  if (k === 'sbadge') {
    const q = E.back(clamp(tt / .5)), R = 200 * P; X.save(); X.scale(q, q); X.rotate(tt * .5);
    X.fillStyle = A; X.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = R * (i % 2 ? .93 : 1); i ? X.lineTo(Math.cos(a) * r, Math.sin(a) * r) : X.moveTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); X.fill();
    X.fillStyle = L.color || '#111'; X.font = `800 ${28 * P}px ${SANS}`; X.textAlign = 'center'; X.textBaseline = 'middle'; const s2 = [...String(L.sub || '')]; s2.forEach((c, i) => { X.save(); X.rotate(i * TAU / s2.length); X.translate(0, -R * .74); X.fillText(c, 0, 0); X.restore(); });
    X.rotate(-tt * .5); X.rotate(Math.sin(tt * 3) * .08); wgFont('900', String(L.text || ''), 96 * P, SANS, R * 1.1); X.fillText(String(L.text || ''), 0, 6 * P); X.restore();
    return { hw: R, hh: R };
  }
  if (k === 'sbolt') {
    const fl = (Math.floor(tt * 12) % 5 === 0) ? 1 : .75, q = E.back(clamp(tt / .3)); X.save(); X.scale(q, q); X.rotate(.12);
    X.shadowColor = A; X.shadowBlur = 60 * P * fl; X.fillStyle = A; X.beginPath(); [[40, -300], [-120, 30], [10, 30], [-60, 300], [150, -60], [20, -60], [110, -300]].forEach(([x, y], i) => i ? X.lineTo(x * P, y * P) : X.moveTo(x * P, y * P)); X.closePath(); X.fill();
    X.shadowColor = 'transparent'; X.lineWidth = 8 * P; X.strokeStyle = '#111'; X.stroke(); X.globalAlpha *= .5 * fl; X.fillStyle = '#fff'; X.beginPath(); X.moveTo(40 * P, -280 * P); X.lineTo(-60 * P, 10 * P); X.lineTo(-20 * P, 10 * P); X.closePath(); X.fill(); X.restore();
    return { hw: 200 * P, hh: 320 * P };
  }
  if (k === 'swow') {
    const s = [...String(L.text || 'WOW')], fs = 190 * P; X.font = `900 ${fs}px "Bricolage Grotesque", "Fredoka", ${SANS}`; const ws = s.map(c => X.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0); let x = -tw / 2;
    X.textAlign = 'left'; X.textBaseline = 'middle'; X.lineJoin = 'round';
    s.forEach((c, i) => { const q = E.back(clamp((tt - i * .1) / .45)), by = Math.sin(tt * 4 - i * .8) * 14 * P; X.save(); X.translate(x + ws[i] / 2, by); X.scale(q, q); X.rotate(Math.sin(tt * 3 + i) * .06);
      for (let d = 14; d > 0; d -= 2) { X.fillStyle = wgShade(A, -.45); X.fillText(c, -ws[i] / 2 + d * P * .5, d * P); }
      X.lineWidth = 14 * P; X.strokeStyle = '#ffffff'; X.strokeText(c, -ws[i] / 2, 0); X.fillStyle = A; X.fillText(c, -ws[i] / 2, 0);
      X.globalAlpha *= .55; X.fillStyle = L.color || '#ffffff'; X.beginPath(); X.ellipse(-ws[i] * .12, -fs * .22, ws[i] * .16, fs * .07, -.4, 0, TAU); X.fill(); X.restore(); x += ws[i]; });
    return { hw: tw / 2 + 20 * P, hh: fs * .7 };
  }
  if (k === 'scrown') {
    const q = clamp(tt / .5), y = -(1 - E.bounce(q)) * 400 * P; X.save(); X.translate(0, y); X.rotate(Math.sin(tt * 2.4) * .06);
    X.fillStyle = A; X.strokeStyle = wgShade(A, -.45); X.lineWidth = 8 * P; X.lineJoin = 'round'; X.beginPath(); X.moveTo(-190 * P, 110 * P); X.lineTo(-210 * P, -90 * P); X.lineTo(-100 * P, 10 * P); X.lineTo(0, -140 * P); X.lineTo(100 * P, 10 * P); X.lineTo(210 * P, -90 * P); X.lineTo(190 * P, 110 * P); X.closePath(); X.fill(); X.stroke();
    X.fillStyle = wgShade(A, -.2); X.fillRect(-190 * P, 80 * P, 380 * P, 36 * P); [['#e0301e', -120], ['#2563eb', 0], ['#2bd96b', 120]].forEach(([c, xx]) => { X.fillStyle = c; X.beginPath(); X.arc(xx * P, 40 * P, 20 * P, 0, TAU); X.fill(); });
    for (let i = 0; i < 5; i++) { const a = tt * 2 + i * 1.3, tw = Math.max(0, Math.sin(tt * 5 + i * 2)); X.save(); X.translate(Math.cos(a) * 260 * P, -60 * P + Math.sin(a) * 120 * P); X.scale(tw, tw); X.fillStyle = '#fff8c8'; wgStar(4, 26 * P, 7 * P); X.fill(); X.restore(); }
    X.restore(); return { hw: 280 * P, hh: 220 * P };
  }
  if (k === 'swave') {
    const n = 15, bw = 26 * P, gp = 14 * P, tot = n * bw + (n - 1) * gp, q = clamp(tt / .4);
    for (let i = 0; i < n; i++) { const h = (40 + 140 * Math.abs(Math.sin(tt * (3 + rnd(i) * 3) + i * .7)) * (1 - Math.abs(i - n / 2) / n)) * P * q; X.fillStyle = A; X.shadowColor = A; X.shadowBlur = 16 * P; rr(-tot / 2 + i * (bw + gp), -h / 2, bw, h, bw / 2); X.fill(); }
    X.shadowColor = 'transparent'; return { hw: tot / 2, hh: 110 * P };
  }
  if (k === 'sring') {
    const R = 170 * P, q = E.inOut(clamp(tt / Math.max(.3, L.len || 2))), tgt = parseFloat(String(L.text || '100').replace(/[^\d.-]/g, '')) || 100;
    X.save(); X.lineCap = 'round'; X.lineWidth = 30 * P; X.strokeStyle = 'rgba(255,255,255,.18)'; X.beginPath(); X.arc(0, 0, R, 0, TAU); X.stroke();
    X.strokeStyle = A; X.shadowColor = A; X.shadowBlur = 24 * P; X.beginPath(); X.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * q); X.stroke(); X.shadowColor = 'transparent';
    X.fillStyle = L.color || '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.font = `900 ${110 * P}px ${SANS}`; X.fillText(String(Math.round(tgt * q)), 0, -8 * P);
    X.font = `600 ${34 * P}px ${SANS}`; X.globalAlpha *= .8; X.fillText(String(L.sub || ''), 0, 70 * P); X.restore();
    return { hw: R + 30 * P, hh: R + 30 * P };
  }
  if (k === 'ssmile') {
    const q = E.back(clamp(tt / .45)), R = 170 * P, bl = (tt % 3) > 2.85 ? .15 : 1; X.save(); X.translate(0, Math.sin(tt * 3) * 10 * P); X.scale(q, q); X.rotate(Math.sin(tt * 2) * .1);
    const g = X.createRadialGradient(-R * .35, -R * .4, R * .1, 0, 0, R); g.addColorStop(0, wgShade(A, .5)); g.addColorStop(.6, A); g.addColorStop(1, wgShade(A, -.35)); X.fillStyle = g; X.beginPath(); X.arc(0, 0, R, 0, TAU); X.fill();
    X.fillStyle = '#3a2410'; [-1, 1].forEach(s => { X.beginPath(); X.ellipse(s * R * .32, -R * .2, R * .09, R * .16 * bl, 0, 0, TAU); X.fill(); });
    X.lineWidth = R * .09; X.lineCap = 'round'; X.strokeStyle = '#3a2410'; X.beginPath(); X.arc(0, R * .05, R * .5, .25 * Math.PI, .75 * Math.PI); X.stroke();
    X.globalAlpha *= .7; X.fillStyle = '#ffffff'; X.beginPath(); X.ellipse(-R * .38, -R * .52, R * .28, R * .12, -.6, 0, TAU); X.fill(); X.restore();
    return { hw: R, hh: R };
  }
  return null;
};

/* ---------- Talking-head effects (from the user's clip 11, own drawings): frames that hold your clip, and overlays ---------- */
WG_FRAMES.push(
  ['Chat window', () => ({ kind: 'wg', wg: 'fchat', text: 'Cut the dead air, caption every word, then add the effects.', sub: 'Assistant', hold: 'Your video here', fill: '#d9674e', bg: '#f3efe9', x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Chat window' })],
  ['Photo print', () => ({ kind: 'wg', wg: 'fprint', hold: 'Your video here', fill: '#ffffff', bg: '#eceae6', x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Photo print' })],
  ['Zoom portal', () => ({ kind: 'wg', wg: 'fportal', hold: 'Your video here', len: 1.2, fill: '#ffffff', bg: '#dfe8e4', x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Zoom portal' })],
  ['Editor window', () => ({ kind: 'wg', wg: 'fedit', text: 'my-reel-v3', sub: 'Talking head', hold: 'Your video here', fill: '#2f6bff', bg: '#f4f5f7', x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Editor window' })]);
WG_TILES.push(
  ['Checklist pop', () => ({ kind: 'wg', wg: 'echeck', items: ['Trim', 'Captions', 'Effects', 'Post'], gap: .45, fill: '#1f9d55', color: '#111111', x: .72, y: .55, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Checklist pop' })],
  ['Headline storm', () => ({ kind: 'wg', wg: 'eheads', items: ['Editors are worried', 'One person, a whole studio', 'The new way to make videos', 'Faster than ever'], gap: .35, fill: '#e0301e', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Headline storm' })],
  ['Growth curve', () => ({ kind: 'wg', wg: 'egrowth', text: 'Videos made per week', num: '10', unit: 'x', len: 2.2, fill: '#2f6bff', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Growth curve' })],
  ['Magazine cover', () => ({ kind: 'wg', wg: 'emag', text: 'BUILT', sub: 'The prompt is the new timeline', items: ['ONE MAKER', 'ZERO EDITORS'], tag: 'SPECIAL EDITION', fill: '#2f6bff', color: '#ffffff', x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Magazine cover' })]);
Object.assign(WG_FIELDS, {
  fchat: [['img', 'Your video', 'pic'], ['text', 'Message', 'line'], ['sub', 'Name at the top', 'line'], ['hold', 'Words shown before you add a video', 'line'], ['fill', 'Colour', 'color'], ['bg', 'Background', 'color']],
  fprint: [['img', 'Your video', 'pic'], ['hold', 'Words shown before you add a video', 'line'], ['fill', 'Border colour', 'color'], ['bg', 'Background', 'color']],
  fportal: [['img', 'Your video', 'pic'], ['hold', 'Words shown before you add a video', 'line'], ['len', 'Time to open', 'num', .3, 4, .1], ['fill', 'Ring colour', 'color'], ['bg', 'Background', 'color']],
  fedit: [['img', 'Your video', 'pic'], ['text', 'Project name', 'line'], ['sub', 'Clip name on the timeline', 'line'], ['hold', 'Words shown before you add a video', 'line'], ['fill', 'Colour', 'color'], ['bg', 'Background', 'color']],
  echeck: [['items', 'Items (one per line, up to 6)', 'lines'], ['fill', 'Tick colour', 'color'], ['color', 'Text colour', 'color'], ['gap', 'Time between items', 'num', .1, 1.5, .05]],
  eheads: [['items', 'Headlines (one per line, up to 6)', 'lines'], ['fill', 'Accent colour', 'color'], ['gap', 'Time between headlines', 'num', .1, 1.5, .05]],
  egrowth: [['text', 'Title', 'line'], ['num', 'Number to count to', 'line'], ['unit', 'After the number', 'line'], ['len', 'Time to grow', 'num', .5, 6, .1], ['fill', 'Line colour', 'color']],
  emag: [['text', 'Big title', 'line'], ['sub', 'Line at the bottom', 'line'], ['items', 'Cover lines (one per line, up to 4)', 'lines'], ['tag', 'Round badge', 'line'], ['fill', 'Title colour', 'color'], ['color', 'Text colour', 'color']]
});
const WG_BASE4 = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE4(L, o, lt); if (r0) return r0;
  const tt = lt - (L.at || 0) * (S.k || 1), k = L.wg, P = U, A = L.fill || '#2f6bff', TAU = Math.PI * 2;
  if (!/^(fchat|fprint|fportal|fedit|echeck|eheads|egrowth|emag)$/.test(k || '')) return null;
  const vid = (x, y, w, h, r) => { X.save(); rr(x, y, w, h, r); X.clip(); if (L.img) cover(L.img, x, y, w, h); else { X.fillStyle = '#c9c3bb'; X.fillRect(x, y, w, h); X.fillStyle = '#8f877d'; X.font = `600 ${40 * P}px Inter, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.hold || 'Your video here'), x + w / 2, y + h / 2); } X.restore(); };
  if (k === 'fchat') {
    X.fillStyle = L.bg || '#f3efe9'; X.fillRect(-W / 2, -H / 2, W, H); const q = E.out(clamp(tt / .6)), cw = W * .9, ch = H * .62, cx = -cw / 2, cy = -ch / 2 - H * .02;
    X.save(); X.translate(0, (1 - q) * 80 * P); X.globalAlpha *= clamp(q * 2); wgCard(cx, cy, cw, ch, 34 * P, '#ffffff');
    X.fillStyle = A; X.beginPath(); X.arc(cx + 50 * P, cy + 50 * P, 16 * P, 0, TAU); X.fill(); X.fillStyle = '#1d1b19'; X.font = `700 ${30 * P}px ${SANS}`; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(String(L.sub || ''), cx + 80 * P, cy + 50 * P);
    const msg = String(L.text || ''), n = Math.ceil(clamp((tt - .4) / Math.max(.4, msg.length * .03)) * msg.length); X.fillStyle = 'rgba(29,27,25,.6)'; X.font = `500 ${28 * P}px ${SANS}`; X.textAlign = 'right';
    let line = '', y = cy + 120 * P; const lines = []; msg.slice(0, n).split(/\s+/).forEach(w => { const t2 = line ? line + ' ' + w : w; if (X.measureText(t2).width > cw * .6 && line) { lines.push(line); line = w; } else line = t2; }); if (line) lines.push(line); lines.forEach(l => { X.fillText(l, cx + cw - 40 * P, y); y += 38 * P; });
    const vq = E.back(clamp((tt - .8) / .6)), vw = cw * .55, vh = vw * 1.25; X.save(); X.translate(cx + cw - 40 * P - vw / 2, y + 30 * P + vh / 2); X.scale(vq, vq); vid(-vw / 2, -vh / 2, vw, vh, 22 * P); X.restore();
    X.fillStyle = '#f1efeb'; rr(cx + 30 * P, cy + ch - 100 * P, cw - 60 * P, 70 * P, 35 * P); X.fill(); X.fillStyle = 'rgba(29,27,25,.4)'; X.textAlign = 'left'; X.fillText('Reply…', cx + 60 * P, cy + ch - 65 * P);
    X.fillStyle = '#1d1b19'; X.beginPath(); X.arc(cx + cw - 70 * P, cy + ch - 65 * P, 24 * P, 0, TAU); X.fill(); X.restore();
    return { hw: W / 2, hh: H / 2 };
  }
  if (k === 'fprint') {
    X.fillStyle = L.bg || '#eceae6'; X.fillRect(-W / 2, -H / 2, W, H); const q = clamp(tt / .7), e = E.back(q), rot = (1 - e) * .5 - .04 + Math.sin(tt * .8) * .012, bw = W * .86, bh = H * .72, b = 30 * P;
    X.save(); X.translate(0, (1 - E.out(q)) * -H * .6); X.rotate(rot); X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 50 * P; X.shadowOffsetY = 24 * P; X.fillStyle = A; X.fillRect(-bw / 2, -bh / 2, bw, bh); X.shadowColor = 'transparent';
    vid(-bw / 2 + b, -bh / 2 + b, bw - 2 * b, bh - b * 4, 4 * P); X.restore(); return { hw: W / 2, hh: H / 2 };
  }
  if (k === 'fportal') {
    X.fillStyle = L.bg || '#dfe8e4'; X.fillRect(-W / 2, -H / 2, W, H); const q = E.inOut(clamp((tt - .4) / Math.max(.3, L.len || 1.2))), r0 = 70 * P, R = Math.hypot(W, H) / 2 + 10, sx = -W / 2 + 140 * P, sy = -H / 2 + 200 * P;
    const cx = sx + (0 - sx) * q, cy = sy + (0 - sy) * q, r = r0 + (R - r0) * q * q;
    X.save(); X.beginPath(); X.arc(cx, cy, r, 0, TAU); X.clip(); vid(-W / 2, -H / 2, W, H, 0); X.restore();
    if (q < 1) { X.lineWidth = 8 * P * (1 - q); X.strokeStyle = A; X.beginPath(); X.arc(cx, cy, r, 0, TAU); X.stroke(); }
    return { hw: W / 2, hh: H / 2 };
  }
  if (k === 'fedit') {
    X.fillStyle = L.bg || '#f4f5f7'; X.fillRect(-W / 2, -H / 2, W, H); const q = E.out(clamp(tt / .6)), ww = W * .94, wh = H * .7, wx = -ww / 2, wy = -wh / 2;
    X.save(); X.globalAlpha *= clamp(q * 2); X.translate(0, (1 - q) * 60 * P); wgCard(wx, wy, ww, wh, 20 * P, '#ffffff');
    X.fillStyle = '#1d1b19'; X.font = `600 ${24 * P}px ${SANS}`; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(String(L.text || ''), wx + 30 * P, wy + 34 * P);
    X.fillStyle = '#111'; rr(wx + ww - 120 * P, wy + 18 * P, 90 * P, 32 * P, 8 * P); X.fill(); X.fillStyle = '#fff'; X.font = `600 ${18 * P}px ${SANS}`; X.textAlign = 'center'; X.fillText('Export', wx + ww - 75 * P, wy + 34 * P);
    const vw = ww * .5, vh = wh * .55; vid(-vw / 2, wy + 70 * P, vw, vh, 10 * P);
    const ty = wy + 90 * P + vh, pr = (tt * .12) % 1; X.fillStyle = '#e9ebef'; X.fillRect(wx + 20 * P, ty, ww - 40 * P, wh - (ty - wy) - 20 * P);
    X.fillStyle = A; rr(wx + 40 * P, ty + 40 * P, ww - 80 * P, 44 * P, 8 * P); X.fill(); X.fillStyle = '#fff'; X.font = `600 ${20 * P}px ${SANS}`; X.textAlign = 'left'; X.fillText(String(L.sub || ''), wx + 56 * P, ty + 62 * P);
    X.strokeStyle = '#2bbf8a'; X.lineWidth = 2 * P; X.beginPath(); for (let i = 0; i < 160; i++) { const x = wx + 40 * P + i * (ww - 80 * P) / 160, a = (Math.sin(i * 1.7) * .5 + .5) * 22 * P * (.4 + .6 * Math.abs(Math.sin(i * .3))); X.moveTo(x, ty + 130 * P - a); X.lineTo(x, ty + 130 * P + a); } X.stroke();
    const px = wx + 40 * P + pr * (ww - 80 * P); X.fillStyle = A; X.fillRect(px - 2 * P, ty + 20 * P, 4 * P, 150 * P); X.restore();
    return { hw: W / 2, hh: H / 2 };
  }
  if (k === 'echeck') {
    const it = (L.items || []).map(String).filter(s => s.trim()).slice(0, 6), ph = 76 * P, gp = 18 * P, tot = it.length * ph + (it.length - 1) * gp;
    it.forEach((s, i) => { const q = clamp((tt - i * (L.gap || .45)) / .4); if (q <= 0) return; const e = E.back(q), y = -tot / 2 + i * (ph + gp); X.font = `700 ${38 * P}px ${SANS}`; const w = X.measureText(s).width + ph + 40 * P;
      X.save(); X.translate(-w / 2 + 40 * P, y + ph / 2); X.scale(e, e); X.globalAlpha *= clamp(q * 2.5); X.shadowColor = 'rgba(0,0,0,.2)'; X.shadowBlur = 16 * P; X.shadowOffsetY = 6 * P; X.fillStyle = '#ffffff'; rr(-40 * P, -ph / 2, w, ph, ph / 2); X.fill(); X.shadowColor = 'transparent';
      X.fillStyle = A; X.beginPath(); X.arc(0, 0, 24 * P, 0, TAU); X.fill(); const cq = clamp((tt - i * (L.gap || .45) - .2) / .25); X.strokeStyle = '#fff'; X.lineWidth = 6 * P; X.lineCap = 'round'; X.beginPath(); X.moveTo(-10 * P, 0); X.lineTo(-10 * P + 7 * P * Math.min(1, cq * 2), 8 * P * Math.min(1, cq * 2)); if (cq > .5) X.lineTo(-3 * P + 15 * P * (cq - .5) * 2, 8 * P - 18 * P * (cq - .5) * 2); X.stroke();
      X.fillStyle = L.color || '#111'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(s, 40 * P, 2 * P); X.restore(); });
    return { hw: 330 * P, hh: tot / 2 + 20 * P };
  }
  if (k === 'eheads') {
    const it = (L.items || []).map(String).filter(s => s.trim()).slice(0, 6), pos = [[-.2, -.32, -.08], [.18, -.12, .06], [-.16, .1, .05], [.2, .3, -.06], [-.05, -.45, .03], [.08, .44, -.04]];
    it.forEach((s, i) => { const q = clamp((tt - i * (L.gap || .35)) / .4); if (q <= 0) return; const [px, py, r] = pos[i], e = E.back(q), w = 640 * P, h = 150 * P;
      X.save(); X.translate(px * W + (1 - q) * (i % 2 ? 1 : -1) * W, py * H); X.rotate(r); X.scale(e, e); wgCard(-w / 2, -h / 2, w, h, 6 * P, '#ffffff');
      X.fillStyle = A; X.fillRect(-w / 2, -h / 2, w, 10 * P); X.fillStyle = '#111'; X.textAlign = 'left'; X.textBaseline = 'middle'; wgFont('800', s, 46 * P, SERIF, w - 60 * P); X.fillText(s, -w / 2 + 30 * P, 6 * P);
      X.fillStyle = 'rgba(0,0,0,.35)'; X.font = `600 ${16 * P}px ${SANS}`; X.fillText('BREAKING', -w / 2 + 30 * P, -h / 2 + 32 * P); X.restore(); });
    return { hw: W * .45, hh: H * .45 };
  }
  if (k === 'egrowth') {
    const q = E.inOut(clamp(tt / Math.max(.5, L.len || 2.2))), w = 900 * P, h = 420 * P, tgt = parseFloat(String(L.num || '10')) || 10;
    X.save(); X.fillStyle = '#ffffff'; X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 8 * P; X.font = `700 ${34 * P}px ${SANS}`; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(String(L.text || ''), -w / 2, -h / 2 - 20 * P); X.shadowColor = 'transparent';
    X.strokeStyle = A; X.lineWidth = 10 * P; X.lineCap = 'round'; X.lineJoin = 'round'; X.shadowColor = A; X.shadowBlur = 20 * P; X.beginPath(); const n = 60;
    for (let i = 0; i <= n * q; i++) { const u = i / n, x = -w / 2 + u * w, y = h / 2 - Math.pow(u, 2.6) * h + Math.sin(u * 20) * 8 * P * (1 - u); i ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke(); X.shadowColor = 'transparent';
    const u = q, ex = -w / 2 + u * w, ey = h / 2 - Math.pow(u, 2.6) * h; X.fillStyle = A; X.beginPath(); X.arc(ex, ey, 14 * P, 0, TAU); X.fill();
    const cw = 230 * P, chh = 150 * P; wgCard(w / 2 - cw, -h / 2 - 40 * P, cw, chh, 18 * P, '#ffffff'); X.fillStyle = '#111'; X.textAlign = 'center'; X.font = `900 ${80 * P}px ${SANS}`; X.textBaseline = 'middle';
    X.fillText(Math.max(1, Math.round(1 + (tgt - 1) * q)) + String(L.unit || ''), w / 2 - cw / 2, -h / 2 + 35 * P); X.restore();
    return { hw: w / 2 + 20 * P, hh: h / 2 + 80 * P };
  }
  if (k === 'emag') {
    const q = clamp(tt / .6), e = E.out(q), col = L.color || '#ffffff'; X.save(); X.globalAlpha *= clamp(q * 2);
    X.fillStyle = col; X.font = `700 ${22 * P}px ${SANS}`; X.textAlign = 'left'; X.textBaseline = 'top'; X.fillText('THE COVER ISSUE', -W / 2 + 40 * P, -H / 2 + 40 * P); X.textAlign = 'right'; X.fillText('VOL. 07', W / 2 - 40 * P, -H / 2 + 40 * P);
    X.fillStyle = A; X.textAlign = 'center'; wgFont('900', String(L.text || ''), 300 * P, SANS, W - 60 * P); X.save(); X.translate(0, -H / 2 + 90 * P + (1 - e) * -120 * P); X.fillText(String(L.text || ''), 0, 0); X.restore();
    const cl = (L.items || []).map(String).filter(s => s.trim()).slice(0, 4); X.fillStyle = col; X.textAlign = 'left'; X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 8 * P;
    cl.forEach((s, i) => { const lq = clamp((tt - .4 - i * .15) / .4); X.globalAlpha = lq; wgFont('900', s, 52 * P, SANS, W * .36); X.fillText(s, -W / 2 + 40 * P - (1 - lq) * 60 * P, -H * .12 + i * 64 * P); }); X.globalAlpha = 1;
    const bq = E.back(clamp((tt - .9) / .5)); X.save(); X.translate(W * .33, H * .2); X.scale(bq, bq); X.rotate(-.2 + tt * .2); X.fillStyle = A; X.beginPath(); X.arc(0, 0, 100 * P, 0, TAU); X.fill(); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; wgFont('900', String(L.tag || ''), 26 * P, SANS, 170 * P); X.fillText(String(L.tag || ''), 0, 0); X.restore();
    X.fillStyle = '#fff'; X.fillRect(-W / 2 + 40 * P, H / 2 - 260 * P, 170 * P, 90 * P); X.fillStyle = '#111'; for (let i = 0; i < 34; i++) { if (i % 3 === 1) continue; X.fillRect(-W / 2 + 50 * P + i * 4.5 * P, H / 2 - 250 * P, (i % 4 ? 2 : 3) * P, 60 * P); }
    const sq = clamp((tt - 1.1) / .5); X.globalAlpha = sq; X.fillStyle = col; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; wgFont('800', String(L.sub || ''), 62 * P, SANS, W - 100 * P); X.fillText(String(L.sub || ''), 0, H / 2 - 110 * P); X.restore();
    return { hw: W / 2, hh: H / 2 };
  }
  return null;
};

/* ---------- Placeholders: shaped holders for your photo or video, a voice note card for audio, and text holders ----------
   Before you add anything, a holder shows a dashed outline with a plus and a hint. Tap Edit to put your media in. */
const WG_HOLD = [
  ['Circle holder', () => ({ kind: 'wg', wg: 'hcircle', hold: 'Your photo or video', fill: '#ffd23f', zoom: 'y', x: .5, y: .4, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Circle holder' })],
  ['Arch holder', () => ({ kind: 'wg', wg: 'harch', hold: 'Your photo or video', fill: '#ffffff', zoom: 'y', x: .5, y: .42, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Arch holder' })],
  ['Blob holder', () => ({ kind: 'wg', wg: 'hblob', hold: 'Your photo or video', fill: '#ff5a8a', zoom: 'y', x: .5, y: .42, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Blob holder' })],
  ['Split holder', () => ({ kind: 'wg', wg: 'hsplit', text: 'Before', sub: 'After', fill: '#ffffff', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Split holder' })],
  ['Grid holder', () => ({ kind: 'wg', wg: 'hgrid', fill: '#111111', gap: .25, x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Grid holder' })],
  ['Stacked cards holder', () => ({ kind: 'wg', wg: 'hstack', fill: '#ffffff', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Stacked cards holder' })],
  ['Film strip holder', () => ({ kind: 'wg', wg: 'hfilm', fill: '#141210', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Film strip holder' })],
  ['Photo print holder', () => ({ kind: 'wg', wg: 'hpolar', text: 'Words under the photo', fill: '#ffffff', x: .5, y: .43, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Photo print holder' })],
  ['Hexagon holder', () => ({ kind: 'wg', wg: 'hhex', hold: 'Your photo or video', fill: '#34d27b', zoom: 'y', x: .5, y: .42, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Hexagon holder' })],
  ['Voice note holder', () => ({ kind: 'wg', wg: 'hvoice', text: 'Your name', sub: '0:24', fill: '#34d27b', bg: '#1d1b19', x: .5, y: .7, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Voice note holder' })],
  ['Title holder', () => ({ kind: 'wg', wg: 'htitle', text: 'Your big title', sub: 'A short line under it', fill: '#ffd23f', color: '#111111', x: .5, y: .3, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Title holder' })],
  ['Name holder', () => ({ kind: 'wg', wg: 'hlower', text: 'Your Name', sub: 'What you do', fill: '#e0301e', color: '#ffffff', x: .5, y: .78, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Name holder' })],
  ['Quote holder', () => ({ kind: 'wg', wg: 'hquote', text: 'Your quote goes here, in your own words', sub: 'Who said it', fill: '#ffd23f', color: '#1d1b19', bg: '#fbfaf7', x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'Quote holder' })],
  ['List holder', () => ({ kind: 'wg', wg: 'hlist', text: 'Three things', items: ['First point', 'Second point', 'Third point'], fill: '#2f6bff', color: '#ffffff', gap: .5, x: .5, y: .45, size: 1, at: .1, anim: 'none', loop: 'none', label: 'List holder' })]
];
WG_GROUPS.push(['Placeholders', WG_HOLD]);
{
  const one = [['img', 'Your photo or video', 'pic'], ['hold', 'Words shown before you add one', 'line'], ['fill', 'Outline colour', 'color'], ['zoom', 'Slow zoom', 'sel', [['y', 'On'], ['n', 'Off']]]];
  Object.assign(WG_FIELDS, {
    hcircle: one, harch: one, hblob: one, hhex: one,
    hsplit: [['img', 'Left photo or video', 'pic'], ['img1', 'Right photo or video', 'pic'], ['text', 'Left label (leave empty for none)', 'line'], ['sub', 'Right label', 'line'], ['fill', 'Line colour', 'color']],
    hgrid: [['img', 'Photo or video 1', 'pic'], ['img1', 'Photo or video 2', 'pic'], ['img2', 'Photo or video 3', 'pic'], ['img3', 'Photo or video 4', 'pic'], ['fill', 'Gap colour', 'color'], ['gap', 'Time between tiles', 'num', .05, 1, .05]],
    hstack: [['img', 'Top card', 'pic'], ['img1', 'Second card', 'pic'], ['img2', 'Third card', 'pic'], ['fill', 'Card edge colour', 'color']],
    hfilm: [['img', 'Frame 1', 'pic'], ['img1', 'Frame 2', 'pic'], ['img2', 'Frame 3', 'pic'], ['fill', 'Strip colour', 'color']],
    hpolar: [['img', 'Your photo or video', 'pic'], ['text', 'Words under the photo', 'line'], ['fill', 'Frame colour', 'color']],
    hvoice: [['img', 'Your photo (small circle)', 'pic'], ['text', 'Name', 'line'], ['sub', 'Length shown', 'line'], ['fill', 'Wave colour', 'color'], ['bg', 'Card colour', 'color']],
    htitle: [['text', 'Title', 'line'], ['sub', 'Line under it (leave empty for none)', 'line'], ['fill', 'Box colour', 'color'], ['color', 'Text colour', 'color']],
    hlower: [['text', 'Name', 'line'], ['sub', 'What you do', 'line'], ['fill', 'Colour', 'color'], ['color', 'Text colour', 'color']],
    hquote: [['text', 'Quote', 'text'], ['sub', 'Who said it', 'line'], ['fill', 'Quote mark colour', 'color'], ['color', 'Text colour', 'color'], ['bg', 'Card colour', 'color']],
    hlist: [['text', 'Title (leave empty for none)', 'line'], ['items', 'Points, one per line (up to 6)', 'lines'], ['fill', 'Number colour', 'color'], ['color', 'Text colour', 'color'], ['gap', 'Time between points', 'num', .1, 2, .05]]
  });
}
const WG_BASE5 = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE5(L, o, lt); if (r0) return r0;
  const k = L.wg; if (!/^h(circle|arch|blob|hex|split|grid|stack|film|polar|voice|title|lower|quote|list)$/.test(k || '')) return null;
  const tt = lt - (L.at || 0) * (S.k || 1), P = U, A = L.fill || '#ffd23f', TAU = Math.PI * 2;
  // put a photo or video inside a shape; with nothing in it yet, show a dashed outline, a plus and a hint
  const hold = (path, x, y, w, h, img, hint, z) => {
    X.save(); path(); X.clip();
    if (img) cover(img, x, y, w, h, z || 1);
    else { X.fillStyle = 'rgba(255,255,255,.10)'; X.fillRect(x, y, w, h); const m = Math.min(w, h), cx = x + w / 2, cy = y + h / 2 - m * .06;
      X.fillStyle = 'rgba(255,255,255,.9)'; X.beginPath(); X.arc(cx, cy, m * .09, 0, TAU); X.fill(); X.strokeStyle = '#1d1b19'; X.lineWidth = m * .018; X.lineCap = 'round';
      X.beginPath(); X.moveTo(cx - m * .04, cy); X.lineTo(cx + m * .04, cy); X.moveTo(cx, cy - m * .04); X.lineTo(cx, cy + m * .04); X.stroke();
      if (hint) { X.fillStyle = 'rgba(255,255,255,.85)'; wgFont('600', String(hint), m * .065, SANS, w * .85); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(hint), cx, cy + m * .2); } }
    X.restore();
    if (!img) { X.save(); X.setLineDash([16 * P, 11 * P]); X.lineDashOffset = -tt * 24 * P; X.strokeStyle = 'rgba(255,255,255,.75)'; X.lineWidth = 4 * P; path(); X.stroke(); X.restore(); }
  };
  const zoom = L.zoom !== 'n' ? 1 + .08 * clamp(tt / 8) : 1, pop = E.spring(clamp(tt / .7)), fade = clamp(tt / .25);
  const ring = (path, lw) => { X.strokeStyle = A; X.lineWidth = lw; path(); X.stroke(); };
  if (k === 'hcircle' || k === 'hhex' || k === 'hblob' || k === 'harch') {
    X.save(); X.globalAlpha *= fade; X.scale(.6 + .4 * pop, .6 + .4 * pop); let path, w, h;
    if (k === 'hcircle') { const r = 310 * P; w = h = r * 2; path = () => { X.beginPath(); X.arc(0, 0, r, 0, TAU); }; }
    else if (k === 'hhex') { const r = 330 * P; w = h = r * 2; path = () => { X.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + Math.PI / 6; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); }; }
    else if (k === 'harch') { w = 560 * P; h = 760 * P; path = () => { X.beginPath(); X.moveTo(-w / 2, h / 2); X.lineTo(-w / 2, -h / 2 + w / 2); X.arc(0, -h / 2 + w / 2, w / 2, Math.PI, 0); X.lineTo(w / 2, h / 2); X.closePath(); }; }
    else { const r = 320 * P, N = 9; w = h = r * 2.3; path = () => { const pts = []; for (let i = 0; i < N; i++) { const a = i * TAU / N, rr2 = r * (1 + .1 * Math.sin(tt * 1.3 + i * 1.9) + .05 * Math.sin(tt * 2.1 + i * 3.1)); pts.push([Math.cos(a) * rr2, Math.sin(a) * rr2]); }
        X.beginPath(); for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { const l = pts[N - 1]; X.moveTo((l[0] + p[0]) / 2, (l[1] + p[1]) / 2); } X.quadraticCurveTo(p[0], p[1], m[0], m[1]); } X.closePath(); }; }
    if (L.img) { X.save(); X.translate(14 * P, 18 * P); X.fillStyle = 'rgba(0,0,0,.28)'; path(); X.fill(); X.restore(); }
    hold(path, -w / 2, -h / 2, w, h, L.img, L.hold, zoom); if (L.img) ring(path, 9 * P);
    X.restore(); return { hw: w / 2 + 20 * P, hh: h / 2 + 20 * P };
  }
  if (k === 'hsplit') {
    const w = 900 * P, h = 1100 * P, g = 10 * P, q = E.out(clamp(tt / .7)), lw = (w - g) / 2;
    X.save(); X.globalAlpha *= fade;
    const L1 = () => { X.beginPath(); X.rect(-w / 2, -h / 2, lw * q, h); }, R1 = () => { X.beginPath(); X.rect(w / 2 - lw * q, -h / 2, lw * q, h); };
    hold(L1, -w / 2, -h / 2, lw, h, L.img, 'Left', zoom); hold(R1, w / 2 - lw, -h / 2, lw, h, L.img1, 'Right', zoom);
    X.fillStyle = A; X.fillRect(-g / 2, -h / 2 + h * (1 - q), g, h * q);
    const tag = (s, x) => { if (!String(s || '').trim()) return; s = String(s); const f = wgFont('800', s, 44 * P, SANS, lw * .8), tw = X.measureText(s).width + f * 1.2;
      X.fillStyle = 'rgba(0,0,0,.65)'; rr(x - tw / 2, h / 2 - f * 2.6, tw, f * 1.6, f * .8); X.fill(); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, x, h / 2 - f * 1.8); };
    X.globalAlpha *= clamp((tt - .6) / .3); tag(L.text, -w / 2 + lw / 2); tag(L.sub, w / 2 - lw / 2);
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'hgrid') {
    const s = 420 * P, g = 18 * P, gap = L.gap == null ? .25 : +L.gap, im = [L.img, L.img1, L.img2, L.img3];
    X.save(); X.fillStyle = A; X.globalAlpha *= fade; rr(-s - g * 1.5, -s - g * 1.5, s * 2 + g * 3, s * 2 + g * 3, 30 * P); X.fill(); X.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const q = E.spring(clamp((tt - i * gap) / .55)); if (q <= 0) continue; const x = (i % 2 ? g / 2 : -s - g / 2), y = (i > 1 ? g / 2 : -s - g / 2);
      X.save(); X.translate(x + s / 2, y + s / 2); X.scale(q, q); hold(() => rr(-s / 2, -s / 2, s, s, 22 * P), -s / 2, -s / 2, s, s, im[i], String(i + 1), zoom); X.restore(); }
    X.restore(); return { hw: s + g * 1.5, hh: s + g * 1.5 };
  }
  if (k === 'hstack') {
    const w = 560 * P, h = 760 * P, im = [L.img2, L.img1, L.img], rot = [-.16, .1, 0], q = E.out(clamp(tt / .9));
    X.save(); X.globalAlpha *= fade;
    for (let i = 0; i < 3; i++) { X.save(); X.translate((i - 1) * 70 * P * q * (i === 2 ? 0 : 1), (2 - i) * 10 * P); X.rotate(rot[i] * q + (i === 2 ? Math.sin(tt * 1.2) * .02 : 0));
      X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30 * P; X.shadowOffsetY = 14 * P; X.fillStyle = A; rr(-w / 2 - 10 * P, -h / 2 - 10 * P, w + 20 * P, h + 20 * P, 34 * P); X.fill(); X.shadowColor = 'transparent';
      hold(() => rr(-w / 2, -h / 2, w, h, 26 * P), -w / 2, -h / 2, w, h, im[i], i === 2 ? 'Top card' : '', i === 2 ? zoom : 1); X.restore(); }
    X.restore(); return { hw: w / 2 + 90 * P, hh: h / 2 + 30 * P };
  }
  if (k === 'hfilm') {
    const fh = 440 * P, fw = 560 * P, bw = W * 1.4, im = [L.img, L.img1, L.img2], off = (tt * 90 * P) % (fw + 40 * P);
    X.save(); X.globalAlpha *= fade; X.rotate(-.05); X.fillStyle = A; X.fillRect(-bw / 2, -fh / 2 - 70 * P, bw, fh + 140 * P);
    X.fillStyle = 'rgba(255,255,255,.85)'; for (let x = -bw / 2 - (tt * 90 * P) % (60 * P); x < bw / 2; x += 60 * P) { rr(x, -fh / 2 - 52 * P, 30 * P, 22 * P, 5 * P); X.fill(); rr(x, fh / 2 + 30 * P, 30 * P, 22 * P, 5 * P); X.fill(); }
    for (let j = -3; j <= 3; j++) { const x = j * (fw + 40 * P) - off - fw / 2 + fw * .3, i = ((j % 3) + 3) % 3; hold(() => { X.beginPath(); X.rect(x, -fh / 2, fw, fh); }, x, -fh / 2, fw, fh, im[i], 'Frame ' + (i + 1)); }
    X.restore(); return { hw: Math.min(bw, W) / 2, hh: fh / 2 + 70 * P };
  }
  if (k === 'hpolar') {
    const w = 640 * P, pad = 34 * P, ih = w - pad * 2, h = ih + pad + 170 * P, q = E.spring(clamp(tt / .8));
    X.save(); X.globalAlpha *= fade; X.translate(0, (1 - q) * -300 * P); X.rotate(-.05 + (1 - q) * -.25 + Math.sin(tt * .9) * .012);
    X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 20 * P; X.fillStyle = A; X.fillRect(-w / 2, -h / 2, w, h); X.shadowColor = 'transparent';
    hold(() => { X.beginPath(); X.rect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, ih); }, -w / 2 + pad, -h / 2 + pad, w - pad * 2, ih, L.img, 'Your photo or video', zoom);
    const s = String(L.text || ''); if (s.trim()) { X.fillStyle = wgLum(A) > .5 ? '#1d1b19' : '#ffffff'; wgFont('600', s, 46 * P, '"Bricolage Grotesque", ' + SANS, w - pad * 2); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, 0, h / 2 - 85 * P); }
    X.restore(); return { hw: w / 2 + 20 * P, hh: h / 2 + 20 * P };
  }
  if (k === 'hvoice') {
    const w = 860 * P, h = 230 * P, q = E.out(clamp(tt / .6)), bars = 30, av = 150 * P, prog = clamp((tt - .5) / 6);
    X.save(); X.globalAlpha *= fade; X.translate(0, (1 - q) * 120 * P);
    X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30 * P; X.shadowOffsetY = 12 * P; X.fillStyle = L.bg || '#1d1b19'; rr(-w / 2, -h / 2, w, h, h / 2); X.fill(); X.shadowColor = 'transparent';
    const ax = -w / 2 + 40 * P + av / 2; hold(() => { X.beginPath(); X.arc(ax, 0, av / 2, 0, TAU); }, ax - av / 2, -av / 2, av, av, L.img, '', 1);
    const light = wgLum(L.bg || '#1d1b19') < .5, ink = light ? '#ffffff' : '#1d1b19';
    X.fillStyle = A; X.beginPath(); X.arc(ax + av * .36, av * .36, 26 * P, 0, TAU); X.fill(); X.fillStyle = wgLum(A) > .5 ? '#111' : '#fff'; X.beginPath(); X.moveTo(ax + av * .36 - 7 * P, av * .36 - 11 * P); X.lineTo(ax + av * .36 + 11 * P, av * .36); X.lineTo(ax + av * .36 - 7 * P, av * .36 + 11 * P); X.fill();
    const x0 = ax + av / 2 + 40 * P, x1 = w / 2 - 140 * P, bw = (x1 - x0) / bars;
    X.fillStyle = ink; wgFont('700', String(L.text || ''), 34 * P, SANS, x1 - x0); X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(String(L.text || ''), x0, -h * .22);
    for (let i = 0; i < bars; i++) { const on = i / bars < prog, amp = .25 + .75 * Math.abs(Math.sin(i * 1.7 + 1) * Math.sin(i * .45)), live = on && i / bars > prog - .12 ? 1 + .35 * Math.sin(tt * 14 + i) : 1, bh = 70 * P * amp * live;
      X.fillStyle = on ? A : (light ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.25)'); rr(x0 + i * bw, h * .14 - bh / 2, bw * .55, bh, bw * .3); X.fill(); }
    X.fillStyle = light ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.6)'; wgFont('600', String(L.sub || ''), 30 * P, SANS, 120 * P); X.textAlign = 'right'; X.fillText(String(L.sub || ''), w / 2 - 44 * P, h * .14);
    X.restore(); return { hw: w / 2, hh: h / 2 + 20 * P };
  }
  if (k === 'htitle') {
    const s = String(L.text || ''), sub = String(L.sub || ''), q = E.out(clamp(tt / .55)), f = wgFont('900', s, 92 * P, '"Anton", ' + SANS, W * .82), tw = X.measureText(s).width, bh = f * 1.35, padX = f * .35;
    X.save(); X.fillStyle = A; X.fillRect(-tw / 2 - padX, -bh / 2, (tw + padX * 2) * q, bh);
    X.save(); X.beginPath(); X.rect(-tw / 2 - padX, -bh / 2, (tw + padX * 2) * q, bh); X.clip(); X.fillStyle = L.color || '#111'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, 0, f * .04); X.restore();
    if (sub.trim()) { const q2 = E.out(clamp((tt - .45) / .5)); X.globalAlpha *= q2; X.fillStyle = '#ffffff'; X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 10 * P; wgFont('600', sub, 40 * P, SANS, W * .8); X.textAlign = 'center'; X.fillText(sub, 0, bh / 2 + 44 * P + (1 - q2) * 16 * P); }
    X.restore(); return { hw: tw / 2 + padX, hh: bh / 2 + 70 * P };
  }
  if (k === 'hlower') {
    const s = String(L.text || ''), sub = String(L.sub || ''), q = E.out(clamp(tt / .5)), q2 = E.out(clamp((tt - .25) / .5)), f = wgFont('800', s, 54 * P, SANS, W * .7), tw = X.measureText(s).width, h1 = f * 1.5, x0 = -W * .42;
    X.save(); X.fillStyle = A; X.fillRect(x0, -h1, 14 * P, h1 * 1.75 * q); X.fillStyle = 'rgba(12,12,14,.9)'; X.fillRect(x0 + 14 * P, -h1, (tw + f) * q, h1);
    X.save(); X.beginPath(); X.rect(x0 + 14 * P, -h1, (tw + f) * q, h1); X.clip(); X.fillStyle = L.color || '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(s, x0 + 14 * P + f * .5, -h1 / 2); X.restore();
    if (sub.trim()) { const f2 = wgFont('600', sub, 34 * P, SANS, W * .6), sw = X.measureText(sub).width; X.fillStyle = A; X.fillRect(x0 + 14 * P, 0, (sw + f2) * q2, f2 * 1.5); X.save(); X.beginPath(); X.rect(x0 + 14 * P, 0, (sw + f2) * q2, f2 * 1.5); X.clip(); X.fillStyle = wgLum(A) > .5 ? '#111' : '#fff'; X.fillText(sub, x0 + 14 * P + f2 * .5, f2 * .75); X.restore(); }
    X.restore(); return { hw: W * .45, hh: h1 * 1.1 };
  }
  if (k === 'hquote') {
    const w = 860 * P, pad = 60 * P, s = String(L.text || ''), q = E.out(clamp(tt / .6)); X.save(); X.globalAlpha *= fade;
    X.font = `600 ${52 * P}px "Playfair Display", Georgia, serif`; const lines = wrap(s, w - pad * 2).slice(0, 6), lh = 66 * P, h = lines.length * lh + pad * 2 + 120 * P;
    X.translate(0, (1 - q) * 60 * P); X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 30 * P; X.shadowOffsetY = 12 * P; X.fillStyle = L.bg || '#fbfaf7'; rr(-w / 2, -h / 2, w, h, 36 * P); X.fill(); X.shadowColor = 'transparent';
    X.fillStyle = A; X.font = `900 ${200 * P}px Georgia, serif`; X.textAlign = 'left'; X.textBaseline = 'top'; X.fillText('\u201C', -w / 2 + pad * .6, -h / 2 - 10 * P);
    X.fillStyle = L.color || '#1d1b19'; X.font = `600 ${52 * P}px "Playfair Display", Georgia, serif`; X.textBaseline = 'middle';
    lines.forEach((l, i) => { const qi = clamp((tt - .3 - i * .25) / .4); X.save(); X.globalAlpha *= qi; X.fillText(l, -w / 2 + pad, -h / 2 + pad + 80 * P + i * lh + (1 - qi) * 12 * P); X.restore(); });
    const who = String(L.sub || ''); if (who.trim()) { X.globalAlpha *= clamp((tt - .4 - lines.length * .25) / .4); X.font = `700 ${34 * P}px ${SANS}`; X.fillText('\u2014 ' + who, -w / 2 + pad, h / 2 - pad * .9); }
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'hlist') {
    const t = String(L.text || ''), it = (L.items || []).map(String).filter(x => x.trim()).slice(0, 6), gap = L.gap == null ? .5 : +L.gap, lh = 110 * P, top = t.trim() ? 110 * P : 0, h = top + it.length * lh, y0 = -h / 2;
    X.save(); X.textBaseline = 'middle'; X.textAlign = 'left';
    if (t.trim()) { X.globalAlpha *= fade; X.fillStyle = L.color || '#fff'; X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 10 * P; wgFont('900', t, 70 * P, '"Anton", ' + SANS, W * .8); X.textAlign = 'center'; X.fillText(t, 0, y0 + 40 * P); X.textAlign = 'left'; X.shadowColor = 'transparent'; X.globalAlpha = 1; }
    it.forEach((s, i) => { const q = E.spring(clamp((tt - .3 - i * gap) / .5)); if (q <= 0) return; const y = y0 + top + i * lh + lh / 2, x = -W * .36;
      X.save(); X.translate(x, y); X.scale(q, q); X.fillStyle = A; X.beginPath(); X.arc(0, 0, 38 * P, 0, TAU); X.fill(); X.fillStyle = wgLum(A) > .5 ? '#111' : '#fff'; X.font = `900 ${38 * P}px ${SANS}`; X.textAlign = 'center'; X.fillText(String(i + 1), 0, 2 * P); X.restore();
      X.save(); X.globalAlpha *= clamp(q); X.fillStyle = L.color || '#fff'; X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 10 * P; wgFont('700', s, 50 * P, SANS, W * .62); X.fillText(s, x + 66 * P + (1 - q) * 30 * P, y); X.restore(); });
    X.restore(); return { hw: W * .42, hh: h / 2 + 10 * P };
  }
  return null;
};

/* ---------- Collage (Pro): full-screen layouts with advanced patterns; Auto style pieces that sit behind you;
   Highlights from Story maker; 3D wall text for the Text menu. Every photo or video spot is filled with Edit. ---------- */
const CL_PIC = n => Array.from({ length: n }, (_, i) => [i ? 'img' + i : 'img', 'Photo or video ' + (i + 1), 'pic']);
const CL_COMMON = [['fill', 'Line colour', 'color'], ['bg', 'Background', 'color']];
const CL = (wg, label, o) => [label, () => Object.assign({ kind: 'wg', wg, full: 1, still: 2.6, fill: '#ffffff', bg: '#111111', x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label }, o || {})];
const WG_COLLAGE = [
  CL('cshard', 'Shattered glass', { fill: '#f4f1ea', bg: '#0b0b0d' }),
  CL('cbento', 'Bento grid', { fill: '#111111', bg: '#111111' }),
  CL('cpuzzle', 'Puzzle pieces', { fill: '#ffd23f', bg: '#16130f' }),
  CL('choney', 'Honeycomb', { fill: '#ffd23f', bg: '#1a1408' }),
  CL('cbloom', 'Circle bloom', { fill: '#ffffff', bg: '#101826' }),
  CL('cgolden', 'Golden spiral', { fill: '#e9c46a', bg: '#0f0f0f' }),
  CL('cslice', 'Diagonal slices', { fill: '#ffffff', bg: '#000000' }),
  CL('cwave', 'Wave bands', { fill: '#ffffff', bg: '#0d1b2a' }),
  CL('cscatter', 'Photo scatter', { fill: '#ffffff', bg: '#d9cfc1', text: 'Best days' }),
  CL('ctorn', 'Torn paper', { fill: '#fbf8f1', bg: '#22201d' }),
  CL('cdiamond', 'Diamond cross', { fill: '#ff5a8a', bg: '#140d12' }),
  CL('cwedge', 'Kaleidoscope', { fill: '#ffffff', bg: '#0e0e14' }),
  CL('cblinds', 'Blinds reveal', { fill: '#000000', bg: '#000000' })
];
const WG_AUTOSTYLE = [
  ['Bold behind', () => ({ kind: 'wg', wg: 'asbold', behind: 1, items: ['DREAM', 'BIG', 'WORK', 'HARD'], fill: '#ffd23f', gap: 1.2, x: .5, y: .38, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Bold behind' })],
  ['Orbit boxes', () => ({ kind: 'wg', wg: 'asorbit', behind: 'split', items: ['Your first point', 'A second idea', 'One more thing', 'The last one'], fill: '#ffffff', color: '#111111', rw: 1, rh: .3, tilt: -8, spd: 1, x: .5, y: .45, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Orbit boxes' })],
  ['Breaking news', () => ({ kind: 'wg', wg: 'asnews', tag: 'BREAKING NEWS', text: 'Your headline goes here', sub: 'A small line under it', items: ['More news in the running line', 'Add as many lines as you like'], live: 'y', fill: '#e0301e', x: .5, y: .82, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Breaking news' })]
];
const WG_HILITE = [
  ['Spotlight', () => ({ kind: 'wg', wg: 'hlspot', rad: 1, dark: .72, x: .5, y: .45, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Spotlight' })],
  ['Ring', () => ({ kind: 'wg', wg: 'hlring', fill: '#ffd23f', x: .5, y: .45, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Ring' })],
  ['Arrow', () => ({ kind: 'wg', wg: 'hlarrow', fill: '#ffd23f', text: 'Look here', x: .5, y: .45, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Arrow' })],
  ['Box', () => ({ kind: 'wg', wg: 'hlbox', fill: '#34d27b', x: .5, y: .45, size: 1, at: 0, anim: 'none', loop: 'none', label: 'Box' })]
];
const WG_TEXTFX = [
  ['3D wall text', () => ({ kind: 'wg', wg: 'wall3d', still: 3, text: 'UMACUT', sub: 'EDIT LIKE THIS', fill: '#e11d2e', font: 'Anton', turn: -6, slant: -12, shrink: 22, depth: 12, x: .5, y: .38, size: 1, at: 0, anim: 'none', loop: 'none', label: '3D wall text' })]
];
WG_GROUPS.push(['Collage', WG_COLLAGE], ['Auto style', WG_AUTOSTYLE], ['Highlights', WG_HILITE], ['Text effects', WG_TEXTFX]);
Object.assign(WG_FIELDS, {
  cshard: [...CL_PIC(6), ...CL_COMMON], cbento: [...CL_PIC(5), ...CL_COMMON], cpuzzle: [...CL_PIC(4), ...CL_COMMON], choney: [...CL_PIC(7), ...CL_COMMON],
  cbloom: [...CL_PIC(7), ...CL_COMMON], cgolden: [...CL_PIC(5), ...CL_COMMON], cslice: [...CL_PIC(4), ...CL_COMMON], cwave: [...CL_PIC(4), ...CL_COMMON],
  cscatter: [['text', 'Title (leave empty for none)', 'line'], ...CL_PIC(5), ['fill', 'Print colour', 'color'], ['bg', 'Background', 'color']],
  ctorn: [...CL_PIC(3), ['fill', 'Paper colour', 'color'], ['bg', 'Background', 'color']], cdiamond: [...CL_PIC(5), ...CL_COMMON], cwedge: [...CL_PIC(6), ...CL_COMMON], cblinds: [...CL_PIC(5), ...CL_COMMON],
  asbold: [['items', 'Words behind you, one per line (they take turns)', 'lines'], ['fill', 'Word colour', 'color'], ['gap', 'Time on each word', 'num', .3, 4, .1], ['font', 'Font', 'sel', [['Anton', 'Anton'], ['Inter', 'Inter'], ['Bricolage Grotesque', 'Bricolage'], ['Playfair Display', 'Playfair']]]],
  asorbit: [['items', 'Boxes, one per line (up to 8)', 'lines'], ['fill', 'Box colour', 'color'], ['color', 'Text colour', 'color'], ['rw', 'Circle width', 'num', .4, 1.6, .05], ['rh', 'Circle height', 'num', .05, .8, .05], ['tilt', 'Tilt', 'num', -30, 30, 1], ['spd', 'Speed', 'num', .2, 3, .1]],
  asnews: [['tag', 'Bar label', 'line'], ['text', 'Headline', 'line'], ['sub', 'Small line under it (optional)', 'line'], ['items', 'Running line (one item per line)', 'lines'], ['live', 'Show the LIVE tag', 'sel', [['y', 'On'], ['n', 'Off']]], ['fill', 'Bar colour', 'color']],
  hlspot: [['rad', 'Light size', 'num', .3, 2.5, .05], ['dark', 'How dark around it', 'num', .2, .95, .05]],
  hlring: [['fill', 'Colour', 'color']], hlbox: [['fill', 'Colour', 'color']],
  hlarrow: [['text', 'Words by the arrow (leave empty for none)', 'line'], ['fill', 'Colour', 'color']],
  wall3d: [['text', 'Your word', 'line'], ['sub', 'Glowing line under it', 'line'], ['fill', 'Letter colour', 'color'], ['font', 'Font', 'sel', [['Anton', 'Anton'], ['Inter', 'Inter'], ['Bricolage Grotesque', 'Bricolage']]],
    ['turn', 'Turn', 'num', -30, 30, 1], ['slant', 'Slant', 'num', -40, 40, 1], ['shrink', 'Gets smaller along the word', 'num', 0, 50, 1], ['depth', '3D depth', 'num', 0, 30, 1]]
});
const WG_BASE6 = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE6(L, o, lt); if (r0) return r0;
  const k = L.wg || ''; if (!/^(c(shard|bento|puzzle|honey|bloom|golden|slice|wave|scatter|torn|diamond|wedge|blinds)|as(bold|orbit|news)|hl(spot|ring|arrow|box)|wall3d)$/.test(k)) return null;
  const tt = lt - (L.at || 0) * (S.k || 1), P = U, A = L.fill || '#ffffff', TAU = Math.PI * 2, BG = L.bg || '#111111';
  const ease = q => E.out(clamp(q)), spr = q => E.spring(clamp(q));
  const pics = n => Array.from({ length: n }, (_, i) => L[i ? 'img' + i : 'img']);
  // one spot: the photo or video inside a shape, or a soft tile with its number and a plus while it's empty
  const slot = (path, x, y, w, h, img, n, z) => {
    X.save(); path(); X.clip();
    if (img) cover(img, x, y, w, h, z || 1);
    else { X.fillStyle = BG; X.fillRect(x, y, w, h); const gr = X.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,.05)'); X.fillStyle = gr; X.fillRect(x, y, w, h);
      const m = Math.max(40 * P, Math.min(w, h)), cx = x + w / 2, cy = y + h / 2, r = Math.min(m * .12, 70 * P);
      X.fillStyle = 'rgba(255,255,255,.88)'; X.beginPath(); X.arc(cx, cy, r, 0, TAU); X.fill();
      X.strokeStyle = '#1d1b19'; X.lineWidth = r * .16; X.lineCap = 'round'; X.beginPath(); X.moveTo(cx - r * .45, cy); X.lineTo(cx + r * .45, cy); X.moveTo(cx, cy - r * .45); X.lineTo(cx, cy + r * .45); X.stroke();
      if (n != null) { X.fillStyle = 'rgba(255,255,255,.75)'; wgFont('800', String(n), r * .9, SANS); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(n), cx, cy + r * 1.75); } }
    X.restore();
  };
  const poly = pts => () => { X.beginPath(); pts.forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b)); X.closePath(); };
  const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]; };
  const kb = (i) => 1 + .06 * clamp((tt - i * .15) / 9);   // a slow zoom inside each spot
  const full = () => ({ hw: W / 2, hh: H / 2 });
  const fillBg = () => { X.fillStyle = BG; X.fillRect(-W / 2, -H / 2, W, H); };

  /* ---------- collages ---------- */
  if (k === 'cshard') {
    fillBg(); const im = pics(6), S0 = [[[0, 0], [.55, 0], [.48, .38], [0, .25]], [[.55, 0], [1, 0], [1, .32], [.48, .38]], [[1, .32], [1, .7], [.58, .6], [.48, .38]],
      [[1, .7], [1, 1], [.42, 1], [.58, .6]], [[.42, 1], [0, 1], [0, .62], [.36, .58], [.58, .6]], [[0, .25], [.48, .38], [.58, .6], [.36, .58], [0, .62]]];
    const map = ([a, b]) => [-W / 2 + a * W, -H / 2 + b * H];
    S0.forEach((s, i) => { const pts = s.map(map), [bx, by, bw, bh] = bbox(pts), cx = bx + bw / 2, cy = by + bh / 2, q = ease((tt - i * .12) / .8);
      if (q <= 0) return; const dx = cx * .9 * (1 - q), dy = cy * .9 * (1 - q), drift = Math.sin(tt * .8 + i * 1.7) * 4 * P * q;
      X.save(); X.globalAlpha *= clamp(q * 1.6); X.translate(dx + drift, dy - drift); X.translate(cx, cy); X.rotate((1 - q) * (i % 2 ? .5 : -.5)); X.translate(-cx, -cy);
      slot(poly(pts), bx, by, bw, bh, im[i], i + 1, kb(i)); X.strokeStyle = A; X.lineWidth = 9 * P; X.lineJoin = 'round'; poly(pts)(); X.stroke(); X.restore(); });
    // a glint of light runs across the glass once it is together
    const gq = clamp((tt - 1.5) / 1.1); if (gq > 0 && gq < 1) { X.save(); X.globalCompositeOperation = 'lighter'; const gx = -W + gq * W * 2; const gr = X.createLinearGradient(gx - 120 * P, 0, gx + 120 * P, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = gr; X.rotate(-.35); X.fillRect(-W, -H, W * 2, H * 2); X.restore(); }
    return full();
  }
  if (k === 'cbento') {
    fillBg(); const im = pics(5), pad = 34 * P, g = 18 * P, iw = W - pad * 2, ih = H - pad * 2, x0 = -W / 2 + pad, y0 = -H / 2 + pad;
    const T = [[0, 0, 1, .42], [0, .42, .6, .29], [.6, .42, .4, .58], [0, .71, .3, .29], [.3, .71, .3, .29]];
    T.forEach(([a, b, c, d], i) => { const x = x0 + a * iw + g / 2, y = y0 + b * ih + g / 2, w = c * iw - g, h = d * ih - g, q = spr((tt - i * .14) / .6); if (q <= 0) return;
      X.save(); X.translate(x + w / 2, y + h / 2); X.scale(.6 + .4 * q, .6 + .4 * q); X.globalAlpha *= clamp(q * 2);
      X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 24 * P; X.shadowOffsetY = 10 * P; X.fillStyle = A; rr(-w / 2, -h / 2, w, h, 34 * P); X.fill(); X.shadowColor = 'transparent';
      slot(() => rr(-w / 2, -h / 2, w, h, 34 * P), -w / 2, -h / 2, w, h, im[i], i + 1, kb(i)); X.restore(); });
    return full();
  }
  if (k === 'cpuzzle') {
    fillBg(); const im = pics(4), pad = 70 * P, w = (W - pad * 2) / 2, h = (H - pad * 2) / 2, x0 = -W / 2 + pad, y0 = -H / 2 + pad;
    // one side of a piece, with a knob that bulges along a fixed direction (so two neighbours fit exactly)
    const side = (ax, ay, bx, by, s, nx, ny) => { if (!s) { X.lineTo(bx, by); return; } const L2 = Math.hypot(bx - ax, by - ay), hh = L2 * .2 * s, p = (t, d) => [ax + (bx - ax) * t + nx * hh * d, ay + (by - ay) * t + ny * hh * d];
      X.lineTo(...p(.38, 0)); X.bezierCurveTo(...p(.30, .55), ...p(.36, 1), ...p(.5, 1)); X.bezierCurveTo(...p(.64, 1), ...p(.70, .55), ...p(.62, 0)); X.lineTo(bx, by); };
    const V = [1, -1], Hh = [1, -1];   // middle upright edge (top, bottom), middle level edge (left, right)
    const piece = (c, r) => { const x = x0 + c * w, y = y0 + r * h; return () => { X.beginPath(); X.moveTo(x, y);
      side(x, y, x + w, y, r === 1 ? Hh[c] : 0, 0, 1); side(x + w, y, x + w, y + h, c === 0 ? V[r] : 0, 1, 0); side(x + w, y + h, x, y + h, r === 0 ? Hh[c] : 0, 0, 1); side(x, y + h, x, y, c === 1 ? V[r] : 0, 1, 0); X.closePath(); }; };
    // all the shadows first, so one piece's shadow never darkens its neighbour's knob
    [0, 1].forEach(pass => [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([c, r], i) => { const q = ease((tt - i * .2) / .7); if (q <= 0) return; const fx = (c ? 1 : -1) * W * .6 * (1 - q), fy = (r ? 1 : -1) * H * .35 * (1 - q);
      X.save(); X.translate(fx, fy); X.rotate((1 - q) * (i % 2 ? .3 : -.3)); const path = piece(c, r);
      if (!pass) { X.translate(8 * P, 12 * P); X.fillStyle = 'rgba(0,0,0,.35)'; path(); X.fill(); }
      else { slot(path, x0 + c * w - w * .2, y0 + r * h - h * .2, w * 1.4, h * 1.4, im[i], i + 1, kb(i)); X.strokeStyle = A; X.lineWidth = 6 * P; path(); X.stroke(); }
      X.restore(); }));
    return full();
  }
  if (k === 'choney') {
    fillBg(); const im = pics(7), r = W * .2, dx = r * Math.sqrt(3), C = [[0, 0], [0, -dx], [dx * Math.cos(Math.PI / 6), -dx / 2], [dx * Math.cos(Math.PI / 6), dx / 2], [0, dx], [-dx * Math.cos(Math.PI / 6), dx / 2], [-dx * Math.cos(Math.PI / 6), -dx / 2]];
    // honey pattern in the background
    X.save(); X.globalAlpha *= .12; X.strokeStyle = A; X.lineWidth = 3 * P; const hr = 60 * P; for (let yy = -H / 2 - hr; yy < H / 2 + hr; yy += hr * 1.5) for (let xx = -W / 2 - hr, j = 0; xx < W / 2 + hr; xx += hr * Math.sqrt(3), j++) {
      const ox = (Math.round((yy + H) / (hr * 1.5)) % 2) * hr * Math.sqrt(3) / 2; X.beginPath(); for (let a = 0; a < 6; a++) { const an = a * TAU / 6 + Math.PI / 6; X.lineTo(xx + ox + Math.cos(an) * hr * .95, yy + Math.sin(an) * hr * .95); } X.closePath(); X.stroke(); } X.restore();
    C.forEach(([cx, cy], i) => { const q = spr((tt - (i ? .25 + i * .1 : 0)) / .6); if (q <= 0) return; const fl = Math.sin(tt * 1.2 + i) * 6 * P;
      const path = () => { X.beginPath(); for (let a = 0; a < 6; a++) { const an = a * TAU / 6 + Math.PI / 6, rr2 = r * .94 * q; X.lineTo(cx + Math.cos(an) * rr2, cy + fl + Math.sin(an) * rr2); } X.closePath(); };
      slot(path, cx - r, cy + fl - r, r * 2, r * 2, im[i], i + 1, kb(i)); X.strokeStyle = A; X.lineWidth = 8 * P; path(); X.stroke(); });
    return full();
  }
  if (k === 'cbloom') {
    fillBg(); const im = pics(7), R = W * .3, rs = W * .125, ring = W * .43, rot = tt * .18;
    X.save(); X.strokeStyle = A; X.globalAlpha *= .25; X.lineWidth = 3 * P; X.setLineDash([10 * P, 14 * P]); X.beginPath(); X.arc(0, 0, ring, 0, TAU); X.stroke(); X.restore();
    for (let i = 0; i < 6; i++) { const q = spr((tt - .4 - i * .1) / .6); if (q <= 0) continue; const a = rot + i * TAU / 6 - Math.PI / 2, cx = Math.cos(a) * ring * (.4 + .6 * q), cy = Math.sin(a) * ring * (.4 + .6 * q), rr2 = rs * q;
      slot(() => { X.beginPath(); X.arc(cx, cy, rr2, 0, TAU); }, cx - rr2, cy - rr2, rr2 * 2, rr2 * 2, im[i + 1], i + 2); X.strokeStyle = A; X.lineWidth = 7 * P; X.beginPath(); X.arc(cx, cy, rr2, 0, TAU); X.stroke(); }
    const q = spr(tt / .7); if (q > 0) { const rr2 = R * q; X.save(); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 40 * P; X.fillStyle = A; X.beginPath(); X.arc(0, 0, rr2 + 10 * P, 0, TAU); X.fill(); X.restore();
      slot(() => { X.beginPath(); X.arc(0, 0, rr2, 0, TAU); }, -rr2, -rr2, rr2 * 2, rr2 * 2, im[0], 1, kb(0)); }
    return full();
  }
  if (k === 'cgolden') {
    fillBg(); const im = pics(5), g = 12 * P; let x = -W / 2, y = -H / 2, w = W, h = H; const tiles = [];
    for (let i = 0; i < 5; i++) { if (i === 4) { tiles.push([x, y, w, h]); break; } const s = Math.min(w, h), d = i % 4;
      if (d === 0) { tiles.push([x, y, w, s]); y += s; h -= s; } else if (d === 1) { tiles.push([x + w - s, y, s, h]); w -= s; } else if (d === 2) { tiles.push([x, y + h - s, w, s]); h -= s; } else { tiles.push([x, y, s, h]); x += s; w -= s; } }
    tiles.forEach(([tx, ty, tw, th], i) => { const q = ease((tt - i * .15) / .6); if (q <= 0) return; X.save(); X.globalAlpha *= q; X.translate(tx + tw / 2, ty + th / 2); X.scale(.85 + .15 * q, .85 + .15 * q);
      slot(() => { X.beginPath(); X.rect(-tw / 2 + g / 2, -th / 2 + g / 2, tw - g, th - g); }, -tw / 2, -th / 2, tw, th, im[i], i + 1, kb(i)); X.restore(); });
    // the golden spiral draws itself over the tiles
    const sq = clamp((tt - .9) / 1.6); if (sq > 0) { X.save(); X.strokeStyle = A; X.lineWidth = 6 * P; X.lineCap = 'round'; X.shadowColor = A; X.shadowBlur = 16 * P; X.beginPath();
      const arcs = tiles.slice(0, 4).map(([tx, ty, tw, th], i) => { const s = Math.min(tw, th), d = i % 4; return d === 0 ? [tx, ty + s, s, -.5 * Math.PI, 0] : d === 1 ? [tx, ty, s, 0, .5 * Math.PI] : d === 2 ? [tx + s, ty, s, .5 * Math.PI, Math.PI] : [tx + s, ty + s, s, Math.PI, 1.5 * Math.PI]; });
      const n = arcs.length * sq; arcs.forEach(([cx, cy, r, a0, a1], i) => { const f = clamp(n - i); if (f <= 0) return; X.arc(cx, cy, r, a0, a0 + (a1 - a0) * f); }); X.stroke(); X.restore(); }
    return full();
  }
  if (k === 'cslice') {
    fillBg(); const im = pics(4), n = 4, sk = W * .22, g = 10 * P, sw = (W + sk) / n;
    for (let i = 0; i < n; i++) { const q = ease((tt - i * .13) / .7); if (q <= 0) continue; const x1 = -W / 2 + i * sw, x2 = x1 + sw, dy = (i % 2 ? 1 : -1) * H * (1 - q);
      const pts = [[x1 + g / 2, -H / 2], [x2 - g / 2, -H / 2], [x2 - sk - g / 2, H / 2], [x1 - sk + g / 2, H / 2]];
      X.save(); X.translate(0, dy); slot(poly(pts), x1 - sk, -H / 2, sw + sk, H, im[i], i + 1, kb(i)); X.restore(); }
    X.save(); X.strokeStyle = A; X.lineWidth = g; for (let i = 1; i < n; i++) { const x = -W / 2 + i * sw, q = clamp((tt - .6) / .4); X.globalAlpha = q; X.beginPath(); X.moveTo(x, -H / 2); X.lineTo(x - sk, H / 2); X.stroke(); } X.restore();
    return full();
  }
  if (k === 'cwave') {
    fillBg(); const im = pics(4), n = 4, amp = 34 * P, bh = H / n, edge = (j, x) => -H / 2 + j * bh + (j > 0 && j < n ? Math.sin(x / W * TAU * 1.2 + tt * 1.6 + j * 1.3) * amp : 0);
    for (let i = 0; i < n; i++) { const q = ease((tt - i * .14) / .7); if (q <= 0) continue; const dx = (i % 2 ? -1 : 1) * W * (1 - q);
      const path = () => { X.beginPath(); for (let x = -W / 2; x <= W / 2 + 1; x += W / 24) X.lineTo(x + dx, edge(i, x)); for (let x = W / 2; x >= -W / 2 - 1; x -= W / 24) X.lineTo(x + dx, edge(i + 1, x)); X.closePath(); };
      slot(path, -W / 2 + dx, -H / 2 + i * bh - amp, W, bh + amp * 2, im[i], i + 1, kb(i)); }
    X.save(); X.strokeStyle = A; X.lineWidth = 8 * P; X.globalAlpha *= clamp((tt - .7) / .4); for (let j = 1; j < n; j++) { X.beginPath(); for (let x = -W / 2; x <= W / 2 + 1; x += W / 24) X.lineTo(x, edge(j, x)); X.stroke(); } X.restore();
    return full();
  }
  if (k === 'cscatter') {
    fillBg(); const im = pics(5), pw = W * .5, ph = pw * 1.18, b = 22 * P,
      spots = [[-.2, -.24, -.12], [.22, -.2, .1], [-.18, .08, .07], [.2, .12, -.08], [0, .33, .04]];
    if (L.text) { const q = ease((tt - 1.3) / .5); X.save(); X.globalAlpha *= q; X.fillStyle = '#1d1b19'; wgFont('italic 400', String(L.text), 110 * P, SERIF, W * .8); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(L.text), 0, -H * .43); X.restore(); }
    spots.forEach(([sx, sy, r], i) => { const q = ease((tt - i * .22) / .55); if (q <= 0) return; const x = sx * W, y = sy * H, z = 1 + (1 - q) * .5;
      X.save(); X.translate(x, y - (1 - q) * 60 * P); X.rotate(r + Math.sin(tt * .7 + i) * .012); X.scale(z, z); X.globalAlpha *= clamp(q * 2);
      X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30 * P * q; X.shadowOffsetY = 14 * P * q; X.fillStyle = A; X.fillRect(-pw / 2, -ph / 2, pw, ph); X.shadowColor = 'transparent';
      const iw = pw - b * 2, ih = iw; slot(() => { X.beginPath(); X.rect(-iw / 2, -ph / 2 + b, iw, ih); }, -iw / 2, -ph / 2 + b, iw, ih, im[i], i + 1, kb(i));
      X.fillStyle = 'rgba(0,0,0,.08)'; X.fillRect(-pw * .12, -ph / 2 - 14 * P, pw * .24, 34 * P); X.restore(); });
    return full();
  }
  if (k === 'ctorn') {
    fillBg(); const im = pics(3), sh2 = H * .27, rnd = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
    const torn = (x, y, w, h, seed) => () => { X.beginPath(); const st = 26 * P; X.moveTo(x, y + rnd(seed) * 10 * P); for (let xx = x; xx <= x + w; xx += st) X.lineTo(xx, y + rnd(seed + xx) * 16 * P);
      for (let xx = x + w; xx >= x; xx -= st) X.lineTo(xx, y + h - rnd(seed * 3 + xx) * 16 * P); X.closePath(); };
    [[-.27, -.03], [0, .04], [.27, -.04]].forEach(([yy, r], i) => { const q = ease((tt - i * .2) / .7); if (q <= 0) return; const dx = (i % 2 ? 1 : -1) * W * 1.2 * (1 - q), w = W * 1.04, y = yy * H - sh2 / 2;
      X.save(); X.translate(dx, 0); X.rotate(r); X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 24 * P; X.shadowOffsetY = 10 * P; X.fillStyle = A; torn(-w / 2, y - 18 * P, w, sh2 + 36 * P, i + 1)(); X.fill(); X.shadowColor = 'transparent';
      slot(torn(-w / 2 + 6 * P, y, w - 12 * P, sh2, i + 7), -w / 2, y, w, sh2, im[i], i + 1, kb(i));
      X.fillStyle = 'rgba(255,240,200,.55)'; X.save(); X.translate((i % 2 ? -1 : 1) * W * .3, y - 10 * P); X.rotate(.2 * (i % 2 ? 1 : -1)); X.fillRect(-60 * P, -18 * P, 120 * P, 36 * P); X.restore(); X.restore(); });
    return full();
  }
  if (k === 'cdiamond') {
    fillBg(); const im = pics(5), s = W * .3;
    const C2 = [[0, 0], [0, -s * 1.45], [s * 1.45, 0], [0, s * 1.45], [-s * 1.45, 0]];
    C2.forEach(([cx, cy], i) => { const q = spr((tt - i * .12) / .6); if (q <= 0) return; const fx = cx * (1 - q) * 1.5, fy = cy * (1 - q) * 1.5, rad = s * (i ? .82 : 1) * q, pts = [[0, -rad], [rad, 0], [0, rad], [-rad, 0]].map(([a, b]) => [cx + fx + a, cy + fy + b]);
      X.save(); X.translate(cx + fx, cy + fy); X.rotate(Math.sin(tt * .8 + i) * .02 * q); X.translate(-(cx + fx), -(cy + fy));
      slot(poly(pts), cx + fx - rad, cy + fy - rad, rad * 2, rad * 2, im[i], i + 1, kb(i)); X.strokeStyle = A; X.lineWidth = 8 * P; X.lineJoin = 'round'; poly(pts)(); X.stroke(); X.restore(); });
    return full();
  }
  if (k === 'cwedge') {
    fillBg(); const im = pics(6), R = W * .46, n = 6, rot = tt * .12, gap = .03;
    X.save(); X.globalAlpha *= .35; X.strokeStyle = A; X.lineWidth = 3 * P; for (let i = 1; i < 4; i++) { X.beginPath(); X.arc(0, 0, R + i * 36 * P, 0, TAU); X.stroke(); } X.restore();
    for (let i = 0; i < n; i++) { const q = ease((tt - i * .12) / .6); if (q <= 0) continue; const a0 = rot + i * TAU / n + gap - Math.PI / 2, a1 = a0 + TAU / n - gap * 2, rr2 = R * q, mid = (a0 + a1) / 2, off = 10 * P * (1 + Math.sin(tt * 1.4 + i));
      const ox = Math.cos(mid) * off, oy = Math.sin(mid) * off, path = () => { X.beginPath(); X.moveTo(ox, oy); X.arc(ox, oy, rr2, a0, a1); X.closePath(); };
      slot(path, ox + Math.cos(mid) * rr2 * .5 - rr2 * .55, oy + Math.sin(mid) * rr2 * .5 - rr2 * .55, rr2 * 1.1, rr2 * 1.1, im[i], i + 1, kb(i)); }
    X.fillStyle = A; X.beginPath(); X.arc(0, 0, 16 * P, 0, TAU); X.fill();
    return full();
  }
  if (k === 'cblinds') {
    fillBg(); const im = pics(5), n = 5, sw = W / n, g = 6 * P;
    for (let i = 0; i < n; i++) { const q = ease((tt - i * .1) / .6); if (q <= 0) continue; const x = -W / 2 + i * sw, hh = H * q, y = i % 2 ? H / 2 - hh : -H / 2;
      slot(() => { X.beginPath(); X.rect(x + g / 2, y, sw - g, hh); }, x, -H / 2, sw, H, im[i], i + 1, kb(i)); }
    X.save(); X.fillStyle = A; for (let i = 1; i < n; i++) X.fillRect(-W / 2 + i * sw - g / 2, -H / 2, g, H); X.restore();
    return full();
  }

  /* ---------- Auto style: big words behind you, boxes that circle you, a news bar ---------- */
  if (k === 'asbold') {
    const words = (Array.isArray(L.items) ? L.items : [L.items]).map(s => String(s || '').trim()).filter(Boolean); if (!words.length) return { hw: W * .45, hh: 200 * P };
    const gap = Math.max(.3, +L.gap || 1.2), i = Math.floor(Math.max(0, tt) / gap) % words.length, lt2 = Math.max(0, tt) % gap, w = words[i].toUpperCase();
    const q = spr(lt2 / .35), out = clamp((lt2 - gap + .15) / .15), fam = `"${L.font || 'Anton'}", Impact, sans-serif`;
    const fs = wgFont('900', w, 520 * P, fam, W * .96); X.save(); X.globalAlpha *= 1 - out; X.scale(1.25 - .25 * q, 1.25 - .25 * q); X.textAlign = 'center'; X.textBaseline = 'middle';
    X.fillStyle = A; X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30 * P; X.fillText(w, 0, 0); X.restore();
    return { hw: W * .48, hh: fs * .6 };
  }
  if (k === 'asorbit') {
    const items = (Array.isArray(L.items) ? L.items : [L.items]).map(s => String(s || '').trim()).filter(Boolean).slice(0, 8), n = items.length || 1;
    const rx = W * .42 * (+L.rw || 1), ry = W * .42 * (L.rh == null ? .3 : +L.rh), tilt = (+L.tilt || 0) * Math.PI / 180, sp = L.spd == null ? 1 : +L.spd, pass = L._pass;
    const list = items.map((s, i) => { const a = tt * .6 * sp + i * TAU / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return { s, i, a, x: x * Math.cos(tilt) - y * Math.sin(tilt), y: x * Math.sin(tilt) + y * Math.cos(tilt), z: Math.sin(a) }; }).sort((p, q2) => p.z - q2.z);
    list.forEach(b => { if (pass === 'back' && b.z >= 0) return; if (pass === 'front' && b.z < 0) return; const q = spr((tt - b.i * .1) / .5); if (q <= 0) return;
      const sc = (.78 + .22 * (b.z + 1) / 2) * q; X.save(); X.translate(b.x, b.y); X.scale(sc, sc); const f = wgFont('800', b.s, 44 * P, SANS, W * .4), tw = X.measureText(b.s).width + f * 1.4, th = f * 1.9;
      X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 18 * P; X.fillStyle = A; rr(-tw / 2, -th / 2, tw, th, th * .3); X.fill(); X.shadowColor = 'transparent';
      X.fillStyle = L.color || '#111'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(b.s, 0, 2 * P); X.restore(); });
    return { hw: rx + 120 * P, hh: ry + 80 * P };
  }
  if (k === 'asnews') {
    const w = W, bh = 150 * P, q = ease(tt / .5), sl = (1 - q) * -W, tagS = String(L.tag || 'BREAKING NEWS').toUpperCase();
    X.save(); X.translate(sl, 0);
    // the label tag
    const tf = wgFont('900', tagS, 40 * P, SANS, W * .6), tw = X.measureText(tagS).width + 50 * P; X.fillStyle = A; X.fillRect(-w / 2, -bh / 2 - 66 * P, tw, 66 * P); X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(tagS, -w / 2 + 25 * P, -bh / 2 - 31 * P);
    if (L.live !== 'n') { const lx = -w / 2 + tw + 16 * P, blink = .55 + .45 * Math.sin(tt * 6); X.fillStyle = '#111'; X.fillRect(lx, -bh / 2 - 56 * P, 120 * P, 48 * P); X.fillStyle = `rgba(255,59,48,${blink})`; X.beginPath(); X.arc(lx + 24 * P, -bh / 2 - 32 * P, 9 * P, 0, TAU); X.fill(); X.fillStyle = '#fff'; wgFont('900', 'LIVE', 30 * P, SANS); X.fillText('LIVE', lx + 42 * P, -bh / 2 - 31 * P); }
    // the headline bar
    X.fillStyle = '#ffffff'; X.fillRect(-w / 2, -bh / 2, w, bh); X.fillStyle = '#111'; const hs = String(L.text || ''); wgFont('900', hs, 62 * P, SANS, w * .9); X.fillText(hs, -w / 2 + 30 * P, L.sub ? -bh * .14 : 0);
    if (L.sub) { X.fillStyle = '#555'; wgFont('600', String(L.sub), 34 * P, SANS, w * .9); X.fillText(String(L.sub), -w / 2 + 30 * P, bh * .27); }
    // the running line
    const run = (Array.isArray(L.items) ? L.items : [L.items]).map(s => String(s || '').trim()).filter(Boolean).join('   •   ');
    if (run) { const rh = 56 * P; X.fillStyle = '#111'; X.fillRect(-w / 2, bh / 2, w, rh); X.save(); X.beginPath(); X.rect(-w / 2, bh / 2, w, rh); X.clip(); X.fillStyle = '#fff'; wgFont('700', run, 32 * P, SANS); const rw = X.measureText(run + '   •   ').width, off = (tt * 140 * P) % rw;
      for (let x = -w / 2 - off; x < w / 2; x += rw) X.fillText(run + '   •   ', x, bh / 2 + rh / 2 + 2 * P); X.restore(); }
    X.restore(); return { hw: W / 2, hh: bh / 2 + 70 * P };
  }

  /* ---------- Highlights (from Story maker): spotlight, ring, arrow and box. Drag one to the spot you want to show ---------- */
  if (k === 'hlspot') {
    const q = ease(tt / .6), r = 230 * P * (L.rad == null ? 1 : +L.rad) * (1 + .03 * Math.sin(tt * 2)), dark = (L.dark == null ? .72 : +L.dark) * q;
    X.save(); const gr = X.createRadialGradient(0, 0, r * .85, 0, 0, r * 1.25); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${dark})`);
    X.fillStyle = gr; X.beginPath(); X.rect(-W * 3, -H * 3, W * 6, H * 6); X.fill(); X.restore(); return { hw: r, hh: r };
  }
  if (k === 'hlring') {
    const r = 200 * P, q = clamp(tt / .6), pul = 1 + .05 * Math.sin(tt * 4);
    X.save(); X.strokeStyle = A; X.lineWidth = 12 * P; X.lineCap = 'round'; X.shadowColor = A; X.shadowBlur = 20 * P; X.beginPath(); X.arc(0, 0, r * pul, -Math.PI / 2, -Math.PI / 2 + TAU * E.out(q)); X.stroke();
    if (q >= 1) { const w2 = (tt % 1.4) / 1.4; X.globalAlpha *= 1 - w2; X.lineWidth = 6 * P; X.beginPath(); X.arc(0, 0, r * (1 + w2 * .4), 0, TAU); X.stroke(); } X.restore(); return { hw: r * 1.2, hh: r * 1.2 };
  }
  if (k === 'hlbox') {
    const w = 460 * P, h = 320 * P, q = ease(tt / .5), c = 70 * P;
    X.save(); X.strokeStyle = A; X.lineWidth = 12 * P; X.lineCap = 'round'; X.shadowColor = A; X.shadowBlur = 18 * P; const s = 1.3 - .3 * q; X.scale(s, s); X.globalAlpha *= q;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { X.beginPath(); X.moveTo(sx * w / 2, sy * (h / 2 - c)); X.lineTo(sx * w / 2, sy * h / 2); X.lineTo(sx * (w / 2 - c), sy * h / 2); X.stroke(); });
    X.globalAlpha *= .35; X.lineWidth = 4 * P; X.setLineDash([14 * P, 12 * P]); X.lineDashOffset = -tt * 30 * P; X.strokeRect(-w / 2, -h / 2, w, h); X.restore(); return { hw: w / 2 + 20 * P, hh: h / 2 + 20 * P };
  }
  if (k === 'hlarrow') {
    const q = clamp(tt / .7), bob = Math.sin(tt * 3) * 10 * P;
    X.save(); X.translate(0, bob); X.strokeStyle = A; X.fillStyle = A; X.lineWidth = 16 * P; X.lineCap = 'round'; X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 12 * P;
    const p0 = [-260 * P, -260 * P], p1 = [-40 * P, -230 * P], p2 = [0, -30 * P]; X.beginPath(); const N = 24, e = E.out(q); X.moveTo(...p0);
    for (let i = 1; i <= N * e; i++) { const t2 = i / N, a = (1 - t2) * (1 - t2), b = 2 * (1 - t2) * t2, c2 = t2 * t2; X.lineTo(a * p0[0] + b * p1[0] + c2 * p2[0], a * p0[1] + b * p1[1] + c2 * p2[1]); } X.stroke();
    if (q >= 1) { X.beginPath(); X.moveTo(0, 0); X.lineTo(-40 * P, -70 * P); X.lineTo(36 * P, -58 * P); X.closePath(); X.fill(); }
    if (L.text) { X.globalAlpha *= clamp((tt - .5) / .3); X.shadowBlur = 8 * P; const s = String(L.text); wgFont('900', s, 54 * P, SANS, 520 * P); X.textAlign = 'center'; X.textBaseline = 'bottom'; X.fillText(s, -250 * P, -280 * P); }
    X.restore(); return { hw: 320 * P, hh: 340 * P };
  }

  /* ---------- 3D wall text: big 3D letters drop one by one, then a glowing line pops in ---------- */
  if (k === 'wall3d') {
    const word = String(L.text || 'UMACUT').toUpperCase(), letters = [...word], n = letters.length, col = /^#[0-9a-f]{6}$/i.test(A) ? A : '#e11d2e';
    const shade = (hex, f) => { const v = parseInt(hex.slice(1), 16), r = v >> 16, g2 = v >> 8 & 255, b = v & 255, m = c => Math.round(clamp(c * f, 0, 255)); return `rgb(${m(r)},${m(g2)},${m(b)})`; };
    const bk = k2 => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k2 - 1, 3) + c1 * Math.pow(k2 - 1, 2); };
    const size = 170 * P, rot = (+L.turn || 0) * Math.PI / 180, sk = Math.tan((+L.slant || 0) * Math.PI / 180), per = (L.shrink == null ? 22 : +L.shrink) / 100, depth = (L.depth == null ? 12 : +L.depth) * P;
    X.font = `900 ${size}px "${L.font || 'Anton'}", Impact, sans-serif`; X.textBaseline = 'alphabetic'; X.textAlign = 'left';
    const sc = i => 1 - per * (n > 1 ? i / (n - 1) : 0), ws = letters.map((c, i) => X.measureText(c).width * sc(i)), gap = size * .06, total = ws.reduce((a, b) => a + b, 0) + gap * (n - 1);
    X.save(); X.rotate(rot); X.transform(1, 0, sk, 1, 0, 0); let x = -total / 2; const land = [];
    letters.forEach((c, i) => { const s = sc(i), t0 = .2 + i * .18, kk = clamp((tt - t0) / .45); land.push(t0 + .45); if (kk <= 0) { x += ws[i] + gap; return; }
      const e = bk(kk), dy = (1 - e) * -H * .55, r = (1 - kk) * (i % 2 ? .5 : -.5), cx = x + ws[i] / 2;
      X.save(); X.translate(cx, dy + size * .35); X.rotate(r); X.scale(s, s); X.translate(-ws[i] / 2 / s, 0);
      X.save(); X.globalAlpha *= .35 * kk; X.fillStyle = '#000'; X.filter = `blur(${8 * P}px)`; X.fillText(c, depth * 1.4 / s + 6 * P, depth * 1.1 / s + 8 * P); X.restore();
      const steps = Math.max(0, Math.round(depth / (2 * P))); for (let d = steps; d > 0; d--) { X.fillStyle = shade(col, .35 + .25 * (1 - d / steps)); X.fillText(c, d * 1.4 * P / s * 1.2, d * 1.1 * P / s * 1.2); }
      const gr = X.createLinearGradient(0, -size, 0, 0); gr.addColorStop(0, shade(col, 1.15)); gr.addColorStop(1, shade(col, .85)); X.fillStyle = gr; X.fillText(c, 0, 0);
      X.lineWidth = Math.max(1, size * .012); X.strokeStyle = 'rgba(255,255,255,.35)'; X.strokeText(c, 0, 0);
      if (tt > t0 + .3 && tt < t0 + .9) { const p = (tt - t0 - .3) / .6; X.globalAlpha *= .5 * (1 - p); X.fillStyle = '#ddd'; X.beginPath(); X.ellipse(ws[i] / 2 / s, 0, ws[i] * (.4 + p * .8) / s, size * .06 * (1 + p), 0, 0, TAU); X.fill(); }
      X.restore(); x += ws[i] + gap; });
    X.restore();
    const sub = String(L.sub || '').toUpperCase(), ts = Math.max(...land, 0) + .15;
    if (sub && tt > ts) { const kk = clamp((tt - ts) / .35); X.save(); wgFont('900', sub, 64 * P, '"Inter", Impact, sans-serif', W * .9); X.textAlign = 'center'; X.textBaseline = 'middle'; const sy = size * 1.1;
      if (kk < 1) [['#ff0040', -1], ['#00e5ff', 1]].forEach(([c2, dir]) => { X.globalAlpha = .7; X.fillStyle = c2; X.fillText(sub, dir * (1 - kk) * 30 * P, sy); });
      X.globalAlpha = kk; X.shadowColor = '#d9ff00'; X.shadowBlur = 28 * P; X.fillStyle = '#e6ff3a'; X.fillText(sub, 0, sy); X.shadowBlur = 8 * P; X.fillText(sub, 0, sy); X.restore(); }
    return { hw: Math.min(W / 2, total / 2 + 60 * P), hh: size * 1.4 };
  }
  return null;
};

/* ---------- Commentary (Dec 19): 16 elements for commentary videos. Text and letters that scroll, flip and type;
   cards that hold your pictures with words; stats, polls, timelines; and four looks from commentary formats that do well now
   (hot take, tier list, fact check, explainer side panel). All words, pictures and colours change in Edit. ---------- */
const CM = (wg, label, o) => [label, () => Object.assign({ kind: 'wg', wg, still: 2.4, x: .5, y: .5, size: 1, at: 0, anim: 'none', loop: 'none', label }, o)];
const WG_COMMENT = [
  CM('cmticker', 'News ticker', { tag: 'LATEST', items: ['Your first headline runs here', 'Add a line for every story', 'It keeps scrolling across'], fill: '#e0301e', color: '#ffffff', spd: 1, y: .8 }),
  CM('cmroll', 'Rolling list', { items: ['Point one', 'Point two', 'Point three', 'Point four', 'Point five'], fill: '#ffd23f', color: '#ffffff', bg: '#111318', spd: 1 }),
  CM('cmflap', 'Flip board', { items: ['FULL TIME', 'WHAT A GAME', 'YOUR WORDS'], fill: '#16181d', color: '#ffd23f', gap: 2.6 }),
  CM('cmtype', 'Typed take', { tag: 'MY TAKE', text: 'Type what you think here, and it writes itself out letter by letter while you talk.', fill: '#34d27b', bg: '#111318', color: '#ffffff' }),
  CM('cmplayer', 'Player card', { text: 'PLAYER NAME', sub: 'Position · Team', num: '10', items: ['Pace 88', 'Shooting 84', 'Passing 79', 'Form 92'], fill: '#34d27b', bg: '#101317' }),
  CM('cmvs', 'Versus', { text: 'LEFT NAME', sub: 'RIGHT NAME', fill: '#e0301e', color: '#2f6bff' }),
  CM('cmquote', 'Quote with photo', { text: 'Put the quote you are talking about here.', sub: 'Who said it', fill: '#ffd23f', bg: '#14161b' }),
  CM('cmthen', 'Then and now', { text: 'THEN', sub: 'NOW', fill: '#ffffff' }),
  CM('cmstat', 'Big stat', { text: 'GOALS THIS SEASON', num: '27', sub: 'More than anyone else', fill: '#ffd23f', color: '#ffffff' }),
  CM('cmpoll', 'Poll bars', { text: 'Who wins this one?', items: ['Option one 62', 'Option two 38'], fill: '#34d27b', bg: '#111318', color: '#ffffff' }),
  CM('cmcount', 'Countdown rank', { num: '5', text: 'YOUR PICK HERE', fill: '#ffd23f', color: '#111111' }),
  CM('cmtime', 'Timeline', { items: ['2019 Where it started', '2021 The big move', '2023 First trophy', '2026 Where we are now'], fill: '#ffd23f', color: '#ffffff', gap: .6 }),
  CM('cmhot', 'Hot take', { tag: 'HOT TAKE', text: 'Say the thing everyone is scared to say.', heat: 4, fill: '#ff4a1c', bg: '#14161b', color: '#ffffff' }),
  CM('cmtier', 'Tier ranking', { items: ['S: Name, Name', 'A: Name, Name, Name', 'B: Name', 'C: Name, Name'], fill: '#ffd23f', bg: '#111318', color: '#ffffff', gap: .35, still: 4 }),
  CM('cmfact', 'Fact check', { text: 'The claim people keep repeating goes here', sub: 'What really happened goes here', verdict: 'false', bg: '#ffffff', color: '#111111', still: 3 }),
  CM('cmside', 'Explainer panel', { items: ['First thing to show', 'Then this one', 'And this one'], step: 4, fill: '#ffd23f', bg: '#111318', color: '#ffffff' })
];
WG_GROUPS.push(['Commentary', WG_COMMENT]);
{ const C = (k, l) => [k, l, 'color'], N = (k, l, a, b, s) => [k, l, 'num', a, b, s], LN = (k, l) => [k, l, 'line'], LS = (k, l) => [k, l, 'lines'], PIC = (k, l) => [k, l, 'pic'];
Object.assign(WG_FIELDS, {
  cmticker: [LN('tag', 'Label'), LS('items', 'Headlines, one per line'), C('fill', 'Label colour'), C('color', 'Text colour'), N('spd', 'Scroll speed', .3, 3, .1)],
  cmroll: [LS('items', 'Lines that roll up, one per line'), C('fill', 'Middle line colour'), C('color', 'Other lines colour'), C('bg', 'Panel colour'), N('spd', 'Speed', .3, 3, .1)],
  cmflap: [LS('items', 'Words, one per line (up to 14 letters each)'), C('fill', 'Tile colour'), C('color', 'Letter colour'), N('gap', 'Time on each', 1.2, 6, .1)],
  cmtype: [LN('tag', 'Label'), ['text', 'What gets typed', 'text'], C('fill', 'Label and cursor colour'), C('bg', 'Card colour'), C('color', 'Text colour')],
  cmplayer: [PIC('img', 'Photo'), LN('text', 'Name'), LN('sub', 'Small line'), LN('num', 'Number'), LS('items', 'Stats: a word then a number out of 100, one per line'), C('fill', 'Accent colour'), C('bg', 'Card colour')],
  cmvs: [PIC('img', 'Left photo'), PIC('img1', 'Right photo'), LN('text', 'Left name'), LN('sub', 'Right name'), C('fill', 'Left colour'), C('color', 'Right colour')],
  cmquote: [PIC('img', 'Photo'), ['text', 'Quote', 'text'], LN('sub', 'Who said it'), C('fill', 'Accent colour'), C('bg', 'Card colour')],
  cmthen: [PIC('img', 'Then photo'), PIC('img1', 'Now photo'), LN('text', 'Left label'), LN('sub', 'Right label'), C('fill', 'Line colour')],
  cmstat: [LN('text', 'Small words on top'), LN('num', 'Number (it counts up)'), LN('sub', 'Line under it'), C('fill', 'Number colour'), C('color', 'Words colour')],
  cmpoll: [LN('text', 'Question'), LS('items', 'Choices: words then a percent, one per line'), C('fill', 'Winning bar colour'), C('bg', 'Card colour'), C('color', 'Text colour')],
  cmcount: [LN('num', 'Rank number'), LN('text', 'What it is'), C('fill', 'Ring and ribbon colour'), C('color', 'Ribbon text colour')],
  cmtime: [LS('items', 'Moments: a year or date, then words, one per line (up to 6)'), C('fill', 'Line colour'), C('color', 'Text colour'), N('gap', 'Time between moments', .2, 2, .05)],
  cmhot: [LN('tag', 'Stamp words'), ['text', 'Your take', 'text'], N('heat', 'How hot (1 to 5)', 1, 5, 1), C('fill', 'Stamp colour'), C('bg', 'Card colour'), C('color', 'Text colour')],
  cmtier: [LS('items', 'Rows like  S: Name, Name  (one row per line, up to 5)'), C('fill', 'Top row colour'), C('bg', 'Board colour'), C('color', 'Name colour'), N('gap', 'Time between names', .1, 1.5, .05)],
  cmfact: [['text', 'The claim', 'text'], ['sub', 'What is true', 'text'], ['verdict', 'Verdict', 'sel', [['false', 'False'], ['true', 'True'], ['half', 'Half true']]], C('bg', 'Card colour'), C('color', 'Text colour')],
  cmside: [PIC('img', 'Picture 1'), PIC('img1', 'Picture 2'), PIC('img2', 'Picture 3'), PIC('img3', 'Picture 4'), LS('items', 'Caption for each picture, one per line'), N('step', 'Time on each picture', 1.5, 10, .5), C('fill', 'Accent colour'), C('bg', 'Panel colour'), C('color', 'Caption colour')]
}); }
const WG_BASE7 = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE7(L, o, lt); if (r0) return r0;
  const k = L.wg || ''; if (k.slice(0, 2) !== 'cm') return null;
  const tt = Math.max(0, lt - (L.at || 0) * (S.k || 1)), P = U, A = L.fill || '#ffd23f', TC = L.color || '#ffffff', BG = L.bg || '#111318', TAU = Math.PI * 2;
  const ease = q => E.out(clamp(q)), back = q => E.back(clamp(q)), lines = () => (L.items || []).map(s => String(s).trim()).filter(Boolean);
  const DISP = '"Anton", Impact, sans-serif';
  const wrap = (s, max) => { const out = []; let cur = ''; String(s || '').split(/\s+/).forEach(w => { const t = cur ? cur + ' ' + w : w; if (X.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; }); if (cur) out.push(cur); return out; };
  const card = (x, y, w, h, r, col, sh) => { X.save(); if (sh !== false) { X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30 * P; X.shadowOffsetY = 10 * P; } rr(x, y, w, h, r); X.fillStyle = col; X.fill(); X.restore(); };
  const ink = c => wgLum(c) > .6 ? '#111111' : '#ffffff';
  const ph = (x, y, w, h, img, r, lab) => { X.save(); rr(x, y, w, h, r); X.clip(); if (img) cover(img, x, y, w, h); else { const g = X.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#3a3f48'); g.addColorStop(1, '#23272e'); X.fillStyle = g; X.fillRect(x, y, w, h);
      X.fillStyle = 'rgba(255,255,255,.55)'; X.beginPath(); X.arc(x + w / 2, y + h * .4, Math.min(w, h) * .14, 0, TAU); X.fill(); X.beginPath(); X.ellipse(x + w / 2, y + h * .78, Math.min(w, h) * .26, Math.min(w, h) * .16, 0, Math.PI, 0); X.fill();
      if (lab) { X.fillStyle = 'rgba(255,255,255,.7)'; wgFont('600', lab, 24 * P, SANS, w * .8); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(lab, x + w / 2, y + h * .93); } } X.restore(); };
  const numOf = s => { const m = /(-?\d+(?:\.\d+)?)/.exec(String(s)); return m ? [parseFloat(m[1]), String(s).replace(m[1], '\u0000'), (m[1].split('.')[1] || '').length] : [null, String(s), 0]; };

  /* ---- text and letters ---- */
  if (k === 'cmticker') {
    const w = 980 * P, h = 96 * P, q = ease(tt / .45), tag = String(L.tag || '').toUpperCase(), it = lines();
    X.save(); X.beginPath(); X.rect(-w / 2 - 20 * P, -h, w * q + 40 * P, h * 2); X.clip();
    card(-w / 2, -h / 2, w, h, 16 * P, 'rgba(14,15,19,.94)');
    let tw = 0; if (tag) { wgFont('900', tag, 38 * P, SANS, 300 * P); tw = X.measureText(tag).width + 74 * P; rr(-w / 2, -h / 2, tw, h, 16 * P); X.fillStyle = A; X.fill();
      X.fillStyle = ink(A); X.globalAlpha *= .55 + .45 * Math.abs(Math.sin(tt * 3)); X.beginPath(); X.arc(-w / 2 + 26 * P, 0, 8 * P, 0, TAU); X.fill(); X.globalAlpha = 1;
      X.fillStyle = ink(A); X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(tag, -w / 2 + 44 * P, 2 * P); }
    const bx = -w / 2 + tw + 18 * P, bw = w / 2 - bx - 14 * P; X.beginPath(); X.rect(bx, -h / 2, bw, h); X.clip();
    const s = (it.length ? it : ['Your headline']).join('     \u25CF     ') + '     \u25CF     '; wgFont('700', s, 36 * P, SANS); const sw = Math.max(1, X.measureText(s).width);
    const off = (Math.max(0, tt - .5) * 150 * P * (+L.spd || 1)) % sw; X.fillStyle = TC; X.textAlign = 'left'; X.textBaseline = 'middle';
    for (let x = bx + bw * .35 - off; x < bx + bw; x += sw) X.fillText(s, x, 2 * P);
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'cmroll') {
    const it = lines().length ? lines() : ['Your line'], n = it.length, w = 760 * P, rh = 96 * P, vis = 5, h = rh * vis, q = ease(tt / .4);
    X.save(); X.globalAlpha *= q; X.scale(.9 + .1 * q, .9 + .1 * q); card(-w / 2, -h / 2 - 20 * P, w, h + 40 * P, 30 * P, BG);
    rr(-w / 2 + 18 * P, -rh / 2, w - 36 * P, rh, 18 * P); X.fillStyle = 'rgba(255,255,255,.07)'; X.fill();
    X.fillStyle = A; rr(-w / 2 + 18 * P, -rh / 2 + 18 * P, 8 * P, rh - 36 * P, 4 * P); X.fill();
    const pos = Math.max(0, tt - .4) * .62 * (+L.spd || 1), base = Math.floor(pos), f = E.inOut(clamp((pos - base) * 2.2));
    X.beginPath(); X.rect(-w / 2, -h / 2 - 10 * P, w, h + 20 * P); X.clip();
    for (let j = -3; j <= 3; j++) { const y = (j - f) * rh, d = Math.abs(y) / (h / 2); if (d > 1.05) continue; const s = it[(((base + j) % n) + n) % n], hi = Math.abs(j - f) < .5;
      X.save(); X.globalAlpha *= clamp(1 - d * .85); X.translate(0, y); const sc = 1 + .18 * clamp(1 - Math.abs(j - f) * 1.5); X.scale(sc, sc);
      wgFont(hi ? '900' : '700', s, 44 * P, SANS, w * .72 / sc); X.fillStyle = hi ? A : TC; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, 0, 2 * P); X.restore(); }
    X.restore(); return { hw: w / 2, hh: h / 2 + 20 * P };
  }
  if (k === 'cmflap') {
    const it = (lines().length ? lines() : ['YOUR WORDS']).map(s => s.toUpperCase().slice(0, 14)), gap = Math.max(1, +L.gap || 2.6), idx = Math.floor(tt / gap) % it.length, lt2 = tt % gap;
    const word = it[idx], n = Math.max(...it.map(s => s.length)), tw = 70 * P, th = 104 * P, sp = 8 * P, w = n * tw + (n - 1) * sp, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    for (let i = 0; i < n; i++) { const x = -w / 2 + i * (tw + sp), done = lt2 > .25 + i * .06, ch = word[i] || ' ';
      const r = Math.floor((tt * 24) + i * 7) % ABC.length, show = done ? ch : (ch === ' ' && lt2 > .1 ? ' ' : ABC[r]);
      const flip = done ? 1 : Math.abs(Math.cos(tt * 40 + i)), a0 = clamp((tt - i * .03) / .3);
      X.save(); X.globalAlpha *= a0; X.translate(x + tw / 2, 0); card(-tw / 2, -th / 2, tw, th, 10 * P, L.fill || '#16181d');
      X.scale(1, .25 + .75 * flip); wgFont('900', 'W', 70 * P, DISP); X.fillStyle = TC; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(show, 0, 4 * P); X.restore();
      X.save(); X.globalAlpha *= a0 * .5; X.fillStyle = '#000'; X.fillRect(x, -1.5 * P, tw, 3 * P); X.restore(); }
    return { hw: w / 2, hh: th / 2 };
  }
  if (k === 'cmtype') {
    const w = 860 * P, q = ease(tt / .4), tag = String(L.tag || '').toUpperCase(), full = String(L.text || '');
    wgFont('600', 'x', 46 * P, SANS); const ls = wrap(full, w - 96 * P).slice(0, 6), lh = 62 * P, h = 130 * P + ls.length * lh;
    X.save(); X.globalAlpha *= q; X.translate(0, (1 - q) * 30 * P); card(-w / 2, -h / 2, w, h, 28 * P, BG);
    if (tag) { wgFont('900', tag, 26 * P, SANS); const pw = X.measureText(tag).width + 40 * P; rr(-w / 2 + 40 * P, -h / 2 + 32 * P, pw, 46 * P, 23 * P); X.fillStyle = A; X.fill(); X.fillStyle = ink(A); X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(tag, -w / 2 + 60 * P, -h / 2 + 56 * P); }
    let left = Math.floor(Math.max(0, tt - .45) * 24); X.font = `600 ${46 * P}px ${SANS}`; X.fillStyle = TC; X.textAlign = 'left'; X.textBaseline = 'alphabetic';
    let cx = -w / 2 + 48 * P, cy = -h / 2 + 100 * P + lh * .7;
    for (let i = 0; i < ls.length; i++) { const y = -h / 2 + 108 * P + (i + .75) * lh, s = ls[i].slice(0, Math.max(0, left)); if (left <= 0) break; X.fillText(s, -w / 2 + 48 * P, y); cx = -w / 2 + 48 * P + X.measureText(s).width; cy = y; left -= ls[i].length + 1; }
    if (Math.floor(tt * 2.4) % 2 === 0 || left > 0) { X.fillStyle = A; X.fillRect(cx + 6 * P, cy - 44 * P, 6 * P, 52 * P); }
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ---- words with pictures ---- */
  if (k === 'cmplayer') {
    const w = 640 * P, h = 900 * P, q = back(tt / .5), st = lines().slice(0, 4);
    X.save(); X.globalAlpha *= clamp(tt / .2); X.scale(.7 + .3 * q, .7 + .3 * q); card(-w / 2, -h / 2, w, h, 34 * P, BG);
    const ih = h * .56; ph(-w / 2, -h / 2, w, ih, L.img, 34 * P, 'Add a photo in Edit');
    X.save(); rr(-w / 2, -h / 2, w, ih, 34 * P); X.clip(); const g = X.createLinearGradient(0, -h / 2 + ih * .45, 0, -h / 2 + ih); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, BG); X.fillStyle = g; X.fillRect(-w / 2, -h / 2, w, ih); X.restore();
    if (L.num) { wgFont('900', String(L.num), 120 * P, DISP); X.fillStyle = A; X.textAlign = 'right'; X.textBaseline = 'top'; X.globalAlpha *= .95; X.fillText(String(L.num), w / 2 - 30 * P, -h / 2 + 24 * P); X.globalAlpha /= .95; }
    const ny = -h / 2 + ih - 20 * P; wgFont('900', String(L.text || ''), 64 * P, DISP, w - 70 * P); X.fillStyle = '#ffffff'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(String(L.text || ''), -w / 2 + 36 * P, ny);
    wgFont('600', String(L.sub || ''), 28 * P, SANS, w - 70 * P); X.fillStyle = A; X.fillText(String(L.sub || ''), -w / 2 + 36 * P, ny + 44 * P);
    st.forEach((s, i) => { const [v, lab] = numOf(s), name = lab.replace('\u0000', '').trim(), pct = clamp((v == null ? 50 : v) / 100), y = ny + 110 * P + i * 74 * P, kk = ease((tt - .6 - i * .15) / .7);
      X.font = `600 ${26 * P}px ${SANS}`; X.fillStyle = 'rgba(255,255,255,.85)'; X.textAlign = 'left'; X.fillText(name, -w / 2 + 36 * P, y);
      X.textAlign = 'right'; X.font = `800 ${28 * P}px ${SANS}`; X.fillStyle = '#ffffff'; X.fillText(v == null ? '' : String(Math.round((v || 0) * kk)), w / 2 - 36 * P, y);
      rr(-w / 2 + 36 * P, y + 14 * P, w - 72 * P, 12 * P, 6 * P); X.fillStyle = 'rgba(255,255,255,.12)'; X.fill(); if (kk > 0) { rr(-w / 2 + 36 * P, y + 14 * P, Math.max(12 * P, (w - 72 * P) * pct * kk), 12 * P, 6 * P); X.fillStyle = A; X.fill(); } });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'cmvs') {
    const pw = 440 * P, h = 640 * P, gp = 30 * P, ql = ease(tt / .5), qr = ease((tt - .12) / .5), qv = back((tt - .55) / .45), C2 = L.color || '#2f6bff';
    [[-1, L.img, String(L.text || ''), A, ql], [1, L.img1, String(L.sub || ''), C2, qr]].forEach(([sd, img, name, col, qq]) => {
      X.save(); X.globalAlpha *= clamp(qq * 2); X.translate(sd * (pw / 2 + gp / 2) + sd * (1 - qq) * 300 * P, 0); X.transform(1, 0, -.06 * sd, 1, 0, 0);
      card(-pw / 2, -h / 2, pw, h, 26 * P, col); ph(-pw / 2 + 10 * P, -h / 2 + 10 * P, pw - 20 * P, h - 20 * P, img, 20 * P, 'Add a photo');
      X.save(); rr(-pw / 2 + 10 * P, -h / 2 + 10 * P, pw - 20 * P, h - 20 * P, 20 * P); X.clip(); const g = X.createLinearGradient(0, h * .1, 0, h / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); X.fillStyle = g; X.fillRect(-pw / 2, -h / 2, pw, h); X.restore();
      rr(-pw / 2 + 10 * P, h / 2 - 22 * P, pw - 20 * P, 12 * P, 6 * P); X.fillStyle = col; X.fill();
      wgFont('900', name, 56 * P, DISP, pw - 60 * P); X.fillStyle = '#ffffff'; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillText(name.toUpperCase(), 0, h / 2 - 48 * P); X.restore(); });
    if (qv > 0) { X.save(); X.scale(qv, qv); X.rotate((1 - clamp(qv)) * -.6); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 24 * P; X.beginPath(); X.arc(0, 0, 78 * P, 0, TAU); X.fillStyle = '#ffffff'; X.fill(); X.shadowColor = 'transparent';
      X.lineWidth = 8 * P; X.strokeStyle = '#111111'; X.stroke(); wgFont('900', 'VS', 66 * P, DISP); X.fillStyle = '#111111'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('VS', 0, 4 * P); X.restore(); }
    return { hw: pw + gp, hh: h / 2 };
  }
  if (k === 'cmquote') {
    const w = 880 * P, q = ease(tt / .45); wgFont('600', 'x', 44 * P, SERIF); X.font = `400 ${50 * P}px ${SERIF}`; const ls = wrap(String(L.text || ''), w - 300 * P).slice(0, 6), lh = 60 * P, h = Math.max(320 * P, 150 * P + ls.length * lh);
    X.save(); X.globalAlpha *= q; X.translate(0, (1 - q) * 40 * P); card(-w / 2, -h / 2, w, h, 30 * P, BG);
    const r = 92 * P, cx = -w / 2 + 40 * P + r, cy = -h / 2 + 40 * P + r; X.save(); X.beginPath(); X.arc(cx, cy, r, 0, TAU); X.clip(); ph(cx - r, cy - r, r * 2, r * 2, L.img, 0); X.restore();
    X.lineWidth = 6 * P; X.strokeStyle = A; X.beginPath(); X.arc(cx, cy, r + 6 * P, -Math.PI / 2, -Math.PI / 2 + TAU * ease((tt - .2) / .8)); X.stroke();
    X.fillStyle = A; X.font = `900 ${160 * P}px Georgia, serif`; X.textAlign = 'left'; X.textBaseline = 'top'; X.fillText('\u201C', -w / 2 + 250 * P, -h / 2 + 4 * P);
    X.font = `400 ${50 * P}px ${SERIF}`; X.fillStyle = '#ffffff'; X.textBaseline = 'alphabetic'; let wi = 0; const shown = Math.max(0, tt - .5) * 5;
    ls.forEach((l, i) => { const ws = l.split(' '); let x = -w / 2 + 260 * P; const y = -h / 2 + 120 * P + i * lh; ws.forEach(wd => { const a = clamp(shown - wi); wi++; X.save(); X.globalAlpha *= a; X.fillText(wd, x, y + (1 - a) * 10 * P); X.restore(); x += X.measureText(wd + ' ').width; }); });
    if (L.sub) { const a = clamp(shown - wi); X.save(); X.globalAlpha *= a; wgFont('700', '\u2014 ' + L.sub, 30 * P, SANS, w - 300 * P); X.fillStyle = A; X.fillText('\u2014 ' + L.sub, -w / 2 + 260 * P, h / 2 - 36 * P); X.restore(); }
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'cmthen') {
    const w = 820 * P, h = 560 * P, q = ease(tt / .45), sw = tt < 1.8 ? .5 + .38 * Math.sin(Math.min(1, tt / 1.8) * TAU) : .5 + .06 * Math.sin((tt - 1.8) * 1.4), dx = -w / 2 + w * sw;
    X.save(); X.globalAlpha *= q; X.scale(.9 + .1 * q, .9 + .1 * q); card(-w / 2, -h / 2, w, h, 26 * P, '#000');
    X.save(); X.beginPath(); X.rect(-w / 2, -h / 2, dx + w / 2, h); X.clip(); ph(-w / 2, -h / 2, w, h, L.img, 26 * P, 'Then photo'); X.restore();
    X.save(); X.beginPath(); X.rect(dx, -h / 2, w / 2 - dx, h); X.clip(); ph(-w / 2, -h / 2, w, h, L.img1, 26 * P, 'Now photo'); X.restore();
    X.fillStyle = A; X.fillRect(dx - 3 * P, -h / 2, 6 * P, h); X.beginPath(); X.arc(dx, 0, 30 * P, 0, TAU); X.fill(); X.fillStyle = ink(A);
    X.beginPath(); X.moveTo(dx - 16 * P, 0); X.lineTo(dx - 6 * P, -9 * P); X.lineTo(dx - 6 * P, 9 * P); X.fill(); X.beginPath(); X.moveTo(dx + 16 * P, 0); X.lineTo(dx + 6 * P, -9 * P); X.lineTo(dx + 6 * P, 9 * P); X.fill();
    const chip = (s, x, al) => { if (!s) return; wgFont('900', s, 30 * P, SANS); const cw = X.measureText(s).width + 36 * P, cx2 = al === 'left' ? x : x - cw; rr(cx2, -h / 2 + 22 * P, cw, 50 * P, 25 * P); X.fillStyle = 'rgba(0,0,0,.62)'; X.fill(); X.fillStyle = '#ffffff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(s, cx2 + 18 * P, -h / 2 + 48 * P); };
    chip(String(L.text || ''), -w / 2 + 22 * P, 'left'); chip(String(L.sub || ''), w / 2 - 22 * P, 'right');
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ---- other ways to show it ---- */
  if (k === 'cmstat') {
    const [v, tpl, dec] = numOf(L.num || '0'), kk = E.out(clamp((tt - .3) / 1.3)), shown = v == null ? String(L.num || '') : tpl.replace('\u0000', (v * kk).toFixed(dec));
    const q = ease(tt / .35);
    X.save(); X.globalAlpha *= q; if (L.text) { wgFont('800', String(L.text).toUpperCase(), 34 * P, SANS, 820 * P); X.fillStyle = TC; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillText(String(L.text).toUpperCase(), 0, -130 * P); }
    X.save(); X.scale(.85 + .15 * back(tt / .5), .85 + .15 * back(tt / .5)); wgFont('900', shown, 240 * P, DISP, 900 * P); X.fillStyle = A; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 24 * P; X.shadowOffsetY = 8 * P; X.textBaseline = 'middle'; X.textAlign = 'center'; X.fillText(shown, 0, 0); X.restore();
    const bw = 520 * P * ease((tt - .5) / .8); rr(-bw / 2, 112 * P, bw, 10 * P, 5 * P); X.fillStyle = A; X.fill();
    if (L.sub) { X.globalAlpha *= clamp((tt - 1.1) / .4); wgFont('600', String(L.sub), 34 * P, SANS, 820 * P); X.fillStyle = TC; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillText(String(L.sub), 0, 178 * P); }
    X.restore(); return { hw: 440 * P, hh: 200 * P };
  }
  if (k === 'cmpoll') {
    const it = lines().slice(0, 4).map(s => { const [v, t] = numOf(s); return [t.replace('\u0000', '').replace(/%/g, '').trim(), v == null ? 0 : v]; }), w = 860 * P, bh = 84 * P, h = 150 * P + it.length * (bh + 20 * P), q = ease(tt / .4), mx = Math.max(0, ...it.map(a => a[1]));
    X.save(); X.globalAlpha *= q; X.translate(0, (1 - q) * 30 * P); card(-w / 2, -h / 2, w, h, 30 * P, BG);
    wgFont('800', String(L.text || ''), 44 * P, SANS, w - 80 * P); X.fillStyle = TC; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(String(L.text || ''), -w / 2 + 40 * P, -h / 2 + 70 * P);
    it.forEach(([name, v], i) => { const y = -h / 2 + 130 * P + i * (bh + 20 * P), kk = ease((tt - .5 - i * .15) / 1), win = v === mx && mx > 0, bw = w - 80 * P;
      rr(-w / 2 + 40 * P, y, bw, bh, 18 * P); X.fillStyle = 'rgba(255,255,255,.08)'; X.fill();
      if (kk > 0) { rr(-w / 2 + 40 * P, y, Math.max(36 * P, bw * clamp(v / 100) * kk), bh, 18 * P); X.fillStyle = win ? A : 'rgba(255,255,255,.28)'; X.fill(); }
      X.font = `700 ${34 * P}px ${SANS}`; X.fillStyle = win && kk > .3 ? ink(A) : TC; X.textAlign = 'left'; X.fillText(name.slice(0, 28), -w / 2 + 64 * P, y + bh / 2 + 2 * P);
      X.textAlign = 'right'; X.font = `900 ${36 * P}px ${SANS}`; X.fillStyle = TC; X.fillText(Math.round(v * kk) + '%', w / 2 - 64 * P, y + bh / 2 + 2 * P); });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'cmcount') {
    const r = 150 * P, q = back(tt / .5), sweep = ease((tt - .15) / .9), rib = ease((tt - .7) / .5), n = String(L.num || '1');
    X.save(); X.scale(q, q); X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 30 * P; X.beginPath(); X.arc(0, -40 * P, r, 0, TAU); X.fillStyle = '#111318'; X.fill(); X.shadowColor = 'transparent';
    X.lineWidth = 16 * P; X.strokeStyle = 'rgba(255,255,255,.1)'; X.stroke(); X.strokeStyle = A; X.lineCap = 'round'; X.beginPath(); X.arc(0, -40 * P, r, -Math.PI / 2, -Math.PI / 2 + TAU * sweep); X.stroke();
    wgFont('900', '#' + n, 150 * P, DISP, r * 1.5); X.fillStyle = '#ffffff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('#' + n, 0, -32 * P); X.restore();
    if (rib > 0 && L.text) { const s = String(L.text).toUpperCase(); wgFont('900', s, 44 * P, SANS, 760 * P); const tw = X.measureText(s).width + 80 * P, cw = tw * rib; X.save(); X.translate(0, r + 30 * P);
      X.beginPath(); X.rect(-cw / 2, -40 * P, cw, 80 * P); X.clip(); X.fillStyle = A; X.beginPath(); X.moveTo(-tw / 2 - 20 * P, -36 * P); X.lineTo(tw / 2 + 20 * P, -36 * P); X.lineTo(tw / 2, 0); X.lineTo(tw / 2 + 20 * P, 36 * P); X.lineTo(-tw / 2 - 20 * P, 36 * P); X.lineTo(-tw / 2, 0); X.closePath(); X.fill();
      X.fillStyle = L.color || ink(A); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, 0, 3 * P); X.restore(); }
    return { hw: Math.max(r, 400 * P), hh: r + 80 * P };
  }
  if (k === 'cmtime') {
    const it = lines().slice(0, 6), n = Math.max(1, it.length), w = 940 * P, gap = Math.max(.15, +L.gap || .6), prog = clamp((tt - .2) / (gap * n + .2)), step = w / Math.max(1, n - 1 || 1);
    X.save(); X.lineCap = 'round'; X.lineWidth = 8 * P; X.strokeStyle = 'rgba(255,255,255,.25)'; X.beginPath(); X.moveTo(-w / 2, 0); X.lineTo(w / 2, 0); X.stroke();
    X.strokeStyle = A; X.beginPath(); X.moveTo(-w / 2, 0); X.lineTo(-w / 2 + w * prog, 0); X.stroke();
    it.forEach((s, i) => { const x = n === 1 ? 0 : -w / 2 + i * step, kk = back((tt - .3 - i * gap) / .4); if (kk <= 0) return; const sp = s.indexOf(' '), yr = sp > 0 ? s.slice(0, sp) : s, lab = sp > 0 ? s.slice(sp + 1) : '', up = i % 2 === 0;
      X.save(); X.translate(x, 0); X.scale(kk, kk); X.beginPath(); X.arc(0, 0, 20 * P, 0, TAU); X.fillStyle = A; X.fill(); X.lineWidth = 6 * P; X.strokeStyle = '#111318'; X.stroke(); X.restore();
      X.save(); X.globalAlpha *= clamp(kk); X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 10 * P; X.textAlign = 'center';
      wgFont('900', yr, 48 * P, DISP, step * .95); X.fillStyle = A; X.textBaseline = up ? 'alphabetic' : 'top'; X.fillText(yr, x, up ? -44 * P : 44 * P);
      if (lab) { wgFont('600', lab, 28 * P, SANS, Math.max(120 * P, step * .95)); X.fillStyle = TC; X.fillText(lab, x, up ? -100 * P : 100 * P); } X.restore(); });
    X.restore(); return { hw: w / 2 + 40 * P, hh: 150 * P };
  }

  /* ---- formats doing well in commentary now ---- */
  if (k === 'cmhot') {
    const w = 860 * P, tag = String(L.tag || 'HOT TAKE').toUpperCase(), heat = clamp(Math.round(+L.heat || 4), 1, 5);
    wgFont('600', 'x', 48 * P, SANS); X.font = `800 ${48 * P}px ${SANS}`; const ls = wrap(String(L.text || ''), w - 100 * P).slice(0, 5), lh = 62 * P, h = 210 * P + ls.length * lh;
    const qc = ease((tt - .45) / .4), qs = clamp(tt / .35), shake = tt > .3 && tt < .6 ? Math.sin(tt * 90) * 8 * P * (1 - (tt - .3) / .3) : 0;
    X.save(); X.translate(shake, 0);
    X.save(); X.globalAlpha *= qc; X.translate(0, (1 - qc) * 40 * P); card(-w / 2, -h / 2, w, h, 30 * P, BG); X.fillStyle = L.color || '#ffffff'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.font = `800 ${48 * P}px ${SANS}`;
    ls.forEach((l, i) => X.fillText(l, -w / 2 + 50 * P, -h / 2 + 150 * P + i * lh));
    for (let i = 0; i < 5; i++) { const on = i < heat, kk = ease((tt - .9 - i * .12) / .3), bx = -w / 2 + 50 * P + i * 62 * P, bh = (20 + i * 9) * P * kk, fl = on ? 1 + .12 * Math.sin(tt * 18 + i) : 1;
      rr(bx, h / 2 - 34 * P - bh * fl, 44 * P, bh * fl, 8 * P); X.fillStyle = on ? A : 'rgba(255,255,255,.14)'; X.fill(); }
    X.restore();
    const ss = 2.2 - 1.2 * E.out(qs); X.save(); X.globalAlpha *= clamp(qs * 2); X.translate(-w / 2 + 40 * P, -h / 2); X.rotate(-.07); X.scale(ss, ss);
    wgFont('900', tag, 56 * P, DISP); const tw = X.measureText(tag).width + 56 * P; rr(0, -44 * P, tw, 88 * P, 14 * P); X.fillStyle = A; X.fill(); X.lineWidth = 5 * P; X.strokeStyle = 'rgba(255,255,255,.85)'; rr(8 * P, -36 * P, tw - 16 * P, 72 * P, 10 * P); X.stroke();
    X.fillStyle = ink(A); X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(tag, 28 * P, 4 * P); X.restore();
    X.restore(); return { hw: w / 2, hh: h / 2 + 50 * P };
  }
  if (k === 'cmtier') {
    const rows = lines().slice(0, 5).map(s => { const m = /^\s*([^:]{1,3})\s*:\s*(.*)$/.exec(s); return m ? [m[1].trim().toUpperCase(), m[2].split(',').map(x => x.trim()).filter(Boolean).slice(0, 5)] : ['', s.split(',').map(x => x.trim()).filter(Boolean)]; });
    const cols = ['#ff5a5f', '#ff9f43', '#ffd23f', '#7bd88f', '#5ab3ff'], w = 940 * P, rh = 112 * P, gp = 10 * P, h = rows.length * (rh + gp) - gp + 40 * P, gap = Math.max(.05, +L.gap || .35), q = ease(tt / .4);
    X.save(); X.globalAlpha *= q; card(-w / 2, -h / 2, w, h, 26 * P, BG); let c = 0;
    rows.forEach(([lab, names], i) => { const y = -h / 2 + 20 * P + i * (rh + gp), col = i === 0 ? A : cols[(i) % cols.length];
      rr(-w / 2 + 20 * P, y, 120 * P, rh, 16 * P); X.fillStyle = col; X.fill(); wgFont('900', lab || '?', 64 * P, DISP, 100 * P); X.fillStyle = ink(col); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(lab || '?', -w / 2 + 80 * P, y + rh / 2 + 3 * P);
      rr(-w / 2 + 150 * P, y, w - 170 * P, rh, 16 * P); X.fillStyle = 'rgba(255,255,255,.06)'; X.fill();
      let x = -w / 2 + 166 * P; names.forEach(nm => { const kk = back((tt - .5 - c * gap) / .35); c++; wgFont('800', nm, 32 * P, SANS, 230 * P); const cw = X.measureText(nm).width + 40 * P; if (x + cw > w / 2 - 30 * P) return;
        if (kk > 0) { X.save(); X.translate(x + cw / 2, y + rh / 2 - (1 - clamp(kk)) * 80 * P); X.scale(kk, kk); rr(-cw / 2, -34 * P, cw, 68 * P, 34 * P); X.fillStyle = 'rgba(255,255,255,.14)'; X.fill(); X.fillStyle = TC; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(nm, 0, 2 * P); X.restore(); }
        x += cw + 12 * P; }); });
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  if (k === 'cmfact') {
    const w = 860 * P, v = L.verdict || 'false', VC = { false: ['#e0301e', 'FALSE'], true: ['#1f9d55', 'TRUE'], half: ['#f59e0b', 'HALF TRUE'] }[v] || ['#e0301e', 'FALSE'], TXT = L.color || '#111111';
    X.font = `700 ${44 * P}px ${SANS}`; const ls = wrap(String(L.text || ''), w - 100 * P).slice(0, 4), lh = 56 * P; X.font = `600 ${36 * P}px ${SANS}`; const ls2 = wrap(String(L.sub || ''), w - 140 * P).slice(0, 4), lh2 = 46 * P;
    const h1 = 130 * P + ls.length * lh, q = ease(tt / .4), qs = clamp((tt - .9) / .3), q2 = ease((tt - 1.4) / .45), h2 = ls2.length ? 90 * P + ls2.length * lh2 : 0, H2 = h1 + (h2 ? h2 + 20 * P : 0);
    X.save(); X.globalAlpha *= q; X.translate(0, -H2 / 2 + h1 / 2);
    card(-w / 2, -h1 / 2, w, h1, 26 * P, L.bg || '#ffffff'); wgFont('900', 'THE CLAIM', 26 * P, SANS); X.fillStyle = 'rgba(0,0,0,.45)'; if (wgLum(L.bg || '#ffffff') < .5) X.fillStyle = 'rgba(255,255,255,.6)'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText('THE CLAIM', -w / 2 + 50 * P, -h1 / 2 + 58 * P);
    X.font = `700 ${44 * P}px ${SANS}`; X.fillStyle = TXT; ls.forEach((l, i) => X.fillText(l, -w / 2 + 50 * P, -h1 / 2 + 116 * P + i * lh));
    if (qs > 0 && v !== 'true') { X.save(); X.globalAlpha *= .35 * qs; X.fillStyle = VC[0]; X.fillRect(-w / 2 + 46 * P, -h1 / 2 + 100 * P, (w - 92 * P) * qs, 5 * P); X.restore(); }
    if (qs > 0) { const ss = 1.8 - .8 * E.out(qs); X.save(); X.translate(w / 2 - 170 * P, -h1 / 2 + 10 * P); X.rotate(-.16); X.scale(ss, ss); X.globalAlpha *= clamp(qs * 2);
      wgFont('900', VC[1], 58 * P, DISP); const tw = X.measureText(VC[1]).width + 50 * P; X.lineWidth = 8 * P; X.strokeStyle = VC[0]; rr(-tw / 2, -46 * P, tw, 92 * P, 12 * P); X.stroke(); X.fillStyle = VC[0]; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(VC[1], 0, 4 * P); X.restore(); }
    if (h2 && q2 > 0) { X.save(); X.globalAlpha *= q2; X.translate(0, h1 / 2 + 20 * P + h2 / 2 - (1 - q2) * 30 * P); card(-w / 2 + 30 * P, -h2 / 2, w - 60 * P, h2, 22 * P, VC[0]);
      wgFont('900', 'WHAT IS TRUE', 24 * P, SANS); X.fillStyle = 'rgba(255,255,255,.8)'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(v === 'true' ? 'WHY IT IS TRUE' : 'WHAT IS TRUE', -w / 2 + 70 * P, -h2 / 2 + 44 * P);
      X.font = `600 ${36 * P}px ${SANS}`; X.fillStyle = '#ffffff'; ls2.forEach((l, i) => X.fillText(l, -w / 2 + 70 * P, -h2 / 2 + 92 * P + i * lh2)); X.restore(); }
    X.restore(); return { hw: w / 2, hh: H2 / 2 + 40 * P };
  }
  if (k === 'cmside') {
    const w = 560 * P, h = 820 * P, pics = ['img', 'img1', 'img2', 'img3'].map(p => L[p]).filter(Boolean), it = lines(), n = Math.max(1, pics.length || it.length || 1), st = Math.max(1, +L.step || 4);
    const q = ease(tt / .45), idx = Math.floor(tt / st) % n, f = (tt % st) / st, sl = f > .88 ? E.inOut((f - .88) / .12) : 0, ih = h - 200 * P;
    X.save(); X.globalAlpha *= q; X.translate((1 - q) * 260 * P, 0); card(-w / 2, -h / 2, w, h, 30 * P, BG);
    X.save(); rr(-w / 2 + 16 * P, -h / 2 + 16 * P, w - 32 * P, ih, 22 * P); X.clip(); const iw = w - 32 * P;
    const one = (i, x) => { const img = pics.length ? pics[i % pics.length] : null; if (img) cover(img, x, -h / 2 + 16 * P, iw, ih, 1 + .05 * f); else ph(x, -h / 2 + 16 * P, iw, ih, null, 0, 'Picture ' + (i + 1) + ': add it in Edit'); };
    one(idx, -w / 2 + 16 * P - sl * iw); if (sl > 0) one((idx + 1) % n, -w / 2 + 16 * P + iw - sl * iw); X.restore();
    const cap = it.length ? it[(sl > .5 ? idx + 1 : idx) % it.length] : ''; wgFont('700', 'x', 36 * P, SANS); X.font = `700 ${36 * P}px ${SANS}`; const cl = wrap(cap, w - 80 * P).slice(0, 2);
    X.fillStyle = TC; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; cl.forEach((l, i) => X.fillText(l, -w / 2 + 40 * P, -h / 2 + ih + 76 * P + i * 46 * P));
    for (let i = 0; i < n; i++) { const on = i === idx; rr(-w / 2 + 40 * P + i * 44 * P, h / 2 - 34 * P, on ? 34 * P : 14 * P, 10 * P, 5 * P); X.fillStyle = on ? A : 'rgba(255,255,255,.25)'; X.fill(); }
    rr(-w / 2 + 16 * P, -h / 2 + 16 * P + ih - 8 * P, (w - 32 * P) * f, 8 * P, 4 * P); X.fillStyle = A; X.fill();
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }
  return null;
};

/* ---------- Two more collages (Dec 19): Side by side comparison and Caption over photo. Umacut's own designs ---------- */
WG_COLLAGE.push(
  CL('ccompare', 'Side by side', { bg: '#efebe5', fill: '#7fd6b3', fill2: '#ef9fa0', color: '#141414', tl: 'Option A', tr: 'Option B', items: ['Price: Free', 'Time: 3 minutes'], items2: ['Price: $150', 'Time: 3 days'] }),
  CL('cframe', 'Caption and photo', { bg: '#c8363a', fill: '#ffffff', color: '#141414', text: 'I DID THAT!' })
);
Object.assign(WG_FIELDS, {
  ccompare: [['tl', 'Left title', 'line'], ['tr', 'Right title', 'line'], ['img', 'Left photo or video', 'pic'], ['img1', 'Right photo or video', 'pic'],
    ['items', 'Left rows (write Label: value, one per line)', 'lines'], ['items2', 'Right rows (Label: value, one per line)', 'lines'],
    ['fill', 'Left colour', 'color'], ['fill2', 'Right colour', 'color'], ['color', 'Text colour', 'color'], ['bg', 'Background', 'color']],
  cframe: [['text', 'Caption', 'line'], ['img', 'Photo or video', 'pic'], ['fill', 'Frame and caption colour', 'color'], ['color', 'Caption text colour', 'color'], ['bg', 'Background', 'color']]
});
const WG_BASE8 = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE8(L, o, lt); if (r0) return r0;
  const k = L.wg || ''; if (k !== 'ccompare' && k !== 'cframe') return null;
  const tt = lt - (L.at || 0) * (S.k || 1), P = U, BG = L.bg || '#efebe5', TC = L.color || '#141414', TAU = Math.PI * 2;
  const ease = q => E.out(clamp(q)), back = q => E.back(clamp(q)), spr = q => E.spring(clamp(q));
  // a soft paper or card-stock grain, the same every frame
  const grain = (dark, light) => { X.save(); let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1400; i++) { const x = -W / 2 + rnd() * W, y = -H / 2 + rnd() * H, r = (rnd() * 1.6 + .6) * P; X.fillStyle = rnd() < .5 ? dark : light; X.fillRect(x, y, r, r); } X.restore(); };
  const img = (im, x, y, w, h, r) => { X.save(); rr(x, y, w, h, r); X.clip(); cover(im, x, y, w, h, 1 + .05 * clamp(tt / 9)); X.restore(); };
  const empty = (x, y, w, h, r, dark) => { X.save(); X.setLineDash([16 * P, 12 * P]); X.lineWidth = 4 * P; X.strokeStyle = dark ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.6)'; rr(x, y, w, h, r); X.stroke(); X.setLineDash([]);
    const cx = x + w / 2, cy = y + h / 2 - 20 * P, rd = 46 * P; X.shadowColor = 'rgba(0,0,0,.15)'; X.shadowBlur = 14 * P; X.fillStyle = '#ffffff'; X.beginPath(); X.arc(cx, cy, rd, 0, TAU); X.fill(); X.shadowColor = 'transparent';
    X.strokeStyle = '#2f6bff'; X.lineWidth = 7 * P; X.lineCap = 'round'; X.beginPath(); X.moveTo(cx - rd * .45, cy); X.lineTo(cx + rd * .45, cy); X.moveTo(cx, cy - rd * .45); X.lineTo(cx, cy + rd * .45); X.stroke();
    wgFont('500', 'Add a picture', 38 * P, SANS); X.fillStyle = dark ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.8)'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('Add a picture', cx, cy + rd + 40 * P); X.restore(); };
  // a marker stroke behind words: a slightly tilted band that sweeps in from the left
  const marker = (x, y, w, h, col, q) => { if (q <= 0) return; X.save(); X.fillStyle = col; X.globalAlpha *= .9; X.beginPath(); const ww = w * q;
    X.moveTo(x, y + h * .12); X.lineTo(x + ww, y); X.lineTo(x + ww, y + h * .9); X.lineTo(x, y + h); X.closePath(); X.fill(); X.restore(); };

  if (k === 'ccompare') {
    X.fillStyle = BG; X.fillRect(-W / 2, -H / 2, W, H); grain('rgba(0,0,0,.035)', 'rgba(255,255,255,.25)');
    const cols = [[-W / 4, L.tl, L.img, L.items, L.fill || '#7fd6b3'], [W / 4, L.tr, L.img1, L.items2, L.fill2 || '#ef9fa0']], cw = W * .42, top = -H / 2 + H * .07;
    // the line down the middle grows from the top
    const lq = ease(tt / .7); X.fillStyle = TC; X.globalAlpha *= .85; X.fillRect(-2 * P, top - 30 * P, 4 * P, (H * .86) * lq); X.globalAlpha /= .85;
    cols.forEach(([cx, title, im, rows, col], c) => {
      const d = c * .15, tq = back((tt - d) / .5);
      // title with a coloured bar behind it
      const ts = String(title || ''); if (ts) { X.save(); X.globalAlpha *= clamp((tt - d) / .25); X.translate(cx, top + 40 * P); X.scale(tq, tq);
        const fs = wgFont('600', ts, 62 * P, SANS, cw - 30 * P), tw = X.measureText(ts).width; marker(-tw / 2 - 18 * P, -fs * .15, tw + 36 * P, fs * .7, col, ease((tt - d - .2) / .4));
        X.fillStyle = TC; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(ts, 0, 0); X.restore(); }
      // the photo spot
      const pw = cw - 40 * P, phh = pw * 1.2, px = cx - pw / 2, py = top + 120 * P, pq = spr((tt - .25 - d) / .6);
      if (pq > 0) { X.save(); X.globalAlpha *= clamp(pq * 2); X.translate(cx, py + phh / 2); X.scale(.85 + .15 * pq, .85 + .15 * pq); X.translate(-cx, -(py + phh / 2));
        if (im) { X.shadowColor = 'rgba(0,0,0,.2)'; X.shadowBlur = 24 * P; X.shadowOffsetY = 10 * P; X.fillStyle = '#ffffff'; rr(px, py, pw, phh, 28 * P); X.fill(); X.shadowColor = 'transparent'; img(im, px, py, pw, phh, 28 * P); }
        else empty(px, py, pw, phh, 28 * P, wgLum(BG) > .5);
        X.restore(); }
      // rows: a small label, then the value big and bold on a marker stroke
      let y = py + phh + 150 * P;
      (rows || []).slice(0, 4).forEach((row, i) => { const s = String(row), m = s.indexOf(':'), lab = m >= 0 ? s.slice(0, m + 1).trim() : '', val = (m >= 0 ? s.slice(m + 1) : s).trim(), rd = .55 + d + i * .3, rq = ease((tt - rd) / .45);
        if (rq <= 0) { y += 250 * P; return; }
        X.save(); X.globalAlpha *= rq; X.translate(0, (1 - rq) * 26 * P); X.textAlign = 'center'; X.textBaseline = 'middle';
        if (lab) { wgFont('400', lab, 54 * P, SANS, cw); X.fillStyle = TC; X.fillText(lab, cx, y); }
        const fs = wgFont('900', val, 118 * P, '"Archivo Black", "Inter Tight", Inter, sans-serif', cw - 10 * P), vw = X.measureText(val).width, vy = y + (lab ? 100 * P : 40 * P);
        marker(cx - vw / 2 - 12 * P, vy + fs * .02, vw + 24 * P, fs * .42, col, ease((tt - rd - .2) / .45));
        X.fillStyle = TC; X.fillText(val, cx, vy); X.restore(); y += 310 * P; });
    });
    return { hw: W / 2, hh: H / 2 };
  }
  if (k === 'cframe') {
    X.fillStyle = BG; X.fillRect(-W / 2, -H / 2, W, H); grain('rgba(0,0,0,.09)', 'rgba(255,255,255,.07)');
    // a gentle light from the top so the colour doesn't look flat
    const lg = X.createRadialGradient(0, -H * .35, 0, 0, -H * .2, H * .9); lg.addColorStop(0, 'rgba(255,255,255,.12)'); lg.addColorStop(1, 'rgba(0,0,0,.18)'); X.fillStyle = lg; X.fillRect(-W / 2, -H / 2, W, H);
    const FR = L.fill || '#ffffff', fw = W * .66, fh = H * .6, fx = -fw / 2, fy = -H / 2 + H * .3, bd = 16 * P, fq = spr((tt - .15) / .7);
    if (fq > 0) { X.save(); X.translate(0, fy + fh / 2); X.rotate((1 - fq) * .06); X.scale(.8 + .2 * fq, .8 + .2 * fq); X.globalAlpha *= clamp(fq * 2); X.translate(0, -(fy + fh / 2));
      X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 18 * P; X.fillStyle = FR; rr(fx, fy, fw, fh, 30 * P); X.fill(); X.shadowColor = 'transparent';
      const ix = fx + bd, iy = fy + bd, iw = fw - bd * 2, ih = fh - bd * 2; if (L.img) img(L.img, ix, iy, iw, ih, 20 * P); else { X.fillStyle = 'rgba(0,0,0,.08)'; rr(ix, iy, iw, ih, 20 * P); X.fill(); empty(ix, iy, iw, ih, 20 * P, true); }
      X.restore(); }
    // the caption pill pops in above the frame, with a small bounce now and then
    const cap = String(L.text || '').toUpperCase(); if (cap) { const cq = back((tt - .05) / .45), bob = Math.sin(Math.max(0, tt - .6) * 2.2) * 4 * P;
      X.save(); X.translate(0, fy - 110 * P + bob); X.scale(cq, cq); X.globalAlpha *= clamp(tt / .15);
      const fs = wgFont('400', cap, 120 * P, 'Anton, "Bebas Neue", Impact, sans-serif', W * .78), cwid = X.measureText(cap).width + 80 * P, ch = fs * 1.25;
      X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 24 * P; X.shadowOffsetY = 10 * P; X.fillStyle = FR; rr(-cwid / 2, -ch / 2, cwid, ch, 26 * P); X.fill(); X.shadowColor = 'transparent';
      X.fillStyle = TC; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(cap, 0, fs * .04); X.restore(); }
    return { hw: W / 2, hh: H / 2 };
  }
  return null;
};

/* ---------- Text look for every widget: font, bold, italic, colour and a text effect (some animated) ---------- */
const WG_FONTS = [['', 'Original'], ['Inter', 'Inter'], ['Inter Tight', 'Inter Tight'], ['Bricolage Grotesque', 'Bricolage'], ['Anton', 'Anton'], ['Playfair Display', 'Playfair'], ['Instrument Serif', 'Serif'], ['JetBrains Mono', 'Mono']];
const WG_TFX = [['', 'None'], ['glow', 'Glow'], ['outline', 'Outline'], ['shadow', 'Shadow'], ['wave', 'Wave'], ['bounce', 'Letters pop in'], ['type', 'Typewriter'], ['shake', 'Shake'], ['rainbow', 'Rainbow'], ['flicker', 'Neon flicker']];
Object.keys(WG_FIELDS).forEach(k => { const f = WG_FIELDS[k]; if (!f.some(x => x[2] === 'line' || x[2] === 'lines' || x[2] === 'text')) return;
  f.push(['tfont', 'Font', 'sel', WG_FONTS], ['tbold', 'Bold', 'sel', [['', 'Original'], ['b', 'Bold'], ['n', 'Normal']]], ['tital', 'Italic', 'sel', [['', 'Original'], ['i', 'Italic'], ['n', 'Straight']]], ['tcol', 'Text colour (all words)', 'color'], ['tfx', 'Text effect', 'sel', WG_TFX]); });
function wgFontRw(v, L) {
  if (/Emoji/.test(v)) return v; const m = /^\s*(italic\s+)?(\d{3}|bold|normal)?\s*([\d.]+px)\s+(.+)$/.exec(v); if (!m) return v;
  const it = L.tital === 'i' ? 'italic ' : L.tital === 'n' ? '' : (m[1] || ''), wt = L.tbold === 'b' ? '900' : L.tbold === 'n' ? '400' : (m[2] || '400');
  const fam = L.tfont ? `"${L.tfont}", ${/Mono/.test(L.tfont) ? 'monospace' : 'sans-serif'}` : m[4]; return `${it}${wt} ${m[3]} ${fam}`;
}
function wgTextDraw(ctx, oFill, oStroke, s, x, y, L, lt) {
  s = String(s); ctx.save(); if (L.tcol) ctx.fillStyle = L.tcol;
  const fx = L.tfx || '', fs = parseFloat((/([\d.]+)px/.exec(ctx.font) || [0, 40])[1]), col = typeof ctx.fillStyle === 'string' ? ctx.fillStyle : '#ffffff';
  if (fx === 'glow') { ctx.shadowColor = col; ctx.shadowBlur = fs * .5; }
  if (fx === 'shadow') { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = fs * .15; ctx.shadowOffsetY = fs * .08; }
  if (fx === 'flicker') { const f = Math.floor(lt * 14); if ((Math.sin(f * 12.9898) * 43758.5453 % 1 + 1) % 1 < .14) ctx.globalAlpha *= .3; ctx.shadowColor = col; ctx.shadowBlur = fs * .45; }
  if (fx === 'outline') { ctx.lineWidth = Math.max(2, fs * .12); ctx.strokeStyle = '#000000'; ctx.lineJoin = 'round'; oStroke.call(ctx, s, x, y); }
  if (/^(wave|bounce|type|shake|rainbow)$/.test(fx)) {
    const chars = [...s], ws = chars.map(c => ctx.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0), al = ctx.textAlign;
    let cx = al === 'center' ? x - tw / 2 : (al === 'right' || al === 'end') ? x - tw : x; ctx.textAlign = 'left';
    const n = fx === 'type' ? Math.ceil(Math.max(0, lt - .1) * 18) : 1e9;
    chars.forEach((c, i) => { if (i < n) { let dy = 0, sc = 1, a = 1; ctx.save();
        if (fx === 'wave') dy = Math.sin(lt * 5 - i * .5) * fs * .12;
        if (fx === 'shake') { dy = Math.sin(lt * 40 + i * 3) * fs * .04; cx += Math.cos(lt * 37 + i) * fs * .02; }
        if (fx === 'bounce') { const q = clamp((lt - .15 - i * .04) / .3); sc = E.back(q); a = clamp(q * 3); }
        if (fx === 'rainbow') ctx.fillStyle = `hsl(${(i * 30 + lt * 160) % 360},95%,60%)`;
        ctx.globalAlpha *= a; ctx.translate(cx + ws[i] / 2, y + dy); ctx.scale(sc, sc); oFill.call(ctx, c, -ws[i] / 2, 0); ctx.restore(); }
      cx += ws[i]; });
    ctx.textAlign = al;
  } else oFill.call(ctx, s, x, y);
  ctx.restore();
}
const WG_BASE2 = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  if (!(L.tfont || L.tbold || L.tital || L.tcol || L.tfx)) return WG_BASE2(L, o, lt);
  const ctx = X, fd = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ctx), 'font') || Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font'), oFill = ctx.fillText, oStroke = ctx.strokeText, tt = lt - (L.at || 0) * (S.k || 1);
  try {
    Object.defineProperty(ctx, 'font', { configurable: true, get() { return fd.get.call(ctx); }, set(v) { fd.set.call(ctx, wgFontRw(v, L)); } });
    ctx.fillText = function (s, x, y) { wgTextDraw(ctx, oFill, oStroke, s, x, y, L, tt); };
    return WG_BASE2(L, o, lt);
  } finally { delete ctx.font; delete ctx.fillText; }
};
