/* Umacut "Pro motion" templates, fourth set (Dec 22): ten eye-catchers, each one unlike the others.
   Liquid chrome, aurora glass, hyperspace, kaleidoscope, hologram, laser countdown, slice reveal,
   ink bloom, synthwave sunset and particle words. Umacut's own designs: no real people, brands or clubs.
   Same rules as motion-pro.js: one full-screen layer (kind 'pro'), drawn in a 1080 x 1920 design space,
   every word editable from the Edit sheet. Uses the shared globals X, W, H, U, S, rnd and the kit from
   motion-pro.js (pRR, pFont, pTrack, pTW, pFit, pShadow, pNoShadow, pGrain, pVignette, pSrc, pCover,
   pOff, pLines, pPair, PF, PE, pp) and p2Vid from motion-pro2.js. */

const Q4 = { anton: 'Anton, Impact, sans-serif', play: '"Playfair Display", Georgia, serif' };
// the item of a list that is on screen at time t, when each one gets `per` seconds; with its own local time
function q4At(list, t, per, t0 = 0) { const n = Math.max(1, list.length), k = Math.max(0, t - t0), i = Math.floor(k / per); return { i: i % n, lt: k - i * per, last: i >= n - 1, raw: i }; }
function q4Hex(h, a) { const n = parseInt(String(h || '#fff').replace('#', '').padEnd(6, '0').slice(0, 6), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function q4Hsl(hue, s = 90, l = 60, a = 1) { return `hsla(${((hue % 360) + 360) % 360},${s}%,${l}%,${a})`; }
// a word drawn three times in red, green and blue slightly apart (a split-colour lens look)
function q4Split(s, x, y, d, col) {
  const op = X.globalCompositeOperation; X.globalCompositeOperation = 'lighter';
  X.fillStyle = 'rgba(255,40,80,.9)'; X.fillText(s, x - d, y); X.fillStyle = 'rgba(40,255,200,.85)'; X.fillText(s, x + d, y);
  X.globalCompositeOperation = op; X.fillStyle = col; X.fillText(s, x, y);
}

/* ================= 1. Liquid chrome: shiny metal words over moving liquid colour ================= */
function proChrome(L, t) {
  const acc = L.accent || '#7c5cff';
  X.fillStyle = '#05050a'; X.fillRect(0, 0, 1080, 1920);
  // liquid colour blobs that drift and melt into each other
  X.save(); X.globalCompositeOperation = 'lighter';
  const cols = [acc, '#00e5ff', '#ff3da6', '#ffb800'];
  for (let i = 0; i < 6; i++) {
    const a = t * (.35 + i * .07) + i * 1.7, x = 540 + Math.sin(a) * 380 + Math.cos(a * .6 + i) * 120, y = 960 + Math.cos(a * .8 + i * 2) * 640, r = 380 + Math.sin(a * 1.3) * 90;
    const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, q4Hex(cols[i % 4], .55)); g.addColorStop(1, q4Hex(cols[i % 4], 0));
    X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2);
  }
  X.restore();
  const pairs = pLines(L).map(pPair), per = 2.3, { i, lt } = q4At(pairs, t, per), [small, big] = pairs[i] || ['', ''];
  const word = String(big || '').toUpperCase(), size = pFit(word, 330, Q4.anton, '', 960);
  X.textAlign = 'center'; X.textBaseline = 'alphabetic';
  // letters fall in one after another, then the word melts away upwards
  const out = pp(lt, per - .35, per), chars = [...word]; let tw = 0; pFont(size, Q4.anton); const ws = chars.map(c => pTW(c)); tw = ws.reduce((a, b) => a + b, 0);
  const metal = (y0) => { const g = X.createLinearGradient(0, y0 - size * .82, 0, y0 + size * .05), s0 = (t * .45) % 1;
    g.addColorStop(0, '#ffffff'); g.addColorStop(.32, '#b9c0cc'); g.addColorStop(.48, '#3a3f4a'); g.addColorStop(.52, '#111318'); g.addColorStop(.7, '#d8dde6'); g.addColorStop(1, '#6d7480');
    return [g, s0]; };
  const y0 = 1080;
  let x = 540 - tw / 2;
  chars.forEach((c, k) => {
    const a = PE.spring(pp(lt, k * .05, k * .05 + .5)), dy = (1 - a) * -420 - out * 260, sy = 1 + out * .6, al = Math.min(1, pp(lt, k * .05, k * .05 + .12)) * (1 - out);
    X.save(); X.globalAlpha = al; X.translate(x + ws[k] / 2, y0 + dy); X.scale(1 / Math.sqrt(sy), sy);
    const [g] = metal(0); X.fillStyle = g; pShadow('rgba(0,0,0,.6)', 30, 18); X.fillText(c, 0, 0); pNoShadow();
    { const lx = -300 + ((t * .55) % 1.4) * 1700 - (x + ws[k] / 2), sg = X.createLinearGradient(lx - 140, 0, lx + 140, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.75)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = sg; X.fillText(c, 0, 0); X.restore(); }
    X.lineWidth = 3; X.strokeStyle = 'rgba(255,255,255,.55)'; X.strokeText(c, 0, 0);
    // reflection under the word
    X.save(); X.scale(1, -.45); X.globalAlpha = al * .22; X.fillStyle = g; X.fillText(c, 0, -size * .12); X.restore();
    X.restore(); x += ws[k];
  });
  if (small) { X.globalAlpha = pp(lt, .15, .5) * (1 - out); pFont(46, PF.sans, 500); pTrack(14); X.fillStyle = 'rgba(255,255,255,.85)'; X.fillText(small.toUpperCase(), 540, y0 - size - 60); pTrack(0); X.globalAlpha = 1; }
  pGrain(.05); pVignette(.5);
}

