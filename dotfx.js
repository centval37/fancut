/* Umacut dot looks for the video editor: LED dots, neon dot matrix, pixel art and halftone,
   plus the "Pixel build" way in, where a clip starts as big blocks and sharpens into the picture.
   Ideas learned from Kobra and Libraries.dev; this is Umacut's own code. Works on a plain 2d canvas,
   no WebGL, so it looks the same on every phone and in the export. */
(function () {
  const C = {};
  function off(k, w, h) { let c = C[k]; if (!c) c = C[k] = document.createElement('canvas'); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
  // a tile of one round dot, used as a pattern so a whole frame of dots is one fill
  function dotTile(px, soft) { const k = 'tile' + px + (soft ? 's' : ''), c = off(k, px, px); if (c._ok) return c; const g = c.getContext('2d'), r = px / 2;
    g.clearRect(0, 0, px, px); const rg = g.createRadialGradient(r, r, 0, r, r, r * .92); rg.addColorStop(0, '#fff'); rg.addColorStop(soft ? .55 : .78, '#fff'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, px, px); c._ok = 1; return c; }
  const LIST = [['led', 'LED dots'], ['neon', 'Neon dots'], ['pixel', 'Pixel art'], ['halftone', 'Halftone']];
  // draw the look of canvas cv onto g (same size), at strength amt (0..1)
  function apply(g, cv, k, amt, t) {
    const W = cv.width, H = cv.height; if (!W || !H) return;
    const src = off('src', W, H), sg = src.getContext('2d'); sg.clearRect(0, 0, W, H); sg.drawImage(cv, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.max(0, Math.min(1, amt)); g.globalCompositeOperation = 'source-over';
    if (k === 'pixel') { const cols = 64, rows = Math.round(cols * H / W), sm = off('sm', cols, rows), s2 = sm.getContext('2d'); s2.imageSmoothingEnabled = true; s2.drawImage(src, 0, 0, cols, rows);
      // fewer colours, like old game art
      try { const d = s2.getImageData(0, 0, cols, rows), a = d.data; for (let i = 0; i < a.length; i += 4) { a[i] = Math.round(a[i] / 51) * 51; a[i + 1] = Math.round(a[i + 1] / 51) * 51; a[i + 2] = Math.round(a[i + 2] / 51) * 51; } s2.putImageData(d, 0, 0); } catch (e) { /* keep the plain blocks */ }
      g.imageSmoothingEnabled = false; g.drawImage(sm, 0, 0, W, H); g.restore(); return; }
    if (k === 'halftone') { const cols = 70, pitch = W / cols, rows = Math.ceil(H / pitch), sm = off('sm', cols, rows), s2 = sm.getContext('2d'); s2.drawImage(src, 0, 0, cols, rows);
      let d = null; try { d = s2.getImageData(0, 0, cols, rows).data; } catch (e) { d = null; }
      g.fillStyle = '#f3ede1'; g.fillRect(0, 0, W, H); g.fillStyle = '#1b1a1f';
      if (d) { g.beginPath(); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = (r * cols + c) * 4, lum = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, rad = pitch * .56 * Math.sqrt(1 - lum); if (rad < .4) continue; const x = (c + .5 + (r % 2) * .5) * pitch, y = (r + .5) * pitch; g.moveTo(x + rad, y); g.arc(x, y, rad, 0, Math.PI * 2); } g.fill(); }
      g.restore(); return; }
    // LED and neon: blocks of colour seen through a grid of round lights, with a soft glow
    const cols = k === 'neon' ? 72 : 60, pitch = W / cols, rows = Math.ceil(H / pitch), sm = off('sm', cols, rows), s2 = sm.getContext('2d'); s2.imageSmoothingEnabled = true; s2.drawImage(src, 0, 0, cols, rows);
    if (k === 'neon') { s2.globalCompositeOperation = 'saturation'; s2.fillStyle = '#808080'; s2.fillRect(0, 0, cols, rows); s2.globalCompositeOperation = 'multiply'; s2.fillStyle = '#ff4fd8'; s2.fillRect(0, 0, cols, rows); s2.globalCompositeOperation = 'source-over'; }
    const lay = off('lay', W, H), lg = lay.getContext('2d'); lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, W, H);
    lg.imageSmoothingEnabled = false; lg.drawImage(sm, 0, 0, cols * pitch, rows * pitch);
    const tp = Math.max(2, Math.round(pitch)), pat = lg.createPattern(dotTile(tp, k === 'neon'), 'repeat'); lg.globalCompositeOperation = 'destination-in'; lg.fillStyle = pat; lg.save(); lg.scale(pitch / tp, pitch / tp); lg.fillRect(0, 0, W * tp / pitch + tp, H * tp / pitch + tp); lg.restore(); lg.globalCompositeOperation = 'source-over';
    g.fillStyle = '#040406'; g.fillRect(0, 0, W, H);
    g.drawImage(lay, 0, 0);
    // glow: the same colours, soft and blended on top
    g.globalCompositeOperation = 'lighter'; g.globalAlpha *= k === 'neon' ? .45 : .3; g.imageSmoothingEnabled = true; g.drawImage(sm, 0, 0, W, H);
    // a slow scan line now and then
    const sy = ((t || 0) * .25 % 1) * H, sgr = g.createLinearGradient(0, sy - H * .04, 0, sy + H * .04); sgr.addColorStop(0, 'rgba(255,255,255,0)'); sgr.addColorStop(.5, 'rgba(255,255,255,.12)'); sgr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sgr; g.fillRect(0, sy - H * .04, W, H * .08);
    g.restore();
  }
  // Pixel build way in: tp goes 0..1; big blocks first, then smaller, then the sharp picture
  function pixelIn(g, cv, tp) {
    if (tp >= 1) return; const W = cv.width, H = cv.height; if (!W || !H) return;
    const steps = [56, 40, 28, 18, 11, 6, 3], b = steps[Math.min(steps.length - 1, Math.floor(Math.max(0, tp) * steps.length))], cols = Math.max(1, Math.round(W / (W / 1080 * b * 1.6))), rows = Math.max(1, Math.round(cols * H / W));
    const sm = off('pin', cols, rows), s2 = sm.getContext('2d'); s2.clearRect(0, 0, cols, rows); s2.drawImage(cv, 0, 0, cols, rows);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H); g.drawImage(sm, 0, 0, W, H); g.restore();
  }
  function thumb(base, k) { const c = document.createElement('canvas'); c.width = base.width; c.height = base.height; const g = c.getContext('2d'); g.drawImage(base, 0, 0); apply(g, c, k, 1, 0); return c; }
  window.UDot = { list: LIST, apply, pixelIn, thumb };
})();
