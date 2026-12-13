/* =========================================================
   UI POLISH — perapian tampilan lintas layar. Dimuat paling akhir (setelah rotasi.js).
   1. Menu utama: menghapus lencana nomor urut di ikon fitur (Absen, Video, Materi, Eksplorasi, Peta, ...).
   2. Kartu "Stasiun Saya / Station Rotation": memberi ikon dan warna yang serasi dengan kartu lain.
   3. Memuat latar Harvest Moon + penata layar presentasi, juga ke dalam iframe (lkpd-detektif.html) yang sebangsa.
   Gagal-aman: semua langkah dibungkus try/catch dan tidak mengubah logika aplikasi.
   Made by Didit Fakhrullah
   ========================================================= */
(function () {
  'use strict';
  if (window.__uiPolish) return; window.__uiPolish = true;
  const me = document.currentScript, BASE = me && me.src ? me.src.replace(/[^/]*$/, '') : 'js/';
  const SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#6fe3d3'/><stop offset='1' stop-color='#14958a'/></linearGradient></defs>" +
    "<polygon points='32,3 58,17.5 58,46.5 32,61 6,46.5 6,17.5' fill='#f6c453' stroke='#6b3f12' stroke-width='3'/><polygon points='32,9 52,20.5 52,43.5 32,55 12,43.5 12,20.5' fill='url(#g)' stroke='#0b5f58' stroke-width='2'/>" +
    "<path d='M32 19 a13 13 0 1 1 -12.4 9.2' fill='none' stroke='#fff' stroke-width='4' stroke-linecap='round'/><polygon points='15,26 25,26 20,35' fill='#fff'/>" +
    "<rect x='30' y='25' width='2.6' height='15' fill='#7a4a14'/><polygon points='32.6,25 42,28.5 32.6,32' fill='#e8453c'/></svg>";
  const ICON = 'data:image/svg+xml,' + encodeURIComponent(SVG);
  const css = document.createElement('style');
  css.textContent = `
  .menu-card .mc-n,.menu-card .mc-num,.menu-card .mc-no,.menu-card .mc-step,.menu-card .mc-idx,.menu-card .badge-n,.ui-nonum{display:none!important}
  .menu-card.pp-stn{background:linear-gradient(180deg,#3fd0c0,#12857c)!important;border-color:#0b3f3a!important}
  .menu-card.pp-stn b,.menu-card.pp-stn .mc-d{color:#fff!important}
  .menu-card.pp-stn .mc-ic{background:none!important;box-shadow:none!important}
  .menu-card.pp-stn img.pp-stn-ic{width:72%;max-width:84px;height:auto;display:block;margin:0 auto;filter:drop-shadow(0 3px 0 rgba(0,0,0,.28));image-rendering:auto}`;
  (document.head || document.documentElement).appendChild(css);

  /* 1) hapus lencana nomor: elemen daun berisi 1-2 digit di dalam kartu menu (bukan pil "Latihan" / "Lanjut di sini") */
  function stripNumbers(root) {
    root.querySelectorAll('.menu-card,button[data-go]').forEach(card => {
      card.querySelectorAll('*').forEach(el => {
        if (el.children.length || el.classList.contains('ui-nonum')) return;
        if (/^\d{1,2}$/.test((el.textContent || '').trim()) && el.tagName !== 'INPUT') el.classList.add('ui-nonum');
      });
    });
  }
  /* 2) kartu Stasiun Saya / Station Rotation */
  function fixStation(root) {
    root.querySelectorAll('.menu-card[data-go="stasiun"],.menu-card[data-go="rotasi"]').forEach(card => {
      if (card.classList.contains('pp-stn')) return; card.classList.add('pp-stn');
      let ic = card.querySelector('.mc-ic'); if (!ic) { ic = document.createElement('span'); ic.className = 'mc-ic'; card.insertBefore(ic, card.firstChild); }
      if (!ic.querySelector('img.pp-stn-ic')) { ic.innerHTML = ''; const im = document.createElement('img'); im.className = 'pp-stn-ic'; im.alt = ''; im.src = ICON; ic.appendChild(im); }
    });
  }
  let pend = 0;
  function run() { pend = 0; try { stripNumbers(document); fixStation(document); injectFrames(); } catch (e) { } }
  new MutationObserver(() => { if (!pend) pend = setTimeout(run, 80); }).observe(document.documentElement, { childList: true, subtree: true });
  run();

  /* 3) latar Harvest + penata presentasi: di dokumen ini dan di iframe sebangsa */
  function loadInto(doc, done) {
    if (doc.defaultView && doc.defaultView.__hmOverlay) return;
    const add = (src, cb) => { const s = doc.createElement('script'); s.src = src; s.onload = cb; s.onerror = cb; (doc.head || doc.documentElement).appendChild(s); };
    if (doc.defaultView && doc.defaultView.HarvestScene) add(BASE + 'harvest_overlay.js', done); else add(BASE + 'harvest_scene.js', () => add(BASE + 'harvest_overlay.js', done));
  }
  function injectFrames() {
    document.querySelectorAll('iframe').forEach(f => {
      if (f.__hmDone) return;
      const go = () => { try { const d = f.contentDocument; if (d && d.body && !f.__hmDone) { f.__hmDone = true; loadInto(d); } } catch (e) { /* lintas asal: lewati */ } };
      f.addEventListener('load', () => { f.__hmDone = false; go(); }); go();
    });
  }
  loadInto(document);
})();
