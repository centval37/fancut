/* =====================================================================
   Video on top (overlay), like a commentary or reaction video.
   - It sits over every scene, from "Starts at" for as long as it plays.
   - Its own settings: remove background (cutout or green screen), shape,
     border or outline, shadow, look, see-through, mirror, zoom, timing,
     sound, size and place. Drag it and pinch it like any other box.
   - Uses the drawing helpers and state (X, W, H, U, S, cover, rr, scratch,
     el, pills, rangeRow, colorRow, toast) from motion.html.
   ===================================================================== */
const OVL_MP = '1.4.0';
const OVL_MODEL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
const OVL_MAX = 60.5;   // seconds

function ovlNew(f, el, url) {
  const dur = el.duration;
  return {
    kind: 'ovl', id: 'ov' + Math.random().toString(36).slice(2, 8), label: 'Video on top', name: f.name,
    el, url, dur, vw: el.videoWidth || 720, vh: el.videoHeight || 1280,
    start: 0, trim: 0, len: dur,
    x: .7, y: .72, w: .42, size: 1, rot: 0,
    bg: 'keep',            // keep | ai | green
    shape: 'box', ratio: 'own', round: .18,
    back: 'none', backC: '#ffd166',   // behind a cutout: none | circle | box
    bw: 6, bc: '#ffffff', shadow: 'soft',
    look: 'none', op: 1, mirror: false, zoom: 1, fy: .4,
    anim: 'pop', vol: 1,
    masks: null, scan: 0, keyTol: .5
  };
}

/* ---------- size of the shape on screen ---------- */
function ovlBox(O) {
  const w = W * O.w, own = (O.vh || 16) / (O.vw || 9);
  if (O.bg !== 'keep') return { w, h: w * own };
  if (O.shape === 'circle') return { w, h: w };
  if (O.shape === 'phone') return { w, h: w * 2.05 };
  const r = { own, tall: 16 / 9, square: 1, wide: 9 / 16, portrait: 5 / 4 }[O.ratio] || own;
  return { w, h: w * r };
}
// the part of the video that fills a w x h box (zoom and focus), as [sx, sy, sw, sh] in 0..1
function ovlCrop(O, w, h) {
  const a = (O.vw || 9) / (O.vh || 16), k = Math.max(w / a, h);     // video scaled to cover
  const vw = a * k * O.zoom, vh = k * O.zoom, cw = w / vw, ch = h / vh;
  return [(1 - cw) * .5, (1 - ch) * clamp(O.fy), cw, ch];
}
function ovlShape(g, O, w, h, grow) {
  const x = -w / 2 - grow, y = -h / 2 - grow, ww = w + grow * 2, hh = h + grow * 2;
  g.beginPath();
  if (O.shape === 'circle') g.ellipse(0, 0, ww / 2, hh / 2, 0, 0, Math.PI * 2);
  else {
    const r = O.shape === 'phone' ? Math.min(ww, hh) * .16 : Math.min(ww, hh) / 2 * O.round;
    const rad = Math.min(r + (grow > 0 ? grow * .6 : 0), ww / 2, hh / 2);
    g.moveTo(x + rad, y); g.arcTo(x + ww, y, x + ww, y + hh, rad); g.arcTo(x + ww, y + hh, x, y + hh, rad); g.arcTo(x, y + hh, x, y, rad); g.arcTo(x, y, x + ww, y, rad); g.closePath();
  }
}

/* ---------- the colour look, on an opaque picture ---------- */
function ovlLook(g, w, h, look) {
  if (look === 'none') return;
  g.save();
  if (look === 'bw') { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, 0, w, h); }
  else if (look === 'warm') { g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,140,40,.5)'; g.fillRect(0, 0, w, h); }
  else if (look === 'cool') { g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(40,120,255,.5)'; g.fillRect(0, 0, w, h); }
  else if (look === 'bright') { g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 0, w, h); }
  else if (look === 'vintage') { g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,200,140,.45)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighten'; g.fillStyle = 'rgba(40,32,28,.55)'; g.fillRect(0, 0, w, h); }
  g.restore();
}

