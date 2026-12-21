/* Umacut shared helpers: lets keyboards and screen readers use the few tappable
   things that are not real buttons (file pickers and fold-open section titles). */
(function () {
  'use strict';
  const SEL = '.sec>h3, label:has(> input[type=file])';
  let queued = false;
  function mark() {
    queued = false;
    let els;
    try { els = document.querySelectorAll(SEL); } catch (e) { els = document.querySelectorAll('.sec>h3'); }
    els.forEach(el => {
      el.dataset.ukb = '1';
      if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      if (el.tagName === 'H3' && el.parentElement) el.setAttribute('aria-expanded', el.parentElement.classList.contains('open') ? 'true' : 'false');
    });
  }
  function soon() { if (!queued) { queued = true; requestAnimationFrame(mark); } }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target;
    if (!el || !el.matches || !el.matches('[data-ukb]')) return;
    e.preventDefault();
    el.click();
    soon();
  });
  document.addEventListener('click', soon, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark); else mark();
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
})();

/* Smoother tab switches: when a panel tab is tapped, mark its panel body for a moment so the new controls ease in (see ui.css .u-swap) */
(function () {
  'use strict';
  const BODY = { pnTabs: 'pnBody' };
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('.pn-tabs button,[role=tab]'); if (!b) return;
    const bar = b.parentElement; if (!bar) return;
    const id = BODY[bar.id] || bar.getAttribute('aria-controls') || b.getAttribute('aria-controls'); if (!id) return;
    // after the page has drawn the new tab's controls
    requestAnimationFrame(() => { const body = document.getElementById(id); if (!body) return; body.classList.remove('u-swap'); void body.offsetWidth; body.classList.add('u-swap');
      clearTimeout(body._uswap); body._uswap = setTimeout(() => body.classList.remove('u-swap'), 450); });
  }, false);
})();
