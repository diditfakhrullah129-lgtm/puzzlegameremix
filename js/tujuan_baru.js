/* Tujuan Pembelajaran: tampilan baru (tema desa pixel), kartu bisa diketuk -> penjelasan bergambar.
   Hanya mengganti tampilan layar; data PP.TUJUAN tidak diubah. Sama untuk guru dan siswa.
   Tujuan no. 1 dan 2 lama tidak ditampilkan, tujuan 3-7 lama dinomori ulang menjadi 1-5. */
(function () {
  'use strict';
  if (!window.PP || !PP.screens || typeof PP.screens.tujuan !== 'function') return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IC = ['tj_sisi', 'tj_bukti', 'tj_hitung', 'tj_bangun', 'tj_masalah'];
  const DK = '#3a2012';
  /* gambar penjelas tiap tujuan (SVG), poin belajar, dan contoh */
  const T = (x, y, t, o) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Pixelify Sans,Nunito,sans-serif" font-weight="700" font-size="' + ((o && o.s) || 15) + '" fill="' + ((o && o.c) || DK) + '"' + (o && o.st ? ' stroke="#fff" stroke-width="3" paint-order="stroke"' : '') + '>' + t + '</text>';
  const VIS = [
    /* 1 sisi segitiga siku-siku */
    '<svg viewBox="0 0 280 190" role="img" aria-label="Segitiga siku-siku dengan sisi tegak, alas, dan sisi miring"><path d="M40 160 V30 L220 160 Z" fill="#fff6dc" stroke="' + DK + '" stroke-width="4" stroke-linejoin="round"/><path d="M40 30 V160" stroke="#46b8ff" stroke-width="8" stroke-linecap="round"/><path d="M40 160 H220" stroke="#3dd16b" stroke-width="8" stroke-linecap="round"/><path d="M40 30 L220 160" stroke="#ff5a4f" stroke-width="8" stroke-linecap="round"/><path d="M40 134 H66 V160" fill="none" stroke="' + DK + '" stroke-width="3"/>' + T(16, 100, 'tegak', { s: 13, c: '#1f7fc4' }) + T(130, 182, 'alas', { s: 13, c: '#1f9a48' }) + T(150, 80, 'sisi miring', { s: 14, c: '#c9261f' }) + T(105, 140, '90°', { s: 12 }) + '</svg>',
    /* 2 menemukan dan membuktikan */
    '<svg viewBox="0 0 280 190" role="img" aria-label="Persegi pada tiap sisi segitiga: 9 ditambah 16 sama dengan 25"><path d="M100 120 H160 V60 Z" transform="translate(0 0)" fill="#fff6dc" stroke="' + DK + '" stroke-width="3" stroke-linejoin="round" opacity="0"/><rect x="60" y="40" width="60" height="60" fill="#46b8ff" stroke="' + DK + '" stroke-width="3"/><rect x="120" y="100" width="80" height="80" fill="#3dd16b" stroke="' + DK + '" stroke-width="3"/><path d="M120 100 L200 100 L120 40 Z" fill="#ffc93c" stroke="' + DK + '" stroke-width="3" stroke-linejoin="round"/><polygon points="120,40 200,100 260,20 180,-40" fill="#ff5a4f" stroke="' + DK + '" stroke-width="3" opacity="0"/><rect x="132" y="12" width="1" height="1" opacity="0"/>' + T(90, 76, 'a² = 9', { s: 15, c: '#fff', st: 1 }) + T(160, 148, 'b² = 16', { s: 16, c: '#fff', st: 1 }) + T(235, 60, 'c² = 25', { s: 16, c: '#c9261f' }) + T(235, 82, '9 + 16 = 25', { s: 13 }) + '</svg>',
    /* 3 menghitung panjang sisi */
    '<svg viewBox="0 0 280 190" role="img" aria-label="Segitiga dengan sisi 6 dan 8, sisi miring 10"><path d="M40 160 V50 L200 160 Z" fill="#fff6dc" stroke="' + DK + '" stroke-width="4" stroke-linejoin="round"/><path d="M40 134 H66 V160" fill="none" stroke="' + DK + '" stroke-width="3"/>' + T(22, 108, '6', { s: 20, c: '#1f7fc4' }) + T(120, 182, '8', { s: 20, c: '#1f9a48' }) + T(132, 96, 'c = ?', { s: 20, c: '#c9261f' }) + T(240, 70, 'c² = 6² + 8²', { s: 13 }) + T(240, 92, '= 36 + 64', { s: 13 }) + T(240, 114, '= 100', { s: 13 }) + T(240, 140, 'c = 10', { s: 18, c: '#1f9a48' }) + '</svg>',
    /* 4 bangun datar */
    '<svg viewBox="0 0 280 190" role="img" aria-label="Persegi panjang dengan diagonal, trapesium, dan jajargenjang"><rect x="14" y="30" width="110" height="70" fill="#46b8ff" stroke="' + DK + '" stroke-width="3"/><path d="M14 100 L124 30" stroke="#ff5a4f" stroke-width="5" stroke-linecap="round"/>' + T(69, 124, 'diagonal', { s: 13, c: '#c9261f' }) + '<path d="M150 100 L170 30 H240 L260 100 Z" fill="#ffc93c" stroke="' + DK + '" stroke-width="3" stroke-linejoin="round"/><path d="M170 30 V100" stroke="' + DK + '" stroke-width="3" stroke-dasharray="5 4"/>' + T(205, 124, 'tinggi trapesium', { s: 12 }) + '<path d="M30 180 L50 140 H130 L110 180 Z" fill="#3dd16b" stroke="' + DK + '" stroke-width="3" stroke-linejoin="round"/><path d="M160 180 L200 140 L240 180 L200 160 Z" fill="#ff8a3c" stroke="' + DK + '" stroke-width="3" stroke-linejoin="round" opacity="0"/><path d="M190 180 L212 140 H262 L240 180 Z" fill="#b66bff" stroke="' + DK + '" stroke-width="3" stroke-linejoin="round"/></svg>',
    /* 5 masalah nyata: tiang dan tali */
    '<svg viewBox="0 0 280 190" role="img" aria-label="Tiang setinggi 12 meter dengan tali 13 meter ke tanah sejauh 5 meter"><rect x="0" y="160" width="280" height="30" fill="#6fcf4a"/><path d="M0 160 H280" stroke="' + DK + '" stroke-width="3"/><path d="M60 160 V30" stroke="' + DK + '" stroke-width="9" stroke-linecap="round"/><path d="M60 160 V30" stroke="#fff6dc" stroke-width="4" stroke-linecap="round"/><path d="M60 30 L96 42 L60 54 Z" fill="#ff5a4f" stroke="' + DK + '" stroke-width="3" stroke-linejoin="round"/><path d="M60 40 L200 160" stroke="' + DK + '" stroke-width="4" stroke-dasharray="8 5" stroke-linecap="round"/><circle cx="200" cy="160" r="7" fill="#46b8ff" stroke="' + DK + '" stroke-width="3"/>' + T(36, 100, '12 m', { s: 15, c: '#1f7fc4' }) + T(130, 180, '5 m', { s: 15, c: '#1f9a48' }) + T(150, 86, 'tali = ?', { s: 16, c: '#c9261f' }) + T(236, 118, '√(12² + 5²)', { s: 12 }) + T(236, 140, '= 13 m', { s: 16, c: '#1f9a48' }) + '</svg>'
  ];
  const POIN = [
    ['Sisi miring (hipotenusa) selalu berhadapan dengan sudut siku-siku (90°).', 'Sisi miring adalah sisi yang paling panjang.', 'Dua sisi lainnya disebut sisi siku-siku: alas dan tegak.', 'Segitiga boleh diputar, sisi miring tetap yang di depan sudut siku-siku.'],
    ['Luas persegi pada sisi miring sama dengan jumlah luas persegi pada dua sisi lainnya.', 'Ditulis: c² = a² + b².', 'Contoh segitiga 3-4-5: 9 + 16 = 25.', 'Dibuktikan dengan menyusun persegi dan luas persegi (a + b)².'],
    ['Mencari sisi miring: c = √(a² + b²).', 'Mencari sisi siku-siku: a = √(c² − b²).', 'Hitung kuadratnya, jumlahkan atau kurangkan, lalu tarik akar.', 'Periksa: sisi miring harus paling panjang.'],
    ['Diagonal persegi panjang membentuk segitiga siku-siku.', 'Tinggi trapesium, layang-layang, dan jajargenjang dicari dengan Pythagoras.', 'Setelah tinggi ketemu, hitung keliling dan luasnya.', 'Gambar dulu bangunnya, tandai segitiga siku-sikunya.'],
    ['Tiang, tali, tangga, dan jembatan membentuk segitiga siku-siku.', 'Gambar situasinya, beri nama sisi a, b, dan c.', 'Pakai c² = a² + b², lalu jawab sesuai satuan.', 'Cek apakah tiga sisi membentuk segitiga siku-siku: c² = a² + b².']
  ];
  const detail = (g, i) => '<div class="tb-dlg tb-c' + (i + 1) + '" role="dialog" aria-modal="true" aria-labelledby="tbdT">' +
    '<button type="button" class="tb-x" aria-label="Tutup">✕</button>' +
    '<div class="tb-dh"><span class="tb-num big"><b>' + (i + 1) + '</b></span><span class="tb-ic big" style="background-image:url(assets/ui/ikon/' + IC[i % IC.length] + '.svg)"></span><div><div class="tb-kick">Tujuan ' + (i + 1) + '</div><h3 id="tbdT">' + esc(g.t) + '</h3></div></div>' +
    '<div class="tb-db"><div class="tb-vis">' + VIS[i % VIS.length] + '</div><div class="tb-pt"><p class="tb-lead">' + esc(g.d) + '</p><ul>' + POIN[i % POIN.length].map(p => '<li>' + esc(p) + '</li>').join('') + '</ul></div></div>' +
    '<div class="tb-nav"><button type="button" class="tb-btn prev" ' + (i === 0 ? 'disabled' : '') + '>◀ Sebelumnya</button><span class="tb-dots">' + [0, 1, 2, 3, 4].map(k => '<i class="' + (k === i ? 'on' : '') + '"></i>').join('') + '</span><button type="button" class="tb-btn next" ' + (i === 4 ? 'disabled' : '') + '>Berikutnya ▶</button></div></div>';

  PP.screens.tujuan = function () {
    const list = (PP.TUJUAN || []).slice(2, 7);
    const cards = list.map((g, i) =>
      '<li style="--i:' + i + '"><button type="button" class="tb-g tb-c' + (i + 1) + '" data-i="' + i + '" aria-label="Tujuan ' + (i + 1) + ': ' + esc(g.t) + '. Ketuk untuk melihat penjelasan">' +
      '<span class="tb-num"><b>' + (i + 1) + '</b></span><span class="tb-ic" style="background-image:url(assets/ui/ikon/' + IC[i % IC.length] + '.svg)"></span>' +
      '<h3>' + esc(g.t) + '</h3><span class="tb-more">Lihat penjelasan ▸</span><i class="tb-sp"></i></button></li>').join('');
    return {
      html: '<div class="wrap tb-wrap"><div class="tb-board">' +
        '<span class="tb-nail n1"></span><span class="tb-nail n2"></span><span class="tb-nail n3"></span><span class="tb-nail n4"></span>' +
        '<div class="tb-head"><span class="tb-flag" aria-hidden="true"><i></i></span><div><h2>Tujuan Pembelajaran</h2><p>Setelah belajar ini kamu mampu: <b>ketuk kartu</b> untuk melihat penjelasannya.</p></div></div>' +
        '<ol class="tb-list">' + cards + '</ol>' +
        '<div class="tb-btns"><button type="button" class="tb-btn go" data-go="peta">Ke Peta Petualangan</button><button type="button" class="tb-btn mat" data-go="materi_hub">Buka Materi</button></div>' +
        '</div></div>',
      mount(root) {
        let cur = -1, box = null, last = null;
        const close = () => { if (box) { box.remove(); box = null; document.removeEventListener('keydown', key); if (last && last.focus) last.focus(); } };
        const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); };
        const go = i => {
          if (i < 0 || i > list.length - 1) return; cur = i;
          if (box) box.remove();
          box = document.createElement('div'); box.className = 'tb-modal'; box.innerHTML = detail(list[i], i);
          (root || document.body).appendChild(box);
          box.addEventListener('click', e => { if (e.target === box) close(); });
          box.querySelector('.tb-x').onclick = close;
          const pv = box.querySelector('.prev'), nx = box.querySelector('.next');
          if (pv) pv.onclick = () => go(cur - 1); if (nx) nx.onclick = () => go(cur + 1);
          const f = box.querySelector('.tb-x'); if (f) f.focus();
          document.removeEventListener('keydown', key); document.addEventListener('keydown', key);
        };
        (root || document).querySelectorAll('.tb-g').forEach(b => b.addEventListener('click', () => { last = b; go(+b.dataset.i); }));
      },
      unmount() { document.querySelectorAll('.tb-modal').forEach(n => n.remove()); }
    };
  };
})();