/* ---------- masks: which pixels are you ---------- */
function ovlMaskAt(O, vt) {
  const M = O.masks; if (!M || !M.list.length) return null;
  let lo = 0, hi = M.list.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (M.list[mid].t <= vt) lo = mid; else hi = mid - 1; }
  const m = scratch('ovm-' + O.id, M.w, M.h);
  if (O._mi !== lo || O._mc !== m.cv) {
    O._mi = lo; O._mc = m.cv;
    const a = M.list[lo].a, im = m.g.createImageData(M.w, M.h), d = im.data;
    for (let i = 0, j = 0; i < a.length; i++, j += 4) { d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = a[i]; }
    m.g.putImageData(im, 0, 0);
  }
  return m.cv;
}
function ovlGreen(O, src) {   // green screen: a soft mask from the colour, made fresh each frame
  const kw = 160, kh = Math.max(16, Math.round(kw * (O.vh || 16) / (O.vw || 9))), k = scratch('ovk-' + O.id, kw, kh, true);
  k.g.clearRect(0, 0, kw, kh); k.g.drawImage(src, 0, 0, kw, kh);
  let im; try { im = k.g.getImageData(0, 0, kw, kh); } catch (_) { return null; }
  if (!im || !im.data) return null;
  const d = im.data, t = .15 + (O.keyTol || .5) * .5;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], b = d[i + 2], m = Math.max(r, b), g2 = (gg - m) / Math.max(1, gg);
    const a = 1 - clamp((g2 - t * .35) / .25);
    d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * 255);
  }
  k.g.putImageData(im, 0, 0); return k.cv;
}

