window.NEON_CODE = '<div data-video="launch">\n  <h1 class="title">Umacut</h1>\n  <video src="me.mp4"/>\n  animate(".title", { y: 80 })\n</div>';
/* Umacut "Pro motion" templates.
   Each design is one full-screen layer (kind 'pro') that draws a whole, timed motion piece:
   kinetic type, cards, charts, 3D grids and widgets. Every word is editable from the Edit sheet.
   Drawing happens in a 1080 x 1920 design space, scaled to the real canvas.
   Uses the editor's shared globals at draw time: X (2D context), W, H, U, S, clamp, lerp, rnd. */

const PF = { sans: 'Inter', tight: '"Inter Tight"', serif: '"Instrument Serif"', mono: '"JetBrains Mono", ui-monospace, Menlo, monospace' };
const PE = {
  expo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  quint: t => t < .5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2,
  out: t => 1 - Math.pow(1 - t, 4),
  inn: t => t * t * t,
  spring: t => t >= 1 ? 1 : 1 - Math.exp(-6.5 * t) * Math.cos(t * 11)
};
// progress of t between a and b, 0..1
const pp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

/* ---------- small drawing kit ---------- */
function pRR(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function pFont(size, fam, wt = '', it = false) { X.font = `${it ? 'italic ' : ''}${wt ? wt + ' ' : ''}${Math.max(1, size)}px ${fam}`; }
function pTrack(px) { if ('letterSpacing' in X) X.letterSpacing = px + 'px'; }
function pTW(s) { return X.measureText(s).width; }
// shrink a font size until the text fits the width
function pFit(s, size, fam, wt, maxW, it) { pFont(size, fam, wt, it); const w = pTW(s); if (w > maxW) { size *= maxW / w; pFont(size, fam, wt, it); } return size; }
// text that moves leaves a soft trail behind it (motion blur), so fast moves look filmed
function pBlurText(s, x, y, vx, vy, col) {
  const n = Math.min(6, Math.ceil(Math.hypot(vx, vy) / 6));
  X.fillStyle = col;
  if (n > 1) { const a0 = X.globalAlpha; for (let i = n; i >= 1; i--) { X.globalAlpha = a0 * .18; X.fillText(s, x - vx * i / n, y - vy * i / n); } X.globalAlpha = a0; }
  X.fillText(s, x, y);
}
function pShadow(c, b, y) { X.shadowColor = c; X.shadowBlur = b * U; X.shadowOffsetY = (y || 0) * U; }
function pNoShadow() { X.shadowColor = 'transparent'; X.shadowBlur = 0; X.shadowOffsetY = 0; X.shadowOffsetX = 0; }
function pGrain(a) {
  X.save(); X.globalAlpha = a; X.fillStyle = '#888';
  for (let i = 0; i < 240; i++) { const k = Math.floor(S.gt * 24) * 300 + i; X.fillRect(rnd(k) * 1080, rnd(k + 9) * 1920, 2.2, 2.2); }
  X.restore();
}
function pVignette(a) { const g = X.createRadialGradient(540, 900, 300, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); X.fillStyle = g; X.fillRect(0, 0, 1080, 1920); }
// the person's picture: their own picture on this box, else their video or photo, else nothing
function pSrc(L, src) { if (L.img) return L.img; if (S.main) return src; return null; }
function pCover(img, x, y, w, h, z = 1, fy = .4) {
  const iw = img.videoWidth || img.naturalWidth || img.width, ih = img.videoHeight || img.naturalHeight || img.height; if (!iw || !ih) return;
  const s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s;
  X.drawImage(img, x + (w - dw) / 2, y + (h - dh) * fy, dw, dh);
}
// black and white, contrasty: draw, then take the colour out of what was just drawn
function pMono(x, y, w, h, contrast) {
  X.save(); pRR(x, y, w, h, 0); X.clip();
  X.globalCompositeOperation = 'saturation'; X.fillStyle = '#808080'; X.fillRect(x, y, w, h);
  if (contrast) { X.globalCompositeOperation = 'soft-light'; X.globalAlpha = contrast; X.fillStyle = '#000'; X.fillRect(x, y, w, h); }
  X.restore();
}
// a clean head-and-shoulders silhouette, used until the person adds their own photo
function pSilhouette(cx, by, s, col) {
  X.save(); X.translate(cx, by); X.scale(s, s); X.fillStyle = col;
  X.beginPath(); X.ellipse(0, -330, 92, 112, 0, 0, Math.PI * 2); X.fill();
  X.beginPath(); X.moveTo(-50, -235); X.lineTo(50, -235); X.lineTo(58, -175);
  X.bezierCurveTo(200, -150, 250, -110, 270, 0); X.lineTo(-270, 0); X.bezierCurveTo(-250, -110, -200, -150, -58, -175); X.closePath(); X.fill();
  X.restore();
}
// a lit chrome sculpture, the stand-in subject for the dark cinematic look
function pSculpture(cx, cy, r, t) {
  X.save(); X.translate(cx, cy);
  const sh = X.createRadialGradient(0, r * 1.05, 0, 0, r * 1.05, r * 1.2); sh.addColorStop(0, 'rgba(0,0,0,.6)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  // ring behind
  X.save(); X.rotate(-.35 + Math.sin(t * .4) * .05); X.scale(1, .32);
  X.lineWidth = r * .16; const rg = X.createLinearGradient(-r * 1.6, 0, r * 1.6, 0); rg.addColorStop(0, '#111'); rg.addColorStop(.3, '#bbb'); rg.addColorStop(.5, '#fff'); rg.addColorStop(.7, '#666'); rg.addColorStop(1, '#0a0a0a');
  X.strokeStyle = rg; X.beginPath(); X.arc(0, 0, r * 1.55, Math.PI, Math.PI * 2); X.stroke(); X.restore();
  // sphere
  const lx = Math.cos(t * .5) * r * .35, g = X.createRadialGradient(-r * .35 + lx, -r * .45, r * .05, 0, 0, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.18, '#d9d9d9'); g.addColorStop(.5, '#555'); g.addColorStop(.82, '#151515'); g.addColorStop(1, '#2a2a2a');
  X.fillStyle = g; X.beginPath(); X.arc(0, 0, r, 0, Math.PI * 2); X.fill();
  const rim = X.createRadialGradient(r * .5, r * .55, r * .5, 0, 0, r); rim.addColorStop(.75, 'rgba(255,255,255,0)'); rim.addColorStop(.97, 'rgba(255,255,255,.35)'); rim.addColorStop(1, 'rgba(255,255,255,0)');
  X.fillStyle = rim; X.beginPath(); X.arc(0, 0, r, 0, Math.PI * 2); X.fill();
  // ring in front
  X.save(); X.rotate(-.35 + Math.sin(t * .4) * .05); X.scale(1, .32);
  X.lineWidth = r * .16; X.strokeStyle = rg; X.beginPath(); X.arc(0, 0, r * 1.55, 0, Math.PI); X.stroke(); X.restore();
  X.restore();
}
// the photo with its edges fading away, so the person sits inside a card instead of in a box
const PO = [];
function pOff(i, w, h) { if (!PO[i]) PO[i] = document.createElement('canvas'); const c = PO[i]; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
function pFadeImg(img, x, y, w, h, fy, mono) {
  const m = X.getTransform ? X.getTransform() : { a: U, b: 0 }, k = Math.hypot(m.a, m.b) || 1;
  const cw = Math.max(2, Math.round(w * k)), chh = Math.max(2, Math.round(h * k)), c = pOff(0, cw, chh), g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, cw, chh);
  const keep = X; X = g; try { pCover(img, 0, 0, cw, chh, 1, fy); if (mono) pMono(0, 0, cw, chh, .3); } finally { X = keep; }
  g.globalCompositeOperation = 'destination-in';
  const rg = g.createRadialGradient(cw / 2, chh * 1.05, chh * .3, cw / 2, chh * .95, chh * .9); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, 0, cw, chh); g.globalCompositeOperation = 'source-over';
  X.drawImage(c, x, y, w, h);
}
function pLines(L) { return (L.lines || []).map(s => String(s)); }
function pPair(s) { const i = s.indexOf('|'); return i < 0 ? ['', s] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }

/* ================= 1. Cinematic words: dark, black and white, big kinetic type ================= */
function proCine(L, t, src) {
  const acc = L.accent || '#ffffff';
  X.fillStyle = '#050505'; X.fillRect(0, 0, 1080, 1920);
  const img = pSrc(L, src), pairs = pLines(L).map(pPair), per = 2.1, n = pairs.length || 1;
  const z = 1.06 + t * .012;
  // giant word sliding slowly behind the subject
  const bg = (L.bg || 'MOTION').toUpperCase();
  const drawBigWord = () => {
    X.save(); pFont(560, PF.tight, 900); X.textBaseline = 'alphabetic'; X.textAlign = 'left'; pTrack(-30);
    const bw = pTW(bg), off = -((t * 70) % (bw + 200));
    X.fillStyle = 'rgba(255,255,255,.13)';
    for (let k = 0; k < 3; k++) X.fillText(bg, off + k * (bw + 200), 1600);
    X.strokeStyle = 'rgba(255,255,255,.16)'; X.lineWidth = 3;
    for (let k = 0; k < 3; k++) X.strokeText(bg, off * 1.3 + k * (bw + 200) - 300, 2080);
    pTrack(0); X.restore();
  };
  if (img) {
    X.save(); X.translate(540, 1100); X.scale(z, z); X.translate(-540, -1100); pCover(img, 0, 160, 1080, 1760, 1, .35); X.restore();
    pMono(0, 0, 1080, 1920, .5);
    const fade = X.createLinearGradient(0, 160, 0, 900); fade.addColorStop(0, '#050505'); fade.addColorStop(1, 'rgba(5,5,5,0)'); X.fillStyle = fade; X.fillRect(0, 0, 1080, 900);
    X.save(); X.globalCompositeOperation = 'screen'; drawBigWord(); X.restore();
  } else {
    drawBigWord();
    const lift = PE.expo(pp(t, 0, 1.6));
    pSculpture(560 + Math.sin(t * .35) * 30, 1400 - lift * 60, 330 * (0.9 + .1 * lift) * (1 + t * .01), t);
  }
  // spotlight from the top
  const sp = X.createRadialGradient(540, -200, 50, 540, 300, 1100); sp.addColorStop(0, 'rgba(255,255,255,.10)'); sp.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = sp; X.fillRect(0, 0, 1080, 1920);
  // phrases, one after another
  const i = Math.min(n - 1, Math.floor(t / per)), lt = t - i * per, [small, big] = pairs[i] || ['', ''];
  const spots = [[540, 800], [470, 760], [600, 840], [540, 720], [500, 800]], [cx, cy] = spots[i % spots.length];
  const out = i === n - 1 ? 0 : pp(lt, per - .32, per), outE = PE.inn(out);
  X.save(); X.textAlign = 'center'; X.textBaseline = 'alphabetic';
  // small line
  const sIn = PE.expo(pp(lt, 0, .5));
  if (small) {
    pFont(72, PF.sans, 300); pTrack(-1);
    X.globalAlpha = sIn * (1 - outE);
    pBlurText(small, cx, cy - 150 + (1 - sIn) * 50 - outE * 140, 0, (1 - sIn) * 40 + outE * 60, '#e8e8e8');
  }
  // big word: letters rise one by one, then the word leaves upwards with a blur
  const size = pFit(big, 200, PF.tight, 900, 980); pTrack(-6);
  const tot = pTW(big); let x = cx - tot / 2; X.textAlign = 'left';
  [...big].forEach((ch, k) => {
    const q = PE.expo(pp(lt, .12 + k * .035, .62 + k * .035));
    const dy = (1 - q) * 120 + outE * 200;
    X.globalAlpha = Math.min(1, q * 1.4) * (1 - outE);
    pBlurText(ch, x, cy + 20 + dy, 0, (1 - q) * 70 + outE * 90, acc);
    x += pTW(ch) + (-6);
  });
  pTrack(0); X.restore();
  pVignette(.75); pGrain(.07);
}

/* ================= 2. Profile card: light grey, purple card, timeline list ================= */
function proCard(L, t, src) {
  const acc = L.accent || '#4b1f73', acc2 = '#7a3fb0';
  X.fillStyle = '#ececf0'; X.fillRect(0, 0, 1080, 1920);
  // dot grid and two dashed curves that draw themselves
  X.fillStyle = 'rgba(60,40,90,.10)';
  for (let y = 60; y < 1920; y += 64) for (let x = 40; x < 1080; x += 64) X.fillRect(x, y, 4, 4);
  X.save(); X.setLineDash([16, 18]); X.lineDashOffset = -t * 40; X.strokeStyle = 'rgba(40,30,60,.55)'; X.lineWidth = 4;
  X.beginPath(); X.moveTo(-40, 300); X.bezierCurveTo(180, 160, 260, 120, 420, -40); X.stroke();
  X.beginPath(); X.moveTo(1120, 1500); X.bezierCurveTo(820, 1560, 700, 1700, 560, 1960); X.stroke(); X.restore();
  const img = pSrc(L, src), [name, tag] = [L.name || 'Johny Sins', L.tag || 'not an editor'];
  const items = (L.items || []).slice(0, 6), pairs = pLines(L).map(pPair);
  const P1 = 5.2; // part one: card and list. part two: the lines
  const leave = PE.inn(pp(t, P1 - .45, P1));
  if (t < P1) {
    X.save(); X.translate(0, -leave * 500); X.globalAlpha = 1 - leave;
    // card grows from a small tile, springy
    const a = PE.spring(pp(t, 0, 1)), b = PE.expo(pp(t, .55, 1.4));
    const cw = lerp(380, 880, b) * (.6 + .4 * a), ch = lerp(260, 540, b) * (.6 + .4 * a), cx = 540, cy = 700, x0 = cx - cw / 2, y0 = cy - ch / 2;
    X.save(); pShadow('rgba(40,10,70,.35)', 60, 30);
    const g = X.createLinearGradient(x0, y0, x0 + cw, y0 + ch); g.addColorStop(0, '#2b1244'); g.addColorStop(1, acc2);
    X.fillStyle = g; pRR(x0, y0, cw, ch, 34); X.fill(); X.restore();
    X.save(); pRR(x0, y0, cw, ch, 34); X.clip();
    // name, behind the person
    const nm = PE.expo(pp(t, .7, 1.4));
    X.textAlign = 'center'; X.textBaseline = 'middle';
    const ns = pFit(name, 190, PF.tight, 900, cw * .92, true); pTrack(-6);
    X.globalAlpha = nm; pBlurText(name, cx, y0 + ch * .3 + (1 - nm) * 60, 0, (1 - nm) * 40, '#ffffff'); pTrack(0); X.globalAlpha = 1;
    // the person
    const pIn = PE.expo(pp(t, .9, 1.7));
    if (img) {
      const pw = ch * 1.25, ph = ch * .98;
      X.save(); X.globalAlpha = pIn; X.translate(0, (1 - pIn) * 80);
      pFadeImg(img, cx - pw / 2, y0 + ch - ph, pw, ph, .2, true); X.restore();
    } else {
      X.save(); X.globalAlpha = pIn; const sg = X.createLinearGradient(0, y0 + ch * .3, 0, y0 + ch); sg.addColorStop(0, '#120a1c'); sg.addColorStop(1, '#2a1640');
      pSilhouette(cx, y0 + ch + 10 + (1 - pIn) * 80, ch / 560, sg); X.restore();
    }
    // the small tag
    const tg = PE.expo(pp(t, 1.4, 1.9)); pFont(38, PF.sans, 500); X.textAlign = 'right'; X.globalAlpha = tg; X.fillStyle = 'rgba(255,255,255,.9)';
    X.fillText(tag, x0 + cw - 40, y0 + ch * .3 + ns * .42 + (1 - tg) * 20);
    X.restore();
    // timeline: a line grows down, a dot pops, then each word slides in
    const lx = x0 + 70, ly0 = y0 + ch + 30, gap = 104;
    items.forEach((it, k) => {
      const s0 = 1.7 + k * .42, q = PE.expo(pp(t, s0, s0 + .5)), d = PE.spring(pp(t, s0 + .15, s0 + .7));
      const ly = ly0 + 70 + k * gap;
      X.strokeStyle = '#2b1244'; X.lineWidth = 6; X.beginPath(); X.moveTo(lx, ly - gap + (k ? 18 : gap - 10)); X.lineTo(lx, lerp(ly - gap + (k ? 18 : gap - 10), ly - 18, q)); X.stroke();
      X.fillStyle = '#2b1244'; X.beginPath(); X.arc(lx, ly, 15 * d, 0, Math.PI * 2); X.fill();
      pFont(58, PF.sans, 500); X.textAlign = 'left'; X.textBaseline = 'middle'; X.globalAlpha = q;
      pBlurText(it, lx + 46 + (1 - q) * -60, ly, (1 - q) * -50, 0, '#1b1424'); X.globalAlpha = 1;
    });
    X.restore();
  } else {
    // part two: short lines that come and go, the last one inside a dark card
    const lt = t - P1, per = 1.7, n = pairs.length, i = Math.min(n - 1, Math.floor(lt / per)), q = lt - i * per;
    const last = i === n - 1, [sm, bg] = pairs[i] || ['', ''];
    if (last) {
      const c = PE.spring(pp(q, 0, .9)), cw = 700, chh = 900, cx = 540 + (1 - c) * 300, cy = 960;
      X.save(); X.translate(cx, cy); X.rotate((1 - c) * .2); X.scale(.85 + .15 * c, .85 + .15 * c);
      pShadow('rgba(40,10,70,.4)', 70, 40); const g = X.createLinearGradient(0, -chh / 2, 0, chh / 2); g.addColorStop(0, acc2); g.addColorStop(1, '#2b1244');
      X.fillStyle = g; pRR(-cw / 2, -chh / 2, cw, chh, 36); X.fill(); pNoShadow();
      X.save(); pRR(-cw / 2, -chh / 2, cw, chh, 36); X.clip();
      if (img) { pCover(img, -cw / 2, -chh / 2, cw, chh, 1, .25); pMono(-cw / 2, -chh / 2, cw, chh, .4); X.fillStyle = 'rgba(20,6,34,.45)'; X.fillRect(-cw / 2, -chh / 2, cw, chh); }
      else { pSilhouette(0, chh / 2 + 20, 1.35, '#0d0614'); }
      X.restore();
      const w = PE.expo(pp(q, .5, 1.1)); X.textAlign = 'center'; X.globalAlpha = w;
      pFont(40, PF.sans, 500); X.fillStyle = '#fff'; X.fillText(sm, 0, chh * .2 + (1 - w) * 30);
      pFit(bg, 150, PF.tight, 900, cw * .9, true); pTrack(-5); pBlurText(bg, 0, chh * .2 + 130 + (1 - w) * 40, 0, (1 - w) * 40, '#fff'); pTrack(0);
      X.restore();
    } else {
      const a = PE.expo(pp(q, 0, .55)), o = PE.inn(pp(q, per - .3, per)), y = 900;
      X.textAlign = 'center'; X.textBaseline = 'alphabetic';
      X.globalAlpha = a * (1 - o); pFont(64, PF.sans, 500); X.fillStyle = '#2b1244'; X.fillText(sm, 540 - (1 - a) * 80, y - 150);
      const sz = pFit(bg, 210, PF.tight, 900, 960, true); pTrack(-8);
      // deep shadow copies give the word some weight
      for (let k = 6; k >= 1; k--) { X.globalAlpha = a * (1 - o) * .08; X.fillStyle = '#2b1244'; X.fillText(bg, 540 + k * 4, y + k * 6 + (1 - a) * 80); }
      X.globalAlpha = a * (1 - o); pBlurText(bg, 540 + o * 300, y + (1 - a) * 80, o * 120 + (1 - a) * 0, (1 - a) * 60, acc); pTrack(0);
    }
  }
  X.globalAlpha = 1; pGrain(.03);
}

/* ================= 3. Editorial explainer: warm cream, serif type, charts and cubes ================= */
function proEditorial(L, t) {
  const acc = L.accent || '#c8553d', ink = '#2a2420', line = 'rgba(200,85,61,.55)';
  X.fillStyle = '#f3eee6'; X.fillRect(0, 0, 1080, 1920);
  const card = (x, y, w, h, a) => { X.save(); X.globalAlpha *= a; pShadow('rgba(80,40,20,.12)', 30, 10); X.fillStyle = '#fffdfa'; pRR(x, y, w, h, 22); X.fill(); pNoShadow(); X.strokeStyle = line; X.lineWidth = 3; X.stroke(); X.restore(); };
  const [t1, t2] = [L.title1 || 'Introducing', L.title2 || 'Umacut Motion'];
  const head = L.head || 'What makes it different';
  const scene = t < 3.2 ? 0 : t < 5.4 ? 1 : t < 7.8 ? 2 : 3;
  X.save(); X.translate(0, [250, 180, 160, 40][scene]);
  const sIn = (a) => PE.expo(pp(t, a, a + .6));
  if (scene === 0) {
    const a = sIn(0), y = 300 + (1 - a) * 60;
    card(70, y, 640, 520, a);
    // a mini timeline with keyframes and a playhead
    X.save(); X.globalAlpha = a; X.strokeStyle = ink; X.lineWidth = 3; X.beginPath(); X.moveTo(110, y + 170); X.lineTo(670, y + 170); X.stroke();
    for (let k = 0; k < 4; k++) { pFont(20, PF.mono, '600'); X.fillStyle = 'rgba(42,36,32,.6)'; X.fillText('0' + (k + 1), 130 + k * 160, y + 200); }
    [[150, 0], [210, 0], [330, 1], [450, 1], [560, 0]].forEach(([kx, on], k) => { const s = PE.spring(pp(t, .4 + k * .12, .9 + k * .12)); X.save(); X.translate(kx, y + 150 - k * 8); X.rotate(Math.PI / 4); X.scale(s, s); X.fillStyle = on ? acc : '#fffdfa'; X.strokeStyle = ink; X.lineWidth = 3; X.fillRect(-14, -14, 28, 28); X.strokeRect(-14, -14, 28, 28); X.restore(); });
    const ph = 110 + 560 * ((t * .35) % 1); X.fillStyle = acc; X.fillRect(ph - 2, y + 80, 4, 110);
    // serif title types itself
    pFont(76, PF.serif); X.fillStyle = ink; X.textAlign = 'left';
    const c1 = Math.floor(t1.length * pp(t, .5, 1.3)), c2 = Math.floor(t2.length * pp(t, 1.3, 2.2));
    X.fillText(t1.slice(0, c1), 110, y + 320); X.fillText(t2.slice(0, c2), 110, y + 405);
    if (t > .5 && t < 2.6 && Math.floor(t * 3) % 2) { const cw = pTW(c2 ? t2.slice(0, c2) : t1.slice(0, c1)); X.fillRect(112 + cw, (c2 ? y + 345 : y + 260), 4, 70); }
    // player bar
    X.strokeStyle = ink; X.lineWidth = 3; pRR(100, y + 440, 580, 52, 26); X.stroke(); X.fillStyle = ink; X.beginPath(); X.moveTo(125, y + 452); X.lineTo(145, y + 466); X.lineTo(125, y + 480); X.fill();
    X.fillStyle = acc; pRR(170, y + 460, 300 * ((t * .35) % 1) + 20, 12, 6); X.fill();
    X.restore();
    // three chart cards
    const cards = [[740, 300], [740, 520], [740, 740]];
    cards.forEach(([cx, cy], k) => {
      const q = sIn(.25 + k * .15); card(cx, cy + (1 - q) * 60, 270, 190, q);
      X.save(); X.globalAlpha = q; X.translate(cx, cy + (1 - q) * 60);
      if (k === 0) [.45, .7, .55, .95].forEach((v, j) => { const g = PE.expo(pp(t, .6 + j * .1, 1.4 + j * .1)); X.fillStyle = j === 3 ? acc : 'rgba(200,85,61,.45)'; pRR(40 + j * 52, 160 - 120 * v * g, 38, 120 * v * g, 4); X.fill(); });
      if (k === 1) { X.strokeStyle = acc; X.lineWidth = 6; X.lineJoin = 'round'; X.beginPath(); const pts = [[30, 150], [80, 120], [120, 135], [170, 80], [240, 50]], g = pp(t, .8, 1.8); pts.forEach(([px, py], j) => { if (j / (pts.length - 1) <= g + .001) X.lineTo(px, py); }); X.stroke(); }
      if (k === 2) { const g = PE.expo(pp(t, 1, 2)); X.fillStyle = 'rgba(200,85,61,.2)'; X.beginPath(); X.arc(135, 95, 70, 0, Math.PI * 2); X.fill(); X.fillStyle = acc; X.beginPath(); X.moveTo(135, 95); X.arc(135, 95, 70, -Math.PI / 2, -Math.PI / 2 + g * Math.PI * 1.3); X.fill(); }
      X.restore();
    });
    // the line under it
    const w = sIn(1.8); pFont(84, PF.serif, '', true); X.textAlign = 'center'; X.fillStyle = ink; X.globalAlpha = w; X.fillText(L.line1 || 'turn anything into motion', 540, 1180 + (1 - w) * 40); X.globalAlpha = 1;
  } else if (scene === 1) {
    const a = sIn(3.2), s = pp(t, 3.4, 5.1);
    X.save(); X.globalAlpha = a; X.translate(330, 760);
    X.lineWidth = 26; X.strokeStyle = 'rgba(200,85,61,.18)'; X.beginPath(); X.arc(0, 0, 200, 0, Math.PI * 2); X.stroke();
    X.strokeStyle = acc; X.lineCap = 'round'; X.beginPath(); X.arc(0, 0, 200, -Math.PI / 2, -Math.PI / 2 + PE.quint(s) * Math.PI * 2); X.stroke();
    const secs = Math.round(PE.quint(s) * (+L.secs || 30)); pFont(120, PF.serif); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = ink; X.fillText('0:' + String(secs).padStart(2, '0'), 0, -6);
    pFont(24, PF.sans, 800); pTrack(4); X.fillStyle = 'rgba(42,36,32,.6)'; X.fillText('SECONDS', 0, 80); X.fillText('LENGTH', 0, 300); pTrack(0); X.restore();
    const b = sIn(3.5); card(600, 560 + (1 - b) * 60, 400, 400, b);
    X.save(); X.globalAlpha = b; for (let k = 0; k < 6; k++) { const q = PE.spring(pp(t, 3.8 + k * .1, 4.3 + k * .1)), px = 680 + (k % 3) * 120, py = 680 + Math.floor(k / 3) * 140 + (1 - b) * 60; X.save(); X.translate(px, py); X.scale(q, q); X.strokeStyle = acc; X.lineWidth = 5; X.beginPath(); X.arc(0, -18, 20, 0, Math.PI * 2); X.stroke(); X.beginPath(); X.arc(0, 38, 36, Math.PI * 1.1, Math.PI * 1.9); X.stroke(); X.restore(); }
    pFont(24, PF.sans, 800); pTrack(4); X.fillStyle = 'rgba(42,36,32,.6)'; X.textAlign = 'center'; X.fillText((L.label2 || 'Your team').toUpperCase(), 800, 1060 + (1 - b) * 60); pTrack(0); X.restore();
  } else if (scene === 2) {
    // isometric cubes joined by lines, then a number that counts up
    const cube = (x, y, s, top, side, front, a, icon) => {
      X.save(); X.globalAlpha *= a; X.translate(x, y); X.lineWidth = 3; X.strokeStyle = 'rgba(42,36,32,.55)'; X.lineJoin = 'round';
      const h = s * .5; X.fillStyle = top; X.beginPath(); X.moveTo(0, -s); X.lineTo(s, -s + h); X.lineTo(0, -s + h * 2); X.lineTo(-s, -s + h); X.closePath(); X.fill(); X.stroke();
      X.fillStyle = side; X.beginPath(); X.moveTo(-s, -s + h); X.lineTo(0, -s + h * 2); X.lineTo(0, s); X.lineTo(-s, s - h); X.closePath(); X.fill(); X.stroke();
      X.fillStyle = front; X.beginPath(); X.moveTo(s, -s + h); X.lineTo(0, -s + h * 2); X.lineTo(0, s); X.lineTo(s, s - h); X.closePath(); X.fill(); X.stroke();
      if (icon) { X.fillStyle = icon === '*' ? '#fff' : ink; pFont(s * .55, icon === 'Aa' ? PF.serif : PF.sans, 800); X.textAlign = 'center'; X.textBaseline = 'middle'; X.save(); X.transform(1, .5, 0, 1, 0, 0); X.fillText(icon === '*' ? '✳' : icon, -s * .5, s * .5 + s * .02); X.restore(); }
      X.restore();
    };
    const lt = t - 5.4, a1 = PE.spring(pp(lt, 0, .7)), a2 = PE.spring(pp(lt, .15, .85)), a3 = PE.spring(pp(lt, .5, 1.2));
    X.strokeStyle = 'rgba(42,36,32,.5)'; X.lineWidth = 3; const lg = pp(lt, .6, 1.2);
    X.beginPath(); X.moveTo(300, 470); X.lineTo(lerp(300, 540, lg), lerp(470, 690, lg)); X.moveTo(780, 470); X.lineTo(lerp(780, 540, lg), lerp(470, 690, lg)); X.stroke();
    cube(300, 400 - (1 - a1) * 80, 90, '#fffdfa', '#efe6dc', '#e6dbcf', Math.min(1, a1 * 1.5), 'Aa');
    cube(780, 400 - (1 - a2) * 80, 90, '#fffdfa', '#efe6dc', '#e6dbcf', Math.min(1, a2 * 1.5), '▮▮');
    cube(540, 760 - (1 - a3) * 80, 110, '#e2765f', '#b4452f', acc, Math.min(1, a3 * 1.5), '*');
    pFont(24, PF.sans, 800); pTrack(4); X.fillStyle = 'rgba(42,36,32,.6)'; X.textAlign = 'center'; X.fillText('TEXT', 300, 540); X.fillText('CHARTS', 780, 540); pTrack(0);
    const b = PE.expo(pp(lt, 1, 1.6)); card(200, 960 + (1 - b) * 60, 680, 420, b);
    X.save(); X.globalAlpha = b; X.translate(0, (1 - b) * 60);
    pFont(46, PF.serif); X.fillStyle = ink; X.textAlign = 'left'; X.fillText(L.statLabel || 'Q3 revenue', 250, 1050);
    const v = lerp(+L.from || 4, +L.to || 18, PE.quint(pp(lt, 1.3, 2.3))); pFont(150, PF.serif); X.fillStyle = acc; X.fillText('+' + Math.round(v) + '%', 240, 1220);
    [.3, .45, .4, .6, 1].forEach((h, j) => { const g = PE.expo(pp(lt, 1.4 + j * .1, 2.2 + j * .1)) * (v / (+L.to || 18)); X.fillStyle = j === 4 ? acc : 'rgba(200,85,61,.35)'; pRR(600 + j * 52, 1320 - 260 * h * g, 40, 260 * h * g, 3); X.fill(); });
    X.fillStyle = 'rgba(42,36,32,.25)'; X.fillRect(250, 1330, 580, 3); X.restore();
  } else {
    // big serif headline, word by word, one word marked in the accent colour
    const lt = t - 7.8, words = head.split(/\s+/), hi = Math.min(words.length - 1, +L.hiWord || 2);
    pFont(118, PF.serif); X.textAlign = 'left'; X.textBaseline = 'alphabetic';
    let x = 100, y = 700; const lineH = 135;
    words.forEach((w, k) => {
      const ww = pTW(w + ' '); if (x + pTW(w) > 990) { x = 100; y += lineH; }
      const q = PE.expo(pp(lt, k * .14, k * .14 + .6)); X.globalAlpha = q;
      if (k === hi) { X.fillStyle = 'rgba(200,85,61,.18)'; X.fillRect(x - 8, y - 96, pTW(w) * PE.expo(pp(lt, .9, 1.5)) + 16, 120); X.fillStyle = acc; } else X.fillStyle = ink;
      X.fillText(w, x, y + (1 - q) * 40); x += ww;
    });
    X.globalAlpha = 1;
    const a = PE.spring(pp(lt, .9, 1.6)), b = PE.spring(pp(lt, 1.1, 1.8));
    card(130, 1150 + (1 - a) * 80, 320, 300, Math.min(1, a)); card(630, 1150 + (1 - b) * 80, 320, 300, Math.min(1, b));
    X.save(); X.textAlign = 'center'; pFont(24, PF.sans, 800); pTrack(4); X.fillStyle = 'rgba(42,36,32,.6)'; X.globalAlpha = Math.min(1, a);
    X.fillText((L.left || 'Others').toUpperCase(), 290, 1200 + (1 - a) * 80); X.globalAlpha = Math.min(1, b); X.fillStyle = acc; X.fillText((L.right || 'Umacut').toUpperCase(), 790, 1200 + (1 - b) * 80); pTrack(0);
    X.globalAlpha = Math.min(1, a); X.strokeStyle = 'rgba(42,36,32,.35)'; X.lineWidth = 4; X.strokeRect(220, 1260 + (1 - a) * 80, 140, 120);
    X.globalAlpha = Math.min(1, b); X.fillStyle = 'rgba(200,85,61,.15)'; X.fillRect(700, 1250 + (1 - b) * 80, 180, 150); X.fillStyle = acc; [.4, .7, 1].forEach((h, j) => X.fillRect(720 + j * 55, 1390 + (1 - b) * 80 - 120 * h, 36, 120 * h));
    X.globalAlpha = PE.expo(pp(lt, 1.4, 1.9)); pFont(110, PF.serif); X.fillStyle = ink; X.fillText('≠', 540, 1330); X.restore();
  }
  X.restore();
  pGrain(.035);
}

/* ================= 4. Neon launch: dark purple, card grid, glitch logo, code, liquid chrome ================= */
function proNeon(L, t) {
  const acc = L.accent || '#8b5cf6';
  X.fillStyle = '#0a0714'; X.fillRect(0, 0, 1080, 1920);
  const items = (L.items || []).slice(0, 9), brand = L.brand || 'Umacut';
  X.save(); if (t < 6.8) X.translate(0, 190);
  if (t < 2.6) {
    // a grid of glowing cards fills in, then the camera dives into the middle one
    const dive = PE.quint(pp(t, 1.9, 2.6)), z = 1 + dive * 2.6;
    X.save(); X.translate(540, 900); X.scale(z, z); X.translate(-540, -900);
    for (let k = 0; k < 9; k++) {
      const c = k % 3, r = Math.floor(k / 3), q = PE.spring(pp(t, .1 + (c + r) * .09, .8 + (c + r) * .09));
      const x = 60 + c * 330, y = 520 + r * 270, w = 300, h = 240;
      X.save(); X.translate(x + w / 2, y + h / 2); X.scale(q, q); X.globalAlpha = Math.min(1, q * 1.3) * (k === 4 ? 1 : 1 - dive);
      pShadow('rgba(139,92,246,.45)', k === 4 ? 50 : 24, 0);
      const g = X.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#2e1065'); g.addColorStop(1, k === 4 ? '#7c3aed' : '#4c1d95');
      X.fillStyle = g; pRR(-w / 2, -h / 2, w, h, 22); X.fill(); pNoShadow();
      X.strokeStyle = 'rgba(196,181,253,.35)'; X.lineWidth = 2; X.stroke();
      pFont(34, PF.sans, 800); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle';
      const words = String(items[k] || '').split(' '), half = Math.ceil(words.length / 2);
      X.fillText(words.slice(0, half).join(' '), 0, -26); X.fillText(words.slice(half).join(' '), 0, 18);
      X.fillStyle = 'rgba(255,255,255,.16)'; pRR(-60, 58, 120, 26, 13); X.fill();
      X.restore();
    }
    X.restore();
    const f = PE.expo(pp(t, 0, .6)); pFont(64, PF.sans, 800); X.textAlign = 'center'; X.fillStyle = '#fff'; X.globalAlpha = f * (1 - dive);
    X.fillText(L.top || 'Make videos with AI', 540, 380 + (1 - f) * 40); X.globalAlpha = 1;
  } else if (t < 4.6) {
    // logo reveal with a light streak and a short glitch
    const lt = t - 2.6, a = PE.expo(pp(lt, 0, .7));
    const bg = X.createRadialGradient(540, 900, 50, 540, 900, 1000); bg.addColorStop(0, '#3b1d77'); bg.addColorStop(1, '#0a0714'); X.fillStyle = bg; X.fillRect(0, -200, 1080, 2320);
    const s = .7 + .3 * PE.spring(pp(lt, 0, .9));
    X.save(); X.translate(540, 760); X.scale(s, s); X.globalAlpha = a;
    pShadow('rgba(167,139,250,.8)', 60, 0); X.fillStyle = '#111'; pRR(-120, -120, 240, 240, 54); X.fill(); pNoShadow();
    X.lineWidth = 30; X.lineCap = 'round'; X.lineJoin = 'round'; const lg = X.createLinearGradient(-80, 0, 80, 0); lg.addColorStop(0, '#a7f3d0'); lg.addColorStop(1, '#34d399'); X.strokeStyle = lg;
    X.beginPath(); X.moveTo(-20, -55); X.lineTo(-70, 0); X.lineTo(-20, 55); X.moveTo(20, -55); X.lineTo(70, 0); X.lineTo(20, 55); X.stroke();
    X.restore();
    const b = PE.expo(pp(lt, .35, 1)); const gl = lt > .4 && lt < .75 ? (rnd(Math.floor(lt * 40)) - .5) * 30 : 0;
    pFont(pFit(brand, 150, PF.tight, 900, 900), PF.tight, 900); X.textAlign = 'center'; X.textBaseline = 'middle'; pTrack(-4);
    X.globalAlpha = b; if (gl) { X.fillStyle = 'rgba(255,0,90,.7)'; X.fillText(brand, 540 + gl, 1000); X.fillStyle = 'rgba(0,220,255,.7)'; X.fillText(brand, 540 - gl, 1000); }
    X.fillStyle = '#fff'; X.fillText(brand, 540, 1000 + (1 - b) * 40); pTrack(0);
    pFont(40, PF.sans, 500); X.fillStyle = 'rgba(255,255,255,.7)'; X.fillText(L.by || 'by you', 540, 1100); X.globalAlpha = 1;
    // a light streak sweeps across
    const sx = lerp(-400, 1500, pp(lt, .2, 1.1)); const sg = X.createLinearGradient(sx - 200, 0, sx + 200, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.35)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = sg; X.translate(sx, 900); X.rotate(.3); X.fillRect(-200, -600, 400, 1200); X.restore();
  } else if (t < 6.8) {
    // a code card types itself, a progress bar renders
    const lt = t - 4.6, a = PE.expo(pp(lt, 0, .5));
    X.save(); X.globalAlpha = a; X.translate(0, (1 - a) * 60);
    pShadow('rgba(0,0,0,.6)', 50, 20); X.fillStyle = '#12101c'; pRR(70, 520, 940, 600, 28); X.fill(); pNoShadow(); X.strokeStyle = 'rgba(255,255,255,.08)'; X.lineWidth = 2; X.stroke();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, k) => { X.fillStyle = c; X.beginPath(); X.arc(120 + k * 36, 570, 11, 0, Math.PI * 2); X.fill(); });
    pFont(26, PF.mono, '600'); X.fillStyle = 'rgba(255,255,255,.5)'; X.fillText('index.html', 240, 580);
    const code = (Array.isArray(L.code) ? L.code.join('\n') : (L.code || window.NEON_CODE)).split('\n');
    const total = code.join('\n').length, shown = Math.floor(total * pp(lt, .3, 1.7)); let used = 0;
    pFont(34, PF.mono, '600'); X.textAlign = 'left';
    code.forEach((ln, k) => { const part = ln.slice(0, Math.max(0, shown - used)); used += ln.length + 1; X.fillStyle = k === 0 || k === code.length - 1 ? '#c084fc' : k === 3 ? '#fcd34d' : '#e5e7eb'; X.fillText(part, 120, 680 + k * 66); });
    const r = pp(lt, .8, 2.1); X.fillStyle = 'rgba(255,255,255,.08)'; pRR(120, 1030, 840, 14, 7); X.fill(); X.fillStyle = '#34d399'; pRR(120, 1030, 840 * PE.quint(r), 14, 7); X.fill();
    pFont(26, PF.sans, 800); pTrack(4); X.fillStyle = 'rgba(255,255,255,.75)'; X.fillText('RENDERING', 120, 1010); X.textAlign = 'right'; X.fillText(String(Math.floor(r * 600)).padStart(4, '0'), 960, 1010); pTrack(0);
    X.restore();
    const w = PE.expo(pp(lt, .5, 1)); X.textAlign = 'center'; pFont(64, PF.sans, 800); X.fillStyle = '#fff'; X.globalAlpha = w; X.fillText(L.mid || 'a video made', 540, 1300 + (1 - w) * 30); X.globalAlpha = 1;
  } else {
    // liquid, shimmering colour field with a big slanted title punching in
    const lt = t - 6.8;
    for (let k = 0; k < 7; k++) {
      const y0 = 200 + k * 260 + Math.sin(lt * 1.3 + k) * 80;
      const g = X.createLinearGradient(0, y0 - 300, 1080, y0 + 300);
      g.addColorStop(0, `hsla(${(lt * 40 + k * 50) % 360},90%,60%,.0)`); g.addColorStop(.5, `hsla(${(lt * 40 + k * 50 + 120) % 360},95%,62%,.55)`); g.addColorStop(1, `hsla(${(lt * 40 + k * 50 + 240) % 360},90%,55%,0)`);
      X.fillStyle = g; X.beginPath(); X.moveTo(0, y0);
      for (let x = 0; x <= 1080; x += 60) X.lineTo(x, y0 + Math.sin(x / 140 + lt * 2 + k) * 90);
      X.lineTo(1080, y0 + 400); X.lineTo(0, y0 + 400); X.closePath(); X.fill();
    }
    X.fillStyle = 'rgba(10,7,20,.25)'; X.fillRect(0, 0, 1080, 1920);
    const [l1, l2] = [L.end1 || 'Made in', L.end2 || 'Umacut'];
    X.save(); X.translate(540, 920); X.rotate(-.08); X.textAlign = 'center'; X.textBaseline = 'middle';
    [[l1, -110, .1], [l2, 70, .35]].forEach(([s, y, d]) => {
      const q = PE.spring(pp(lt, d, d + .6)); const sz = pFit(s, 190, PF.tight, 900, 960, true);
      X.save(); X.translate(0, y); X.scale(.5 + .5 * q, .5 + .5 * q); X.globalAlpha = Math.min(1, q * 2);
      X.fillStyle = 'rgba(0,0,0,.55)'; X.fillText(s, 10, 14); X.fillStyle = '#fff'; X.fillText(s, 0, 0); X.restore();
    });
    X.restore();
  }
  X.restore();
  pVignette(.55); pGrain(.05);
}

