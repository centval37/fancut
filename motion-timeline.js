/* Umacut motion videos: the same timeline as the main editor.
   The preview stays on top. Under it, the time ruler, videos on top and pictures, the scenes as the
   main film strip, the music, the words and the effects. The white line in the middle is "now":
   slide the timeline under it to move through the video. Tap a strip to edit it, drag it to move it,
   drag its ends to change when it starts and stops. Pinch, or use - and +, to zoom.
   This file only changes how editing looks and works. Drawing and export are untouched, so the
   finished video keeps the same quality. */
(function () {
  const TL = { pps: 60, lastSet: -1, userAt: 0, drag: null, sig: '', thumbSig: '', thumbAt: 0, thumbs: [], selScene: -1, sheetOn: null, lanes: 0 };
  window.TL = TL;
  const view = $('tlView'), inner = $('tlInner'), head = $('tlHead');
  const RULER = 22;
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

  /* ---------- draw the timeline, laid out like the main editor ----------
     Top to bottom: the time ruler, videos on top and pictures, the scenes (the main track, as a film strip),
     the music, the words, then whole-screen effects. A column on the left names each row. */
  const ROW_GAP = 7, OV_H = 34, MAIN_H = 54, AU_H = 30, TX_H = 30, FX_H = 30;
  const HSV = (p, sz) => `<svg width="${sz || 16}" height="${sz || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    ov: HSV('<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v11"/>'),
    sc: HSV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>'),
    au: HSV('<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
    tx: HSV('<path d="M4 7V5h16v2M9 19h6M12 5v14"/>'),
    fx: HSV('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>')
  };
  const groupOf = L => L.kind === 'text' ? 'tx' : L.kind === 'fx' ? 'fx' : 'ov';
  function fit(list) { const ends = []; list.sort((p, q) => p.a - q.a).forEach(x => { let r = ends.findIndex(e => e <= x.a + .001); if (r < 0) { r = ends.length; ends.push(0); } ends[r] = x.b; x.lane = r; }); return ends.length; }
  function render() {
    if (!S.scenes.length) return;
    if (!TL.zoomed) { TL.zoomed = true; TL.pps = clamp(Math.round(view.clientWidth * .8 / Math.max(1, total())), 24, 90); }
    const p = pad(), T = total(), pps = TL.pps, W = Math.ceil(T * pps);
    const st = strips(), ov = S.ovls || [];
    // sort every strip into its row group, then into lanes inside the group
    const G = { ov: [], tx: [], fx: [] };
    ov.forEach((O, j) => G.ov.push({ o: O, j, a: O.start, b: O.start + O.len }));
    st.forEach((x, n) => { x.n = n; G[groupOf(x.L)].push(x); });
    const nOv = fit(G.ov), nTx = fit(G.tx), nFx = fit(G.fx);
    const music = S.music && S.music !== 'none';
    let y = RULER; const rows = [];
    const addRow = (kind, h, lane) => { y += ROW_GAP; const r = { kind, h, lane, top: y }; rows.push(r); y += h; return r; };
    const rowOf = {};
    for (let l = nOv - 1; l >= 0; l--) rowOf['ov' + l] = addRow('ov', OV_H, l);
    const mainRow = addRow('sc', MAIN_H, 0);
    const auRow = addRow('au', AU_H, 0);
    for (let l = 0; l < Math.max(1, nTx); l++) rowOf['tx' + l] = addRow('tx', TX_H, l);
    for (let l = 0; l < nFx; l++) rowOf['fx' + l] = addRow('fx', FX_H, l);
    const H = y + 14;
    inner.style.width = (p * 2 + W + 60) + 'px'; inner.style.height = H + 'px';
    let h = '';
    // ruler: a time every 1, 2, 5 or 10 seconds, a dot in between
    const step = pps >= 60 ? 1 : pps >= 25 ? 2 : pps >= 12 ? 5 : 10;
    for (let s = 0; s <= Math.ceil(T) + 2; s += step) { const x = p + s * pps; h += `<span class="tlr" style="left:${x}px">${mmss(s)}</span><i class="tld" style="left:${x + step * pps / 2}px"></i>`; }
    // the scenes: the main track
    S.scenes.forEach((sc, i) => {
      const a = sceneStart(i), w = sdur(sc) * pps, sel = TL.selScene === i;
      h += `<button class="tlsc${sel ? ' sel' : ''}" data-i="${i}" style="left:${p + a * pps}px;width:${Math.max(4, w - 2)}px;top:${mainRow.top}px;height:${MAIN_H}px;${TL.thumbs[i] ? `background-image:url(${TL.thumbs[i]})` : ''}" aria-label="Scene ${i + 1}: ${esc(sc.name)}, ${sec1(sdur(sc))} seconds"><em>${sec1(sdur(sc))}s</em><span>${i + 1} · ${esc(sc.name)}</span>${sel ? `<i class="tlh r" data-h="scene" role="button" aria-label="Drag to make this scene longer or shorter"></i>` : ''}</button>`;
      if (i > 0) { const on = sc.trans && sc.trans.type !== 'cut'; h += `<button class="tltr${on ? ' on' : ''}" data-i="${i}" style="left:${p + a * pps - 14}px;top:${mainRow.top + MAIN_H / 2}px" aria-label="Transition into scene ${i + 1}">${on ? '⧓' : '＋'}</button>`; }
    });
    // pictures, stickers, words and effects inside the scenes
    const strip = (x, cls, top, label) => {
      const sel = S.sel === x.L;
      return `<button class="tls ${cls}${sel ? ' sel' : ''}${x.L.hidden ? ' off' : ''}" data-n="${x.n}" style="left:${p + x.a * pps}px;width:${Math.max(6, (x.b - x.a) * pps - 2)}px;top:${top}px" aria-label="${esc(labelOf(x.L))}, ${sec1(x.a)} to ${sec1(x.b)} seconds"><span>${label}</span>${sel ? `<em>${sec1(x.b - x.a)}s</em>${x.L.kind === 'fx' ? '' : '<i class="tlh l" data-h="l" role="button" aria-label="Drag to change where it starts"></i><i class="tlh r" data-h="r" role="button" aria-label="Drag to change where it ends"></i>'}` : ''}</button>`;
    };
    G.ov.forEach(x => {
      const r = rowOf['ov' + x.lane];
      if (x.o) {
        const O = x.o, sel = S.sel === O;
        h += `<button class="tls k-ovl${sel ? ' sel' : ''}${O.hidden ? ' off' : ''}" data-o="${x.j}" style="left:${p + O.start * pps}px;width:${Math.max(6, O.len * pps - 2)}px;top:${r.top}px;height:${OV_H}px" aria-label="${esc(O.label)}, ${sec1(O.start)} to ${sec1(O.start + O.len)} seconds"><span>▶  ${esc(O.label)}</span>${sel ? `<em>${sec1(O.len)}s</em><i class="tlh l" data-h="l" role="button" aria-label="Drag to change where it starts"></i><i class="tlh r" data-h="r" role="button" aria-label="Drag to change where it ends"></i>` : ''}</button>`;
      } else h += strip(x, (KIND[x.L.kind] || ['', 'k-pic'])[1] + ' k-ovrow', r.top, esc(labelOf(x.L)));
    });
    G.tx.forEach(x => { h += strip(x, 'k-text', rowOf['tx' + x.lane].top, 'T  ' + esc(labelOf(x.L))); });
    G.fx.forEach(x => { h += strip(x, 'k-fx', rowOf['fx' + x.lane].top, '✦  ' + esc(String(labelOf(x.L)).replace(/^Effect: /, ''))); });
    // music
    if (music) {
      const m = window.UMusic && UMusic.tracks.find(t => t.id === S.music);
      h += `<button class="tls k-mus" data-m="1" style="left:${p}px;width:${W - 2}px;top:${auRow.top}px" aria-label="Music: ${esc(m ? m.name : 'music')}"><span>♪  ${esc(m ? m.name : 'Music')}</span></button>`;
    } else h += `<button class="tllane" data-add="music" style="left:${p}px;width:${W}px;top:${auRow.top}px">+ Add music</button>`;
    if (!nTx) h += `<button class="tllane" data-add="text" style="left:${p}px;width:${W}px;top:${rowOf.tx0.top}px">+ Add text</button>`;
    inner.innerHTML = h;
    // the names column on the left
    let hd = '';
    const firstOv = rows.find(r => r.kind === 'ov'), firstFx = rows.find(r => r.kind === 'fx');
    if (firstOv) hd += `<span style="top:${firstOv.top}px;height:${OV_H}px">${ICON.ov}</span>`;
    hd += `<span class="on" style="top:${mainRow.top}px;height:${MAIN_H}px">${ICON.sc}Scenes</span>`;
    hd += `<span style="top:${auRow.top}px;height:${AU_H}px">${ICON.au}</span>`;
    hd += `<span style="top:${rowOf.tx0.top}px;height:${TX_H}px">${ICON.tx}</span>`;
    if (firstFx) hd += `<span style="top:${firstFx.top}px;height:${FX_H}px">${ICON.fx}</span>`;
    head.innerHTML = hd; head.style.transform = `translateY(${-view.scrollTop}px)`;
    TL.mainTop = mainRow.top; placeAdd();
    TL.st = st; TL.sig = signature();
    place(true); showPicked();
  }
  const mmss = s => { s = Math.max(0, s || 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
  TL.mmss = mmss;
  // the white + on the right adds a scene, level with the scenes row
  function placeAdd() { const b = $('tlAdd'); if (!b || TL.mainTop == null) return; b.style.top = (view.offsetTop + TL.mainTop - view.scrollTop + (MAIN_H - 44) / 2) + 'px'; }
  view.addEventListener('scroll', () => { head.style.transform = `translateY(${-view.scrollTop}px)`; placeAdd(); }, { passive: true });
  $('tlAdd').onclick = () => { if (S.playing) setPlaying(false); show('tpl'); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // with a panel open the timeline is short, so scroll it to the picked strip
  function showPicked() {
    const b = inner.querySelector('.tls.sel'); if (!b) return;
    const top = b.offsetTop, bot = top + b.offsetHeight, v = view;
    if (bot > v.scrollTop + v.clientHeight - 4) v.scrollTop = bot - v.clientHeight + 6;
    else if (top < v.scrollTop + RULER) v.scrollTop = Math.max(0, top - RULER - 4);
  }
  // keep "now" under the white line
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
    if (b.dataset.add === 'music') { if (S.playing) setPlaying(false); show('media'); if (window.openTab) openTab('media', 'music'); return; }
    if (b.dataset.add === 'text') { if (S.playing) setPlaying(false); return addTextHere(); }
    if (b.classList.contains('tltr') || b.classList.contains('tlsc')) {
      const i = +b.dataset.i, tr = b.classList.contains('tltr'); TL.selScene = i; S.sel = null; S.scene = i; markScene();
      // tapping the small square between two scenes plays the change so you can see it
      if (tr) seek(Math.max(0, sceneStart(i) - .5), true); else seek(sceneStart(i) + .01, false);
      show('scene'); if (tr && window.openTab) openTab('scene', 'trans'); render(); return;
    }
    if (b.dataset.m) { TL.selScene = -1; S.sel = null; show('media'); if (window.openTab) openTab('media', 'you'); render(); return; }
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
    $('tm').innerHTML = '<b>' + fmt2(a) + ' → ' + fmt2(b) + '</b>';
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

  /* ---------- "+ Add text": a caption at the white line, in the scene that is showing ---------- */
  function addTextHere() {
    const i = sceneAt(S.t).i, sc = S.scenes[i]; if (!sc) return;
    S.scene = i; markScene(); TL.selScene = -1;
    const at = Math.round(clamp((S.t - sceneStart(i)) / S.k, 0, Math.max(0, sc.dur - .5)) * 10) / 10;
    addLayer({ kind: 'text', st: 'pill', text: 'Your text here', x: .5, y: .72, size: 1, color: '#111111', fill: '#ffffff', at, anim: 'pop', loop: 'none', label: 'Text' });
    render();
  }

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
    $('tm').innerHTML = '<b>' + mmss(S.t) + '</b> / ' + mmss(total());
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