/* ---------- draw one overlay ---------- */
function ovlAnim(O, local) {
  const len = O.len, qi = clamp(local / .45), qo = clamp((len - local) / .35), q = Math.min(qi, qo), e = E.out(q);
  const o = { a: 1, s: 1, dx: 0, dy: 0 };
  if (O.anim === 'none') return o;
  if (O.anim === 'pop') { o.s = q >= 1 ? 1 : E.back(q) * .9 + .1; o.a = clamp(q * 3); }
  else if (O.anim === 'fade') o.a = e;
  else if (O.anim === 'up') { o.dy = (1 - e) * H * .25; o.a = clamp(q * 2); }
  else if (O.anim === 'side') { o.dx = (1 - e) * W * (O.x > .5 ? .6 : -.6); }
  else if (O.anim === 'zoom') { o.s = .4 + .6 * e; o.a = e; }
  return o;
}
function drawOverlays(t, record) {
  if (!S.ovls || !S.ovls.length) return;
  S.ovls.forEach(O => {
    if (O.hidden) return;
    const local = t - O.start; if (local < 0 || local > O.len) return;
    const src = S.exporting ? (O.xel || O.el) : O.el;
    if (!src || src.readyState < 2) return;
    const { w, h } = ovlBox(O), an = ovlAnim(O, local), s = (O.size || 1) * an.s;
    const cx = W * O.x + an.dx, cy = H * O.y + an.dy, rot = (O.rot || 0) * Math.PI / 180;
    // 1. the picture at screen size, with zoom, mirror and look
    const pw = Math.max(8, Math.round(w * s)), ph = Math.max(8, Math.round(h * s)), p = scratch('ovp-' + O.id, pw, ph);
    const g = p.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, pw, ph);
    const [sx, sy, sw, sh] = ovlCrop(O, w, h), vw = src.videoWidth || O.vw, vh = src.videoHeight || O.vh;
    g.save(); if (O.mirror) { g.translate(pw, 0); g.scale(-1, 1); }
    g.drawImage(src, sx * vw, sy * vh, sw * vw, sh * vh, 0, 0, pw, ph);
    ovlLook(g, pw, ph, O.look);
    // 2. take the background away
    let cut = false;
    if (O.bg !== 'keep') {
      const m = O.bg === 'ai' ? ovlMaskAt(O, src.currentTime) : ovlGreen(O, src);
      if (m) { g.globalCompositeOperation = 'destination-in'; g.drawImage(m, sx * m.width, sy * m.height, sw * m.width, sh * m.height, 0, 0, pw, ph); cut = true; }
    }
    g.restore();
    // 3. onto the video
    X.save(); X.globalAlpha *= an.a * (O.op == null ? 1 : O.op);
    X.translate(cx, cy); X.rotate(rot);
    const sh2 = O.shadow === 'none' ? 0 : O.shadow === 'strong' ? 1 : .55, bw = (O.bw || 0) * U * 1.6;
    const shadowOn = () => { if (!sh2) return; X.shadowColor = `rgba(0,0,0,${.35 + sh2 * .3})`; X.shadowBlur = (24 + sh2 * 40) * U; X.shadowOffsetY = (8 + sh2 * 14) * U; };
    const shadowOff = () => { X.shadowColor = 'transparent'; X.shadowBlur = 0; X.shadowOffsetY = 0; };
    if (O.bg === 'keep' || !cut) {
      if (O.shape === 'phone') {
        const b = Math.max(bw, 12 * U * s); shadowOn(); X.fillStyle = '#0b0b0c'; ovlShape(X, O, pw, ph, b); X.fill(); shadowOff();
        if (O.bw) { X.lineWidth = 3 * U; X.strokeStyle = O.bc; ovlShape(X, O, pw, ph, b); X.stroke(); }
        X.save(); ovlShape(X, O, pw, ph, 0); X.clip(); X.drawImage(p.cv, -pw / 2, -ph / 2); X.restore();
        X.fillStyle = '#0b0b0c'; rr(-pw * .14, -ph / 2 + 10 * U * s, pw * .28, 22 * U * s, 11 * U * s); X.fill();
      } else {
        shadowOn(); X.fillStyle = bw ? O.bc : '#000'; ovlShape(X, O, pw, ph, bw); X.fill(); shadowOff();
        X.save(); ovlShape(X, O, pw, ph, 0); X.clip(); X.drawImage(p.cv, -pw / 2, -ph / 2); X.restore();
      }
    } else {
      // a cutout: an optional shape behind you, then an outline that follows you, then you
      if (O.back !== 'none') {
        const bs = Math.min(pw, ph) * .92, bo = { shape: O.back === 'circle' ? 'circle' : 'box', round: .22 };
        X.save(); X.translate(0, ph * .5 - bs * .55); shadowOn(); X.fillStyle = O.backC || '#ffd166'; ovlShape(X, bo, bs, bs, 0); X.fill(); shadowOff(); X.restore();
      }
      if (bw > 0) {
        const tt = scratch('ovt-' + O.id, pw, ph); tt.g.setTransform(1, 0, 0, 1, 0, 0); tt.g.globalCompositeOperation = 'source-over'; tt.g.clearRect(0, 0, pw, ph);
        tt.g.drawImage(p.cv, 0, 0); tt.g.globalCompositeOperation = 'source-in'; tt.g.fillStyle = O.bc || '#fff'; tt.g.fillRect(0, 0, pw, ph);
        if (O.back === 'none') shadowOn();
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; X.drawImage(tt.cv, -pw / 2 + Math.cos(a) * bw, -ph / 2 + Math.sin(a) * bw); }
        shadowOff();
      } else if (O.back === 'none') shadowOn();
      X.drawImage(p.cv, -pw / 2, -ph / 2); shadowOff();
    }
    X.restore();
    if (record) S.hits.push({ L: O, cx, cy, rot, s: 1, hw: pw / 2 + bw, hh: ph / 2 + bw });
  });
}

