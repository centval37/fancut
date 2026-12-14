/* Umacut motion videos: a timeline like a normal phone video editor.
   The preview stays on top. Under it, the time ruler, the scenes as a film strip, one strip for each
   text, picture or effect, the videos on top and the music. The green line in the middle is "now":
   slide the timeline under it to move through the video. Tap a strip to edit it, drag it to move it,
   drag its ends to change when it starts and stops. Pinch, or use - and +, to zoom.
   This file only changes how editing looks and works. Drawing and export are untouched, so the
   finished video keeps the same quality. */
(function () {
  const TL = { pps: 60, lastSet: -1, userAt: 0, drag: null, sig: '', thumbSig: '', thumbAt: 0, thumbs: [], selScene: -1, sheetOn: null, lanes: 0 };
  window.TL = TL;
  const view = $('tlView'), inner = $('tlInner');
  const RULER = 20, SCENE_H = 48, LANE = 28, GAP = 4;
  const KIND = { text: ['Text', 'k-text'], pro: ['Motion design', 'k-pro'], fx: ['Effect', 'k-fx'], vir: ['Sticker', 'k-vir'], pic: ['Picture', 'k-pic'], media: ['Your video', 'k-pic'], cards: ['Cards', 'k-pic'], duo: ['Before and after', 'k-pic'], pile: ['Photo pile', 'k-pic'], follow: ['Follow card', 'k-pic'] };
  const sec1 = s => (Math.round(s * 10) / 10).toFixed(1);
  const fmt2 = s => { const d = Math.round(Math.max(0, s) * 10), m = Math.floor(d / 600), r = d - m * 600; return m + ':' + String(Math.floor(r / 10)).padStart(2, '0') + '.' + (r % 10); };
  const pad = () => Math.round(view.clientWidth / 2);

  function labelOf(L) {
    const k = KIND[L.kind];
    if (L.kind === 'text') return String(L.text || 'Text').replace(/\s+/g, ' ').slice(0, 40);
    if (L.kind === 'fx') return 'Effect: ' + (L.label || L.fx || '');
    return (L.label && L.label !== L.kind ? L.label : (k ? k[0] : 'Layer'));
  }
  // every layer as a strip: when it starts and stops on the whole video's clock
  function strips() {
    const out = [];
    S.scenes.forEach((sc, si) => {
      const s0 = sceneStart(si), s1 = s0 + sdur(sc);
      sc.layers.forEach(L => {
        const a = Math.min(s1 - .1, s0 + (L.kind === 'fx' ? 0 : (L.at || 0)) * S.k);
        const b = L.dur && L.kind !== 'fx' ? Math.min(s1, s0 + ((L.at || 0) + L.dur) * S.k) : s1;
        out.push({ L, si, a, b: Math.max(a + .1, b), s0, s1 });
      });
    });
    // put each strip in the first row that is free at that time: words and pictures first, whole-screen effects after them
    const ends = [], order = out.filter(x => x.L.kind !== 'fx').concat(out.filter(x => x.L.kind === 'fx'));
    order.forEach(x => { let r = ends.findIndex(e => e <= x.a + .001); if (r < 0) { r = ends.length; ends.push(0); } ends[r] = x.b; x.lane = r; });
    TL.lanes = ends.length;
    return out;
  }
  function signature() {
    return [S.k.toFixed(4), S.music, TL.pps, view.clientWidth, (S.ovls || []).map(O => [O.id, O.start, O.len, O.trim, O.hidden].join(',')).join('|'),
      S.scenes.map(sc => sc.id + ':' + sc.dur + ':' + (sc.trans && sc.trans.type) + ':' + sc.name + ':' + sc.layers.map(L => [L.id, L.at, L.dur, L.hidden ? 1 : 0, L.kind === 'text' ? L.text : (L.label || '')].join(',')).join(';')).join('/'),
      S.sel ? (S.sel.id || '') : '', TL.selScene].join('#');
  }

  /* ---------- small pictures of each scene for the film strip ---------- */
  const tc = document.createElement('canvas'); tc.width = PV_W; tc.height = PV_H;
  const sm = document.createElement('canvas'); sm.width = 54; sm.height = 96;
  function makeThumbs() {
    const keep = { exporting: S.exporting, hits: S.hits, gt: S.gt, sel: S.sel };
    const out = [];
    try {
      S.exporting = true; S.sel = null;
      S.scenes.forEach((sc, i) => {
        const t = sceneStart(i) + Math.min(sdur(sc) - .05, Math.max(sdur(sc) * .6, Math.min(sdur(sc) * .9, 1.6)));
        drawFrame(t, tc, mainSrc());
        const g = sm.getContext('2d'); g.clearRect(0, 0, 54, 96); g.drawImage(tc, 0, 0, 54, 96);
        out.push(sm.toDataURL('image/jpeg', .7));
      });
    } catch (e) { console.warn(e); }
    finally { S.exporting = keep.exporting; S.hits = keep.hits; S.gt = keep.gt; S.sel = keep.sel; }
    TL.thumbs = out;
    [...inner.querySelectorAll('.tlsc')].forEach(b => { const u = out[+b.dataset.i]; if (u) b.style.backgroundImage = 'url(' + u + ')'; });
  }

  /* ---------- draw the timeline ---------- */
  function render() {
    if (!S.scenes.length) return;
    if (!TL.zoomed) { TL.zoomed = true; TL.pps = clamp(Math.round(view.clientWidth * .8 / Math.max(1, total())), 24, 90); }
    const p = pad(), T = total(), pps = TL.pps, W = Math.ceil(T * pps);
    const st = strips(), ov = S.ovls || [];
    let y = RULER + SCENE_H + GAP;
    const laneY = r => y + r * LANE;
    const ovY = laneY(TL.lanes), muY = ovY + ov.length * LANE;
    const H = muY + (S.music && S.music !== 'none' ? LANE : 0) + 6;
    inner.style.width = (p * 2 + W) + 'px'; inner.style.height = H + 'px';
    let h = '';
    // ruler: a label every 1, 2 or 5 seconds, dots in between
    const step = pps >= 90 ? 1 : pps >= 40 ? 2 : 5;
    for (let n = 0; n * step / 2 <= T + .001; n++) {
      const s = n * step / 2, x = p + s * pps, lab = n % 2 === 0;
      h += lab ? `<span class="tlr" style="left:${x}px">${s < 60 ? Math.round(s) + 's' : fmt(s)}</span>` : `<i class="tld" style="left:${x}px"></i>`;
    }
    // scenes, like clips in a film strip
    S.scenes.forEach((sc, i) => {
      const a = sceneStart(i), w = sdur(sc) * pps, sel = TL.selScene === i;
      h += `<button class="tlsc${sel ? ' sel' : ''}" data-i="${i}" style="left:${p + a * pps}px;width:${Math.max(4, w - 2)}px;top:${RULER}px;height:${SCENE_H}px;${TL.thumbs[i] ? `background-image:url(${TL.thumbs[i]})` : ''}" aria-label="Scene ${i + 1}: ${esc(sc.name)}, ${sec1(sdur(sc))} seconds"><b>${i + 1}</b><span>${esc(sc.name)}</span>${sel ? `<em>${sec1(sdur(sc))}s</em><i class="tlh r" data-h="scene" role="button" aria-label="Drag to make this scene longer or shorter"></i>` : ''}</button>`;
      if (i > 0) h += `<button class="tltr${sc.trans && sc.trans.type !== 'cut' ? ' on' : ''}" data-i="${i}" style="left:${p + a * pps}px;top:${RULER + SCENE_H / 2}px" aria-label="Transition into scene ${i + 1}"></button>`;
    });
    h += `<button class="tladd" style="left:${p + W + 6}px;top:${RULER + 6}px" aria-label="Add a scene from a template">+</button>`;
    // layers
    st.forEach((x, n) => {
      const k = KIND[x.L.kind] || ['Layer', 'k-other'], sel = S.sel === x.L;
      h += `<button class="tls ${k[1]}${sel ? ' sel' : ''}${x.L.hidden ? ' off' : ''}" data-n="${n}" style="left:${p + x.a * pps}px;width:${Math.max(6, (x.b - x.a) * pps - 2)}px;top:${laneY(x.lane)}px" aria-label="${esc(labelOf(x.L))}, ${sec1(x.a)} to ${sec1(x.b)} seconds"><span>${esc(labelOf(x.L))}</span>${sel ? `<em>${sec1(x.b - x.a)}s</em><i class="tlh l" data-h="l" role="button" aria-label="Drag to change where it starts"></i><i class="tlh r" data-h="r" role="button" aria-label="Drag to change where it ends"></i>` : ''}</button>`;
    });
    // videos on top
    ov.forEach((O, j) => {
      const sel = S.sel === O;
      h += `<button class="tls k-ovl${sel ? ' sel' : ''}${O.hidden ? ' off' : ''}" data-o="${j}" style="left:${p + O.start * pps}px;width:${Math.max(6, O.len * pps - 2)}px;top:${ovY + j * LANE}px" aria-label="${esc(O.label)}, ${sec1(O.start)} to ${sec1(O.start + O.len)} seconds"><span>${esc(O.label)}</span>${sel ? `<em>${sec1(O.len)}s</em><i class="tlh l" data-h="l" role="button" aria-label="Drag to change where it starts"></i><i class="tlh r" data-h="r" role="button" aria-label="Drag to change where it ends"></i>` : ''}</button>`;
    });
    if (S.music && S.music !== 'none') {
      const m = window.UMusic && UMusic.tracks.find(t => t.id === S.music);
      h += `<button class="tls k-mus" data-m="1" style="left:${p}px;width:${W - 2}px;top:${muY}px" aria-label="Music: ${esc(m ? m.name : 'music')}"><span>♪ ${esc(m ? m.name : 'Music')}</span></button>`;
    }
    inner.innerHTML = h;
    TL.st = st; TL.sig = signature();
    place(true); showPicked();
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // with a panel open the timeline is short, so scroll it down to the picked strip
  function showPicked() {
    const b = inner.querySelector('.tls.sel'); if (!b) return;
    const top = b.offsetTop, bot = top + b.offsetHeight, v = view;
    if (bot > v.scrollTop + v.clientHeight - 4) v.scrollTop = bot - v.clientHeight + 6;
    else if (top < v.scrollTop + RULER + SCENE_H) v.scrollTop = Math.max(0, top - RULER - SCENE_H - 4);
  }
  // keep "now" under the green line
  function place(force) {
    const want = Math.round(S.t * TL.pps);
    if (force || Math.abs(view.scrollLeft - want) > 1) { TL.lastSet = want; view.scrollLeft = want; TL.lastSet = view.scrollLeft; }
  }

  /* ---------- sliding the timeline moves through the video ---------- */
  view.addEventListener('scroll', () => {
    if (TL.drag || Math.abs(view.scrollLeft - TL.lastSet) < 1.5) return;
    TL.userAt = performance.now();
    if (S.playing) setPlaying(false);
    S.t = clamp(view.scrollLeft / TL.pps, 0, total() - .01); TL.lastSet = view.scrollLeft;
    syncVideo(true); syncOverlays(true);
  }, { passive: true });

  /* ---------- tap a strip to edit it ---------- */
  inner.addEventListener('click', e => {
    if (TL.moved) { TL.moved = false; return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('tladd')) return show('tpl');
    if (b.classList.contains('tltr') || b.classList.contains('tlsc')) {
      const i = +b.dataset.i, tr = b.classList.contains('tltr'); TL.selScene = i; S.sel = null; S.scene = i; markScene();
      // tapping the small square between two scenes plays the change so you can see it
      if (tr) seek(Math.max(0, sceneStart(i) - .5), true); else seek(sceneStart(i) + .01, false);
      show('scene'); render(); return;
    }
    if (b.dataset.m) { TL.selScene = -1; S.sel = null; show('media'); render(); return; }
    if (b.dataset.o != null) { const O = (S.ovls || [])[+b.dataset.o]; if (O) { TL.selScene = -1; select(O, true); render(); } return; }
    if (b.dataset.n != null) {
      const x = TL.st[+b.dataset.n]; if (!x) return;
      TL.selScene = -1; S.scene = x.si; markScene(); select(x.L, true); render();
    }
  });

  /* ---------- drag a picked strip to move it, or its ends to change its time ---------- */
  view.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button.sel')) return;
    TL.pan = { x0: e.clientX, s0: view.scrollLeft, moved: false };
  });
  addEventListener('pointermove', e => {
    const P = TL.pan; if (!P) return;
    if (Math.abs(e.clientX - P.x0) > 4) P.moved = true;
    if (P.moved) view.scrollLeft = P.s0 - (e.clientX - P.x0);
  });
  addEventListener('pointerup', () => { if (TL.pan && TL.pan.moved) { TL.moved = true; setTimeout(() => { TL.moved = false; }, 350); } TL.pan = null; });
  inner.addEventListener('pointerdown', e => {
    const hnd = e.target.closest('.tlh'), b = e.target.closest('button.sel'); if (!b) return;
    const d = { id: e.pointerId, x0: e.clientX, kind: hnd ? hnd.dataset.h : 'move', b };
    if (b.classList.contains('tlsc')) { if (!hnd) return; const sc = S.scenes[+b.dataset.i]; d.sc = sc; d.v0 = sc.dur; d.k0 = S.k; }
    else if (b.dataset.o != null) { const O = S.ovls[+b.dataset.o]; d.O = O; d.v0 = { start: O.start, len: O.len, trim: O.trim }; }
    else if (b.dataset.n != null) { const x = TL.st[+b.dataset.n]; d.x = x; d.v0 = { at: x.L.at || 0, dur: x.L.dur || 0, a: x.a, b: x.b }; if (x.L.kind === 'fx') return; }
    else return;
    TL.drag = d; b.setPointerCapture(e.pointerId); e.preventDefault();
  });
  inner.addEventListener('pointermove', e => {
    const d = TL.drag; if (!d || e.pointerId !== d.id) return;
    const ds = (e.clientX - d.x0) / TL.pps; if (Math.abs(e.clientX - d.x0) > 4) d.moved = true; if (!d.moved) return;
    const snap = (v, to) => Math.abs(v - to) * TL.pps < 10 ? to : v;
    if (d.sc) { d.sc.dur = clamp(Math.round((d.v0 + ds / d.k0) * 10) / 10, 1, 30); updateK(); S.musicBuf = null; }
    else if (d.O) {
      const O = d.O, v = d.v0, T = total();
      if (d.kind === 'move') O.start = clamp(snap(snap(v.start + ds, 0), S.t), 0, Math.max(0, T - .5));
      else if (d.kind === 'r') O.len = clamp(snap(v.start + v.len + ds, T) - v.start, .5, O.dur - O.trim);
      else { const c = clamp(ds, -Math.min(v.trim, v.start), v.len - .5); O.trim = v.trim + c; O.start = v.start + c; O.len = v.len - c; }
    } else if (d.x) {
      const x = d.x, L = x.L, v = d.v0, k = S.k, scEnd = (x.s1 - x.s0) / k, len = (v.b - v.a) / k;
      if (d.kind === 'move') { L.at = Math.round(clamp(snap(v.at + ds / k, 0), 0, Math.max(0, scEnd - .3)) * 10) / 10; if (v.dur) L.dur = Math.min(v.dur, Math.max(.3, scEnd - L.at)); }
      else if (d.kind === 'r') { const end = snap(v.at + len + ds / k, scEnd); L.dur = end >= scEnd - .05 ? 0 : Math.round(clamp(end - v.at, .3, scEnd - v.at) * 10) / 10; }
      else { const end = v.at + len, at = clamp(snap(v.at + ds / k, 0), 0, end - .3); L.at = Math.round(at * 10) / 10; L.dur = Math.max(.3, Math.round((end - L.at) * 10) / 10); if (!v.dur && L.at === v.at) L.dur = 0; }
    }
    paintDrag(d);
  });
  function paintDrag(d) {
    const p = pad(), pps = TL.pps, st = d.b.style; let a, b;
    if (d.sc) { const i = S.scenes.indexOf(d.sc); a = sceneStart(i); b = a + sdur(d.sc); }
    else if (d.O) { a = d.O.start; b = d.O.start + d.O.len; }
    else { const x = d.x, L = x.L; a = x.s0 + (L.at || 0) * S.k; b = L.dur ? Math.min(x.s1, a + L.dur * S.k) : x.s1; }
    st.left = (p + a * pps) + 'px'; st.width = Math.max(6, (b - a) * pps - 2) + 'px';
    const em = d.b.querySelector('em'); if (em) em.textContent = sec1(b - a) + 's';
    $('tm').textContent = fmt2(a) + ' → ' + fmt2(b);
  }
  const endDrag = e => {
    const d = TL.drag; if (!d || e.pointerId !== d.id) return; TL.drag = null;
    if (d.moved) {
      TL.moved = true; setTimeout(() => { TL.moved = false; }, 350);
      if (d.x) { S.scene = d.x.si; replay(d.x.L); } else if (d.O) seek(d.O.start + .05, true); else if (d.sc) { seek(sceneStart(S.scenes.indexOf(d.sc)) + .01, true); }
      if (!$('sh-edit').hidden) renderEdit(); if (!$('sh-scene').hidden) renderSceneSheet();
      TL.thumbAt = 0; render();
    }
  };
  inner.addEventListener('pointerup', endDrag); inner.addEventListener('pointercancel', endDrag);

  /* ---------- zoom: pinch with two fingers, or - and + ---------- */
  function zoom(f) {
    const old = TL.pps, n = clamp(old * f, 16, 260); if (Math.abs(n - old) < .01) return;
    TL.zoomed = true; TL.pps = n; render();
  }
  $('tlZo').onclick = () => zoom(1 / 1.5); $('tlZi').onclick = () => zoom(1.5);
  let pin = null;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  view.addEventListener('touchstart', e => { if (e.touches.length === 2) pin = { d: dist(e.touches), p: TL.pps }; }, { passive: true });
  view.addEventListener('touchmove', e => { if (pin && e.touches.length === 2) { e.preventDefault(); const n = clamp(pin.p * dist(e.touches) / pin.d, 16, 260); if (Math.abs(n - TL.pps) > .5) { TL.pps = n; render(); } } }, { passive: false });
  view.addEventListener('touchend', e => { if (e.touches.length < 2) pin = null; });
  view.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12); } }, { passive: false });

  /* ---------- every frame ---------- */
  window.tlTick = function () {
    $('tm').textContent = fmt2(S.t) + ' / ' + fmt2(total());
    const on = sheets.some(s => !$('sh-' + s).hidden);
    if (on !== TL.sheetOn) { TL.sheetOn = on; $('app').classList.toggle('sheeton', on); requestAnimationFrame(() => { fitCanvas(); showPicked(); }); }
    if (!on && TL.selScene >= 0 && !TL.drag) TL.selScene = -1; // the panel closed: let go of the picked scene
    const now = performance.now();
    if (now - (TL.sigAt || 0) > 250) { TL.sigAt = now; if (signature() !== TL.sig && !TL.drag) render(); }
    if (now - TL.thumbAt > 2500 && !S.exporting && !S.busy && !TL.drag) {
      TL.thumbAt = now;
      let ts; try { ts = JSON.stringify(S.scenes, (k, v) => (IMGK.includes(k) || (v && typeof v === 'object' && (v.nodeType || v instanceof HTMLCanvasElement)) ? undefined : v)); } catch (e) { ts = signature(); }
      ts += (S.main ? S.main.url || S.main.kind : '') + S.k;
      if (ts !== TL.thumbSig || TL.thumbs.length !== S.scenes.length) { TL.thumbSig = ts; makeThumbs(); }
    }
    if (!TL.drag && now - TL.userAt > 220) place(false);
  };
  window.tlRender = render;
  addEventListener('resize', () => render());
  render(); TL.thumbAt = 0;
})();