/* ================= 2. Aurora glass: northern lights behind a frosted glass card ================= */
function proAurora(L, t, src) {
  const acc = L.accent || '#3cffb4';
  const sky = X.createLinearGradient(0, 0, 0, 1920); sky.addColorStop(0, '#020617'); sky.addColorStop(.6, '#071a2c'); sky.addColorStop(1, '#03070f');
  X.fillStyle = sky; X.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 90; i++) { const tw = .4 + .6 * Math.abs(Math.sin(t * 1.5 + i)); X.fillStyle = `rgba(255,255,255,${.5 * tw})`; X.fillRect(rnd(i) * 1080, rnd(i + 40) * 1100, 2.4, 2.4); }
  // ribbons of light that wave slowly
  { const off = pOff('q4aur', 180, 320), ox = off.getContext('2d'); ox.globalCompositeOperation = 'source-over'; ox.clearRect(0, 0, 180, 320); ox.globalCompositeOperation = 'lighter';
    const rib = [[acc, 380, 0], ['#7c3aed', 560, 1.7], ['#22d3ee', 760, 3.1]];
    rib.forEach(([c, yb, ph]) => {
      for (let x = 0; x <= 1080; x += 6) {
        const w = Math.sin(x * .006 + t * .7 + ph) * 90 + Math.sin(x * .013 - t * .4 + ph) * 40, y = yb + w, h = 300 + Math.sin(x * .01 + t + ph) * 90, sh = .75 + .25 * Math.sin(x * .05 + t * 2 + ph);
        const g = ox.createLinearGradient(0, (y - h) / 6, 0, y / 6); g.addColorStop(0, q4Hex(c, 0)); g.addColorStop(.8, q4Hex(c, .55 * sh)); g.addColorStop(1, q4Hex(c, 0));
        ox.fillStyle = g; ox.fillRect(x / 6, (y - h) / 6, 1.4, h / 6);
      }
    });
    X.save(); X.globalCompositeOperation = 'lighter'; X.imageSmoothingEnabled = true; X.drawImage(off, 0, 0, 1080, 1920); X.restore(); }
  // the glass card with your video in it
  const a = PE.out(pp(t, .2, 1.2)), cw = 760, ch = 940, cx = 540 - cw / 2, cy = 520 + (1 - a) * 160;
  X.save(); X.globalAlpha = a;
  pShadow('rgba(0,0,0,.5)', 60, 30); X.fillStyle = 'rgba(255,255,255,.08)'; pRR(cx, cy, cw, ch, 56); X.fill(); pNoShadow();
  const bd = X.createLinearGradient(cx, cy, cx + cw, cy + ch); bd.addColorStop(0, 'rgba(255,255,255,.7)'); bd.addColorStop(.5, 'rgba(255,255,255,.08)'); bd.addColorStop(1, q4Hex(acc, .6));
  X.strokeStyle = bd; X.lineWidth = 3; pRR(cx, cy, cw, ch, 56); X.stroke();
  p2Vid(L, src, cx + 28, cy + 28, cw - 56, ch - 250, 36, { ph1: '#16324a', ph2: '#071019', z: 1 + t * .01 });
  pFont(34, PF.sans, 500); pTrack(10); X.fillStyle = q4Hex(acc, .95); X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(String(L.tag || '').toUpperCase(), cx + 44, cy + ch - 170); pTrack(0);
  X.fillStyle = '#fff'; pFit(L.title || '', 92, PF.serif, '', cw - 88, true); X.fillText(L.title || '', cx + 44, cy + ch - 92);
  X.restore();
  // captions that drift in word by word under the card
  const caps = pLines(L), per = 2.4, k = q4At(caps, t, per, 1.4); if (t > 1.4 && caps.length) {
    const words = String(caps[k.i]).split(/\s+/); pFont(64, PF.tight, 800); X.textAlign = 'left'; X.textBaseline = 'middle';
    const ws = words.map(w => pTW(w + ' ')), tot = ws.reduce((p, q) => p + q, 0); let x = 540 - tot / 2;
    words.forEach((w, j) => { const e = PE.out(pp(k.lt, j * .12, j * .12 + .4)), o = 1 - pp(k.lt, per - .3, per); X.globalAlpha = e * o; X.fillStyle = j === words.length - 1 ? acc : '#fff';
      X.fillText(w, x, 1620 + (1 - e) * 40); x += ws[j]; });
    X.globalAlpha = 1;
  }
  pVignette(.4);
}

