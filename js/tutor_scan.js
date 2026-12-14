/* Tombol "Scan QR" tepat di atas kepala video tutor (ruang kosong di atas kotak video).
   Mengikuti posisi #ppTutor, muncul hanya saat tutor tampil, dan membuka kamera Scan QR (PPScan.open). */
(function () {
  'use strict';
  let btn = null, t = 0;
  const css = '#ppTutorScan{position:fixed;z-index:81;display:none;align-items:center;gap:6px;padding:7px 13px;border:3px solid #3a2012;border-radius:999px;font:800 13px/1 Nunito,system-ui,sans-serif;color:#fff;cursor:pointer;background:linear-gradient(#34c79a,#0f8f6c);box-shadow:0 3px 0 #3a2012,0 6px 14px rgba(0,0,0,.28);-webkit-tap-highlight-color:transparent;white-space:nowrap}#ppTutorScan:active{transform:translateY(2px);box-shadow:0 1px 0 #3a2012}#ppTutorScan.on{display:flex}@media print{#ppTutorScan{display:none!important}}';
  function build() {
    if (btn) return btn;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'ppTutorScan'; btn.className = 'nosfx';
    btn.setAttribute('aria-label', 'Scan QR'); btn.innerHTML = '<span aria-hidden="true">📷</span> Scan QR';
    btn.addEventListener('click', e => { e.stopPropagation(); try { if (window.PPScan) PPScan.open(); } catch (er) { } });
    document.body.appendChild(btn); return btn;
  }
  function sync() {
    const box = document.getElementById('ppTutor'), b = build();
    if (!box || !box.classList.contains('on') || !window.PPScan) { b.classList.remove('on'); return; }
    const r = box.getBoundingClientRect(); if (r.width < 40) { b.classList.remove('on'); return; }
    b.classList.add('on');
    const w = b.offsetWidth || 110, h = b.offsetHeight || 34;
    let top = r.top - h - 4; if (top < 4) top = Math.min(innerHeight - h - 4, r.top + 4);
    let left = r.left + r.width * 0.5 - w / 2; left = Math.max(4, Math.min(innerWidth - w - 4, left));
    b.style.top = Math.round(top) + 'px'; b.style.left = Math.round(left) + 'px';
  }
  function init() { clearInterval(t); t = setInterval(sync, 350); window.addEventListener('resize', sync); sync(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
