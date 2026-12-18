/* Panduan interaktif layar "Scan Kamera AR": cincin sorot + jari animasi + suara Hoot.
   Tampil otomatis saat layar dibuka (sampai pengguna menekan "Mengerti"), dan bisa diulang lewat tombol ❓. */
(function () {
  'use strict';
  var KEY = 'zapin_scanguide_v1', ov = null, step = 0, raf = 0, on = false;
  var STEPS = [
    { sel: '#sarCam', t: 'Langkah 1 · Buka Kamera', b: 'Ketuk tombol hijau <b>Buka Kamera</b> ini untuk menyalakan kamera HP.', v: 'Langkah satu. Ketuk tombol hijau Buka Kamera untuk menyalakan kamera HP kamu.' },
    { sel: '.sar-gal .sar-tiles', t: 'Langkah 2 · Pindai kode QR', b: 'Arahkan kamera ke <b>kode QR</b> yang tampil di layar lain atau yang sudah dicetak. Kode QR contoh ada di bawah ini.', v: 'Langkah dua. Arahkan kamera ke kode QR yang tampil di layar lain, atau yang sudah dicetak. Kode QR contohnya ada di bawah sini.' },
    { sel: 'label.sar-card', t: 'Pilihan lain · Unggah gambar', b: 'Kode QR sudah ada di galeri HP? Ketuk <b>Unggah Gambar QR</b> lalu pilih fotonya.', v: 'Atau, kalau kode QR sudah ada di galeri HP, ketuk Unggah Gambar QR, lalu pilih fotonya.' },
    { sel: '.sar-rib2', t: 'Selesai · Objek 3D muncul', b: 'Setelah kode terbaca, <b>objek 3D AR</b> muncul. Kode yang kamu pindai tersimpan di bagian ini.', v: 'Selesai! Setelah kode terbaca, objek tiga D akan muncul. Kode yang kamu pindai tersimpan di bagian ini.' }
  ];
  function q(s) { return document.querySelector(s); }
  function say(t) { try { if (window.PPSuara && PPSuara.on()) PPSuara.speak('owl', t, 'scan_ar'); } catch (e) { } }
  function close(done) {
    on = false; cancelAnimationFrame(raf); try { window.PPSuara && PPSuara.stop(); } catch (e) { }
    if (ov) { ov.remove(); ov = null; }
    if (done) { try { localStorage.setItem(KEY, '1'); } catch (e) { } }
  }
  function place() {
    if (!on || !ov) return; var s = STEPS[step], el = q(s.sel);
    if (!el) { raf = requestAnimationFrame(place); return; }
    var r = el.getBoundingClientRect(), pad = 6, vw = innerWidth, vh = innerHeight;
    var ring = ov.querySelector('.sg-ring'), hand = ov.querySelector('.sg-hand'), box = ov.querySelector('.sg-box');
    ring.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px';
    var bh = box.offsetHeight, sb = vh - r.bottom - 64, sa = r.top - 64, below = sb >= sa, side = 0;
    box.style.left = box.style.right = '10px'; box.style.width = '';
    if (Math.max(sb, sa) < bh) {                         // tidak muat di atas/bawah: taruh di samping
      var fr = vw - r.right - 20, fl = r.left - 20;
      if (fr >= 240 || fl >= 240) { side = 1; var w = Math.min(420, Math.max(fr, fl)); box.style.width = w + 'px'; box.style.margin = '0'; if (fr >= fl) { box.style.left = (vw - w - 10) + 'px'; box.style.right = 'auto'; } else { box.style.left = '10px'; box.style.right = 'auto'; } }
    }
    if (!side) box.style.margin = '0 auto';
    var top = side ? Math.max(8, Math.min(vh - bh - 8, r.top + r.height / 2 - bh / 2)) : (below ? Math.min(vh - bh - 8, r.bottom + 64) : Math.max(8, r.top - bh - 64));
    box.style.top = top + 'px';
    hand.style.left = Math.min(vw - 40, Math.max(8, r.left + r.width / 2 - 18)) + 'px';
    hand.style.top = (below ? r.bottom - 6 : r.top - 44) + 'px';
    hand.classList.toggle('up', !below);
    raf = requestAnimationFrame(place);
  }
  function render() {
    var s = STEPS[step], el = q(s.sel);
    try { el && el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { }
    ov.querySelector('.sg-t').textContent = s.t; ov.querySelector('.sg-b').innerHTML = s.b;
    ov.querySelector('.sg-n').textContent = (step + 1) + '/' + STEPS.length;
    ov.querySelector('.sg-next').textContent = step === STEPS.length - 1 ? 'Mengerti ✓' : 'Lanjut ➜';
    ov.querySelectorAll('.sg-dots i').forEach(function (d, i) { d.classList.toggle('on', i <= step); });
    say(s.v);
  }
  function open() {
    if (ov) close(false);
    ov = document.createElement('div'); ov.id = 'sgOv'; on = true; step = 0;
    ov.innerHTML = '<div class="sg-ring"></div><div class="sg-hand" aria-hidden="true">👆</div>' +
      '<div class="sg-box" role="dialog" aria-live="polite"><div class="sg-hoot" aria-hidden="true">🦉</div><div class="sg-tx"><div class="sg-top"><b class="sg-t"></b><span class="sg-n"></span></div><p class="sg-b"></p>' +
      '<div class="sg-dots" aria-hidden="true">' + STEPS.map(function () { return '<i></i>'; }).join('') + '</div>' +
      '<div class="sg-row"><button type="button" class="sg-skip">Lewati</button><button type="button" class="sg-snd" aria-label="Suara"></button><button type="button" class="sg-next"></button></div></div></div>';
    document.body.appendChild(ov);
    var snd = ov.querySelector('.sg-snd'), paint = function () { snd.textContent = (window.PPSuara && PPSuara.on()) ? '🔊' : '🔇'; };
    snd.onclick = function () { if (!window.PPSuara) return; var v = !PPSuara.on(); PPSuara.setOn(v); paint(); if (v) say(STEPS[step].v); };
    if (!(window.PPSuara && PPSuara.ok)) snd.style.display = 'none'; paint();
    ov.querySelector('.sg-skip').onclick = function () { close(true); };
    ov.querySelector('.sg-next').onclick = function () { if (step >= STEPS.length - 1) { close(true); return; } step++; render(); };
    render(); raf = requestAnimationFrame(place);
  }
  function addBtn() {
    var h = q('.sar-head'); if (!h || h.querySelector('.sg-help')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sg-help'; b.setAttribute('aria-label', 'Panduan'); b.innerHTML = '❓<span>Panduan</span>';
    b.onclick = open; h.appendChild(b);
  }
  var armed = false;
  setInterval(function () {
    var here = document.body.dataset.screen === 'scan_ar' && q('#sarCam');
    if (!here) { if (armed) { armed = false; if (ov) close(false); } return; }
    addBtn();
    if (!armed) { armed = true; var seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { } if (!seen) setTimeout(function () { if (document.body.dataset.screen === 'scan_ar' && !ov) open(); }, 700); }
  }, 400);
  window.PPScanGuide = { open: open, close: close };
})();