/* ================= 3. Hyperspace: stars stretch into lines, then the words fly out at you ================= */
function proWarp(L, t) {
  const acc = L.accent || '#5ee7ff';
  X.fillStyle = '#000003'; X.fillRect(0, 0, 1080, 1920);
  const sp = Math.min(1, t / 1.8), boost = PE.inn(sp) * 18 + .6, cx = 540, cy = 900;
  X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const ang = rnd(i) * Math.PI * 2, base = rnd(i + 300), z = ((base + t * .22 * boost * .2) % 1), r0 = Math.pow(z, 2.2) * 1400, r1 = r0 + 8 + z * 60 * boost;
    const c = i % 5 === 0 ? acc : i % 7 === 0 ? '#ff4fd8' : '#ffffff';
    X.strokeStyle = q4Hex(c, Math.min(1, z * 1.4)); X.lineWidth = 1 + z * 5;
    X.beginPath(); X.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); X.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); X.stroke();
  }
  X.restore();
  // flash when the jump happens
  const fl = pp(t, 1.7, 1.85) * (1 - pp(t, 1.85, 2.3)); if (fl > 0) { X.fillStyle = `rgba(255,255,255,${fl * .9})`; X.fillRect(0, 0, 1080, 1920); }
  const words = pLines(L), per = 1.5, k = q4At(words, t, per, 2);
  if (t > 2) {
    const fin = k.raw >= words.length;
    const w = fin ? String(L.end || words[words.length - 1] || '') : String(words[k.i] || ''), e = PE.expo(pp(k.lt, 0, .45)), leave = fin ? 0 : pp(k.lt, per - .3, per);
    const z = .2 + e * .8 + leave * 2.4, al = Math.min(1, e * 1.5) * (1 - leave);
    X.save(); X.translate(cx, cy); X.scale(z, z); X.globalAlpha = al; X.textAlign = 'center'; X.textBaseline = 'middle';
    const s = pFit(w.toUpperCase(), 250, PF.tight, 900, 980, true); pTrack(-6);
    pShadow(q4Hex(acc, .9), 60, 0); q4Split(w.toUpperCase(), 0, 0, 6 + leave * 30, '#ffffff'); pNoShadow(); pTrack(0);
    if (fin && L.sub) { pFont(48, PF.sans, 500); pTrack(16); X.fillStyle = acc; X.fillText(String(L.sub).toUpperCase(), 0, s * .75); pTrack(0); }
    X.restore();
  }
  pVignette(.55);
}

/* ================= 4. Kaleidoscope burst: mirrored colour shapes spin around one bold word ================= */
function proKaleido(L, t) {
  const acc = L.accent || '#ff3d6e';
  X.fillStyle = '#0b0612'; X.fillRect(0, 0, 1080, 1920);
  const cx = 540, cy = 960, N = 12, R = 1150, hue = t * 40;
  { const gl = X.createRadialGradient(cx, cy, 0, cx, cy, 900); gl.addColorStop(0, q4Hsl(hue + 180, 80, 30, .9)); gl.addColorStop(1, 'rgba(11,6,18,0)'); X.fillStyle = gl; X.fillRect(0, 0, 1080, 1920); }
  for (let s = 0; s < N; s++) {
    X.save(); X.translate(cx, cy); X.rotate(s * Math.PI * 2 / N + t * .18); if (s % 2) X.scale(1, -1);
    X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, R, -Math.PI / N, Math.PI / N); X.closePath(); X.clip();
    for (let i = 0; i < 14; i++) {
      const d = ((i * 92 + t * 160) % 1290), a = Math.sin(t * 1.3 + i) * .25, sz = 40 + (i % 3) * 30 + d * .06;
      X.save(); X.translate(d, Math.sin(t + i) * d * .12); X.rotate(a + t * (i % 2 ? 1 : -1));
      X.fillStyle = q4Hsl(hue + i * 37, 85, 58, .85);
      if (i % 3 === 0) { X.beginPath(); X.arc(0, 0, sz, 0, Math.PI * 2); X.fill(); }
      else if (i % 3 === 1) { X.beginPath(); X.moveTo(0, -sz); X.lineTo(sz * .9, sz * .7); X.lineTo(-sz * .9, sz * .7); X.closePath(); X.fill(); }
      else { X.strokeStyle = q4Hsl(hue + i * 37 + 120, 90, 70, .9); X.lineWidth = 10; X.strokeRect(-sz * .7, -sz * .7, sz * 1.4, sz * 1.4); }
      X.restore();
    }
    X.restore();
  }
  // the centre: a dark disc that pulses on the beat with the word in it
  const words = pLines(L), per = 1.6, k = q4At(words, t, per), beat = Math.pow(1 - ((t * 2) % 1), 3);
  const rr = 330 + beat * 26;
  X.save(); pShadow('rgba(0,0,0,.7)', 50, 0); X.fillStyle = '#0b0612'; X.beginPath(); X.arc(cx, cy, rr, 0, Math.PI * 2); X.fill(); pNoShadow();
  X.lineWidth = 12; X.strokeStyle = acc; X.stroke(); X.lineWidth = 4; X.strokeStyle = 'rgba(255,255,255,.8)'; X.beginPath(); X.arc(cx, cy, rr - 26, 0, Math.PI * 2); X.stroke();
  const e = PE.spring(pp(k.lt, 0, .5)), w = String(words[k.i] || '').toUpperCase();
  X.translate(cx, cy); X.scale(e, e); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#fff'; pFit(w, 170, Q4.anton, '', 520); X.fillText(w, 0, 8);
  X.restore();
  if (L.top) { pFont(52, PF.tight, 900); pTrack(8); X.textAlign = 'center'; X.fillStyle = '#fff'; pShadow('rgba(0,0,0,.8)', 20, 4); X.fillText(String(L.top).toUpperCase(), 540, 300); pNoShadow(); pTrack(0); }
  pVignette(.45);
}

