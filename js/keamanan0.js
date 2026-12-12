/* KEAMANAN (bagian awal) — HARUS menjadi <script> PERTAMA di index.html, sebelum app.js.
   1) Membuang #hash dari tautan yang diketik/ditempel sebelum aplikasi berjalan.
   2) Perubahan #hash dari luar (diketik di bilah alamat, tombol back/forward) tidak diteruskan ke router aplikasi.
      Hanya perpindahan lewat PP.go (tombol di dalam aplikasi) yang diizinkan, lewat penanda sesaat window.__ppAllowHash. */
(function () {
  'use strict';
  try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  window.__ppAllowHash = 0;
  const oa = window.addEventListener;
  window.addEventListener = function (type, fn, opt) {
    if (type === 'hashchange' && typeof fn === 'function' && !fn.__pp) {
      const w = function () { const t = window.__ppAllowHash || 0; if (t && Date.now() - t < 400) { window.__ppAllowHash = 0; return fn.apply(this, arguments); } };
      w.__pp = 1; return oa.call(this, type, w, opt);
    }
    return oa.apply(this, arguments);
  };
})();
