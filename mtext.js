/* Umacut: words from a Motion video, drawn the same way in the main editor.
   Made from motion.html's own text drawing, so a template's words look identical once they are on the main timeline. */
(function(){
let X=null,W=1080,H=1920,U=1;const S={k:1};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const E = {
  out: t => 1 - Math.pow(1 - t, 3),
  inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  back: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * 2.0944) + 1,
  spring: t => t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(t * 12),
  smooth: t => t * t * t * (t * (t * 6 - 15) + 10),
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
};
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = { anton: 'Anton', brico: '"Bricolage Grotesque"', serif: '"Playfair Display"', mono: '"JetBrains Mono", ui-monospace, Menlo, monospace' };
const TEXT_ONLY = ['type', 'words', 'karaoke', 'reveal'];
const SLOW_IN = ['spring', 'elastic', 'swoop', 'unfold', 'tiltIn', 'shrink'];
function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function wrap(text, maxW) {
  const out = [];
  String(text).split('\n').forEach(par => {
    const words = par.split(/\s+/).filter(Boolean); let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (X.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
    out.push(line);
  });
  return out.length ? out : [''];
}
function stayFade(L, lt) { if (!L.dur) return 1; const end = ((L.at || 0) + L.dur) * S.k; return lt <= end ? 1 : clamp(1 - (lt - end) / .3); }
function animOf(L, lt) {
  const sp = L.speed || 1, at = (L.at || 0) * S.k, inDur = .55 / sp, p = clamp((lt - at) / inDur), live = lt - at;
  const o = { dx: 0, dy: 0, s: 1, sy: 1, r: 0, a: 1, reveal: 1, gl: 0, live };
  if (live < 0) { o.a = 0; return o; }
  switch (L.anim) {
    case 'pop': o.s = E.back(p); o.a = clamp(p * 3); break;
    case 'rise': o.dy = (1 - E.out(p)) * H * .07; o.a = E.out(p); break;
    case 'drop': o.dy = -(1 - E.bounce(p)) * H * .45; o.r = (1 - p) * -.25; o.a = clamp(p * 4); break;
    case 'slideL': o.dx = -(1 - E.out(p)) * W; break;
    case 'slideR': o.dx = (1 - E.out(p)) * W; break;
    case 'zoom': o.s = lerp(2.4, 1, E.out(p)); o.a = E.out(p); break;
    case 'stamp': { const q = clamp((lt - at) / (.3 / sp)); o.s = lerp(1.9, 1, E.inOut(q)); o.a = clamp(q * 2); if (q >= 1 && live < .5 / sp) o.dx = Math.sin(live * 90) * W * .006 * (1 - live * 2 * sp); break; }
    case 'type': o.reveal = clamp((lt - at) / (Math.max(.4, String(L.text || '').length * .045) / sp)); break;
    case 'fade': o.a = E.out(p); break;
    case 'slideU': o.dy = (1 - E.back(p)) * H * .5; o.a = clamp(p * 3); break;
    case 'flip': o.sy = Math.max(.02, E.back(p)); o.a = clamp(p * 3); break;
    case 'spinIn': o.r = (1 - E.out(p)) * -Math.PI; o.s = Math.max(.01, E.out(p)); o.a = clamp(p * 3); break;
    case 'glitch': o.a = clamp(p * 4); o.gl = 1 - p; if (p < 1) o.dx = (rnd(Math.floor(lt * 30)) - .5) * W * .05 * (1 - p); break;
    case 'words': case 'karaoke': case 'reveal': break;
    default: if (SLOW_IN.includes(L.anim)) {
      const q = clamp((lt - at) / (.9 / sp));
      if (L.anim === 'spring') { o.s = Math.max(.01, E.spring(q)); o.a = clamp(q * 4); }
      else if (L.anim === 'elastic') { o.dy = (1 - E.elastic(q)) * H * .35; o.a = clamp(q * 4); }
      else if (L.anim === 'swoop') { const e = E.smooth(q); o.dx = -(1 - e) * W * .45; o.dy = (1 - e) * H * .18; o.r = (1 - e) * -.5; o.s = .7 + .3 * e; o.a = clamp(q * 2.5); }
      else if (L.anim === 'unfold') { o.sy = Math.max(.02, E.spring(q)); o.a = clamp(q * 3); }
      else if (L.anim === 'tiltIn') { o.r = (1 - E.spring(q)) * .55; o.dy = (1 - E.out(q)) * H * .05; o.a = clamp(q * 3); }
      else if (L.anim === 'shrink') { o.s = lerp(3.2, 1, E.smooth(q)); o.a = clamp(q * 2); }
    }
  }
  const inDone = SLOW_IN.includes(L.anim) ? clamp((lt - at) / (.9 / sp)) : p;
  if (inDone >= .999 || TEXT_ONLY.includes(L.anim)) {
    const tt = live * sp;
    switch (L.loop) {
      case 'float': o.dy += Math.sin(tt * 1.7) * H * .007; break;
      case 'pulse': o.s *= 1 + .045 * Math.sin(tt * 4.2); break;
      case 'sway': o.r += Math.sin(tt * 2) * .05; break;
      case 'bounce': o.dy -= Math.abs(Math.sin(tt * 4)) * H * .025; break;
      case 'heart': { const b = (tt * 1.4) % 1; o.s *= 1 + .08 * Math.exp(-b * 14) + .05 * (b > .2 ? Math.exp(-(b - .2) * 14) : 0); break; }
      case 'shake': { const k = Math.floor(tt * 24); o.dx += (rnd(k) - .5) * W * .012; o.dy += (rnd(k + 7) - .5) * H * .006; break; }
      case 'spin': o.r += tt * 1.4; break;
      case 'blink': o.a *= .55 + .45 * Math.cos(tt * 6); break;
      case 'drift': o.dx += (Math.sin(tt * .53) + Math.sin(tt * .91 + 1.3) * .6) * W * .012; o.dy += (Math.sin(tt * .71 + 2.1) + Math.sin(tt * 1.13) * .5) * H * .008; o.r += Math.sin(tt * .37) * .02; break;
      case 'breathe': { const b = .5 - .5 * Math.cos(tt * 1.6); o.s *= 1 + .05 * b; o.a *= .85 + .15 * b; break; }
      case 'wobble': o.r += Math.sin(tt * 7) * .045; o.sy *= 1 + Math.sin(tt * 7 + 1.2) * .035; break;
      case 'orbit': o.dx += Math.cos(tt * 1.5) * W * .02; o.dy += Math.sin(tt * 1.5) * H * .012; break;
      case 'jelly': { const j = Math.sin(tt * 5.5); o.sy *= 1 + .07 * j; o.s *= 1 - .03 * j; break; }
      case 'swing': o.r += Math.sin(tt * 2.6) * .14; break;
      case 'flicker': { const k = Math.floor(tt * 14); o.a *= rnd(k) < .12 ? .25 + rnd(k + 3) * .4 : 1; break; }
      case 'glitch': { const ph = (tt * .8) % 1; if (ph < .08) { o.gl = 1; o.dx += (rnd(Math.floor(tt * 40)) - .5) * W * .04; } break; }
    }
  }
  o.a *= stayFade(L, lt);
  return o;
}
function textMetrics(L) {
  const st = L.st || 'pill', sz = (L.size || 1) * U;
  const cfg = {
    big: { f: `${FONT.anton}`, w: '', px: 170, lh: 1.02, up: true },
    counter: { f: `${FONT.anton}`, w: '', px: 220, lh: 1 },
    serif: { f: `${FONT.serif}`, w: 'italic 900 ', px: 84, lh: 1.12 },
    glow: { f: `${FONT.serif}`, w: 'italic 900 ', px: 120, lh: 1.05 },
    pill: { f: `${FONT.brico}`, w: '800 ', px: 72, lh: 1.15 },
    tag: { f: `${FONT.brico}`, w: '800 ', px: 40, lh: 1.15, up: true },
    outline: { f: `${FONT.anton}`, w: '', px: 170, lh: 1.02, up: true },
    neon: { f: `${FONT.brico}`, w: '800 ', px: 110, lh: 1.1 },
    sticker: { f: `${FONT.brico}`, w: '800 ', px: 92, lh: 1.12 },
    marker: { f: `${FONT.brico}`, w: '800 ', px: 76, lh: 1.32 },
    ransom: { f: `${FONT.brico}`, w: '800 ', px: 110, lh: 1.3, up: true },
    mono: { f: FONT.mono, w: '700 ', px: 64, lh: 1.2 },
    head: { f: `${FONT.brico}`, w: '800 ', px: 92, lh: 1.08 },
    cap: { f: `${FONT.brico}`, w: '800 ', px: 70, lh: 1.15 }
  }[st] || { f: FONT.brico, w: '800 ', px: 60, lh: 1.15 };
  const px = cfg.px * sz;
  X.font = `${cfg.w}${px}px ${cfg.f}`;
  const txt = cfg.up ? String(L.text || '').toUpperCase() : String(L.text || '');
  const lines = wrap(txt, W * (L.maxW || .86) / (L.size || 1) * (L.size || 1));
  const wd = Math.max(...lines.map(l => X.measureText(l).width), px * .5), lh = px * cfg.lh;
  return { cfg, px, lines, wd, lh, ht: lh * lines.length };
}
function drawText(L, o) {
  const m = textMetrics(L), st = L.st || 'pill', px = m.px, col = L.color || '#fff';
  X.textAlign = 'center'; X.textBaseline = 'middle';
  let shown = m.lines;
  if (o.reveal < 1) { let n = Math.floor(m.lines.join('\n').length * o.reveal); shown = m.lines.map(l => { const s = l.slice(0, Math.max(0, n)); n -= l.length + 1; return s; }); }
  const top = -m.ht / 2 + m.lh / 2;
  let hw = m.wd / 2, hh = m.ht / 2;
  // word by word, or one word highlighted at a time (like captions)
  const mode = L.anim === 'words' ? 'w' : L.anim === 'karaoke' ? 'k' : L.anim === 'reveal' ? 'r' : '';
  const sp = L.speed || 1, gap = L.gap || (mode === 'k' ? .32 : mode === 'r' ? .28 : .16), live = Math.max(0, o.live || 0);
  const nWords = mode ? shown.join(' ').split(/\s+/).filter(Boolean).length : 0;
  const active = (mode === 'k' || mode === 'r') ? Math.min(nWords - 1, Math.floor(live * sp / gap)) : -1;
  let wi = 0;
  const fc = on => on ? (L.hiText || '#111111') : col;
  const emit = (l, y, paint) => {
    if (!mode) { X.textAlign = 'center'; paint(l, 0, y, false); return; }
    X.textAlign = 'left';
    const space = X.measureText(' ').width * (mode === 'k' ? 1.45 : 1), words = l.split(/\s+/).filter(Boolean);
    const lw = words.reduce((a, w) => a + X.measureText(w).width, 0) + space * Math.max(0, words.length - 1);
    let x = -lw / 2;
    words.forEach(w => {
      const ww = X.measureText(w).width, i = wi++;
      if (mode === 'w') {
        const q = clamp((live * sp - i * gap) / .22);
        if (q > 0) { X.save(); X.globalAlpha *= clamp(q * 2.5); X.translate(x + ww / 2, y); const s = Math.max(.01, E.back(q)); X.scale(s, s); paint(w, -ww / 2, 0, false); X.restore(); }
      } else {
        if (mode === 'r') { X.save(); X.translate(x + ww / 2, y); if (i > active) X.globalAlpha *= .38; paint(w, -ww / 2, 0, false); X.restore(); x += ww + space; return; }
        const on = i === active;
        X.save(); X.translate(x + ww / 2, y);
        if (on) { X.scale(1.05, 1.05); X.save(); X.fillStyle = L.hi || '#ffd166'; rr(-ww / 2 - px * .12, -px * .56, ww + px * .24, px * 1.08, px * .24); X.fill(); X.restore(); }
        paint(w, -ww / 2, 0, on); X.restore();
      }
      x += ww + space;
    });
  };
  const each = paint => { wi = 0; shown.forEach((l, i) => emit(l, top + i * m.lh, paint)); };
  if (o.gl > 0) {
    const d = px * .07 * o.gl;
    [['#ff1f5a', -d], ['#19e6ff', d]].forEach(([c, dx]) => { X.save(); X.globalAlpha *= .85; X.translate(dx, 0); X.fillStyle = c; X.textAlign = 'center'; shown.forEach((l, i) => X.fillText(l, 0, top + i * m.lh)); X.restore(); });
  }
  if (mode === 'k') { const sw = X.measureText(' ').width * .45; m.wd += Math.max(0, ...shown.map(l => l.split(/\s+/).filter(Boolean).length - 1)) * sw + px * .2; hw = m.wd / 2; }
  if (st === 'pill' || st === 'tag') {
    const padX = px * (st === 'tag' ? .55 : .6), padY = px * (st === 'tag' ? .32 : .34);
    hw = m.wd / 2 + padX; hh = m.ht / 2 + padY;
    if (L.fill) { X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 18 * U; X.shadowOffsetY = 6 * U; X.fillStyle = L.fill; rr(-hw, -hh, hw * 2, hh * 2, st === 'tag' ? px * .3 : Math.min(hh, px * .7)); X.fill(); X.restore(); }
    wi = 0; shown.forEach((l, i) => emit(l, top + i * m.lh + px * .04, (t, x, y, on) => { X.fillStyle = fc(on); X.fillText(t, x, y); }));
  } else if (st === 'big') {
    each((t, x, y, on) => { if (L.fill && !on) { X.fillStyle = L.fill; X.fillText(t, x + px * .045, y + px * .06); } X.fillStyle = fc(on); X.fillText(t, x, y); });
  } else if (st === 'outline') {
    X.lineJoin = 'round';
    each((t, x, y, on) => {
      if (L.fill) { X.lineWidth = px * .05; X.strokeStyle = L.fill; X.strokeText(t, x + px * .05, y + px * .06); }
      X.lineWidth = px * .045; X.strokeStyle = fc(on); X.strokeText(t, x, y);
    });
  } else if (st === 'counter') {
    X.lineJoin = 'round';
    each((t, x, y, on) => { X.lineWidth = px * .09; X.strokeStyle = L.fill || '#000'; X.strokeText(t, x, y); X.fillStyle = fc(on); X.fillText(t, x, y); });
  } else if (st === 'glow') {
    each((t, x, y, on) => { X.save(); X.shadowColor = col; X.shadowBlur = 40 * U; X.fillStyle = on ? fc(on) : col; X.fillText(t, x, y); X.shadowBlur = 0; X.fillStyle = '#fff7d6'; X.globalAlpha *= .55; X.fillText(t, x, y - px * .02); X.restore(); });
  } else if (st === 'neon') {
    const fl = live > 0 && rnd(Math.floor(live * 14)) > .93 ? .4 : 1;
    X.save(); X.globalAlpha *= fl;
    each((t, x, y, on) => { const c = on ? (L.hi || '#ffd166') : col; X.shadowColor = c; X.shadowBlur = 34 * U; X.fillStyle = c; X.fillText(t, x, y); X.shadowBlur = 12 * U; X.fillText(t, x, y); X.shadowBlur = 0; X.lineWidth = px * .025; X.strokeStyle = 'rgba(255,255,255,.85)'; X.strokeText(t, x, y); });
    X.restore();
  } else if (st === 'sticker') {
    X.lineJoin = 'round'; hw += px * .17; hh += px * .17;
    each((t, x, y, on) => {
      X.save(); X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 14 * U; X.shadowOffsetY = 6 * U; X.lineWidth = px * .34; X.strokeStyle = L.fill || '#ffffff'; X.strokeText(t, x, y); X.restore();
      X.fillStyle = fc(on); X.fillText(t, x, y);
    });
  } else if (st === 'ransom') {
    // every letter cut from a different bit of paper, like a ransom note
    const pal = [['#ffffff', '#111111'], ['#111111', '#ffffff'], ['#ffd166', '#111111'], ['#d62828', '#ffffff'], ['#e9dcc0', '#1d1d1d'], ['#3b82f6', '#ffffff']];
    const seed = L.seed || 0, fonts = [`${px}px ${FONT.anton}`, `italic 900 ${px * .95}px ${FONT.serif}`, `800 ${px * .95}px ${FONT.brico}`];
    let k = 0; hw = 0;
    shown.forEach((l, li) => {
      const y = top + li * m.lh, chars = [...l], fi = i => (i * 7 + li * 3 + seed) % 3;
      const ws = chars.map((ch, i) => { X.font = fonts[fi(i)]; return ch === ' ' ? px * .35 : X.measureText(ch).width + px * .28; });
      const tot = ws.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * px * .06; hw = Math.max(hw, tot / 2 + px * .1);
      let x = -tot / 2;
      chars.forEach((ch, i) => {
        const cw = ws[i], id = k++;
        if (ch !== ' ') {
          const q = clamp((live * sp - id * .07) / .25);
          if (q > 0) {
            const [bg, fg] = pal[(id * 5 + seed) % pal.length];
            X.save(); X.translate(x + cw / 2, y + (rnd(id + 3) - .5) * px * .12); X.rotate((rnd(id + 11) - .5) * .22); const s = Math.max(.01, E.back(q)); X.scale(s, s);
            X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 8 * U; X.shadowOffsetY = 3 * U; X.fillStyle = bg; X.fillRect(-cw / 2, -px * .55, cw, px * 1.1); X.shadowBlur = 0; X.shadowOffsetY = 0;
            X.font = fonts[fi(i)]; X.fillStyle = fg; X.textAlign = 'center'; X.fillText(ch, 0, px * .04); X.restore();
          }
        }
        x += cw + px * .06;
      });
    });
    hh = m.ht / 2 + px * .1;
  } else if (st === 'cap') {
    X.lineJoin = 'round';
    each((t, x, y, on) => { X.lineWidth = px * .17; X.strokeStyle = L.fill || '#000000'; X.strokeText(t, x, y); X.fillStyle = fc(on); X.fillText(t, x, y); });
  } else if (st === 'marker') {
    const wipe = clamp(live * sp / .45);
    shown.forEach((l, i) => { const lw = X.measureText(l).width, y = top + i * m.lh; X.save(); X.fillStyle = L.fill || '#ffd166'; X.translate(-lw / 2 - px * .18, y); X.transform(1, -.03, 0, 1, 0, 0); rr(0, -px * .44, (lw + px * .36) * wipe, px * .88, px * .14); X.fill(); X.restore(); });
    hw += px * .18;
    each((t, x, y, on) => { X.fillStyle = fc(on); X.fillText(t, x, y); });
  } else {
    X.save(); X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 16 * U; X.shadowOffsetY = 4 * U;
    each((t, x, y, on) => { X.fillStyle = fc(on); X.fillText(t, x, y); });
    X.restore();
  }
  return { hw, hh };
}
/* draw one text box: ctx, the box, seconds since it appeared, canvas size, scale */
function draw(ctx,L,lt,w,h,scale,still){X=ctx;W=w;H=h;U=w/1080*(scale||1);
  const o=still?{dx:0,dy:0,s:1,sy:1,r:0,a:1,reveal:1,gl:0,live:9}:animOf(L,lt);if(o.a<=0)return {hw:0,hh:0,o};
  ctx.save();ctx.globalAlpha*=o.a;ctx.translate(o.dx,o.dy);ctx.rotate(o.r);ctx.scale(o.s,o.s*o.sy);const r=drawText(L,o);ctx.restore();
  return {hw:r.hw*o.s,hh:r.hh*o.s,o}}
function size(ctx,L,w,h,scale){X=ctx;W=w;H=h;U=w/1080*(scale||1);ctx.save();const m=textMetrics(L);ctx.restore();return {hw:m.wd/2,hh:m.ht/2}}
window.MTX={draw,size};
})();