/* ================= 5. Hologram: a turning wireframe globe, scan lines and typed data ================= */
function proHolo(L, t) {
  const acc = L.accent || '#38e8ff';
  const bg = X.createRadialGradient(540, 820, 50, 540, 900, 1300); bg.addColorStop(0, '#062033'); bg.addColorStop(1, '#010409'); X.fillStyle = bg; X.fillRect(0, 0, 1080, 1920);
  // floor grid in depth
  X.save(); X.strokeStyle = q4Hex(acc, .25); X.lineWidth = 2;
  for (let i = -12; i <= 12; i++) { X.beginPath(); X.moveTo(540 + i * 40, 1260); X.lineTo(540 + i * 260, 1920); X.stroke(); }
  for (let j = 0; j < 12; j++) { const z = ((j + t * 1.2) % 12) / 12, y = 1260 + Math.pow(z, 2) * 660; X.globalAlpha = z; X.beginPath(); X.moveTo(0, y); X.lineTo(1080, y); X.stroke(); }
  X.restore();
  // the globe
  const cx = 540, cy = 800, R = 300 * PE.out(pp(t, 0, .9)), rot = t * .6, fl = .85 + .15 * Math.sin(t * 37) * Math.sin(t * 11);
  X.save(); X.globalAlpha = fl; X.strokeStyle = acc; X.lineWidth = 2.5; pShadow(q4Hex(acc, .9), 18, 0);
  for (let lo = 0; lo < 12; lo++) { X.beginPath(); for (let k = 0; k <= 40; k++) { const la = -Math.PI / 2 + k / 40 * Math.PI, ln = lo / 12 * Math.PI * 2 + rot, x = Math.cos(la) * Math.sin(ln), z = Math.cos(la) * Math.cos(ln); const px = cx + x * R, py = cy + Math.sin(la) * R; X.globalAlpha = fl * (z > 0 ? 1 : .25); k ? X.lineTo(px, py) : X.moveTo(px, py); } X.stroke(); }
  for (let la = -2; la <= 2; la++) { const a = la * Math.PI / 6, r = Math.cos(a) * R; X.globalAlpha = fl * .8; X.beginPath(); X.ellipse(cx, cy + Math.sin(a) * R, r, r * .18, 0, 0, Math.PI * 2); X.stroke(); }
  pNoShadow(); X.globalAlpha = 1;
  // orbit with a dot
  X.strokeStyle = q4Hex(acc, .5); X.beginPath(); X.ellipse(cx, cy, R * 1.45, R * .38, -.3, 0, Math.PI * 2); X.stroke();
  const oa = t * 1.4; X.fillStyle = '#fff'; X.beginPath(); X.arc(cx + Math.cos(oa) * R * 1.45 * Math.cos(-.3) - Math.sin(oa) * R * .38 * Math.sin(-.3), cy + Math.cos(oa) * R * 1.45 * Math.sin(-.3) + Math.sin(oa) * R * .38 * Math.cos(-.3), 9, 0, Math.PI * 2); X.fill();
  X.restore();
  // corner brackets
  X.strokeStyle = q4Hex(acc, .8); X.lineWidth = 5; [[70, 180, 1, 1], [1010, 180, -1, 1], [70, 1800, 1, -1], [1010, 1800, -1, -1]].forEach(([x, y, sx, sy]) => { X.beginPath(); X.moveTo(x, y + sy * 70); X.lineTo(x, y); X.lineTo(x + sx * 70, y); X.stroke(); });
  // title typed in, with a split-colour flicker
  const title = String(L.title || '').toUpperCase(), n = Math.floor(pp(t, .6, 1.8) * title.length);
  X.textAlign = 'center'; X.textBaseline = 'middle'; pFit(title, 110, PF.mono, 700, 960); q4Split(title.slice(0, n) + (n < title.length && Math.floor(t * 6) % 2 ? '_' : ''), 540, 1270, 4 + (Math.sin(t * 23) > .9 ? 14 : 0), '#e8fdff');
  // data rows count in one by one
  const rows = pLines(L); pFont(38, PF.mono, 600); X.textAlign = 'left';
  rows.slice(0, 5).forEach((r, i) => { const a = pp(t, 2 + i * .5, 2.3 + i * .5); if (!a) return; const [k2, v] = pPair(r); X.globalAlpha = a; X.fillStyle = q4Hex(acc, .9); X.fillText('> ' + (k2 || r), 120, 1460 + i * 70); X.textAlign = 'right'; X.fillStyle = '#fff'; X.fillText(v, 960, 1460 + i * 70); X.textAlign = 'left'; });
  X.globalAlpha = 1;
  if (L.tag) { pFont(30, PF.mono, 600); pTrack(6); X.fillStyle = q4Hex(acc, .8); X.textAlign = 'left'; X.fillText('● ' + String(L.tag).toUpperCase(), 120, 230); pTrack(0); }
  // scan lines
  X.fillStyle = 'rgba(0,0,0,.18)'; for (let y = (t * 60) % 6; y < 1920; y += 6) X.fillRect(0, y, 1080, 2);
  pVignette(.55);
}

