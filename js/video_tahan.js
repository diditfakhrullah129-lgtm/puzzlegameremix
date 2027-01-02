/* VIDEO TAHAN MACET (js/video_tahan.js)
   Menjaga video animasi (#vid) agar tidak macet di tengah jalan (mis. di menit ke-2).
   - Memuat lebih awal (preload auto) supaya buffer terisi.
   - Saat video menunggu data: muncul "Memuat video…".
   - Bila posisi tidak bergerak > 5 detik padahal sedang diputar: sumber dimuat ulang,
     lalu lanjut dari posisi terakhir (percobaan ke-2 melewati cache dengan parameter waktu).
   Tidak mengubah berkas lain. */
(function () {
  'use strict';
  if (window.__videoTahan) return; window.__videoTahan = 1;
  var st = document.createElement('style');
  st.textContent = '@keyframes vt-spin{to{transform:rotate(360deg)}}' +
    '.vt-badge{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;display:flex;gap:8px;align-items:center;padding:7px 14px;border-radius:999px;background:rgba(30,18,10,.82);color:#fff3c4;font:800 .85rem Nunito,system-ui,sans-serif;pointer-events:none}' +
    '.vt-badge i{width:16px;height:16px;border:3px solid #ffd23f;border-top-color:transparent;border-radius:50%;animation:vt-spin .8s linear infinite}';
  document.head.appendChild(st);

  var vid = null, last = -1, still = 0, tries = 0, want = false, busy = false;
  function stage() { return vid && vid.parentElement; }
  function badge(on) {
    var s = stage(); if (!s) return; var b = s.querySelector('.vt-badge');
    if (on && !b) { if (getComputedStyle(s).position === 'static') s.style.position = 'relative'; b = document.createElement('div'); b.className = 'vt-badge'; b.innerHTML = '<i></i>Memuat video…'; s.appendChild(b); }
    else if (!on && b) b.remove();
  }
  function recover() {
    if (!vid || busy) return; busy = true; tries++;
    var v = vid, t = Math.max(0, v.currentTime - 0.3), src = v.getAttribute('src') || '';
    try {
      if (tries > 1 && src) { src = src.replace(/([?&])_vt=\d+&?/, '$1').replace(/[?&]$/, ''); v.src = src + (src.indexOf('?') < 0 ? '?' : '&') + '_vt=' + Date.now(); }
      else v.load();
    } catch (e) { }
    var ok = function () { v.removeEventListener('loadedmetadata', ok); try { v.currentTime = t; } catch (e) { } var p = v.play(); if (p && p.catch) p.catch(function () { }); busy = false; still = 0; };
    v.addEventListener('loadedmetadata', ok);
    setTimeout(function () { busy = false; }, 12000);
  }
  function grab() {
    var v = document.getElementById('vid');
    if (v !== vid) { vid = v; last = -1; still = 0; tries = 0; want = false; busy = false; if (v) { try { v.preload = 'auto'; } catch (e) { } } }
  }
  ['play', 'playing', 'pause', 'ended', 'waiting', 'stalled', 'canplay', 'seeked'].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (!e.target || e.target.id !== 'vid') return; grab();
      if (n === 'play' || n === 'playing') want = true;
      if (n === 'pause' || n === 'ended') { want = false; badge(false); }
      if (n === 'waiting' || n === 'stalled') { if (want) badge(true); }
      if (n === 'playing' || n === 'canplay') badge(false);
    }, true);
  });
  setInterval(function () {
    try {
      grab(); if (!vid || !document.body.contains(vid)) return;
      if (!want || vid.paused || vid.ended || document.hidden) { still = 0; last = vid.currentTime; return; }
      if (Math.abs(vid.currentTime - last) < 0.05) { still++; if (still >= 3) badge(true); if (still >= 5 && tries < 4) recover(); }
      else { still = 0; badge(false); if (vid.currentTime - last > 0.5) tries = 0; }
      last = vid.currentTime;
    } catch (e) { }
  }, 1000);
})();
