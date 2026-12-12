/* LKPD Detektif: titik penanda slide + ikon Jeda/Putar pada presentasi. Dimuat SETELAH skrip utama. */
(function () {
  'use strict';
  if (window.__lkPres) return; window.__lkPres = true;
  const $ = id => document.getElementById(id);
  const sn = $('sn'), ctl = document.querySelector('#ov .ctl'), pp = $('pp'); if (!sn || !ctl) return;
  const dots = document.createElement('div'); dots.className = 'pdots'; dots.setAttribute('aria-hidden', 'true'); ctl.after(dots);
  let last = '';
  function upd() {
    const m = /(\d+)\s*dari\s*(\d+)/.exec(sn.textContent || ''); if (!m) return;
    const a = +m[1], n = +m[2], key = a + '/' + n; if (key === last) return; last = key;
    if (dots.children.length !== n) dots.innerHTML = '<i></i>'.repeat(n);
    [...dots.children].forEach((d, i) => { d.className = i + 1 === a ? 'on' : i + 1 < a ? 'done' : ''; });
  }
  new MutationObserver(upd).observe(sn, { childList: true, characterData: true, subtree: true }); upd();
  if (pp) new MutationObserver(() => pp.classList.toggle('paused', /putar|lanjut|ulangi/i.test(pp.textContent))).observe(pp, { childList: true, characterData: true, subtree: true });
})();