/* ================= 6. Laser countdown: beams sweep, big numbers slam in, then your title bursts out ================= */
function proLaser(L, t) {
  const acc = L.accent || '#ff2bd6', from = Math.max(1, Math.min(9, Math.round(+L.from || 3)));
  X.fillStyle = '#030208'; X.fillRect(0, 0, 1080, 1920);
  // haze
  const hz = X.createLinearGradient(0, 900, 0, 1920); hz.addColorStop(0, 'rgba(120,60,255,0)'); hz.addColorStop(1, 'rgba(120,60,255,.25)'); X.fillStyle = hz; X.fillRect(0, 900, 1080, 1020);
  // beams from the two bottom corners
  X.save(); X.globalCompositeOperation = 'lighter';
  [[0, 1920, acc, 0], [1080, 1920, '#22e6ff', 1.6], [540, 1960, '#ffe14d', 3.1]].forEach(([bx, by, c, ph]) => {
    for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + Math.sin(t * 1.3 + ph + k * .5) * .7, len = 2300;
      const g = X.createLinearGradient(bx, by, bx + Math.cos(a) * len, by + Math.sin(a) * len); g.addColorStop(0, q4Hex(c, .9)); g.addColorStop(1, q4Hex(c, 0));
      X.strokeStyle = g; X.lineWidth = 7; X.beginPath(); X.moveTo(bx, by); X.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len); X.stroke();
      X.lineWidth = 26; X.globalAlpha = .18; X.stroke(); X.globalAlpha = 1; }
  });
  X.restore();
  const per = .9, tEnd = from * per;
  if (t < tEnd) {
    const k = Math.floor(t / per), lt = t - k * per, num = String(from - k), e = PE.out(pp(lt, 0, .25)), z = 2.4 - 1.4 * e;
    // shock rings
    X.save(); X.strokeStyle = q4Hex(acc, 1 - pp(lt, 0, .7)); X.lineWidth = 10; X.beginPath(); X.arc(540, 960, 120 + pp(lt, 0, .7) * 700, 0, Math.PI * 2); X.stroke(); X.restore();
    X.save(); X.translate(540, 960); X.scale(z, z); X.globalAlpha = e * (1 - pp(lt, per - .15, per)); X.textAlign = 'center'; X.textBaseline = 'middle';
    pFont(620, Q4.anton); X.lineWidth = 14; X.strokeStyle = '#fff'; pShadow(q4Hex(acc, 1), 70, 0); X.strokeText(num, 0, 30); pNoShadow(); X.restore();
  } else {
    const lt = t - tEnd, e = PE.spring(pp(lt, 0, .7));
    // sparks fly out
    X.save(); X.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 140; i++) { const a = rnd(i) * Math.PI * 2, sp = 300 + rnd(i + 9) * 1100, d = sp * PE.out(pp(lt, 0, 1.6)), al = 1 - pp(lt, .3, 1.8);
      X.fillStyle = i % 3 ? q4Hex(acc, al) : `rgba(255,255,255,${al})`; X.fillRect(540 + Math.cos(a) * d, 960 + Math.sin(a) * d * .9, 6, 6); }
    X.restore();
    X.save(); X.translate(540, 920); X.scale(e, e); X.textAlign = 'center'; X.textBaseline = 'middle';
    const title = String(L.title || '').toUpperCase(); pFit(title, 200, Q4.anton, '', 980); pShadow(q4Hex(acc, 1), 60, 0); X.fillStyle = '#fff'; X.fillText(title, 0, 0); pNoShadow();
    X.restore();
    if (L.sub) { const a = pp(lt, .5, 1); X.globalAlpha = a; pFont(54, PF.sans, 800); pTrack(18); X.textAlign = 'center'; X.fillStyle = acc; X.fillText(String(L.sub).toUpperCase(), 540, 1110 + (1 - a) * 30); pTrack(0); X.globalAlpha = 1; }
  }
  pVignette(.5);
}

/* ================= 7. Slice reveal: your video comes in as sliding strips, under huge stacked words ================= */
function proSlices(L, t, src) {
  const acc = L.accent || '#ffd400';
  X.fillStyle = '#0a0a0a'; X.fillRect(0, 0, 1080, 1920);
  const pairs = pLines(L).map(pPair), per = 2.6, k = q4At(pairs, t, per), n = 7, sw = 1080 / n;
  const img = pSrc(L, src), lt = k.lt;
  for (let i = 0; i < n; i++) {
    const inn = PE.expo(pp(lt, i * .05, i * .05 + .55)), out = PE.inn(pp(lt, per - .4 + i * .02, per)), dir = i % 2 ? 1 : -1, dy = (1 - inn) * 1920 * dir + out * 1920 * -dir;
    X.save(); X.beginPath(); X.rect(i * sw - .5, 0, sw + 1, 1920); X.clip(); X.translate(0, dy);
    if (img) { pCover(img, 0, 0, 1080, 1920, 1.06 + lt * .02, .35); X.fillStyle = 'rgba(0,0,0,.25)'; X.fillRect(0, 0, 1080, 1920); }
    else { const g = X.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, q4Hsl(200 + k.i * 50, 70, 35)); g.addColorStop(1, q4Hsl(260 + k.i * 50, 70, 12)); X.fillStyle = g; X.fillRect(0, 0, 1080, 1920); pSilhouette(540, 1924, 1.6, 'rgba(0,0,0,.45)'); }
    X.restore();
  }
  // a bright bar sweeps in, then the stacked words
  const [small, big] = pairs[k.i] || ['', ''], bar = PE.expo(pp(lt, .35, .8)), gone = pp(lt, per - .4, per - .1);
  X.save(); X.fillStyle = acc; X.fillRect(0, 1125, 1080 * bar * (1 - gone), 18); X.restore();
  const word = String(big || '').toUpperCase(), parts = word.split(/\s+/).slice(0, 3);
  X.textAlign = 'left'; X.textBaseline = 'alphabetic';
  parts.forEach((p, j) => {
    const e = PE.expo(pp(lt, .45 + j * .1, .95 + j * .1)), size = pFit(p, 230, PF.tight, 900, 960, true), y = 1360 + j * size * .92;
    X.save(); X.beginPath(); X.rect(0, y - size * .95, 1080, size * 1.05); X.clip(); const yy = y + (1 - e) * size + gone * -size;
    X.lineWidth = 4; X.strokeStyle = acc; X.strokeText(p, 66 + 10, yy + 10); X.fillStyle = '#fff'; pShadow('rgba(0,0,0,.5)', 30, 10); X.fillText(p, 60, yy); pNoShadow(); X.restore();
  });
  if (small) { const a = pp(lt, .4, .7) * (1 - gone); X.globalAlpha = a; p2Pill(small.toUpperCase(), 60, 1060, 40, acc, '#111', { align: 'left', wt: 800 }); X.globalAlpha = 1; }
  pGrain(.06);
}

