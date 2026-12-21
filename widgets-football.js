/* Umacut "Football": a football kit pack and player cards for Motion videos and the editor (Elements > Football).
   Ball, boot, trophy, medal, whistle, referee card, pitch, goal with net, team shirt in any colours, corner flag,
   captain armband, a running score bug, a player silhouette in kit and a player card.
   Every piece is Umacut's own drawing on the canvas, so it exports with the video and has no licence to track.
   No real clubs, leagues, players, badges or official kits: people type their own names and pick their own colours,
   and player pictures are their own photos (or a plain silhouette in the kit colours). Drawn around the piece's
   centre in a 1080-wide design space (P = U). */
/* global X, U, S, E, clamp, rr, cover, wgFont, wgLum, SANS, drawWidget, WG_GROUPS, WG_FIELDS */
const FB_DISP = '"Anton", Impact, sans-serif';
const fbw = o => Object.assign({ kind: 'wg', x: .5, y: .45, size: 1, at: .05, anim: 'none', loop: 'none' }, o);
const FB_PATS = [['plain', 'Plain'], ['stripes', 'Stripes'], ['hoops', 'Hoops'], ['halves', 'Halves'], ['sash', 'Sash'], ['sleeves', 'Sleeves']];
const WG_FOOTBALL = [
  ['Player card', () => fbw({ wg: 'fbplayer', text: 'YOUR NAME', num: '91', pos: 'ST', items: ['Pace | 92', 'Shooting | 90', 'Passing | 81', 'Dribbling | 88', 'Defending | 41', 'Strength | 84'], tone: 'gold', fill: '#c8102e', color: '#ffffff', pat: 'plain', y: .45, label: 'Player card' })],
  ['Player in kit', () => fbw({ wg: 'fbsil', num: '9', fill: '#1d4ed8', color: '#ffffff', pat: 'plain', label: 'Player in kit' })],
  ['Team shirt', () => fbw({ wg: 'fbshirt', text: 'YOUR NAME', num: '10', side: 'back', fill: '#c8102e', color: '#ffffff', pat: 'plain', label: 'Team shirt' })],
  ['Football', () => fbw({ wg: 'fbball', fill: '#ffffff', color: '#16181d', spin: 'y', label: 'Football' })],
  ['Score bug', () => fbw({ wg: 'fbbug', text: 'HOM', sub: 'AWY', num: '2-1', min: 67, fill: '#c8102e', color: '#1d4ed8', x: .5, y: .1, label: 'Score bug' })],
  ['Trophy', () => fbw({ wg: 'fbcup', text: 'CHAMPIONS', tone: 'gold', label: 'Trophy' })],
  ['Referee card', () => fbw({ wg: 'fbcard', tone: 'yellow', text: 'BOOKED', label: 'Referee card' })],
  ['Goal and net', () => fbw({ wg: 'fbgoal', shot: 'y', fill: '#ffffff', label: 'Goal and net' })],
  ['Pitch', () => fbw({ wg: 'fbpitch', side: 'tall', fill: '#1f7a3c', label: 'Pitch' })],
  ['Football boot', () => fbw({ wg: 'fbboot', fill: '#111318', color: '#e8ff2a', label: 'Football boot' })],
  ['Medal', () => fbw({ wg: 'fbmedal', text: 'WINNER', tone: 'gold', fill: '#1d4ed8', color: '#ffffff', label: 'Medal' })],
  ['Whistle', () => fbw({ wg: 'fbwhistle', fill: '#c0c4cc', label: 'Whistle' })],
  ['Corner flag', () => fbw({ wg: 'fbflag', fill: '#ffd23f', label: 'Corner flag' })],
  ['Captain armband', () => fbw({ wg: 'fbband', text: 'C', fill: '#ffd23f', color: '#111318', label: 'Captain armband' })]
];
{
  const C = (k, l) => [k, l, 'color'], LN = (k, l) => [k, l, 'line'], SEL = (k, l, o) => [k, l, 'sel', o];
  const TONES = [['gold', 'Gold'], ['silver', 'Silver'], ['bronze', 'Bronze'], ['team', 'Kit colours'], ['dark', 'Dark']];
  const KIT = [C('fill', 'Kit main colour'), C('color', 'Kit second colour'), SEL('pat', 'Kit pattern', FB_PATS)];
  Object.assign(WG_FIELDS, {
    fbplayer: [['img', 'Your photo (leave empty for a silhouette in the kit)', 'pic'], LN('text', 'Name'), LN('num', 'Rating'), LN('pos', 'Position'), ['items', 'Stats (word | number, up to 6)', 'lines'], SEL('tone', 'Card style', TONES)].concat(KIT),
    fbsil: [LN('num', 'Number on the shirt')].concat(KIT),
    fbshirt: [SEL('side', 'Show', [['back', 'Back (name and number)'], ['front', 'Front']]), LN('text', 'Name on the back'), LN('num', 'Number')].concat(KIT),
    fbball: [C('fill', 'Ball colour'), C('color', 'Patch colour'), SEL('spin', 'Spin', [['y', 'On'], ['n', 'Off']])],
    fbbug: [LN('text', 'Home team (3 letters)'), LN('sub', 'Away team (3 letters)'), LN('num', 'Score (like 2-1)'), ['min', 'Clock starts at minute', 'num', 0, 120, 1], C('fill', 'Home colour'), C('color', 'Away colour')],
    fbcup: [LN('text', 'Words on the plate'), SEL('tone', 'Metal', TONES.slice(0, 3))],
    fbcard: [SEL('tone', 'Card', [['yellow', 'Yellow'], ['red', 'Red']]), LN('text', 'Word under it (leave empty for none)')],
    fbgoal: [SEL('shot', 'Ball flies in', [['y', 'On'], ['n', 'Off']]), C('fill', 'Post colour')],
    fbpitch: [SEL('side', 'Shape', [['tall', 'Tall'], ['wide', 'Wide']]), C('fill', 'Grass colour')],
    fbboot: [C('fill', 'Boot colour'), C('color', 'Second colour')],
    fbmedal: [LN('text', 'Words on the medal'), SEL('tone', 'Metal', TONES.slice(0, 3)), C('fill', 'Ribbon colour'), C('color', 'Ribbon stripe')],
    fbwhistle: [C('fill', 'Whistle colour')],
    fbflag: [C('fill', 'Flag colour')],
    fbband: [LN('text', 'Letter'), C('fill', 'Band colour'), C('color', 'Letter colour')]
  });
}
WG_GROUPS.push(['Football', WG_FOOTBALL]);