/* ================= 5. Red voxels: clean white, a prompt, a 3D wave of cubes, a big number ================= */
function proVoxel(L, t) {
  const acc = L.accent || '#ef2b1d';
  X.fillStyle = '#f7f6f4'; X.fillRect(0, 0, 1080, 1920);
  const prompt = L.prompt || 'Design a launch film';
  if (t < 2.8) {
    // a red pill stretches, turns into a prompt box and types
    const a = PE.spring(pp(t, 0, .8)), m = PE.quint(pp(t, .7, 1.3)), w = lerp(260, 880, m) * (.4 + .6 * a), h = 130;
    X.save(); X.translate(540, 900); pShadow('rgba(239,43,29,.35)', 50, 20);
    const g = X.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#ff5a3c'); g.addColorStop(1, acc); X.fillStyle = g; pRR(-w / 2, -h / 2, w, h, h / 2); X.fill(); pNoShadow();
    const shown = prompt.slice(0, Math.floor(prompt.length * pp(t, 1.2, 2.2)));
    pFont(48, PF.sans, 500); X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.globalAlpha = m;
    X.beginPath(); X.arc(-w / 2 + 60, 0, 10, 0, Math.PI * 2); X.fill(); X.fillText(shown, -w / 2 + 95, 2);
    if (Math.floor(t * 3) % 2) X.fillRect(-w / 2 + 100 + pTW(shown), -26, 4, 52);
    const sb = PE.spring(pp(t, 2.1, 2.6)); X.fillStyle = '#fff'; X.beginPath(); X.arc(w / 2 - 65, 0, 42 * sb, 0, Math.PI * 2); X.fill();
    X.strokeStyle = acc; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath(); X.moveTo(w / 2 - 65, 18 * sb); X.lineTo(w / 2 - 65, -18 * sb); X.moveTo(w / 2 - 78 * sb - 65 + 65 * (1 - sb) + 0, -5); X.lineTo(w / 2 - 65, -18 * sb); X.lineTo(w / 2 - 65 + 13 * sb, -5); X.stroke();
    X.restore();
  } else if (t < 4.2) {
    // a little plan: bars slide into place
    const lt = t - 2.8, a = PE.expo(pp(lt, 0, .4));
    X.save(); X.globalAlpha = a; pShadow('rgba(0,0,0,.08)', 40, 14); X.fillStyle = '#fff'; pRR(110, 560, 860, 680, 30); X.fill(); pNoShadow();
    pFont(34, PF.sans, 800); X.fillStyle = '#111'; X.fillText(prompt, 160, 640);
    for (let k = 0; k < 7; k++) { const q = PE.expo(pp(lt, .1 + k * .1, .6 + k * .1)), x = 170 + k * 95, y = 720 + k * 62; X.fillStyle = k === 2 || k === 3 ? acc : '#1a1a1a'; pRR(x, y, 110 + (k === 2 ? 120 : k === 6 ? 160 : 40) * q, 40, 8); X.globalAlpha = a * q; X.fill(); X.globalAlpha = a; }
    X.strokeStyle = 'rgba(0,0,0,.1)'; X.lineWidth = 2; for (let k = 0; k < 8; k++) { X.beginPath(); X.moveTo(160 + k * 100, 700); X.lineTo(160 + k * 100, 1180); X.stroke(); }
    X.restore();
  } else if (t < 6.6) {
    // a field of white cubes; a red wave spreads out from where the ball lands
    const lt = t - 4.2, tilt = PE.quint(pp(lt, 0, 1.2)), n = 13, s = 46;
    const iso = (i, j, z) => [540 + (i - j) * s * .98, 820 + (i + j) * s * .5 * (.6 + .4 * tilt) - z - (1 - tilt) * 200];
    const order = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) order.push([i, j]);
    order.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
    const ci = 6, cj = 6, hit = .45;
    order.forEach(([i, j]) => {
      const d = Math.hypot(i - ci, j - cj), wv = lt - hit - d * .07;
      const up = wv > 0 ? Math.max(0, Math.sin(Math.min(Math.PI, wv * 5))) * 70 * Math.exp(-wv * 1.2) + (wv > 0 && rnd(i * 31 + j) > .55 ? 34 : 0) * PE.out(Math.min(1, wv * 2)) : 0;
      const red = wv > 0 && (rnd(i * 31 + j) > .55 || d < 1.5);
      const [x, y] = iso(i - n / 2 + .5, j - n / 2 + .5, up), hh = 30 + up * .4;
      X.fillStyle = red ? '#ff4d3d' : '#ffffff'; X.beginPath(); X.moveTo(x, y - s * .5); X.lineTo(x + s, y); X.lineTo(x, y + s * .5); X.lineTo(x - s, y); X.closePath(); X.fill();
      X.fillStyle = red ? '#c81d10' : '#dcdcdc'; X.beginPath(); X.moveTo(x - s, y); X.lineTo(x, y + s * .5); X.lineTo(x, y + s * .5 + hh); X.lineTo(x - s, y + hh); X.closePath(); X.fill();
      X.fillStyle = red ? '#e0281a' : '#ececec'; X.beginPath(); X.moveTo(x + s, y); X.lineTo(x, y + s * .5); X.lineTo(x, y + s * .5 + hh); X.lineTo(x + s, y + hh); X.closePath(); X.fill();
    });
    // the ball
    const fall = pp(lt, 0, hit); if (fall < 1) { const [bx, by] = iso(ci - n / 2 + .5, cj - n / 2 + .5, 0); X.fillStyle = acc; pShadow('rgba(239,43,29,.5)', 30, 10); X.beginPath(); X.arc(bx, by - 600 * (1 - PE.inn(fall)) - 30, 30, 0, Math.PI * 2); X.fill(); pNoShadow(); }
    const top = X.createLinearGradient(0, 0, 0, 500); top.addColorStop(0, '#f7f6f4'); top.addColorStop(1, 'rgba(247,246,244,0)'); X.fillStyle = top; X.fillRect(0, 0, 1080, 500);
    const bot = X.createLinearGradient(0, 1500, 0, 1920); bot.addColorStop(0, 'rgba(247,246,244,0)'); bot.addColorStop(1, '#f7f6f4'); X.fillStyle = bot; X.fillRect(0, 1500, 1080, 420);
  } else if (t < 8.2) {
    // a dark card with a big counting number and glowing bars
    const lt = t - 6.6, a = PE.expo(pp(lt, 0, .45));
    X.save(); X.globalAlpha = a; X.translate(540, 960); X.scale(.9 + .1 * a, .9 + .1 * a); X.translate(-540, -960);
    const g = X.createRadialGradient(640, 1300, 50, 640, 1100, 900); g.addColorStop(0, '#ff3b2a'); g.addColorStop(.35, '#7a1a12'); g.addColorStop(1, '#1b1d2a');
    X.fillStyle = g; pRR(60, 420, 960, 1080, 40); X.fill();
    const target = +L.count || 13, v = target * PE.quint(pp(lt, .2, 1.2));
    pFont(250, PF.tight, 900); pTrack(-10); X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'alphabetic';
    X.fillText((v < 10 ? v.toFixed(1) : Math.round(v)) + (L.unit || 'k'), 120, 760); pTrack(0);
    pFont(40, PF.sans, 500); X.fillStyle = 'rgba(255,255,255,.75)'; X.fillText(L.under || 'Weekly reach', 128, 830);
    for (let k = 0; k < 7; k++) { const q = PE.expo(pp(lt, .3 + k * .07, .9 + k * .07)), hh = (80 + k * 55) * q; const bx = 420 + k * 76; const bg2 = X.createLinearGradient(0, 1400 - hh, 0, 1400); bg2.addColorStop(0, k === 6 ? '#ffd36b' : 'rgba(255,255,255,.9)'); bg2.addColorStop(1, 'rgba(255,255,255,.1)'); X.fillStyle = bg2; pRR(bx, 1400 - hh, 50, hh, 8); X.fill(); }
    X.restore();
  } else {
    // a red dot drops, ripples, and the final title lands
    const lt = t - 8.2, d = PE.spring(pp(lt, 0, .6));
    for (let k = 0; k < 3; k++) { const r = pp(lt, .2 + k * .25, 1.4 + k * .25); if (r > 0 && r < 1) { X.strokeStyle = `rgba(239,43,29,${(1 - r) * .4})`; X.lineWidth = 4; X.beginPath(); X.arc(540, 760, 60 + r * 420, 0, Math.PI * 2); X.stroke(); } }
    pShadow('rgba(239,43,29,.45)', 50, 16); X.fillStyle = acc; X.beginPath(); X.arc(540, 760, 64 * d, 0, Math.PI * 2); X.fill(); pNoShadow();
    const w = PE.expo(pp(lt, .5, 1.1)); X.textAlign = 'center'; X.textBaseline = 'alphabetic';
    pFit(L.title || 'MOTION.', 200, PF.tight, 900, 940); pTrack(-8); X.globalAlpha = w; X.fillStyle = '#111'; X.fillText(L.title || 'MOTION.', 540, 1180 + (1 - w) * 50); pTrack(0);
    pFont(46, PF.sans, 500); X.fillStyle = 'rgba(0,0,0,.55)'; X.fillText(L.sub || 'made in Umacut', 540, 1270 + (1 - w) * 40); X.globalAlpha = 1;
  }
  pGrain(.025);
}

