/* Menu Utama: kisi kartu dihitung otomatis supaya SEMUA kartu muat dalam satu layar (tanpa scroll),
   di HP potret/mendatar, tablet, dan desktop. Hanya mengatur kolom & tinggi baris; isi kartu tidak diubah. */
(function () {
  'use strict';
  var busy = false;
  function fit() {
    busy = false;
    try {
      if (document.body.dataset.screen !== 'menu') return;
      var g = document.querySelector('.menu-grid'); if (!g) return;
      var cards = g.querySelectorAll('.menu-card'), N = cards.length; if (!N) return;
      var cs = getComputedStyle(g), gap = parseFloat(cs.columnGap) || 6;
      var W = g.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      var dock = document.getElementById('dock'), lim = window.innerHeight;
      var dr = dock && dock.getBoundingClientRect(); if (dr && dr.height > 0 && dr.top > window.innerHeight * 0.5) lim = Math.min(lim, dr.top);
      var top = g.getBoundingClientRect().top + (parseFloat(cs.paddingTop) || 0);
      /* bila kisi berada dalam wadah yang tergulir, top dihitung relatif viewport sekarang; reset scroll dulu */
      var wr = g.closest('.wrap'); if (wr && wr.scrollTop) { wr.scrollTop = 0; top = g.getBoundingClientRect().top + (parseFloat(cs.paddingTop) || 0); }
      var H = lim - top - 14;
      if (W < 120 || H < 80) return;
      var hz = window.matchMedia('(max-height: 499px) and (min-aspect-ratio: 1/1)').matches, minW = hz ? 96 : 52, minH = hz ? 34 : 50;
      g.classList.toggle('mf-h', hz);
      var best = null;
      for (var n = 3; n <= 10; n++) {
        var rows = Math.ceil(N / n), w = (W - gap * (n - 1)) / n, h = (H - gap * (rows - 1)) / rows;
        if (w < minW || h < minH) continue;
        var s = hz ? Math.min(w / 2.2, h) : Math.min(w, h * 1.1);
        if (!best || s > best.s + 0.5) best = { n: n, rows: rows, h: h, w: w, s: s };
      }
      if (!best) { /* layar sangat kecil: pakai kolom terbanyak yang masih terbaca */
        var n2 = Math.max(3, Math.min(10, Math.floor((W + gap) / minW))); var r2 = Math.ceil(N / n2);
        best = { n: n2, rows: r2, h: Math.max(40, (H - gap * (r2 - 1)) / r2) };
      }
      g.style.setProperty('--mc', best.n); g.style.setProperty('--mr', Math.floor(Math.min(best.h, best.w ? best.w * (hz ? 1 : 1.35) : best.h)) + 'px');
      g.classList.add('mf-on');
    } catch (e) { }
  }
  function q() { if (busy) return; busy = true; requestAnimationFrame(fit); }
  new MutationObserver(q).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', q); window.addEventListener('orientationchange', function () { setTimeout(q, 250); });
  window.addEventListener('load', function () { setTimeout(q, 300); setTimeout(q, 1200); });
})();
