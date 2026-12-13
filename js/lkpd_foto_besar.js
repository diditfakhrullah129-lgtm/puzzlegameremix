/* LKPD Detektif presentasi: ketuk foto kartu -> tampil layar penuh (lightbox). Ketuk lagi / Esc untuk menutup. */
(function () {
  'use strict';
  if (window.__lkFoto) return; window.__lkFoto = true;
  const ov = document.getElementById('ov'); if (!ov) return;
  let box = null;
  function close() { if (box) { box.remove(); box = null; document.removeEventListener('keydown', esc, true); } }
  function esc(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } }
  ov.addEventListener('click', e => {
    const img = e.target.closest && e.target.closest('.pol img'); if (!img || box) return;
    box = document.createElement('div'); box.className = 'lkz'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Foto diperbesar');
    box.innerHTML = '<img alt=""><button type="button" aria-label="Tutup">✕</button>';
    box.firstChild.src = img.src; box.addEventListener('click', close);
    (document.fullscreenElement || ov).appendChild(box);
    document.addEventListener('keydown', esc, true);
  });
  new MutationObserver(() => { if (!ov.classList.contains('show')) close(); }).observe(ov, { attributes: true, attributeFilter: ['class'] });
})();
