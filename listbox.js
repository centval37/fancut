/* Umacut list boxes: turns a "one per line" text box into one small box per item,
   so each text on screen gets its own place to edit. The original text box stays
   (hidden) and still holds the lines, so every template keeps working unchanged. */
(function () {
  'use strict';
  const css = `.ulb{display:flex;flex-direction:column;gap:8px;margin:4px 0 6px}
.ulb-row{display:flex;gap:6px;align-items:center}
.ulb-n{flex:none;width:22px;text-align:center;font:600 12px system-ui;opacity:.6}
.ulb-row input{flex:1;min-width:0;box-sizing:border-box;padding:10px 11px;font:16px system-ui;outline:none}
.ulb-row input:focus-visible{outline:2px solid #34d27b;outline-offset:1px}
.ulb-del{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:rgba(127,127,127,.18);color:inherit;font:18px system-ui;line-height:34px;cursor:pointer}
.ulb-add{align-self:flex-start;border:1px dashed rgba(127,127,127,.55);background:none;color:inherit;border-radius:999px;padding:8px 14px;font:600 14px system-ui;cursor:pointer}
.ulb-add[disabled]{opacity:.4;cursor:default}`;
  function addCss() { if (document.getElementById('ulb-css')) return; const s = document.createElement('style'); s.id = 'ulb-css'; s.textContent = css; document.head.appendChild(s); }

  /* "Lines after (small | BIG, one pair per line)" -> ['small', 'BIG'] */
  function pairOf(label) { const m = String(label || '').match(/(\w[\w ]*?)\s*\|\s*(\w[\w ]*\w|\w)/); return m ? [m[1].trim(), m[2].trim()] : null; }
  function maxOf(label, dflt) { const m = String(label || '').match(/up to (\d+)/i); return m ? +m[1] : dflt; }

  /* opts: {label, max, pair:[a,b]|false, noun} */
  function upgrade(ta, opts) {
    if (!ta || ta._ulb) return; addCss(); opts = opts || {};
    const label = opts.label || '';
    const pair = opts.pair === false ? null : (opts.pair || pairOf(label));
    const max = opts.max || maxOf(label, 16);
    const cs = getComputedStyle(ta);
    const look = { background: cs.backgroundColor, color: cs.color, border: cs.border, borderRadius: cs.borderRadius };
    let rows = String(ta.value || '').split('\n').map(s => s.replace(/\s+$/, '')).filter(s => s.trim() !== '');
    if (!rows.length) rows = [''];
    const box = document.createElement('div'); box.className = 'ulb';
    ta._ulb = box; ta.style.display = 'none'; ta.setAttribute('aria-hidden', 'true'); ta.tabIndex = -1;
    ta.parentNode.insertBefore(box, ta.nextSibling);
    const push = () => { ta.value = rows.filter(r => r.replace(/\|/g, '').trim() !== '').join('\n'); ta.dispatchEvent(new Event('input', { bubbles: true })); };
    const split = r => { const i = r.indexOf('|'); return i < 0 ? [r.trim(), ''] : [r.slice(0, i).trim(), r.slice(i + 1).trim()]; };
    const join = (a, b) => b ? (a + ' | ' + b) : a;
    const mk = (ph, val) => { const i = document.createElement('input'); i.type = 'text'; i.autocomplete = 'off'; i.placeholder = ph; i.value = val; Object.assign(i.style, look); return i; };
    function render(focus) {
      box.innerHTML = '';
      rows.forEach((r, i) => {
        const row = document.createElement('div'); row.className = 'ulb-row';
        const n = document.createElement('span'); n.className = 'ulb-n'; n.textContent = i + 1; row.appendChild(n);
        if (pair) {
          const [a, b] = split(r), ia = mk(pair[0], a), ib = mk(pair[1], b);
          ia.setAttribute('aria-label', (opts.noun || 'Item') + ' ' + (i + 1) + ', ' + pair[0]);
          ib.setAttribute('aria-label', (opts.noun || 'Item') + ' ' + (i + 1) + ', ' + pair[1]);
          const up = () => { rows[i] = join(ia.value.replace(/\|/g, '/'), ib.value.replace(/\|/g, '/').trim()); push(); };
          ia.style.flex = '1.7'; ia.oninput = up; ib.oninput = up; row.append(ia, ib);
        } else {
          const ia = mk(opts.noun ? opts.noun + ' ' + (i + 1) : 'Text ' + (i + 1), r);
          ia.setAttribute('aria-label', (opts.noun || 'Text') + ' ' + (i + 1));
          ia.oninput = () => { rows[i] = ia.value; push(); };
          ia.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (rows.length < max) { rows.splice(i + 1, 0, ''); render(i + 1); } } };
          row.appendChild(ia);
        }
        if (rows.length > 1) {
          const d = document.createElement('button'); d.type = 'button'; d.className = 'ulb-del'; d.textContent = '×'; d.setAttribute('aria-label', 'Remove ' + (i + 1));
          d.onclick = () => { rows.splice(i, 1); push(); render(); }; row.appendChild(d);
        }
        box.appendChild(row);
      });
      const add = document.createElement('button'); add.type = 'button'; add.className = 'ulb-add';
      add.textContent = rows.length >= max ? 'Up to ' + max : '+ Add another'; add.disabled = rows.length >= max;
      add.onclick = () => { rows.push(''); render(rows.length - 1); };
      box.appendChild(add);
      if (focus != null) { const r = box.querySelectorAll('.ulb-row')[focus]; const i = r && r.querySelector('input'); if (i) i.focus(); }
    }
    render();
    return box;
  }
  /* every textarea marked data-list inside root */
  function upgradeAll(root) {
    (root || document).querySelectorAll('textarea[data-list]').forEach(ta => {
      const lab = ta.closest('label'), sp = lab && lab.querySelector('span'), t = sp ? sp.textContent : (ta.getAttribute('aria-label') || '');
      upgrade(ta, { label: t, max: +ta.dataset.max || 0, pair: ta.dataset.pair === '0' ? false : (ta.dataset.pair ? ta.dataset.pair.split('|') : undefined) });
      if (sp) sp.textContent = clean(t);
    });
  }
  /* the "(one per line)" hint no longer fits once each item has its own box */
  function clean(label) {
    return String(label || '').replace(/[,;:]?\s*(one (pair )?per line|one line (each|per row)|one each|one line for each item\.?)/gi, '')
      .replace(/\(\s*[;,:]\s*/g, '(').replace(/\s*\(\s*\)/g, '').replace(/\s+\)/g, ')').replace(/\s*\|\s*/g, ' and ').trim();
  }
  window.ULB = { upgrade, upgradeAll, pairOf, clean };
})();
