/* Kunang-kunang kecil di latar persiapan Jelajah. Hanya hiasan; aman bila .jb tidak ada. */
(function () {
  'use strict';
  const host = document.getElementById('app') || document.body; if (!window.MutationObserver) return;
  let busy = false;
  function add() {
    if (busy) return; const jb = document.querySelector('.jb'); if (!jb || jb.querySelector('.jh-fly')) return; busy = true;
    for (let i = 0; i < 9; i++) { const f = document.createElement('i'); f.className = 'jh-fly'; f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'left:' + (4 + Math.random() * 92) + '%;top:' + (18 + Math.random() * 62) + '%;animation-delay:' + (Math.random() * 7).toFixed(1) + 's;animation-duration:' + (5 + Math.random() * 5).toFixed(1) + 's'; jb.appendChild(f); }
    busy = false;
  }
  new MutationObserver(add).observe(host, { childList: true, subtree: true }); add();
})();
