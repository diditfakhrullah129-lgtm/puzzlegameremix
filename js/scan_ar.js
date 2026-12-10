/* Scan Kamera AR: kartu di Menu Utama + layar fitur.
   Memakai pemindai yang sudah ada (PPScan dari rotasi.js). Tombol kamera lama di bilah atas disembunyikan lewat css/scan_ar.css. */
(function () {
  'use strict';
  if (!window.PP || !PP.screens) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = t => { try { const u = new URL(String(t).trim()); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } };

  PP.screens.scan_ar = function () {
    return {
      html: '<div class="wrap narrow pp-sar"><div class="panel fill pad rt scrollbox">' +
        '<h2 class="h-title" style="margin:0">Scan Kamera AR</h2>' +
        '<p class="small" style="margin:2px 0 12px">Arahkan kamera ke kode QR, atau unggah gambar kode QR.</p>' +
        '<div class="row"><button type="button" class="btn green" id="sarCam">📷 Buka Kamera</button>' +
        '<label class="btn blue" for="sarFile">🖼 Unggah Gambar QR</label><input type="file" id="sarFile" accept="image/*" hidden></div>' +
        '<div id="sarRes" class="sar-res" hidden></div></div></div>',
      mount() {
        const h = document.getElementById('hudTitle'); if (h) h.textContent = 'Scan Kamera AR';
        const q = s => document.querySelector(s), res = q('#sarRes');
        const show = (txt, err) => {
          if (!res) return; res.hidden = false; res.className = 'sar-res' + (err ? ' err' : '');
          const u = !err && url(txt);
          res.innerHTML = '<b>' + (err ? 'Gagal' : 'Hasil pindai') + '</b><div class="sar-txt">' + esc(txt) + '</div>' +
            (u ? '<div class="row"><button type="button" class="btn gold" id="sarGo">Buka tautan</button></div>' : '');
          const go = q('#sarGo'); if (go) go.onclick = () => window.open(u.href, '_blank', 'noopener');
        };
        const cam = q('#sarCam'); if (cam) cam.onclick = () => { if (window.PPScan) PPScan.open(); else show('Pemindai belum siap. Muat ulang halaman.', true); };
        const f = q('#sarFile');
        if (f) f.onchange = async e => {
          const file = e.target.files && e.target.files[0]; e.target.value = ''; if (!file) return;
          try {
            if (!window.PPScan) throw new Error('nodecoder');
            const bmp = await createImageBitmap(file);
            const t = await PPScan.decode(bmp, 1400);
            if (t) show(t); else show('Kode QR tidak ditemukan pada gambar ini.', true);
          } catch (err) { show('Gambar tidak bisa dibaca.', true); }
        };
      },
      unmount() { }
    };
  };

  const base = PP.screens.menu;
  if (typeof base === 'function') {
    PP.screens.menu = function () {
      const r = base.apply(this, arguments);
      try {
        const t = document.createElement('template'); t.innerHTML = r.html;
        const g = t.content.querySelector('.menu-grid');
        if (g && !t.content.querySelector('[data-go="scan_ar"]')) {
          g.insertAdjacentHTML('beforeend', '<button class="menu-card c8" data-go="scan_ar" style="--i:22"><span class="mc-ic"><span class="mc-plate" style="font-size:2.2rem">📷</span></span><b>Scan Kamera AR</b><span class="mc-d">Pindai kode QR dengan kamera atau gambar.</span></button>');
          r.html = t.innerHTML;
        }
      } catch (e) { console.warn('[scan_ar]', e); }
      return r;
    };
  }
})();