/* ---------- small kit ---------- */
const FB_METAL = { gold: ['#fff1a8', '#e8b931', '#8a5a00'], silver: ['#ffffff', '#c5cad3', '#5d636e'], bronze: ['#ffd9b0', '#c7783a', '#5e2f0b'] };
function fbHex(h, d) { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '').trim()); return m ? '#' + m[1] : d; }
function fbMix(h1, h2, q) { const p = h => { const n = parseInt(fbHex(h, '#000000').slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }; const a = p(h1), b = p(h2); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(',')})`; }
function fbInk(c) { return wgLum(fbHex(c, '#888888')) > .6 ? '#111318' : '#ffffff'; }
function fbMetal(x0, y0, x1, y1, tone) { const m = FB_METAL[tone] || FB_METAL.gold, g = X.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, m[1]); g.addColorStop(.35, m[0]); g.addColorStop(.6, m[1]); g.addColorStop(1, m[2]); return g; }
function fbPoly(cx, cy, r, a, n) { X.beginPath(); for (let i = 0; i < (n || 5); i++) { const t = a + i * Math.PI * 2 / (n || 5); X[i ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * r, cy + Math.sin(t) * r); } X.closePath(); }
// the shirt outline, centred, about 660 wide and 640 tall at s = 1
function fbShirtPath(s) {
  X.beginPath(); X.moveTo(-85 * s, -300 * s); X.quadraticCurveTo(0, -235 * s, 85 * s, -300 * s); X.lineTo(200 * s, -275 * s); X.lineTo(330 * s, -165 * s);
  X.lineTo(255 * s, -70 * s); X.lineTo(200 * s, -115 * s); X.lineTo(205 * s, 290 * s); X.quadraticCurveTo(0, 318 * s, -205 * s, 290 * s); X.lineTo(-200 * s, -115 * s);
  X.lineTo(-255 * s, -70 * s); X.lineTo(-330 * s, -165 * s); X.lineTo(-200 * s, -275 * s); X.closePath();
}
// fill the current clip with the kit pattern (clip is set by the caller)
function fbPattern(s, c1, c2, pat) {
  X.fillStyle = c1; X.fillRect(-400 * s, -400 * s, 800 * s, 800 * s); X.fillStyle = c2;
  if (pat === 'stripes') for (let x = -360; x < 360; x += 150) X.fillRect((x + 35) * s, -400 * s, 75 * s, 800 * s);
  else if (pat === 'hoops') for (let y = -330; y < 360; y += 130) X.fillRect(-400 * s, y * s, 800 * s, 62 * s);
  else if (pat === 'halves') X.fillRect(0, -400 * s, 400 * s, 800 * s);
  else if (pat === 'sash') { X.beginPath(); X.moveTo(-260 * s, -330 * s); X.lineTo(-130 * s, -330 * s); X.lineTo(260 * s, 330 * s); X.lineTo(130 * s, 330 * s); X.closePath(); X.fill(); }
  else if (pat === 'sleeves') { X.fillRect(-400 * s, -400 * s, 205 * s, 330 * s); X.fillRect(195 * s, -400 * s, 205 * s, 330 * s); }
}
// a shirt with soft cloth shading; back view carries a name and number, front view a small number
function fbShirt(s, L, side) {
  const c1 = fbHex(L.fill, '#c8102e'), c2 = fbHex(L.color, '#ffffff'), pat = L.pat || 'plain';
  X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 40 * s; X.shadowOffsetY = 18 * s; fbShirtPath(s); X.fillStyle = c1; X.fill(); X.restore();
  X.save(); fbShirtPath(s); X.clip(); fbPattern(s, c1, c2, pat);
  const sh = X.createLinearGradient(-330 * s, 0, 330 * s, 0); sh.addColorStop(0, 'rgba(0,0,0,.28)'); sh.addColorStop(.22, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.1)'); sh.addColorStop(.78, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)'); X.fillStyle = sh; X.fillRect(-400 * s, -400 * s, 800 * s, 800 * s);
  X.strokeStyle = 'rgba(0,0,0,.12)'; X.lineWidth = 6 * s; [[-120, -60, -60, 240], [110, -40, 70, 250]].forEach(([a, b, c, d]) => { X.beginPath(); X.moveTo(a * s, b * s); X.quadraticCurveTo((a + c) / 2 * s + 20 * s, (b + d) / 2 * s, c * s, d * s); X.stroke(); });
  // collar and cuffs in the second colour
  X.strokeStyle = pat === 'plain' || pat === 'sash' ? c2 : fbMix(c1, '#000000', .35); X.lineWidth = 22 * s; X.beginPath(); X.moveTo(-85 * s, -300 * s); X.quadraticCurveTo(0, -235 * s, 85 * s, -300 * s); X.stroke();
  X.lineWidth = 20 * s; X.beginPath(); X.moveTo(330 * s, -165 * s); X.lineTo(255 * s, -70 * s); X.moveTo(-330 * s, -165 * s); X.lineTo(-255 * s, -70 * s); X.stroke();
  X.restore();
  const ink = pat === 'plain' ? c2 : fbInk(c1), num = String(L.num == null ? '' : L.num).slice(0, 3);
  X.save(); X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillStyle = ink; X.strokeStyle = 'rgba(0,0,0,.25)'; X.lineWidth = 4 * s;
  if (side === 'back') {
    const nm = String(L.text || '').toUpperCase(); if (nm) { wgFont('400', nm, 64 * s, FB_DISP, 330 * s); X.fillText(nm, 0, -150 * s); }
    if (num) { wgFont('400', num, 300 * s, FB_DISP, 330 * s); X.strokeText(num, 0, 160 * s); X.fillText(num, 0, 160 * s); }
  } else if (num) { wgFont('400', num, 130 * s, FB_DISP, 200 * s); X.fillText(num, 0, 40 * s); }
  X.restore();
}
// a plain player silhouette (head and shoulders) wearing the kit, filling a box w x h whose bottom is y = h/2
function fbSil(w, h, L) {
  const s = Math.min(w / 900, h / 900), by = h / 2, hy = by - 655 * s;
  X.save(); X.translate(0, by - 330 * s); X.scale(1.18, 1);
  X.save(); X.beginPath(); X.moveTo(-380 * s, 330 * s); X.bezierCurveTo(-380 * s, 60 * s, -300 * s, -60 * s, -120 * s, -95 * s); X.lineTo(120 * s, -95 * s); X.bezierCurveTo(300 * s, -60 * s, 380 * s, 60 * s, 380 * s, 330 * s); X.closePath(); X.clip();
  fbPattern(s, fbHex(L.fill, '#1d4ed8'), fbHex(L.color, '#ffffff'), L.pat || 'plain');
  const sh = X.createLinearGradient(0, -95 * s, 0, 330 * s); sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(1, 'rgba(0,0,0,.35)'); X.fillStyle = sh; X.fillRect(-400 * s, -100 * s, 800 * s, 440 * s);
  X.restore(); X.restore();
  X.save(); X.translate(0, by - 330 * s);
  const num = String(L.num == null ? '' : L.num).slice(0, 3); if (num) { X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillStyle = (L.pat || 'plain') === 'plain' ? fbHex(L.color, '#ffffff') : fbInk(L.fill); wgFont('400', num, 150 * s, FB_DISP, 260 * s); X.fillText(num, 0, 170 * s); }
  X.restore();
  // neck and head in one soft dark grey, no face
  const sk = X.createLinearGradient(0, hy - 200 * s, 0, by - 400 * s); sk.addColorStop(0, '#3a3f48'); sk.addColorStop(1, '#22252b'); X.fillStyle = sk;
  X.beginPath(); X.moveTo(-62 * s, by - 560 * s); X.lineTo(62 * s, by - 560 * s); X.lineTo(70 * s, by - 445 * s); X.quadraticCurveTo(110 * s, by - 425 * s, 130 * s, by - 418 * s); X.quadraticCurveTo(0, by - 395 * s, -130 * s, by - 418 * s); X.quadraticCurveTo(-110 * s, by - 425 * s, -70 * s, by - 445 * s); X.closePath(); X.fill();
  X.beginPath(); X.ellipse(0, hy, 118 * s, 145 * s, 0, 0, Math.PI * 2); X.fill();
  X.fillStyle = 'rgba(255,255,255,.06)'; X.beginPath(); X.ellipse(-40 * s, hy - 60 * s, 50 * s, 70 * s, -.4, 0, Math.PI * 2); X.fill();
}
// a classic black-and-white ball of radius r, turned by angle a
function fbBall(r, a, c1, c2) {
  X.save(); X.beginPath(); X.arc(0, 0, r, 0, Math.PI * 2); X.closePath(); X.fillStyle = c1; X.fill(); X.clip();
  X.save(); X.rotate(a); X.fillStyle = c2; X.strokeStyle = fbMix(c2, c1, .35); X.lineWidth = Math.max(1, r * .025); X.lineCap = 'round';
  const pr = r * .36, d = r * .9, orr = r * .3, up = -Math.PI / 2;
  fbPoly(0, 0, pr, up); X.fill();
  const side = [];
  for (let i = 0; i < 5; i++) {
    const t = up + i * Math.PI * 2 / 5, ox = Math.cos(t) * d, oy = Math.sin(t) * d; fbPoly(ox, oy, orr, t + Math.PI); X.fill();
    X.beginPath(); X.moveTo(Math.cos(t) * pr, Math.sin(t) * pr); X.lineTo(ox - Math.cos(t) * orr, oy - Math.sin(t) * orr); X.stroke();
    side.push([[ox + Math.cos(t + Math.PI + 1.2566) * orr, oy + Math.sin(t + Math.PI + 1.2566) * orr], [ox + Math.cos(t + Math.PI - 1.2566) * orr, oy + Math.sin(t + Math.PI - 1.2566) * orr]]);
  }
  for (let i = 0; i < 5; i++) { const a1 = side[i][0], b1 = side[(i + 1) % 5][1]; X.beginPath(); X.moveTo(a1[0], a1[1]); X.lineTo(b1[0], b1[1]); X.stroke(); }
  X.restore();
  const sh = X.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.55)'); sh.addColorStop(.35, 'rgba(255,255,255,0)'); sh.addColorStop(.8, 'rgba(0,0,0,.18)'); sh.addColorStop(1, 'rgba(0,0,0,.42)'); X.fillStyle = sh; X.fillRect(-r, -r, r * 2, r * 2);
  X.restore(); X.save(); X.beginPath(); X.arc(0, 0, r, 0, Math.PI * 2); X.strokeStyle = 'rgba(0,0,0,.35)'; X.lineWidth = Math.max(1, r * .02); X.stroke(); X.restore();
}
function fbPitchLines(w, h, lw, q) {
  X.save(); X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = lw; X.lineCap = 'round'; const tall = h > w, L = tall ? h : w, Wd = tall ? w : h;
  if (!tall) { X.rotate(-Math.PI / 2); }
  const hw = Wd / 2, hl = L / 2, seg = (fn, a) => { const k = clamp((q - a) / .35); if (k <= 0) return; X.save(); X.globalAlpha *= k; fn(); X.restore(); };
  seg(() => { X.strokeRect(-hw, -hl, Wd, L); }, 0);
  seg(() => { X.beginPath(); X.moveTo(-hw, 0); X.lineTo(hw, 0); X.stroke(); X.beginPath(); X.arc(0, 0, Wd * .135, 0, Math.PI * 2); X.stroke(); X.beginPath(); X.arc(0, 0, lw * .9, 0, Math.PI * 2); X.fillStyle = 'rgba(255,255,255,.9)'; X.fill(); }, .15);
  seg(() => { X.fillStyle = 'rgba(255,255,255,.9)'; [-1, 1].forEach(sd => { const bw = Wd * .6, bh = L * .16, sw = Wd * .28, shh = L * .055, rD = Wd * .135, a0 = Math.asin(Math.min(1, (bh - L * .11) / rD)); X.strokeRect(-bw / 2, sd > 0 ? hl - bh : -hl, bw, bh); X.strokeRect(-sw / 2, sd > 0 ? hl - shh : -hl, sw, shh);
    X.beginPath(); X.arc(0, sd * (hl - L * .11), lw * .8, 0, Math.PI * 2); X.fill(); X.beginPath(); if (sd < 0) X.arc(0, -(hl - L * .11), rD, a0, Math.PI - a0); else X.arc(0, hl - L * .11, rD, Math.PI + a0, Math.PI * 2 - a0); X.stroke(); }); }, .3);
  X.restore();
}

const WG_BASE_FOOT = drawWidget;
// eslint-disable-next-line no-func-assign
drawWidget = function (L, o, lt) {
  const r0 = WG_BASE_FOOT(L, o, lt); if (r0) return r0;
  const k = L.wg || ''; if (k.slice(0, 2) !== 'fb') return null;
  const tt = Math.max(0, lt - (L.at || 0) * (S.k || 1)), P = U, TAU = Math.PI * 2;
  const back = q => E.back(clamp(q)), out = q => E.out(clamp(q)), smooth = q => E.smooth(clamp(q));
  const pop = (d, from) => { const q = back(tt / (d || .5)); X.globalAlpha *= clamp(tt / .18); const s = (from == null ? .5 : from) + (1 - (from == null ? .5 : from)) * q; X.scale(s, s); return q; };

  /* ----- player card: rating, position, photo or silhouette, name, six stats; flips in with a shine ----- */
  if (k === 'fbplayer') {
    const w = 640 * P, h = 920 * P, tone = L.tone || 'gold', fq = smooth(tt / .7), c1 = fbHex(L.fill, '#c8102e'), c2 = fbHex(L.color, '#ffffff');
    X.save(); X.globalAlpha *= clamp(tt / .15); X.scale(Math.max(.02, Math.abs(Math.cos((1 - fq) * Math.PI * 1.5))), 1); X.scale(.85 + .15 * fq, .85 + .15 * fq);
    const cut = 70 * P, shape = () => { X.beginPath(); X.moveTo(-w / 2 + cut, -h / 2); X.lineTo(w / 2 - cut, -h / 2); X.lineTo(w / 2, -h / 2 + cut); X.lineTo(w / 2, h / 2 - cut * 1.4); X.lineTo(0, h / 2); X.lineTo(-w / 2, h / 2 - cut * 1.4); X.lineTo(-w / 2, -h / 2 + cut); X.closePath(); };
    let bg, ink, sub;
    if (FB_METAL[tone]) { bg = fbMetal(-w / 2, -h / 2, w / 2, h / 2, tone); ink = tone === 'silver' ? '#1b1e24' : '#2a1a05'; sub = 'rgba(0,0,0,.55)'; }
    else if (tone === 'team') { bg = X.createLinearGradient(0, -h / 2, 0, h / 2); bg.addColorStop(0, fbMix(c1, '#ffffff', .15)); bg.addColorStop(1, fbMix(c1, '#000000', .45)); ink = fbInk(c1); sub = ink === '#ffffff' ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.6)'; }
    else { bg = X.createLinearGradient(0, -h / 2, 0, h / 2); bg.addColorStop(0, '#2a2f3a'); bg.addColorStop(1, '#0b0d12'); ink = '#ffffff'; sub = 'rgba(255,255,255,.65)'; }
    X.save(); X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 60 * P; X.shadowOffsetY = 26 * P; shape(); X.fillStyle = bg; X.fill(); X.restore();
    X.save(); shape(); X.clip();
    // soft rays behind the player
    X.save(); X.translate(60 * P, -120 * P); X.globalAlpha *= .14; X.fillStyle = ink === '#ffffff' ? '#ffffff' : '#000000'; for (let i = 0; i < 12; i++) { X.rotate(TAU / 12); X.beginPath(); X.moveTo(0, 0); X.lineTo(-40 * P, -900 * P); X.lineTo(40 * P, -900 * P); X.closePath(); X.fill(); } X.restore();
    // the picture: their photo, or the silhouette in their kit
    const px = -w / 2 + 150 * P, py = -h / 2 + 40 * P, pw = w - 190 * P, ph = 470 * P;
    X.save(); X.beginPath(); X.rect(px, py, pw, ph); X.clip();
    if (L.img) cover(L.img, px, py, pw, ph); else { X.translate(px + pw / 2, py + ph / 2 + 20 * P); fbSil(pw * 1.1, ph, Object.assign({}, L, { num: '' })); }
    X.restore();
    const fade = X.createLinearGradient(0, py + ph * .65, 0, py + ph); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, tone === 'dark' ? 'rgba(11,13,18,.9)' : 'rgba(0,0,0,.18)'); X.fillStyle = fade; X.fillRect(px, py, pw, ph);
    // rating, position and a little kit stripe on the left
    X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillStyle = ink;
    wgFont('400', String(L.num || ''), 130 * P, FB_DISP, 160 * P); X.fillText(String(L.num || ''), -w / 2 + 95 * P, -h / 2 + 200 * P);
    wgFont('800', String(L.pos || '').toUpperCase(), 44 * P, SANS, 150 * P); X.fillText(String(L.pos || '').toUpperCase(), -w / 2 + 95 * P, -h / 2 + 260 * P);
    X.save(); X.translate(-w / 2 + 95 * P, -h / 2 + 330 * P); X.save(); rr(-46 * P, -30 * P, 92 * P, 60 * P, 10 * P); X.clip(); X.translate(0, 0); X.scale(.14, .1); fbPattern(1, c1, c2, L.pat || 'plain'); X.restore(); rr(-46 * P, -30 * P, 92 * P, 60 * P, 10 * P); X.strokeStyle = sub; X.lineWidth = 3 * P; X.stroke(); X.restore();
    // name
    const ny = py + ph + 80 * P, nm = String(L.text || '').toUpperCase();
    X.fillStyle = ink; wgFont('400', nm, 78 * P, FB_DISP, w - 90 * P); X.fillText(nm, 0, ny);
    X.strokeStyle = sub; X.lineWidth = 3 * P; X.beginPath(); X.moveTo(-w / 2 + 70 * P, ny + 28 * P); X.lineTo(w / 2 - 70 * P, ny + 28 * P); X.stroke();
    // six stats in two columns, numbers count up
    const rows = (L.items || []).map(String).filter(Boolean).slice(0, 6), cq = out((tt - .6) / .9);
    rows.forEach((r, i) => {
      const bar = r.indexOf('|'), lab = (bar < 0 ? r.replace(/[\d.]+\s*$/, '') : r.slice(0, bar)).trim(), v = parseFloat((bar < 0 ? r : r.slice(bar + 1)).replace(/[^0-9.]/g, '')), col = i % 2, row = Math.floor(i / 2);
      const x = col ? 30 * P : -w / 2 + 70 * P, y = ny + 95 * P + row * 64 * P, ab = lab.slice(0, 3).toUpperCase();
      X.textAlign = 'left'; X.fillStyle = ink; wgFont('400', isFinite(v) ? String(Math.round(v * cq)) : '', 50 * P, FB_DISP); X.fillText(isFinite(v) ? String(Math.round(v * cq)) : '', x, y);
      X.fillStyle = sub; wgFont('800', ab, 36 * P, SANS); X.fillText(ab, x + 80 * P, y - 4 * P);
    });
    if (rows.length) { X.strokeStyle = sub; X.lineWidth = 2 * P; X.beginPath(); X.moveTo(0, ny + 50 * P); X.lineTo(0, ny + 50 * P + Math.ceil(rows.length / 2) * 64 * P); X.stroke(); }
    // a light sweep across the card now and then
    const sw = ((tt * .45) % 2.2 - .5) * w * 1.6; const lg = X.createLinearGradient(sw - 120 * P, -h / 2, sw + 120 * P, h / 2); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,.28)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = lg; X.fillRect(-w / 2, -h / 2, w, h);
    X.restore();
    shape(); X.strokeStyle = FB_METAL[tone] ? 'rgba(255,255,255,.65)' : 'rgba(255,255,255,.25)'; X.lineWidth = 5 * P; X.stroke();
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- player in kit: a plain silhouette wearing the colours, rises up ----- */
  if (k === 'fbsil') {
    const w = 900 * P, h = 900 * P, q = out(tt / .6);
    X.save(); X.globalAlpha *= clamp(tt / .25); X.translate(0, (1 - q) * 120 * P); fbSil(w, h, L); X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- team shirt: any colours and pattern, name and number on the back, a gentle sway ----- */
  if (k === 'fbshirt') {
    X.save(); pop(.55, .4); X.rotate(Math.sin(tt * 1.6) * .025); fbShirt(P, L, L.side === 'front' ? 'front' : 'back'); X.restore(); return { hw: 340 * P, hh: 330 * P };
  }

  /* ----- football: drops in with a bounce, then turns ----- */
  if (k === 'fbball') {
    const r = 230 * P, dq = clamp(tt / .9), by = dq < 1 ? -(1 - E.bounce(dq)) * 420 * P : 0, a = (L.spin === 'n' ? 0 : tt * 1.4) + dq * 2.5;
    X.save(); X.globalAlpha *= clamp(tt / .15);
    X.save(); X.globalAlpha *= .35 * (1 - Math.abs(by) / (520 * P)); X.fillStyle = '#000000'; X.beginPath(); X.ellipse(0, r + 26 * P, r * (.95 - Math.abs(by) / (900 * P)), r * .14, 0, 0, TAU); X.fill(); X.restore();
    X.translate(0, by); fbBall(r, a, fbHex(L.fill, '#ffffff'), fbHex(L.color, '#16181d')); X.restore(); return { hw: r, hh: r + 40 * P };
  }

  /* ----- score bug: home, score, away and a clock that runs ----- */
  if (k === 'fbbug') {
    const h = 96 * P, q = out(tt / .5), sec = Math.max(0, (+L.min || 0) * 60 + Math.max(0, tt - .3)), clk = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
    const home = String(L.text || 'HOM').toUpperCase().slice(0, 4), away = String(L.sub || 'AWY').toUpperCase().slice(0, 4), sc = String(L.num || '0-0').replace(/\s/g, '').replace('-', ' - ');
    const tw = 170 * P, sw = 190 * P, cw = 170 * P, w = tw * 2 + sw + cw, x0 = -w / 2;
    X.save(); X.globalAlpha *= clamp(tt / .2); X.beginPath(); X.rect(x0 - 20 * P, -h, (w + 40 * P) * q, h * 2); X.clip();
    X.save(); X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 24 * P; X.shadowOffsetY = 8 * P; rr(x0, -h / 2, w, h, 14 * P); X.fillStyle = '#0f1116'; X.fill(); X.restore();
    X.save(); rr(x0, -h / 2, w, h, 14 * P); X.clip();
    [[x0, fbHex(L.fill, '#c8102e'), home], [x0 + tw + sw, fbHex(L.color, '#1d4ed8'), away]].forEach(([x, c, t]) => { X.fillStyle = c; X.fillRect(x, -h / 2, tw, h); X.fillStyle = fbInk(c); X.textAlign = 'center'; X.textBaseline = 'middle'; wgFont('800', t, 46 * P, SANS, tw - 30 * P); X.fillText(t, x + tw / 2, 3 * P); });
    X.fillStyle = '#ffffff'; X.fillRect(x0 + tw, -h / 2, sw, h); X.fillStyle = '#111318'; wgFont('400', sc, 60 * P, FB_DISP, sw - 24 * P); X.fillText(sc, x0 + tw + sw / 2, 4 * P);
    X.fillStyle = '#1b1e26'; X.fillRect(x0 + tw * 2 + sw, -h / 2, cw, h); X.fillStyle = '#e8ff2a'; X.font = `700 ${40 * P}px ${SANS}`; X.fillText(clk, x0 + tw * 2 + sw + cw / 2, 3 * P);
    X.restore(); X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- trophy: a plain cup on a base, a shine and sparkles ----- */
  if (k === 'fbcup') {
    const tone = L.tone || 'gold', m = FB_METAL[tone] || FB_METAL.gold;
    X.save(); pop(.6, .3);
    const g = fbMetal(-260 * P, 0, 260 * P, 0, tone); X.fillStyle = g; X.strokeStyle = m[2]; X.lineWidth = 6 * P;
    X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 20 * P;
    // handles
    X.lineWidth = 34 * P; X.strokeStyle = g; [-1, 1].forEach(sd => { X.beginPath(); X.moveTo(sd * 180 * P, -300 * P); X.bezierCurveTo(sd * 330 * P, -300 * P, sd * 320 * P, -80 * P, sd * 120 * P, -30 * P); X.stroke(); });
    // bowl
    X.beginPath(); X.moveTo(-230 * P, -360 * P); X.lineTo(230 * P, -360 * P); X.bezierCurveTo(230 * P, -80 * P, 120 * P, 20 * P, 40 * P, 40 * P); X.lineTo(-40 * P, 40 * P); X.bezierCurveTo(-120 * P, 20 * P, -230 * P, -80 * P, -230 * P, -360 * P); X.closePath(); X.fill();
    X.restore();
    X.fillStyle = g; X.fillRect(-36 * P, 40 * P, 72 * P, 120 * P); rr(-120 * P, 150 * P, 240 * P, 40 * P, 12 * P); X.fill();
    X.fillStyle = '#2a2420'; rr(-200 * P, 190 * P, 400 * P, 170 * P, 14 * P); X.fill();
    X.fillStyle = fbMetal(-150 * P, 0, 150 * P, 0, tone); rr(-150 * P, 235 * P, 300 * P, 80 * P, 8 * P); X.fill();
    X.fillStyle = '#2a1a05'; X.textAlign = 'center'; X.textBaseline = 'middle'; wgFont('800', String(L.text || '').toUpperCase(), 40 * P, SANS, 270 * P); X.fillText(String(L.text || '').toUpperCase(), 0, 277 * P);
    X.fillStyle = 'rgba(0,0,0,.18)'; X.beginPath(); X.ellipse(0, -360 * P, 230 * P, 26 * P, 0, 0, TAU); X.fill();
    // moving shine on the bowl
    X.save(); X.beginPath(); X.moveTo(-230 * P, -360 * P); X.lineTo(230 * P, -360 * P); X.bezierCurveTo(230 * P, -80 * P, 120 * P, 20 * P, 40 * P, 40 * P); X.lineTo(-40 * P, 40 * P); X.bezierCurveTo(-120 * P, 20 * P, -230 * P, -80 * P, -230 * P, -360 * P); X.clip();
    const sx = ((tt * .5) % 1.8 - .4) * 600 * P, lg = X.createLinearGradient(sx - 60 * P, -360 * P, sx + 60 * P, 40 * P); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,.6)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = lg; X.fillRect(-240 * P, -370 * P, 480 * P, 420 * P); X.restore();
    for (let i = 0; i < 6; i++) { const ph = (tt * .9 + i * .37) % 1.6; if (ph > 1) continue; const a = i * 1.1 + 1, rad = (330 + 40 * Math.sin(i)) * P, sx2 = Math.cos(a) * rad, sy2 = Math.sin(a) * rad * .8 - 150 * P, z = Math.sin(ph * Math.PI) * 22 * P;
      X.fillStyle = '#ffffff'; X.beginPath(); X.moveTo(sx2, sy2 - z); X.lineTo(sx2 + z * .3, sy2 - z * .3); X.lineTo(sx2 + z, sy2); X.lineTo(sx2 + z * .3, sy2 + z * .3); X.lineTo(sx2, sy2 + z); X.lineTo(sx2 - z * .3, sy2 + z * .3); X.lineTo(sx2 - z, sy2); X.lineTo(sx2 - z * .3, sy2 - z * .3); X.closePath(); X.fill(); }
    X.restore(); return { hw: 340 * P, hh: 380 * P };
  }

  /* ----- referee card: flips in, a word under it ----- */
  if (k === 'fbcard') {
    const w = 300 * P, h = 420 * P, q = smooth(tt / .55), col = L.tone === 'red' ? '#e0182d' : '#ffd400';
    X.save(); X.globalAlpha *= clamp(tt / .15); X.rotate(-.08 + (1 - q) * .5);
    X.save(); X.scale(Math.max(.03, Math.abs(Math.cos((1 - q) * Math.PI * 1.5))), 1); X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 18 * P; rr(-w / 2, -h / 2 - 40 * P, w, h, 20 * P); X.fillStyle = col; X.fill();
    X.shadowColor = 'transparent'; const lg = X.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); lg.addColorStop(0, 'rgba(255,255,255,.35)'); lg.addColorStop(.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.12)'); X.fillStyle = lg; rr(-w / 2, -h / 2 - 40 * P, w, h, 20 * P); X.fill(); X.restore();
    X.restore();
    if (L.text) { const tq = back((tt - .5) / .45); if (tq > 0) { X.save(); X.globalAlpha *= clamp(tq); X.translate(0, h / 2 + 50 * P); X.scale(tq, tq); X.textAlign = 'center'; X.textBaseline = 'middle'; wgFont('400', String(L.text).toUpperCase(), 92 * P, FB_DISP, 700 * P); X.lineWidth = 12 * P; X.strokeStyle = '#111318'; X.strokeText(String(L.text).toUpperCase(), 0, 0); X.fillStyle = col; X.fillText(String(L.text).toUpperCase(), 0, 0); X.restore(); } }
    return { hw: 360 * P, hh: h / 2 + 110 * P };
  }

  /* ----- goal and net: the frame, a net, and a ball that flies in and bulges the net ----- */
  if (k === 'fbgoal') {
    const w = 900 * P, h = 330 * P, d = 90 * P, post = fbHex(L.fill, '#ffffff'), shot = L.shot !== 'n', hit = .75, sq = clamp((tt - .3) / (hit - .3)), after = tt - hit;
    const bx = 170 * P, by = -40 * P, bulge = shot && after > 0 ? Math.exp(-after * 3) * Math.sin(Math.min(after * 9, Math.PI)) * 60 * P + (after > 0 ? 18 * P : 0) : 0;
    X.save(); pop(.5, .6);
    // net: back grid with a bulge around where the ball hits
    X.save(); X.strokeStyle = 'rgba(255,255,255,.55)'; X.lineWidth = 2 * P; const off = (x, y) => { const dd = Math.hypot(x - bx, y - by); return bulge * Math.max(0, 1 - dd / (260 * P)); };
    for (let x = -w / 2 + d; x <= w / 2 - d + 1; x += 36 * P) { X.beginPath(); for (let y = -h / 2 + d * .6; y <= h / 2; y += 12 * P) { const o2 = off(x, y); X[y === -h / 2 + d * .6 ? 'moveTo' : 'lineTo'](x + (x - bx) * o2 / (300 * P), y - o2 * .3); } X.stroke(); }
    for (let y = -h / 2 + d * .6; y <= h / 2; y += 36 * P) { X.beginPath(); for (let x = -w / 2 + d; x <= w / 2 - d + 1; x += 12 * P) { const o2 = off(x, y); X[x === -w / 2 + d ? 'moveTo' : 'lineTo'](x + (x - bx) * o2 / (300 * P), y - o2 * .3); } X.stroke(); }
    // side nets
    [-1, 1].forEach(sd => { for (let i = 0; i <= 6; i++) { const y = -h / 2 + (h * i) / 6; X.beginPath(); X.moveTo(sd * w / 2, Math.max(-h / 2, y)); X.lineTo(sd * (w / 2 - d), -h / 2 + d * .6 + (h - d * .6) * i / 6); X.stroke(); } });
    X.restore();
    if (shot && tt > .3 && after < 0) { const s2 = 1 - sq * .7, x = lerp2(-150 * P, bx, sq), y = lerp2(h * 1.4, by, sq) - Math.sin(sq * Math.PI) * 160 * P; X.save(); X.translate(x, y); fbBall(70 * P * s2 + 22 * P, tt * 9, '#ffffff', '#16181d'); X.restore(); }
    else if (shot && after >= 0) { X.save(); X.translate(bx, by - bulge * .3 + Math.min(1, after * 1.5) * 120 * P); fbBall(36 * P, tt * 3, '#ffffff', '#16181d'); X.restore(); }
    // the frame on top
    X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 20 * P; X.strokeStyle = post; X.lineWidth = 22 * P; X.lineJoin = 'round';
    X.beginPath(); X.moveTo(-w / 2, h / 2); X.lineTo(-w / 2, -h / 2); X.lineTo(w / 2, -h / 2); X.lineTo(w / 2, h / 2); X.stroke(); X.restore();
    X.strokeStyle = 'rgba(255,255,255,.7)'; X.lineWidth = 5 * P; X.beginPath(); X.moveTo(-w / 2 - 120 * P, h / 2 + 4 * P); X.lineTo(w / 2 + 120 * P, h / 2 + 4 * P); X.stroke();
    X.restore(); return { hw: w / 2 + 120 * P, hh: h / 2 + 20 * P };
  }

  /* ----- pitch: striped grass, lines draw themselves ----- */
  if (k === 'fbpitch') {
    const tall = L.side !== 'wide', w = (tall ? 680 : 1000) * P, h = (tall ? 1000 : 640) * P, g1 = fbHex(L.fill, '#1f7a3c'), g2 = fbMix(g1, '#ffffff', .08), m = 36 * P;
    X.save(); pop(.5, .8); X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 16 * P; rr(-w / 2, -h / 2, w, h, 24 * P); X.fillStyle = g1; X.fill(); X.restore();
    X.save(); rr(-w / 2, -h / 2, w, h, 24 * P); X.clip(); X.fillStyle = g2; const n = 12; for (let i = 0; i < n; i += 2) { if (tall) X.fillRect(-w / 2, -h / 2 + i * h / n, w, h / n); else X.fillRect(-w / 2 + i * w / n, -h / 2, w / n, h); }
    const vg = X.createRadialGradient(0, 0, Math.min(w, h) * .2, 0, 0, Math.max(w, h) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.3)'); X.fillStyle = vg; X.fillRect(-w / 2, -h / 2, w, h); X.restore();
    fbPitchLines(w - m * 2, h - m * 2, 4 * P, clamp((tt - .2) / 1.2) * 1.4);
    X.restore(); return { hw: w / 2, hh: h / 2 };
  }

  /* ----- football boot: side view, studs, laces ----- */
  if (k === 'fbboot') {
    const c1 = fbHex(L.fill, '#111318'), c2 = fbHex(L.color, '#e8ff2a');
    X.save(); pop(.55, .4); X.rotate(-.06 + Math.sin(tt * 1.4) * .02);
    const body = () => { X.beginPath(); X.moveTo(-300 * P, 70 * P); X.lineTo(-310 * P, -110 * P); X.quadraticCurveTo(-300 * P, -160 * P, -250 * P, -165 * P); X.lineTo(-150 * P, -170 * P); X.quadraticCurveTo(-110 * P, -110 * P, -40 * P, -90 * P);
      X.bezierCurveTo(60 * P, -60 * P, 180 * P, -30 * P, 260 * P, -5 * P); X.quadraticCurveTo(330 * P, 20 * P, 320 * P, 70 * P); X.closePath(); };
    X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 20 * P; body(); X.fillStyle = c1; X.fill(); X.restore();
    X.save(); body(); X.clip(); const sh = X.createLinearGradient(0, -170 * P, 0, 70 * P); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.3)'); X.fillStyle = sh; X.fillRect(-320 * P, -180 * P, 660 * P, 260 * P);
    // a plain colour band at the heel and a toe panel in the second colour
    X.fillStyle = c2; X.beginPath(); X.moveTo(-310 * P, -60 * P); X.lineTo(-220 * P, -150 * P); X.lineTo(-190 * P, -150 * P); X.lineTo(-310 * P, -20 * P); X.closePath(); X.fill();
    X.globalAlpha *= .85; X.beginPath(); X.moveTo(200 * P, 70 * P); X.quadraticCurveTo(210 * P, -10 * P, 270 * P, -2 * P); X.quadraticCurveTo(330 * P, 20 * P, 320 * P, 70 * P); X.closePath(); X.fill(); X.restore();
    // laces
    X.strokeStyle = '#ffffff'; X.lineWidth = 9 * P; X.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = -90 * P + i * 52 * P, y = -88 * P + i * 14 * P; X.beginPath(); X.moveTo(x - 14 * P, y - 12 * P); X.lineTo(x + 18 * P, y + 10 * P); X.stroke(); }
    // sole and studs
    X.fillStyle = c2; rr(-305 * P, 60 * P, 630 * P, 26 * P, 13 * P); X.fill();
    X.fillStyle = fbMix(c2, '#000000', .25); [-250, -170, 30, 120, 210, 280].forEach(x => { X.beginPath(); X.moveTo((x - 20) * P, 86 * P); X.lineTo((x + 20) * P, 86 * P); X.lineTo((x + 12) * P, 125 * P); X.lineTo((x - 12) * P, 125 * P); X.closePath(); X.fill(); });
    X.restore(); return { hw: 340 * P, hh: 190 * P };
  }

  /* ----- medal: ribbon and a disc that swings gently ----- */
  if (k === 'fbmedal') {
    const tone = L.tone || 'gold', m = FB_METAL[tone] || FB_METAL.gold, r = 170 * P;
    X.save(); pop(.6, .3); X.translate(0, -300 * P); X.rotate(Math.sin(tt * 2.2) * .06 * Math.exp(-tt * .3) + Math.sin(tt * 1.1) * .015);
    [[-1, fbHex(L.fill, '#1d4ed8')], [1, fbHex(L.fill, '#1d4ed8')]].forEach(([sd, c]) => { X.fillStyle = sd < 0 ? c : fbMix(c, '#000000', .2); X.beginPath(); X.moveTo(sd * 150 * P, -40 * P); X.lineTo(sd * 30 * P, -40 * P); X.lineTo(sd * -40 * P, 330 * P); X.lineTo(sd * 70 * P, 330 * P); X.closePath(); X.fill();
      X.fillStyle = fbHex(L.color, '#ffffff'); X.beginPath(); X.moveTo(sd * 100 * P, -40 * P); X.lineTo(sd * 75 * P, -40 * P); X.lineTo(sd * 5 * P, 330 * P); X.lineTo(sd * 30 * P, 330 * P); X.closePath(); X.fill(); });
    X.translate(0, 300 * P + r); X.save(); X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 40 * P; X.shadowOffsetY = 18 * P; X.beginPath(); X.arc(0, 0, r, 0, TAU); X.fillStyle = fbMetal(-r, -r, r, r, tone); X.fill(); X.restore();
    X.beginPath(); X.arc(0, 0, r * .8, 0, TAU); X.strokeStyle = m[2]; X.globalAlpha *= .6; X.lineWidth = 5 * P; X.stroke(); X.globalAlpha /= .6;
    X.fillStyle = m[2]; fbPoly(0, -38 * P, 46 * P, -Math.PI / 2, 5); X.fill(); X.fillStyle = m[0]; X.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = (i % 2 ? 22 : 52) * P; X[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, -38 * P + Math.sin(a) * rad); } X.closePath(); X.fill();
    X.fillStyle = m[2]; X.textAlign = 'center'; X.textBaseline = 'middle'; wgFont('800', String(L.text || '').toUpperCase(), 44 * P, SANS, r * 1.4); X.fillText(String(L.text || '').toUpperCase(), 0, 60 * P);
    const sx = ((tt * .5) % 1.8 - .4) * r * 3; X.save(); X.beginPath(); X.arc(0, 0, r, 0, TAU); X.clip(); const lg = X.createLinearGradient(sx - 50 * P, -r, sx + 50 * P, r); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,.55)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = lg; X.fillRect(-r, -r, r * 2, r * 2); X.restore();
    X.restore(); return { hw: 200 * P, hh: 360 * P };
  }

  /* ----- whistle: blows with little sound lines ----- */
  if (k === 'fbwhistle') {
    const c = fbHex(L.fill, '#c0c4cc'), blow = (tt % 1.4) < .5;
    X.save(); pop(.5, .4); X.rotate(-.15 + (blow ? Math.sin(tt * 60) * .01 : 0));
    const g = X.createLinearGradient(0, -150 * P, 0, 150 * P); g.addColorStop(0, fbMix(c, '#ffffff', .5)); g.addColorStop(.5, c); g.addColorStop(1, fbMix(c, '#000000', .45));
    X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30 * P; X.shadowOffsetY = 14 * P; X.fillStyle = g; X.beginPath(); X.arc(-60 * P, 20 * P, 130 * P, 0, TAU); X.fill(); rr(-60 * P, -110 * P, 320 * P, 110 * P, 20 * P); X.fill(); X.restore();
    X.fillStyle = 'rgba(0,0,0,.45)'; rr(40 * P, -110 * P, 50 * P, 34 * P, 6 * P); X.fill();
    X.strokeStyle = fbMix(c, '#000000', .3); X.lineWidth = 16 * P; X.beginPath(); X.arc(-170 * P, -70 * P, 48 * P, 0, TAU); X.stroke();
    if (blow) { X.strokeStyle = '#ffffff'; X.lineWidth = 10 * P; X.lineCap = 'round'; const k2 = (tt % 1.4) / .5; [-1, 0, 1].forEach(i => { const a = i * .35 - .25, r1 = 300 * P + k2 * 40 * P; X.save(); X.globalAlpha *= clamp(1 - k2) * .9; X.beginPath(); X.moveTo(Math.cos(a) * r1, -60 * P + Math.sin(a) * r1); X.lineTo(Math.cos(a) * (r1 + 70 * P), -60 * P + Math.sin(a) * (r1 + 70 * P)); X.stroke(); X.restore(); }); }
    X.restore(); return { hw: 380 * P, hh: 170 * P };
  }

  /* ----- corner flag: a pole and a flag that waves ----- */
  if (k === 'fbflag') {
    const c = fbHex(L.fill, '#ffd23f'), ph = 620 * P, fw = 260 * P, fh = 180 * P;
    X.save(); pop(.5, .5); X.translate(-fw / 2, 0);
    X.fillStyle = '#ffffff'; rr(-10 * P, -ph / 2, 20 * P, ph, 10 * P); X.fill(); X.fillStyle = 'rgba(0,0,0,.18)'; X.fillRect(2 * P, -ph / 2, 8 * P, ph);
    X.fillStyle = c; X.beginPath(); X.moveTo(10 * P, -ph / 2 + 10 * P);
    for (let i = 0; i <= 20; i++) { const x = i / 20 * fw, y = Math.sin(tt * 4 - i * .35) * 16 * P * (i / 20); X.lineTo(10 * P + x, -ph / 2 + 10 * P + y); }
    for (let i = 20; i >= 0; i--) { const x = i / 20 * fw, y = Math.sin(tt * 4 - i * .35) * 16 * P * (i / 20); X.lineTo(10 * P + x, -ph / 2 + 10 * P + fh + y); }
    X.closePath(); X.fill(); X.globalAlpha *= .25; X.fillStyle = '#000000'; X.beginPath(); for (let i = 0; i <= 20; i++) { const x = i / 20 * fw, y = Math.sin(tt * 4 - i * .35) * 16 * P * (i / 20); X[i ? 'lineTo' : 'moveTo'](10 * P + x, -ph / 2 + 10 * P + fh * .55 + y); } for (let i = 20; i >= 0; i--) { const x = i / 20 * fw, y = Math.sin(tt * 4 - i * .35) * 16 * P * (i / 20); X.lineTo(10 * P + x, -ph / 2 + 10 * P + fh + y); } X.closePath(); X.fill(); X.globalAlpha /= .25;
    X.restore(); return { hw: fw, hh: ph / 2 };
  }

  /* ----- captain armband ----- */
  if (k === 'fbband') {
    const c = fbHex(L.fill, '#ffd23f'), w = 520 * P, h = 200 * P;
    X.save(); pop(.5, .4); X.rotate(-.05);
    X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30 * P; X.shadowOffsetY = 14 * P; X.beginPath(); X.moveTo(-w / 2, -h / 2); X.quadraticCurveTo(0, -h / 2 - 40 * P, w / 2, -h / 2); X.lineTo(w / 2, h / 2); X.quadraticCurveTo(0, h / 2 - 40 * P, -w / 2, h / 2); X.closePath(); X.fillStyle = c; X.fill(); X.restore();
    const g = X.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(.3, 'rgba(255,255,255,.12)'); g.addColorStop(.7, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); X.fillStyle = g; X.beginPath(); X.moveTo(-w / 2, -h / 2); X.quadraticCurveTo(0, -h / 2 - 40 * P, w / 2, -h / 2); X.lineTo(w / 2, h / 2); X.quadraticCurveTo(0, h / 2 - 40 * P, -w / 2, h / 2); X.closePath(); X.fill();
    X.strokeStyle = fbMix(c, '#000000', .3); X.lineWidth = 6 * P; [-1, 1].forEach(sd => { X.beginPath(); X.moveTo(-w / 2 + 10 * P, sd * (h / 2 - 22 * P) - 16 * P); X.quadraticCurveTo(0, sd * (h / 2 - 22 * P) - 56 * P, w / 2 - 10 * P, sd * (h / 2 - 22 * P) - 16 * P); X.stroke(); });
    X.fillStyle = fbHex(L.color, '#111318'); X.textAlign = 'center'; X.textBaseline = 'middle'; wgFont('400', String(L.text || 'C').slice(0, 3).toUpperCase(), 140 * P, FB_DISP, w * .6); X.fillText(String(L.text || 'C').slice(0, 3).toUpperCase(), 0, -14 * P);
    X.restore(); return { hw: w / 2, hh: h / 2 + 30 * P };
  }
  return null;
};
function lerp2(a, b, q) { return a + (b - a) * q; }