/* ================= 8. Ink bloom: ink spreads through paper and the words appear inside it ================= */
function proInk(L, t) {
  const acc = L.accent || '#1d3f8f';
  X.fillStyle = '#f4efe6'; X.fillRect(0, 0, 1080, 1920);
  const words = pLines(L), per = 2.8, k = q4At(words, t, per), lt = k.lt;
  // the ink: overlapping soft circles that grow with a wobbly edge
  const off = pOff('q4ink', 135, 240), ox = off.getContext('2d'); ox.clearRect(0, 0, 135, 240);
  const bloom = (cx, cy, r, seed, col, a) => { if (r <= 1 || a <= 0) return;
    ox.save(); ox.fillStyle = col;
    for (let i = 0; i < 40; i++) { const ang = rnd(seed + i) * Math.PI * 2, d = r * .7 * Math.sqrt(rnd(seed + i + 50)), rr = r * (.18 + rnd(seed + i + 90) * .38);
      ox.globalAlpha = a * .3; ox.beginPath(); ox.arc((cx + Math.cos(ang) * d) / 8, (cy + Math.sin(ang) * d) / 8, rr / 8, 0, Math.PI * 2); ox.fill(); }
    // thin tendrils that reach out from the edge
    ox.globalAlpha = a * .5; ox.strokeStyle = col; ox.lineWidth = .6;
    for (let i = 0; i < 10; i++) { const ang = rnd(seed + i + 300) * Math.PI * 2, r0 = r * .6, r1 = r * (.95 + rnd(seed + i + 330) * .35); ox.beginPath(); ox.moveTo((cx + Math.cos(ang) * r0) / 8, (cy + Math.sin(ang) * r0) / 8);
      ox.quadraticCurveTo((cx + Math.cos(ang + .25) * r1 * .9) / 8, (cy + Math.sin(ang + .25) * r1 * .9) / 8, (cx + Math.cos(ang + .1) * r1) / 8, (cy + Math.sin(ang + .1) * r1) / 8); ox.stroke(); }
    ox.restore(); };
  const grow = PE.out(pp(lt, 0, 1.6)), fade = pp(lt, per - .5, per);
  const sd = k.raw * 131 + 7, cx = 540 + (rnd(sd) - .5) * 160, cy = 940 + (rnd(sd + 3) - .5) * 200;
  bloom(cx, cy, 640 * grow, sd, acc, 1 - fade);
  bloom(cx + 180, cy - 240, 260 * PE.out(pp(lt, .3, 1.4)), sd + 200, q4Hex(acc, 1), .8 * (1 - fade));
  bloom(cx - 220, cy + 260, 200 * PE.out(pp(lt, .5, 1.6)), sd + 400, '#c2410c', .55 * (1 - fade));
  X.save(); X.imageSmoothingEnabled = true; X.globalCompositeOperation = 'multiply'; X.drawImage(off, 0, 0, 1080, 1920); X.restore();
  // the words, light on the ink
  const w = String(words[k.i] || ''), a = pp(lt, .5, 1.2) * (1 - fade);
  X.save(); X.globalAlpha = a; X.textAlign = 'center'; X.textBaseline = 'middle';
  const lines = w.split(/\s*\/\s*|\s{2,}/); const size = Math.min(...lines.map(s => pFit(s, 150, PF.serif, '', 900, true)));
  pFont(size, PF.serif, '', true); X.fillStyle = '#fffaf0';
  lines.forEach((s, j) => X.fillText(s, 540, cy + (j - (lines.length - 1) / 2) * size * 1.05 + (1 - a) * 20));
  X.restore();
  if (L.sign) { pFont(40, PF.serif, '', true); X.textAlign = 'center'; X.fillStyle = q4Hex('#2b2118', .75); X.fillText('— ' + L.sign, 540, 1700); }
  // paper fibres
  X.save(); X.globalAlpha = .06; X.fillStyle = '#5a4a3a'; for (let i = 0; i < 400; i++) X.fillRect(rnd(i) * 1080, rnd(i + 7) * 1920, 1 + rnd(i + 3) * 3, 1); X.restore();
}

