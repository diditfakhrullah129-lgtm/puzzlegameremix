/* =========================================================
   PERBAIKAN MENU & CAPAIAN PEMBELAJARAN   (js/perbaikan_menu.js)
   Pasang PALING AKHIR di index.html, tepat setelah <script src="js/keamanan.js"></script>.
   Tidak mengubah berkas lain.

   1. CAPAIAN PEMBELAJARAN (tombol kuning di layar awal) tidak bisa dibuka.
      Sebab: js/keamanan.js hanya mengizinkan rute splash|petunjuk|profil|profil-guru sebelum login,
      sedangkan tombolnya memakai data-go="capaian" -> dialihkan kembali ke splash (tampak tidak berfungsi).
      Perbaikan: sebelum login, layar Capaian dibuka sebagai jendela penuh (tanpa pindah rute).
      Setelah login, tetap lewat rute biasa.
   2. SCAN QR di Menu Utama dipindah ke urutan PERTAMA (tidak perlu gulir ke bawah),
      dan kartu menu dibuat sedikit lebih pendek (HP tegak dan layar lebar) supaya lebih banyak kartu terlihat tanpa gulir.
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.screens) return;

  const SESS = 'pp_sess_v1';
  const authed = () => { try { return PP.akun ? !!sessionStorage.getItem(SESS) : (PP.registered ? PP.registered() : true); } catch (e) { return true; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 1. Capaian Pembelajaran sebelum login ---------- */
  function tutup() { const d = document.getElementById('cpModal'); if (d) { d.remove(); document.removeEventListener('keydown', esk, true); } }
  function esk(e) { if (e.key === 'Escape') tutup(); }
  function fallbackHTML() {
    const C = PP._cp || { fase: 'Fase D (Kelas VIII)', elemen: 'Geometri', mapel: 'Matematika', poin: [], catatan: '' };
    return '<div class="wrap cp-wrap"><div class="cp-top"><div class="cp-ttl"><span class="cp-ico" aria-hidden="true">🎯</span><div><h2>Capaian Pembelajaran</h2><p>' + esc(C.mapel) + ' · ' + esc(C.fase) + ' · Elemen ' + esc(C.elemen) + '</p></div></div></div>' +
      '<ol style="line-height:1.5">' + C.poin.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol><p style="opacity:.85">' + esc(C.catatan) + '</p></div>';
  }
  function bukaCapaian() {
    if (document.getElementById('cpModal')) return;
    let sc = null;
    try { if (typeof PP.screens.capaian === 'function') sc = PP.screens.capaian(); } catch (e) { sc = null; }
    const d = document.createElement('div'); d.id = 'cpModal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Capaian Pembelajaran');
    d.style.cssText = 'position:fixed;inset:0;z-index:99990;background:linear-gradient(#143a5c,#0c2238);overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;color:#fff';
    d.innerHTML = '<div style="position:sticky;top:0;z-index:5;display:flex;justify-content:flex-end;padding:8px 10px;padding-top:max(8px,env(safe-area-inset-top,0px));background:linear-gradient(rgba(12,34,56,.95),rgba(12,34,56,0))">' +
      '<button type="button" id="cpModalX" style="background:linear-gradient(#ee6a5c,#c23b30);color:#fff;border:3px solid #3a2418;border-radius:12px;font:900 .85rem Nunito,system-ui,sans-serif;padding:7px 14px;cursor:pointer">✕ Tutup</button></div>' +
      '<div class="cp-modal-body" style="max-width:980px;margin:0 auto;padding:0 10px 24px;box-sizing:border-box">' + (sc && sc.html ? sc.html : fallbackHTML()) + '</div>';
    document.body.appendChild(d);
    d.querySelector('#cpModalX').onclick = tutup; document.addEventListener('keydown', esk, true);
    if (sc && typeof sc.mount === 'function') { try { sc.mount(d); } catch (e) { } }
    d.querySelectorAll('.cpr-btns').forEach(n => n.remove());        // tombol menuju Peta/Materi butuh login
  }
  const g0 = PP.go;
  if (typeof g0 === 'function') {
    PP.go = function (route) {
      const r = String(route == null ? '' : route).replace(/^#/, '');
      if (r === 'capaian' && !authed()) { bukaCapaian(); return; }
      return g0.apply(this, arguments);
    };
  }

  /* ---------- 2. Scan QR ke urutan pertama + kartu menu lebih ringkas ---------- */
  function scanCard(g) {
    return g.querySelector('.menu-card[data-go="scan_ar"]') || Array.from(g.querySelectorAll('.menu-card')).find(c => { const b = c.querySelector('b'); return b && /scan/i.test(b.textContent); });
  }
  function fixMenu(root) {
    const g = (root || document).querySelector('.menu-grid'); if (!g) return;
    const c = scanCard(g); if (c && g.firstElementChild !== c) g.insertBefore(c, g.firstElementChild);
  }
  const baseMenu = PP.screens.menu;
  if (typeof baseMenu === 'function') {
    PP.screens.menu = function () {
      const r = baseMenu.apply(this, arguments);
      try { const t = document.createElement('template'); t.innerHTML = r.html; fixMenu(t.content); r.html = t.innerHTML; } catch (e) { }
      return r;
    };
  }
  (function watch() {
    const app = document.getElementById('app'); if (!app || typeof MutationObserver === 'undefined') return;
    new MutationObserver(() => { if (document.body.dataset.screen === 'menu') fixMenu(app); }).observe(app, { childList: true, subtree: true });
  })();
  try {
    const st = document.createElement('style'); st.id = 'pp-menu-ringkas2';
    st.textContent = '@media (max-width:599px) and (max-aspect-ratio:1/1){.menu-card{aspect-ratio:1/.84 !important}.menu-grid{gap:6px !important}}@media (min-aspect-ratio:1/1){.menu-card{aspect-ratio:1/.88 !important}}';
    document.head.appendChild(st);
  } catch (e) { }
})();