/* ---------- play it in step with the video ---------- */
function ovlAudio(O) {
  if (O.gain) { O.gain.gain.value = O.vol; return; }
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    O.gain = actx.createGain(); O.gain.gain.value = O.vol; O.gain.connect(actx.destination);
    actx.createMediaElementSource(O.el).connect(O.gain); O.el.muted = false;
  } catch (e) { console.warn(e); O.el.muted = O.vol < .01; }
}
function syncOverlays(force) {
  if (!S.ovls || S.exporting) return;
  S.ovls.forEach(O => {
    const v = O.el, local = S.t - O.start, live = local >= 0 && local < O.len, want = O.trim + clamp(local, 0, O.len);
    if (force || Math.abs(v.currentTime - want) > .3) { if (Math.abs(v.currentTime - want) > .04) try { v.currentTime = want; } catch (_) {} }
    if (live && S.playing && !O.hidden) {
      if (v.paused) { ovlAudio(O); if (actx && actx.state === 'suspended') actx.resume(); v.play().catch(() => {}); }
    } else if (!v.paused) v.pause();
  });
}
function ovlRemove(O) {
  const i = S.ovls.indexOf(O); if (i >= 0) S.ovls.splice(i, 1);
  try { O.el.pause(); O.el.remove(); URL.revokeObjectURL(O.url); } catch (_) {}
  if (O.gain) try { O.gain.disconnect(); } catch (_) {}
  O.scanStop = true;
}
async function ovlPick(f) {
  if (!f) return;
  if (!/^video\//.test(f.type) && !/\.(mp4|mov|m4v|webm)$/i.test(f.name)) return toast('Pick a video.');
  const url = URL.createObjectURL(f), v = makeVideoEl(url, false);
  try { await whenMeta(v); } catch (e) { v.remove(); return toast('Could not open that video.'); }
  if (!(v.duration > 0)) { v.remove(); return toast('Could not read that video.'); }
  if (v.duration > OVL_MAX) { v.remove(); URL.revokeObjectURL(url); return toast('Pick a video up to 60 seconds long.', 4000); }
  v.loop = false;
  const O = ovlNew(f, v, url); O.start = 0;
  O.len = Math.min(O.dur, Math.max(.5, total() - O.start));
  S.ovls = S.ovls || []; S.ovls.push(O); O.label = 'Video on top' + (S.ovls.length > 1 ? ' ' + S.ovls.length : '');
  S.sel = O; seek(O.start + .05, true); show('edit');
  toast(O.dur > O.len + .1 ? `It plays for ${O.len.toFixed(1)} s, until your video ends. Change it in its settings.` : 'Added on top. Drag it, pinch it, or change it below.', 4200);
}

/* ---------- remove the background with the cutout model ---------- */
let ovlSeg = null, ovlTs = 0;
async function ovlLoadSeg() {
  if (ovlSeg) return ovlSeg;
  const { FilesetResolver, ImageSegmenter } = await import(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${OVL_MP}/vision_bundle.mjs`);
  const files = await FilesetResolver.forVisionTasks(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${OVL_MP}/wasm`);
  const opts = d => ({ baseOptions: { modelAssetPath: OVL_MODEL, delegate: d }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false });
  const probe = document.createElement('canvas'); probe.width = 64; probe.height = 64; probe.getContext('2d').fillRect(0, 0, 64, 64);
  try { ovlSeg = await ImageSegmenter.createFromOptions(files, opts('GPU')); ovlSeg.segmentForVideo(probe, ++ovlTs).close(); }
  catch (_) { try { ovlSeg && ovlSeg.close(); } catch (__) {} ovlSeg = await ImageSegmenter.createFromOptions(files, opts('CPU')); ovlSeg.segmentForVideo(probe, ++ovlTs).close(); }
  return ovlSeg;
}
async function ovlScan(O) {
  if (O.scanning || (O.masks && O.masks.list.length)) return;
  O.scanning = true; O.scan = 0; O.scanStop = false; ovlStatus(O, 'Getting the cutout ready (first time only)…');
  try {
    const seg = await ovlLoadSeg();
    ovlStatus(O, 'Finding you in the video. It plays once, quietly…');
    const v = makeVideoEl(O.url, true); await whenMeta(v);
    const mw = 128, mh = Math.min(320, Math.max(64, Math.round(mw * v.videoHeight / v.videoWidth)));
    const sm = document.createElement('canvas'); sm.width = mw; sm.height = mh; const sg = sm.getContext('2d', { willReadFrequently: true });
    const list = []; let lastT = -1;
    v.playbackRate = 1.5; await v.play();
    await new Promise(res => {
      v.onended = res; v.onerror = res;
      const step = (mt) => {
        if (O.scanStop) { v.pause(); return res(); }
        if (mt - lastT >= 1 / 12) {
          lastT = mt; sg.drawImage(v, 0, 0, mw, mh); ovlTs = Math.max(ovlTs + 1, Math.round(performance.now()));
          const r = seg.segmentForVideo(sm, ovlTs), m = r.confidenceMasks[0].getAsFloat32Array(), a = new Uint8Array(m.length);
          for (let i = 0; i < m.length; i++) a[i] = Math.min(255, Math.max(0, Math.round((m[i] - .35) / .3 * 255)));
          r.close(); list.push({ t: mt, a });
          O.scan = mt / O.dur; ovlStatus(O, `Finding you in the video… ${Math.round(O.scan * 100)}%`);
        }
      };
      if ('requestVideoFrameCallback' in v) { const f = (_, m) => { step(m.mediaTime); if (!v.ended && !v.paused) v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
      else { const f = () => { step(v.currentTime); if (!v.ended && !v.paused) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    });
    v.remove();
    if (!O.scanStop) { O.masks = { w: mw, h: mh, list }; O._mi = -1; O.scan = 1; ovlStatus(O, 'Background removed. Pick an outline or a shape behind you below.'); }
  } catch (e) { console.error(e); ovlStatus(O, 'Could not remove the background on this phone. Try the green screen option.'); O.bg = 'keep'; }
  O.scanning = false;
}
function ovlStatus(O, t) { O.status = t; const e = document.getElementById('ovlSt'); if (e && S.sel === O) e.textContent = t; }

/* ---------- its settings ---------- */
function renderOvl(sh, O) {
  const rd = () => renderEdit();
  const top = el('div', 'row');
  const ch = el('label', 'btn', 'Change video'); const inp = el('input'); inp.type = 'file'; inp.accept = 'video/*';
  inp.onchange = async e => { const f = e.target.files[0]; if (!f) return; const keep = Object.assign({}, O); ovlRemove(O); await ovlPick(f); const N = S.sel; if (N && N.kind === 'ovl') ['x', 'y', 'w', 'size', 'rot', 'shape', 'ratio', 'round', 'bw', 'bc', 'shadow', 'look', 'op', 'mirror', 'anim', 'start', 'back', 'backC'].forEach(k => { N[k] = keep[k]; }); if (N && N.bg !== keep.bg && keep.bg !== 'keep') { N.bg = keep.bg; if (N.bg === 'ai') ovlScan(N); } renderEdit(); };
  ch.appendChild(inp);
  const db = el('button', 'btn bad', 'Delete'); db.onclick = () => { ovlRemove(O); S.sel = null; renderEdit(); toast('Deleted.'); };
  top.append(ch, db); sh.appendChild(top);
  sh.appendChild(el('p', 'note', 'This video plays on top of every scene, like a commentary. Drag it to move it and pinch it to change its size.'));

  sh.appendChild(el('h4', null, 'Background'));
  const bb = el('div', 'opts'); sh.appendChild(bb);
  pills(bb, [['keep', 'Keep it'], ['ai', 'Remove background'], ['green', 'Remove green screen']], O.bg, v => { O.bg = v; if (v === 'ai') ovlScan(O); rd(); });
  if (O.bg === 'ai') { const st = el('p', 'note', O.status || (O.masks ? 'Background removed.' : 'Starting…')); st.id = 'ovlSt'; sh.appendChild(st); if (!O.masks && !O.scanning) ovlScan(O); }
  if (O.bg === 'green') sh.appendChild(rangeRow('How much green to remove', .1, 1, .01, O.keyTol || .5, v => Math.round(v * 100) + '%', v => { O.keyTol = v; }));

  if (O.bg === 'keep') {
    sh.appendChild(el('h4', null, 'Shape'));
    const sb = el('div', 'opts'); sh.appendChild(sb);
    pills(sb, [['box', 'Box'], ['circle', 'Circle'], ['phone', 'Phone']], O.shape, v => { O.shape = v; rd(); });
    if (O.shape === 'box') {
      const rb = el('div', 'opts'); sh.appendChild(rb);
      pills(rb, [['own', 'Like the video'], ['tall', 'Tall'], ['portrait', 'Portrait'], ['square', 'Square'], ['wide', 'Wide']], O.ratio, v => { O.ratio = v; });
      sh.appendChild(rangeRow('Round corners', 0, 1, .01, O.round, v => Math.round(v * 100) + '%', v => { O.round = v; }));
    }
    sh.appendChild(rangeRow('Border', 0, 20, 1, O.bw, v => v ? v + '' : 'None', v => { O.bw = v; }));
    sh.appendChild(el('h4', null, 'Border colour')); sh.appendChild(colorRow(O.bc, c => { O.bc = c || '#ffffff'; }));
  } else {
    sh.appendChild(el('h4', null, 'Behind you'));
    const kb = el('div', 'opts'); sh.appendChild(kb);
    pills(kb, [['none', 'Nothing'], ['circle', 'Circle'], ['box', 'Box']], O.back, v => { O.back = v; rd(); });
    if (O.back !== 'none') { sh.appendChild(el('h4', null, 'Shape colour')); sh.appendChild(colorRow(O.backC, c => { O.backC = c || '#ffd166'; })); }
    sh.appendChild(rangeRow('Outline around you', 0, 20, 1, O.bw, v => v ? v + '' : 'None', v => { O.bw = v; }));
    sh.appendChild(el('h4', null, 'Outline colour')); sh.appendChild(colorRow(O.bc, c => { O.bc = c || '#ffffff'; }));
  }
  sh.appendChild(el('h4', null, 'Shadow'));
  const shb = el('div', 'opts'); sh.appendChild(shb); pills(shb, [['none', 'None'], ['soft', 'Soft'], ['strong', 'Strong']], O.shadow, v => { O.shadow = v; });

  sh.appendChild(el('h4', null, 'Look'));
  const lb = el('div', 'opts'); sh.appendChild(lb);
  pills(lb, [['none', 'Normal'], ['bright', 'Bright'], ['warm', 'Warm'], ['cool', 'Cool'], ['bw', 'Black and white'], ['vintage', 'Old film']], O.look, v => { O.look = v; });
  sh.appendChild(rangeRow('See-through', .1, 1, .01, O.op, v => Math.round(v * 100) + '%', v => { O.op = v; }));
  const mr = el('label', 'tg', 'Mirror (flip left to right)'); const mi = el('input'); mi.type = 'checkbox'; mi.checked = O.mirror; mi.onchange = () => { O.mirror = mi.checked; }; mr.appendChild(mi); sh.appendChild(mr);
  sh.appendChild(rangeRow('Zoom in on the video', 1, 3, .01, O.zoom, v => Math.round(v * 100) + '%', v => { O.zoom = v; }));
  sh.appendChild(rangeRow('Show higher or lower part', 0, 1, .01, O.fy, v => Math.round(v * 100) + '%', v => { O.fy = v; }));

  sh.appendChild(el('h4', null, 'How it comes in and goes out'));
  const ab = el('div', 'opts'); sh.appendChild(ab);
  pills(ab, [['pop', 'Pop'], ['fade', 'Fade'], ['up', 'Slide up'], ['side', 'From the side'], ['zoom', 'Zoom'], ['none', 'Just appear']], O.anim, v => { O.anim = v; seek(O.start + .01, true); });

  sh.appendChild(el('h4', null, 'Timing'));
  const T = total(), fixLen = () => { O.len = clamp(O.len, .5, Math.max(.5, Math.min(O.dur - O.trim, T - O.start))); };
  sh.appendChild(rangeRow('Starts at', 0, Math.max(.1, T - .5), .05, O.start, v => v.toFixed(1) + ' s', v => { O.start = v; fixLen(); }));
  sh.appendChild(rangeRow('Skip the start of the clip', 0, Math.max(.1, O.dur - .5), .05, O.trim, v => v.toFixed(1) + ' s', v => { O.trim = v; fixLen(); }));
  sh.appendChild(rangeRow('Plays for', .5, Math.max(.6, Math.min(O.dur, T)), .05, O.len, v => v.toFixed(1) + ' s', v => { O.len = v; fixLen(); }));
  const tr = el('div', 'row');
  const here = el('button', 'btn', 'Start it here'); here.onclick = () => { O.start = clamp(S.t, 0, T - .5); fixLen(); rd(); toast('It now starts at ' + O.start.toFixed(1) + ' s.'); };
  const all = el('button', 'btn', 'Play it to the end'); all.onclick = () => { O.len = 9999; fixLen(); rd(); };
  const watch = el('button', 'btn', 'Watch it'); watch.onclick = () => seek(O.start + .01, true);
  tr.append(here, all, watch); sh.appendChild(tr);

  sh.appendChild(el('h4', null, 'Sound'));
  sh.appendChild(rangeRow('Its volume', 0, 1.5, .05, O.vol, v => v ? Math.round(v * 100) + '%' : 'Muted', v => { O.vol = v; if (O.gain) O.gain.gain.value = v; }));

  sh.appendChild(el('h4', null, 'Size and place'));
  sh.appendChild(rangeRow('Size', .3, 2.4, .01, O.size, v => Math.round(v * 100) + '%', v => { O.size = v; }));
  sh.appendChild(rangeRow('Across', 0, 1, .01, O.x, v => Math.round(v * 100) + '%', v => { O.x = v; }));
  sh.appendChild(rangeRow('Up and down', 0, 1, .01, O.y, v => Math.round(v * 100) + '%', v => { O.y = v; }));
  sh.appendChild(rangeRow('Turn', -30, 30, 1, O.rot, v => v + '°', v => { O.rot = v; }));
  const pr = el('div', 'opts'); sh.appendChild(pr);
  [['Bottom right', .72, .74], ['Bottom left', .28, .74], ['Top right', .72, .22], ['Top left', .28, .22], ['Middle', .5, .5]].forEach(([n, x, y]) => { const b = el('button', 'pill', n); b.onclick = () => { O.x = x; O.y = y; rd(); }; pr.appendChild(b); });
  const hb = el('label', 'tg', 'Hide it for now'); const hi = el('input'); hi.type = 'checkbox'; hi.checked = !!O.hidden; hi.onchange = () => { O.hidden = hi.checked; syncOverlays(true); }; hb.appendChild(hi); sh.appendChild(hb);
}

/* ---------- the Add sheet part ---------- */
function renderAddOvl() {
  const box = document.getElementById('addOvl'); if (!box) return;
  box.innerHTML = '';
  const lab = el('label', 'btn pri', '+ Add a video on top'); const inp = el('input'); inp.type = 'file'; inp.accept = 'video/*';
  inp.onchange = e => ovlPick(e.target.files[0]).catch(showErr); lab.appendChild(inp); box.appendChild(lab);
  (S.ovls || []).forEach(O => { const b = el('button', 'btn', 'Edit ' + O.label.toLowerCase()); b.onclick = () => { S.sel = O; if (S.t < O.start || S.t > O.start + O.len) seek(O.start + .05, false); show('edit'); }; box.appendChild(b); });
}

/* ---------- making the video: each overlay gets its own player with sound ---------- */
async function ovlExportStart(ac, dest) {
  const list = (S.ovls || []).filter(O => !O.hidden);
  const unlock = [];
  list.forEach(O => {
    const v = makeVideoEl(O.url, false); O.xel = v; O.xon = false;
    const g = ac.createGain(); g.gain.value = O.vol; ac.createMediaElementSource(v).connect(g); g.connect(dest);
    unlock.push(v.play().then(() => v.pause()).catch(() => {}));
  });
  await Promise.all(unlock);
  for (const O of list) { await whenMeta(O.xel); await new Promise(r => { const v = O.xel; if (Math.abs(v.currentTime - O.trim) < .02) return r(); v.addEventListener('seeked', r, { once: true }); v.currentTime = O.trim; setTimeout(r, 1500); }); }
}
function ovlExportStep(t) {
  (S.ovls || []).forEach(O => {
    const v = O.xel; if (!v) return;
    const local = t - O.start, live = local >= 0 && local < O.len;
    if (live && !O.xon) { O.xon = true; if (Math.abs(v.currentTime - (O.trim + local)) > .1) try { v.currentTime = O.trim + local; } catch (_) {} v.play().catch(() => {}); }
    else if (!live && O.xon && !v.paused) v.pause();
  });
}
function ovlExportEnd() { (S.ovls || []).forEach(O => { if (O.xel) { try { O.xel.pause(); O.xel.remove(); } catch (_) {} O.xel = null; O.xon = false; } }); }