/* ================= 9. Synthwave sunset: a striped sun, moving grid and chrome title ================= */
function proSynth(L, t) {
  const acc = L.accent || '#ff3da6';
  const sky = X.createLinearGradient(0, 0, 0, 1150); sky.addColorStop(0, '#120327'); sky.addColorStop(.55, '#5a0f6b'); sky.addColorStop(1, '#ff6a3d'); X.fillStyle = sky; X.fillRect(0, 0, 1080, 1150);
  for (let i = 0; i < 60; i++) { X.fillStyle = `rgba(255,255,255,${.3 + .5 * rnd(i + 3)})`; X.fillRect(rnd(i) * 1080, rnd(i + 11) * 600, 2.5, 2.5); }
  // the sun with gaps that slide down
  const sy = 860, sr = 330 * PE.out(pp(t, 0, 1.2));
  X.save(); X.beginPath(); X.arc(540, sy, sr, 0, Math.PI * 2); X.clip();
  const sg = X.createLinearGradient(0, sy - sr, 0, sy + sr); sg.addColorStop(0, '#ffe14d'); sg.addColorStop(.6, '#ff7a3d'); sg.addColorStop(1, acc); X.fillStyle = sg; X.fillRect(540 - sr, sy - sr, sr * 2, sr * 2);
  X.fillStyle = '#5a0f6b'; for (let i = 0; i < 8; i++) { const y = sy + ((i * 44 + t * 30) % 352) - 20, h = 4 + ((y - sy) / sr) * 22; if (y > sy - 20) X.fillRect(540 - sr, y, sr * 2, Math.max(0, h)); }
  X.restore();
  // mountains
  X.fillStyle = '#1a0630'; X.beginPath(); X.moveTo(0, 1150); [[0, 980], [140, 900], [260, 1010], [400, 940], [520, 1060], [700, 920], [860, 1000], [960, 930], [1080, 990]].forEach(([x, y]) => X.lineTo(x, y)); X.lineTo(1080, 1150); X.fill();
  // the grid floor
  X.fillStyle = '#0b0218'; X.fillRect(0, 1150, 1080, 770);
  X.save(); X.strokeStyle = acc; X.lineWidth = 3; pShadow(q4Hex(acc, .9), 14, 0);
  for (let i = -16; i <= 16; i++) { X.beginPath(); X.moveTo(540 + i * 30, 1150); X.lineTo(540 + i * 300, 1920); X.stroke(); }
  for (let j = 0; j < 14; j++) { const z = ((j + t * 2) % 14) / 14, y = 1150 + Math.pow(z, 2.2) * 770; X.globalAlpha = Math.min(1, z * 2); X.beginPath(); X.moveTo(0, y); X.lineTo(1080, y); X.stroke(); }
  pNoShadow(); X.restore();
  // chrome title, then a neon line under it
  const e = PE.spring(pp(t, .6, 1.4)), title = String(L.title || '').toUpperCase();
  X.save(); X.translate(540, 470); X.scale(e, e); X.rotate(-.06); X.textAlign = 'center'; X.textBaseline = 'middle';
  const s = pFit(title, 190, PF.tight, 900, 980, true); const cg = X.createLinearGradient(0, -s * .5, 0, s * .5); cg.addColorStop(0, '#e0f7ff'); cg.addColorStop(.48, '#7dd3fc'); cg.addColorStop(.5, '#1e1b4b'); cg.addColorStop(.75, '#f0abfc'); cg.addColorStop(1, '#ffffff');
  X.lineWidth = 10; X.strokeStyle = '#1e0b3a'; X.strokeText(title, 8, 10); X.fillStyle = cg; X.fillText(title, 0, 0); X.lineWidth = 3; X.strokeStyle = '#fff'; X.strokeText(title, 0, 0);
  X.restore();
  if (L.sub) { const a = pp(t, 1.4, 2); X.globalAlpha = a; pFont(84, Q4.play, 900, true); X.textAlign = 'center'; pShadow(acc, 30, 0); X.fillStyle = '#fff'; X.fillText(String(L.sub), 560, 640); pNoShadow(); X.globalAlpha = 1; }
  // captions near the bottom
  const caps = pLines(L), k = q4At(caps, t, 2.2, 2.2); if (t > 2.2 && caps.length) { const a = pp(k.lt, 0, .3) * (1 - pp(k.lt, 1.9, 2.2)); X.globalAlpha = a; pFont(62, PF.tight, 900, true); X.textAlign = 'center'; X.fillStyle = '#fff'; pShadow(q4Hex(acc, 1), 24, 0); X.fillText(String(caps[k.i]).toUpperCase(), 540, 1640); pNoShadow(); X.globalAlpha = 1; }
  pGrain(.05);
}

