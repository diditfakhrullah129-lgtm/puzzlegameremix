/* =========================================================
   KEAMANAN NAVIGASI — hanya tombol di dalam aplikasi yang boleh menggerakkan aplikasi.
   • Tautan seperti  .../#menu  tidak membuka halaman apa pun: hash dibuang saat dimuat.
   • Mengetik / mengubah #hash di bilah alamat tidak mengubah halaman.
   • Tombol back / maju peramban & tombol back HP tidak berpindah halaman: tombol back HP membuka "Keluar dari Game?".
   • Halaman di dalam aplikasi hanya terbuka bila sudah masuk (login); kalau belum, dialihkan ke layar awal.
   • Pintasan peramban (F5, Ctrl+R, Ctrl+U, F12, Alt+←/→, Backspace di luar kolom isian, klik kanan) dimatikan.
   • Aplikasi tidak bisa ditanam di iframe situs lain (anti-clickjacking).
   Pasang SETELAH app.js, jsetup.js, dan akun.js (paling bawah). Sebelum DOMContentLoaded.
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.go) return;
 const OPEN = /^(splash|petunjuk|profil|profil-guru|capaian|)$/;
  const SESS = 'pp_sess_v1', SAFE = /^[A-Za-z0-9_-]*$/;

  /* 0) anti-iframe: kecuali diizinkan lewat window.PP_ALLOW_FRAME = true */
  try { if (window.top !== window.self && !window.PP_ALLOW_FRAME) { try { window.top.location.href = window.self.location.href; } catch (e) { document.documentElement.style.display = 'none'; } return; } } catch (e) {}
  try { window.opener = null; } catch (e) {}

  /* 1) buang #hash dan sisa tautan sebelum aplikasi berjalan */
  const base = () => location.pathname + location.search;
  try { if (location.hash) history.replaceState(null, '', base()); } catch (e) {}
  let cur = '';

  /* 2) sudah masuk? (akun.js menyimpan penanda sesi; tanpa akun.js dipakai status terdaftar) */
  const hasSess = () => { try { return !!sessionStorage.getItem(SESS); } catch (e) { return true; } };
  const authed = () => (PP.akun ? hasSess() : (PP.registered ? PP.registered() : true));
  const nameOf = r => { r = String(r || ''); return (PP.screens && PP.screens[r]) ? r : r.split('-')[0]; };

  /* 3) PP.go: pindah halaman tanpa menambah riwayat peramban (replaceState), dengan penjaga login */
  const og = PP.go; let okTs = 0;
  PP.go = function (route) {
    let r = String(route == null ? '' : route).replace(/^#/, '');
    if (!authed() && !OPEN.test(nameOf(r))) r = 'splash';          // tidak bisa lompat ke halaman dalam tanpa login
    if (!SAFE.test(r)) { okTs = window.__ppAllowHash = Date.now(); return og.call(this, r); }   // rute aneh: jalur lama (diizinkan sekali)
    const lg = PP.leaveGuard;
    if (typeof lg === 'function') { let ok = true; try { ok = lg(r) !== false; } catch (e) { ok = true; } if (!ok) return; PP.leaveGuard = () => true; }
    try { cur = r; history.replaceState(history.state, '', base() + (r ? '#' + r : '')); return og.call(this, r); }
    finally { if (typeof lg === 'function') PP.leaveGuard = lg; }
  };

  /* 4) perubahan #hash dari luar (diketik, back/forward, tautan) diabaikan: aplikasi tidak ikut berpindah */
  const onHash = function (e) {
    if (Date.now() - okTs < 400) { okTs = 0; return; }
    try { e.stopImmediatePropagation(); } catch (x) {}
    try { history.replaceState(history.state, '', base() + (cur ? '#' + cur : '')); } catch (x) {}
  };
  onHash.__pp = 1;                                                // tandai agar tidak dibungkus penyaring keamanan0.js
  window.addEventListener('hashchange', onHash, true);

  /* 5) jebakan tombol back: back peramban / HP tidak pindah halaman, melainkan menawarkan keluar.
        Dipasang pada sentuhan pertama pengguna (Chrome melewati entri riwayat yang dibuat tanpa interaksi). */
  const url0 = () => base() + (cur ? '#' + cur : '');
  let armed = false, lastBack = 0;
  const arm = () => { if (armed) return; armed = true; try { history.replaceState({ pp: 1 }, '', url0()); history.pushState({ pp: 2 }, '', url0()); } catch (e) {} };
  ['pointerdown', 'mousedown', 'touchstart', 'keydown'].forEach(n => window.addEventListener(n, arm, { once: true, capture: true, passive: true }));
  window.addEventListener('popstate', () => {
    if (!armed) return;
    try { history.pushState({ pp: 2 }, '', url0()); } catch (e) {}          // isi ulang jebakan, buang riwayat maju
    const now = Date.now(); if (now - lastBack < 250) return; lastBack = now;
    const md = document.getElementById('modal');
    if (md && !md.hidden) { try { PP.ui.close(); } catch (e) {} return; }       // back kedua menutup jendela
    try { PP.acts['exit-game'](); } catch (e) {}
  });

  /* 6) pintasan peramban dimatikan */
  const editable = t => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey;
    const block = (e.altKey && (k === 'arrowleft' || k === 'arrowright')) || k === 'f5' || k === 'f12' || (c && ['r', 'u', 's', 'p'].includes(k)) || (c && e.shiftKey && ['i', 'j', 'c'].includes(k)) || (k === 'backspace' && !editable(e.target) && !(e.altKey || c));
    if (block) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('contextmenu', e => { if (!editable(e.target)) e.preventDefault(); }, true);
  ['dragover', 'drop'].forEach(n => window.addEventListener(n, e => { if (!editable(e.target)) e.preventDefault(); }));
  try { const st = document.createElement('style'); st.textContent = 'html,body{overscroll-behavior:none}'; document.head.appendChild(st); } catch (e) {}

  /* 8) penjaga XSS: elemen baru yang membawa kode (onclick=, javascript:, srcdoc) dibersihkan.
        Berguna bila ada data dari pemain lain (Firebase) yang tertanam di HTML tanpa di-escape. */
  const OKH = /^PP\.go\('[a-z0-9_-]+'\)$/, LINKS = /^(href|src|action|formaction|xlink:href|data)$/i, BADURL = /^\s*(javascript|vbscript|data:text\/html)/i;
  function clean(el) {
    if (!el || el.nodeType !== 1) return;
    for (const a of Array.from(el.attributes || [])) {
      const n = a.name.toLowerCase(), v = String(a.value || '');
      if (n.indexOf('on') === 0 && !OKH.test(v.trim())) el.removeAttribute(a.name);
      else if (LINKS.test(n) && BADURL.test(v)) el.removeAttribute(a.name);
      else if (n === 'srcdoc') el.removeAttribute(a.name);
    }
    if (el.children) for (const c of Array.from(el.children)) clean(c);
  }
  try { new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(clean); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
