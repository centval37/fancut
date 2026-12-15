/* Umacut: a page opened inside the main editor (?embed=1).
   Back links close it, and a finished picture or video goes into the user's video. */
(function () {
  if (!/[?&]embed=1\b/.test(location.search) || window.parent === window) return;
  window.UMA_EMBED = true;
  document.documentElement.classList.add('embed');
  window.umaAdd = function (blob, name, extra) { var m = { uma: 'add', blob: blob, name: name, type: blob.type }; if (extra) for (var k in extra) m[k] = extra[k]; parent.postMessage(m, '*'); };
  window.umaFull = function (on) { parent.postMessage({ uma: 'full', on: !!on }, '*'); };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h === '/' || h === '/index.html' || h.indexOf('/#') === 0) { e.preventDefault(); e.stopPropagation(); parent.postMessage({ uma: 'close' }, '*'); }
  }, true);
})();