/* ================= 10. Particle words: a swarm of light gathers into each word, then bursts ================= */
const Q4PTS = new Map();
function q4Points(word) {
  if (Q4PTS.has(word)) return Q4PTS.get(word);
  let ready = true; try { ready = document.fonts.check('900 100px "Inter Tight"'); if (!ready) document.fonts.load('900 100px "Inter Tight"'); } catch (e) { }
  const c = pOff('q4pts', 540, 960), x = c.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, 540, 960);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const lines = String(word).toUpperCase().split(/\s+/).slice(0, 3); let fs = 210; x.font = `900 ${fs}px "Inter Tight"`;
  const mw = Math.max(...lines.map(l => x.measureText(l).width)); if (mw > 510) { fs *= 510 / mw; x.font = `900 ${fs}px "Inter Tight"`; }
  lines.forEach((l, j) => x.fillText(l, 270, 480 + (j - (lines.length - 1) / 2) * fs * 1.05));
  const d = x.getImageData(0, 0, 540, 960).data, pts = [];
  for (let y = 0; y < 960; y += 3) for (let xx = 0; xx < 540; xx += 3) if (d[(y * 540 + xx) * 4 + 3] > 128) pts.push([xx * 2, y * 2]);
  if (!pts.length) pts.push([540, 960]);
  if (!ready) return pts;
  if (Q4PTS.size > 30) Q4PTS.delete(Q4PTS.keys().next().value);
  Q4PTS.set(word, pts); return pts;
}
function proParticles(L, t) {
  const acc = L.accent || '#8b5cf6';
  X.fillStyle = '#04030a'; X.fillRect(0, 0, 1080, 1920);
  const words = pLines(L), per = 2.6, k = q4At(words, t, per), lt = k.lt, pts = q4Points(String(words[k.i] || ' '));
  const N = 2200, gather = PE.out(pp(lt, 0, 1.0)), burst = PE.inn(pp(lt, per - .55, per));
  X.save(); X.globalCompositeOperation = 'lighter';
  for (let j = 0; j < N; j++) {
    const p = pts[Math.floor(j * pts.length / N) % pts.length], sd = k.raw * 977 + j;
    const sx = rnd(sd) * 1080, sy = rnd(sd + 1) * 1920, sw = (1 - gather) * Math.PI * (rnd(j) > .5 ? 1 : -1);
    const dx = p[0] - 540, dy = p[1] - 960, rx = 540 + dx * Math.cos(sw) - dy * Math.sin(sw), ry = 960 + dx * Math.sin(sw) + dy * Math.cos(sw);
    let x = sx + (rx - sx) * gather, y = sy + (ry - sy) * gather;
    const jit = 2 + Math.sin(t * 6 + j) * 2; x += Math.cos(j + t * 3) * jit; y += Math.sin(j * 1.3 + t * 3) * jit;
    if (burst > 0) { const a = rnd(j + 5) * Math.PI * 2, d = burst * (400 + rnd(j + 2) * 900); x += Math.cos(a) * d; y += Math.sin(a) * d; }
    const hue = 250 + (x / 1080) * 120 + t * 20, s = 3 + rnd(j + 4) * 3.2;
    X.fillStyle = q4Hsl(hue, 95, 68, .95 * (1 - burst * .6)); X.fillRect(x - s / 2, y - s / 2, s, s);
  }
  X.restore();
  const glow = X.createRadialGradient(540, 960, 0, 540, 960, 700); glow.addColorStop(0, q4Hex(acc, .18 * gather)); glow.addColorStop(1, q4Hex(acc, 0)); X.fillStyle = glow; X.fillRect(0, 0, 1080, 1920);
  if (L.top) { pFont(44, PF.sans, 500); pTrack(14); X.textAlign = 'center'; X.fillStyle = 'rgba(255,255,255,.75)'; X.fillText(String(L.top).toUpperCase(), 540, 360); pTrack(0); }
}

/* register this set with the editor */
Object.assign(PRO_DRAW, { chrome: proChrome, aurora: proAurora, warp: proWarp, kaleido: proKaleido, holo: proHolo, laser: proLaser, slices: proSlices, ink: proInk, synth: proSynth, particles: proParticles });
Object.assign(PRO_FIELDS, {
  chrome: [['lines', 'Words (small line | BIG WORD, one pair per line)', 'pairs']],
  aurora: [['tag', 'Small label on the card', 'line'], ['title', 'Title on the card', 'line'], ['lines', 'Captions (one per line, last word lights up)', 'lines'], ['img', 'Your photo or video', 'pic']],
  warp: [['lines', 'Words that fly at you (one per line)', 'lines'], ['end', 'Last big word', 'line'], ['sub', 'Under the last word', 'line']],
  kaleido: [['top', 'Line at the top', 'line'], ['lines', 'Words in the middle (one per line)', 'lines']],
  holo: [['tag', 'Small label', 'line'], ['title', 'Title that types in', 'line'], ['lines', 'Data rows (name | value, up to 5)', 'pairs']],
  laser: [['from', 'Count down from', 'num'], ['title', 'Title after the countdown', 'line'], ['sub', 'Under the title', 'line']],
  slices: [['lines', 'Chapters (small label | BIG WORDS, one per line)', 'pairs'], ['img', 'Your photo or video', 'pic']],
  ink: [['lines', 'Lines that bloom in (one per line, use / for a new line)', 'lines'], ['sign', 'Signed by', 'line']],
  synth: [['title', 'Chrome title', 'line'], ['sub', 'Neon line', 'line'], ['lines', 'Captions (one per line)', 'lines']],
  particles: [['top', 'Small line at the top', 'line'], ['lines', 'Words the light makes (one per line)', 'lines']]
});
