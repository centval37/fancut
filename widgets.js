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
  swatch: [['items', 'Colours, one per line: a name then a colour code like #e0301e', 'lines'], ['gap', 'Time between cards', 'num', .1, 1.5, .05]],
  shot: [['text', 'Words at the top', 'line'], ['sub', 'Small words on the right', 'line'], ['img', 'Picture 1', 'pic'], ['img1', 'Picture 2', 'pic'], ['img2', 'Picture 3', 'pic'], ['step', 'Time on each picture', 'num', .6, 5, .1], ['fill', 'Card colour', 'color']],
  pill: [['text', 'Name', 'line'], ['fill', 'Pill colour', 'color'], ['color', 'Text colour', 'color']],
  profile: [['text', 'Name', 'line'], ['sub', 'Small line', 'line'], ['items', 'List (one per line, up to 8)', 'lines'], ['img', 'Your photo', 'pic'], ['fill', 'Card colour', 'color'], ['color', 'Name colour', 'color'], ['gap', 'Time between items', 'num', .1, 1.5, .05]],
  dots: [['items', 'Items (one per line, up to 10)', 'lines'], ['color', 'Text colour', 'color'], ['fill', 'Line and dot colour', 'color'], ['gap', 'Time between items', 'num', .1, 1.5, .05]],
  chapter: [['label', 'Small word on top', 'line'], ['num', 'Number', 'line'], ['total', 'Out of', 'line'], ['text', 'Title', 'line'], ['fill', 'Tile colour', 'color'], ['color', 'Text colour', 'color']],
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
    X.font = `400 ${56 * P}px Inter, sans-serif`; X.globalAlpha *= .5; X.fillText('of', 110 * P, cy + ts * .4); X.globalAlpha /= .5;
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