/* ================= 6. Widget flight: a board of live widgets seen in 3D ================= */
let proBoard = null;
function proWidgetBoard(L, t) {
  // the board is drawn flat once per frame, then shown in perspective
  const BW = 1600, BH = 2200, sc = Math.max(.25, U);
  if (!proBoard) proBoard = document.createElement('canvas');
  const cw = Math.round(BW * sc), chh = Math.round(BH * sc);
  if (proBoard.width !== cw || proBoard.height !== chh) { proBoard.width = cw; proBoard.height = chh; }
  const keep = X; X = proBoard.getContext('2d'); X.setTransform(sc, 0, 0, sc, 0, 0);
  X.fillStyle = '#d9d9dc'; X.fillRect(0, 0, BW, BH);
  const tile = (x, y, w, h, dark) => { pShadow('rgba(0,0,0,.18)', 30, 14); X.fillStyle = dark ? '#121214' : '#f4f4f6'; pRR(x, y, w, h, 56); X.fill(); pNoShadow(); };
  const ink = '#111', acc = L.accent || '#2fd35a';
  // battery
  tile(80, 80, 460, 460, false); const pct = Math.round((+L.battery || 57) * PE.quint(pp(t, .3, 1.8)));
  pFont(120, PF.sans, 300); X.fillStyle = '#ff3b30'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText('⚡' + pct + '%', 120, 250);
  for (let k = 0; k < 5; k++) { X.fillStyle = k / 5 < pct / 100 ? '#ff3b30' : '#e3e3e6'; pRR(130 + k * 76, 300, 62, 120, 18); X.fill(); }
  pFont(34, PF.sans, 500); X.fillStyle = '#888'; X.fillText('~ 2 hours', 130, 490);
  // clock
  tile(580, 80, 460, 460, false); X.save(); X.translate(810, 310);
  pFont(40, PF.sans, 500); X.fillStyle = ink; X.textAlign = 'center'; X.textBaseline = 'middle'; ['XII', 'III', 'VI', 'IX'].forEach((s, k) => X.fillText(s, Math.sin(k * Math.PI / 2) * 165, -Math.cos(k * Math.PI / 2) * 165));
  const hr = (t * .05 + 1.7), mn = t * .6; X.lineCap = 'round'; X.strokeStyle = ink; X.lineWidth = 12; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.sin(hr) * 90, -Math.cos(hr) * 90); X.stroke();
  X.lineWidth = 8; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.sin(mn) * 140, -Math.cos(mn) * 140); X.stroke();
  X.strokeStyle = '#ff3b30'; X.lineWidth = 4; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.sin(t * 6) * 150, -Math.cos(t * 6) * 150); X.stroke(); X.fillStyle = '#ff3b30'; X.beginPath(); X.arc(0, 0, 10, 0, Math.PI * 2); X.fill(); X.restore();
  // calendar (dark)
  tile(1080, 80, 440, 900, true); pFont(64, PF.sans, 500); X.fillStyle = '#fff'; X.textAlign = 'left'; X.fillText('Daily', 1130, 200); X.fillText('Activity', 1130, 270);
  pFont(32, PF.sans, 500); for (let k = 0; k < 20; k++) { const c = k % 4, r = Math.floor(k / 4), x = 1160 + c * 95, y = 400 + r * 110; const on = k >= 4 && k < 4 + Math.floor(pp(t, .5, 3) * 9); X.fillStyle = on ? acc : 'rgba(255,255,255,.08)'; X.beginPath(); X.arc(x, y, 36, 0, Math.PI * 2); X.fill(); X.fillStyle = on ? '#111' : 'rgba(255,255,255,.6)'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(k + 1), x, y); }
  // map
  tile(80, 580, 960, 620, false); X.save(); pRR(80, 580, 960, 620, 56); X.clip(); X.strokeStyle = '#e1e1e4'; X.lineWidth = 30; for (let k = 0; k < 6; k++) { X.beginPath(); X.moveTo(80, 620 + k * 120); X.lineTo(1040, 560 + k * 140); X.stroke(); X.beginPath(); X.moveTo(160 + k * 170, 580); X.lineTo(120 + k * 190, 1200); X.stroke(); }
  const rt = [[200, 1150], [330, 980], [420, 940], [600, 860], [700, 700], [900, 640]], rg = pp(t, .8, 3.2); X.strokeStyle = '#1d1d1f'; X.lineWidth = 22; X.lineJoin = 'round'; X.lineCap = 'round'; X.beginPath();
  rt.forEach(([x, y], k) => { const f = k / (rt.length - 1); if (f <= rg) X.lineTo(x, y); else if ((k - 1) / (rt.length - 1) < rg) { const [px, py] = rt[k - 1], u = (rg - (k - 1) / (rt.length - 1)) * (rt.length - 1); X.lineTo(lerp(px, x, u), lerp(py, y, u)); } }); X.stroke();
  X.fillStyle = '#0a84ff'; X.beginPath(); X.arc(200, 1150, 26, 0, Math.PI * 2); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(200, 1150, 10, 0, Math.PI * 2); X.fill(); X.restore();
  X.fillStyle = '#1d1d1f'; pRR(130, 1100, 300, 70, 20); X.fill(); pFont(36, PF.sans, 800); X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText('↱ 150 m', 160, 1136);
  // call card
  tile(1080, 1020, 440, 520, false); pFont(56, PF.sans, 500); X.fillStyle = ink; X.textAlign = 'center'; X.fillText(L.contact || 'Mom', 1300, 1130); pFont(40, PF.sans, 300); X.fillText(L.time || '08:22', 1300, 1195);
  const ring = 1 + .08 * Math.sin(t * 9); X.fillStyle = '#ff3b30'; X.beginPath(); X.arc(1300, 1380, 70 * ring, 0, Math.PI * 2); X.fill(); pFont(50, PF.sans, 800); X.fillStyle = '#fff'; X.fillText('✆', 1300, 1384);
  // flight (dark)
  tile(80, 1240, 960, 400, true); pFont(40, PF.sans, 500); X.fillStyle = 'rgba(255,255,255,.6)'; X.textAlign = 'left'; X.fillText('Next flight', 140, 1320);
  const [fa, fb] = [L.from || 'Lagos', L.to || 'London']; pFont(70, PF.sans, 800); X.fillStyle = '#fff'; X.fillText(fa, 140, 1430); X.fillText(fb, 640, 1430);
  X.strokeStyle = 'rgba(255,255,255,.25)'; X.lineWidth = 4; X.setLineDash([12, 12]); X.beginPath(); X.moveTo(140, 1530); X.lineTo(900, 1530); X.stroke(); X.setLineDash([]);
  const fp = PE.quint(pp(t, 1, 4)); pFont(60, PF.sans, 800); X.fillText('✈', 140 + 740 * fp, 1535);
  // charging bar (dark)
  tile(80, 1680, 1440, 420, true); pFont(56, PF.sans, 500); X.fillStyle = '#fff'; X.fillText(L.car || 'Your car', 140, 1790);
  const ch = PE.quint(pp(t, .4, 4)); pFont(150, PF.sans, 300); X.fillText(Math.round(lerp(12, 100, ch)) + '%', 140, 1960);
  X.fillStyle = 'rgba(255,255,255,.1)'; pRR(620, 1900, 820, 40, 20); X.fill(); const cg = X.createLinearGradient(620, 0, 1440, 0); cg.addColorStop(0, '#1fa84a'); cg.addColorStop(1, acc); X.fillStyle = cg; pRR(620, 1900, 820 * ch, 40, 20); X.fill();
  pFont(40, PF.sans, 500); X.fillStyle = acc; X.textAlign = 'right'; X.fillText('⚡ ' + Math.round(60 * (1 - ch)) + 'm left', 1440, 1790);
  X.setTransform(1, 0, 0, 1, 0, 0); X = keep;
  return { BW, BH, sc };
}
// draw the board as a plane tilted away from the camera, in thin strips, so it has real perspective
function proPlane(b, cx, cy, zoom, tilt, rotZ, panX, panY) {
  const { BW, BH, sc } = b, f = 1500, D = 1500 / zoom, strip = Math.max(2, Math.round(6 * sc)) / sc;
  X.save(); X.translate(cx, cy); X.rotate(rotZ);
  for (let v = 0; v < BH; v += strip) {
    const v2 = Math.min(BH, v + strip);
    const p = (vv) => { const yy = (vv - BH / 2 - panY), y3 = yy * Math.cos(tilt), z3 = yy * Math.sin(tilt) + D; return [f * y3 / z3, f / z3]; };
    const [y1, s1] = p(v), [y2] = p(v2); if (s1 <= 0) continue;
    const w = BW * s1, x = (-BW / 2 - panX) * s1;
    X.drawImage(proBoard, 0, v * sc, BW * sc, (v2 - v) * sc, x, y1, w, y2 - y1 + 1);
  }
  X.restore();
}
function proWidgets(L, t) {
  X.fillStyle = '#c9c9cd'; X.fillRect(0, 0, 1080, 1920);
  const b = proWidgetBoard(L, t);
  if (t < 7.6) {
    // camera: start close on the clock, pull back and tilt across the board, then settle
    const a = PE.quint(pp(t, 0, 2.2)), c = PE.quint(pp(t, 2.2, 4.6)), d = PE.quint(pp(t, 4.6, 7.4));
    const zoom = lerp(lerp(lerp(2.6, 1.25, a), 1.05, c), .82, d);
    const tilt = lerp(lerp(.15, .55, a), lerp(.55, .3, c), c) * (1 - d) + d * .12;
    const rotZ = lerp(-.25, -.08, a) * (1 - d);
    const panX = lerp(lerp(30, -100, a), 300, c) * (1 - d) - 0 * d, panY = lerp(lerp(-790, -400, a), 500, c) * (1 - d);
    proPlane(b, 540, 960, zoom, tilt, rotZ, panX, panY);
    const sh = X.createLinearGradient(0, 0, 0, 600); sh.addColorStop(0, 'rgba(0,0,0,.25)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = sh; X.fillRect(0, 0, 1080, 600);
  } else {
    // end card: the brand on black
    const lt = t - 7.6, a = PE.expo(pp(lt, 0, .6));
    X.fillStyle = '#000'; X.fillRect(0, 0, 1080, 1920);
    X.globalAlpha = a; X.textAlign = 'center'; X.textBaseline = 'middle'; pFit(L.brand || 'Umacut', 150, PF.tight, 900, 900); pTrack(-4);
    X.fillStyle = '#fff'; X.fillText(L.brand || 'Umacut', 540, 960 + (1 - a) * 30); pTrack(0); X.globalAlpha = 1;
  }
  pVignette(.35);
}

/* ---------- the layer: picks the design, keeps its timing in step with the editor ---------- */
const PRO_DRAW = { cine: proCine, card: proCard, editorial: proEditorial, neon: proNeon, voxel: proVoxel, widgets: proWidgets };
function drawPro(L, o, lt, src) {
  // skip: a design whose first part was split off into separate pieces starts later in its own story
  const t = Math.max(0, lt / (S.k || 1)) * (L.speed || 1) + (L.skip || 0);
  X.save(); X.translate(-W / 2, -H / 2); X.scale(W / 1080, H / 1920);
  X.textAlign = 'left'; X.textBaseline = 'alphabetic';
  try { (PRO_DRAW[L.pro] || proCine)(L, t, src); } finally { pNoShadow(); if ('letterSpacing' in X) X.letterSpacing = '0px'; X.restore(); }
  return { hw: W / 2, hh: H / 2 };
}
/* what each design lets you change in the Edit sheet: [key, label, kind] (kind: line, lines, pairs, num, pic) */
const PRO_FIELDS = {
  cine: [['lines', 'Lines (small words | BIG WORD, one pair per line)', 'pairs'], ['bg', 'Giant word in the back', 'line'], ['img', 'Your photo', 'pic']],
  card: [['name', 'Name on the card', 'line'], ['tag', 'Small tag', 'line'], ['items', 'List (one per line)', 'lines'], ['lines', 'Lines after (small | BIG, one pair per line)', 'pairs'], ['img', 'Your photo', 'pic']],
  editorial: [['title1', 'Title, first line', 'line'], ['title2', 'Title, second line', 'line'], ['line1', 'Line under the cards', 'line'], ['secs', 'Timer seconds', 'num'], ['label2', 'Label under the people', 'line'], ['statLabel', 'Number card title', 'line'], ['from', 'Number starts at (%)', 'num'], ['to', 'Number ends at (%)', 'num'], ['head', 'Big headline', 'line'], ['left', 'Left card word', 'line'], ['right', 'Right card word', 'line']],
  neon: [['top', 'Top line', 'line'], ['items', 'Card titles (up to 9, one per line)', 'lines'], ['brand', 'Brand name', 'line'], ['by', 'Under the brand', 'line'], ['code', 'Code card text', 'lines'], ['mid', 'Line under the code', 'line'], ['end1', 'Last title, line 1', 'line'], ['end2', 'Last title, line 2', 'line']],
  voxel: [['prompt', 'Prompt words', 'line'], ['count', 'Big number', 'num'], ['unit', 'After the number (k, %, M)', 'line'], ['under', 'Under the number', 'line'], ['title', 'Last title', 'line'], ['sub', 'Under the title', 'line']],
  widgets: [['battery', 'Battery %', 'num'], ['contact', 'Caller name', 'line'], ['time', 'Call time', 'line'], ['from', 'Flight from', 'line'], ['to', 'Flight to', 'line'], ['car', 'Charging card title', 'line'], ['brand', 'Brand at the end', 'line']]
};
