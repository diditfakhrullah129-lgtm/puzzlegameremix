/* Scan Kamera AR: kartu di Menu Utama + layar fitur (kamera, unggah gambar QR, galeri QR siap pakai).
   Memakai pemindai yang sudah ada (PPScan dari rotasi.js). Tombol kamera lama di bilah atas disembunyikan lewat css/scan_ar.css.
   Kode QR berisi "PPAR:<id>". Untuk menyambungkan ke konten AR nanti: PPAR.onScan = (id, raw) => {...}
   atau dengarkan event window 'pp-ar-scan' (detail: {id, raw}). */
(function () {
  'use strict';
  if (!window.PP || !PP.screens) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = t => { try { const u = new URL(String(t).trim()); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } };
  const QR = [
    { id: 'tiang-seimbang', t: 'Tiang Seimbang' },
    { id: 'segitiga', t: 'Segitiga' },
    { id: 'segitiga-polos', t: 'Segitiga Polos' },
    { id: 'rumus-pythagoras', t: 'Rumus Pythagoras' },
    { id: 'bendera-seimbang', t: 'Bendera Seimbang' }
  ];
  const nameOf = id => { const q = QR.find(x => x.id === id); return q ? q.t : id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); };
  const IK = 'assets/ui/ikon/';
  window.PPAR = window.PPAR || { qr: QR, onScan: null };

  PP.screens.scan_ar = function () {
    const tiles = QR.map((q, i) => '<button type="button" class="sar-tile" data-qr="' + q.id + '" style="--i:' + i + '"><span class="sar-qrbox"><img src="assets/ar/qr/' + q.id + '.png" alt="Kode QR ' + esc(q.t) + '" width="96" height="96"></span><b>' + esc(q.t) + '</b></button>').join('');
    return {
      html: '<div class="wrap sar-wrap"><div class="sar-board">' +
        '<span class="sar-nail n1"></span><span class="sar-nail n2"></span><span class="sar-nail n3"></span><span class="sar-nail n4"></span>' +
        '<i class="sar-spark s1"></i><i class="sar-spark s2"></i><i class="sar-spark s3"></i><i class="sar-spark s4"></i>' +
        '<div class="sar-head"><span class="sar-scanico" aria-hidden="true"><i></i></span><div><h2>Scan Kamera AR</h2><p>Arahkan kamera ke kode QR, atau unggah gambar kode QR.</p></div></div>' +
        '<div class="sar-body"><div class="sar-acts">' +
        '<button type="button" class="sar-card cam" id="sarCam"><span class="sar-ic" style="background-image:url(' + IK + 'sar_kamera.svg)"></span><span class="sar-tx"><b>Buka Kamera</b><small>Pindai kode QR langsung</small></span></button>' +
        '<label class="sar-card up" for="sarFile" role="button" tabindex="0"><span class="sar-ic" style="background-image:url(' + IK + 'sar_unggah.svg)"></span><span class="sar-tx"><b>Unggah Gambar QR</b><small>Pilih foto atau tangkapan layar</small></span></label>' +
        '<input type="file" id="sarFile" accept="image/*" hidden></div>' +
        '<div class="sar-gal"><div class="sar-rib"><span>Kode QR Siap Pakai</span></div><div class="sar-tiles">' + tiles + '</div></div></div>' +
        '<div id="sarRes" class="sar-res" hidden aria-live="polite"></div>' +
        '</div></div>',
      mount() {
        const h = document.getElementById('hudTitle'); if (h) h.textContent = 'Scan Kamera AR';
        const q = s => document.querySelector(s), res = q('#sarRes');
        const show = (raw, err) => {
          if (!res) return; res.hidden = false; res.className = 'sar-res' + (err ? ' err' : '');
          const m = !err && /^PPAR:([\w-]+)$/.exec(String(raw).trim());
          const u = !err && !m && url(raw);
          if (m) {
            res.innerHTML = '<span class="sar-badge">✔</span><div><b>Penanda AR terdeteksi</b><div class="sar-name">' + esc(nameOf(m[1])) + '</div><div class="sar-code">' + esc(raw) + '</div></div>';
            try { if (window.PPAR && typeof PPAR.onScan === 'function') PPAR.onScan(m[1], raw); window.dispatchEvent(new CustomEvent('pp-ar-scan', { detail: { id: m[1], raw: raw } })); } catch (e) { console.warn('[scan_ar]', e); }
          } else {
            res.innerHTML = '<span class="sar-badge">' + (err ? '✖' : '✔') + '</span><div><b>' + (err ? 'Gagal' : 'Hasil pindai') + '</b><div class="sar-code">' + esc(raw) + '</div>' +
              (u ? '<button type="button" class="sar-open" id="sarGo">Buka tautan</button>' : '') + '</div>';
            const go = q('#sarGo'); if (go) go.onclick = () => window.open(u.href, '_blank', 'noopener');
          }
          try { res.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { }
        };
        const decode = async (blob, fallback) => {
          try {
            if (!window.PPScan) throw new Error('nodecoder');
            const bmp = await createImageBitmap(blob);
            const t = await PPScan.decode(bmp, 1400);
            if (t) return show(t);
            show('Kode QR tidak ditemukan pada gambar ini.', true);
          } catch (err) { if (fallback) show(fallback); else show('Gambar tidak bisa dibaca.', true); }
        };
        const cam = q('#sarCam'); if (cam) cam.onclick = () => { if (window.PPScan) PPScan.open(); else show('Pemindai belum siap. Muat ulang halaman.', true); };
        const f = q('#sarFile');
        if (f) f.onchange = e => { const file = e.target.files && e.target.files[0]; e.target.value = ''; if (file) decode(file); };
        const lab = q('label.sar-card'); if (lab) lab.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f && f.click(); } };
        document.querySelectorAll('.sar-tile').forEach(b => b.onclick = async () => {
          document.querySelectorAll('.sar-tile.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
          const id = b.dataset.qr;
          try { const r = await fetch('assets/ar/qr/' + id + '.png'); await decode(await r.blob(), 'PPAR:' + id); } catch (e) { show('PPAR:' + id); }
        });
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
