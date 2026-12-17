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
