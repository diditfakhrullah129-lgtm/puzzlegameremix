/* ZAPIN — layar "Capaian Pembelajaran": cerita sinematik bergambar (Didit + Hoot) lalu ringkasan & cek diri.
   Memakai mesin PP.csKit (cerita_sinema.js). Hanya menambah layar baru. Dimuat setelah cp_profil.js. */
(function () {
  'use strict';
  const PP = window.PP; if (!PP || !PP.csKit || !PP.screens) return;
  const KEY = 'zapin_cp_cek';
  const W = (x, y, t, o) => '<text x="' + x + '" y="' + y + '" text-anchor="' + ((o && o.a) || 'middle') + '" font-family="Pixelify Sans,Nunito,sans-serif" font-weight="800" font-size="' + ((o && o.s) || 15) + '" fill="' + ((o && o.c) || '#fff') + '"' + (o && o.cl ? ' class="' + o.cl + '"' : '') + (o && o.st ? ' style="' + o.st + '"' : '') + '>' + t + '</text>';
  const svg = inner => '<svg class="bdsvg cpb" viewBox="0 0 400 230" role="img" aria-hidden="true">' + inner + '</svg>';

  /* papan 1: peta capaian (jalur + bendera) */
  const B1 = () => svg(
    '<path id="cpPath" d="M36 190 C110 190 100 110 180 120 S280 150 330 62" fill="none" stroke="#ffe08a" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 9" class="cpb-dash"/>' +
    [[36, 190, '1', 'Memahami'], [182, 120, '2', 'Membuktikan'], [330, 62, '3', 'Menggunakan']].map((m, i) =>
      '<g class="cpb-pop" style="animation-delay:' + (0.4 + i * 0.7) + 's"><circle cx="' + m[0] + '" cy="' + m[1] + '" r="15" fill="#ffd23f" stroke="#3a2012" stroke-width="3"/>' + W(m[0], m[1] + 5, m[2], { s: 15, c: '#3a2012' }) + W(m[0], m[1] + (i === 2 ? 38 : -22), m[3], { s: 13, c: '#fff' }) + '</g>').join('') +
    '<g class="cpb-flag"><path d="M330 62 V16" stroke="#fff" stroke-width="3"/><path d="M330 16 L362 26 L330 38 Z" fill="#ff5a4f" stroke="#3a2012" stroke-width="2"/></g>' +
    '<circle r="7" fill="#7be07b" stroke="#fff" stroke-width="2"><animateMotion dur="5s" repeatCount="indefinite"><mpath href="#cpPath"/></animateMotion></circle>' +
    W(200, 222, 'Peta capaian: dari paham → bukti → pakai', { s: 12, c: '#cfeee8' }));

  /* papan 2: membuktikan 3-4-5 */
  const B2 = () => svg(
    '<polygon points="105,75 150,75 150,120" fill="none"/>' +
    '<rect x="105" y="75" width="45" height="45" fill="#46b8ff" stroke="#fff" stroke-width="2" class="cpb-sq" style="animation-delay:.3s"/>' +
    '<rect x="150" y="120" width="60" height="60" fill="#7be07b" stroke="#fff" stroke-width="2" class="cpb-sq" style="animation-delay:1s"/>' +
    '<polygon points="210,120 150,75 195,15 255,60" fill="#ff7a6a" stroke="#fff" stroke-width="2" class="cpb-sq" style="animation-delay:1.7s"/>' +
    '<polygon points="150,120 210,120 150,75" fill="#ffd978" stroke="#3a2012" stroke-width="3" stroke-linejoin="round"/><path d="M150 108 H162 V120" fill="none" stroke="#3a2012" stroke-width="2"/>' +
    W(127, 102, '9', { s: 16, c: '#0b2f4a' }) + W(180, 155, '16', { s: 16, c: '#0b3d12' }) + W(205, 63, '25', { s: 17, c: '#5a0f08' }) +
    '<g class="cpb-pop" style="animation-delay:2.5s">' + W(330, 112, '9 + 16', { s: 24 }) + W(330, 146, '= 25', { s: 26, c: '#ffe08a' }) + W(330, 176, 'a² + b² = c²', { s: 15, c: '#cfeee8' }) + '</g>');

  /* papan 3: menggunakan (tiang & tali) */
  const B3 = () => svg(
    '<rect x="0" y="190" width="400" height="40" fill="#2c8f46" opacity=".6"/><path d="M0 190 H400" stroke="#fff" stroke-width="2" opacity=".7"/>' +
    '<rect x="116" y="58" width="8" height="132" rx="3" fill="#d9a066" stroke="#3a2012" stroke-width="2"/><path d="M120 190 H132 V178" fill="none" stroke="#fff" stroke-width="2"/>' +
    '<line x1="120" y1="58" x2="175" y2="190" stroke="#ffe08a" stroke-width="4" stroke-linecap="round" class="cpb-rope"/><circle cx="175" cy="190" r="5" fill="#fff"/>' +
    W(98, 128, '12 m', { s: 14, a: 'end' }) + W(148, 212, '5 m', { s: 14 }) + '<g class="cpb-pop" style="animation-delay:1.4s">' + W(168, 112, '13 m', { s: 16, c: '#ffe08a', a: 'start' }) + '</g>' +
    '<g class="cpb-pop" style="animation-delay:2s">' + W(300, 100, 'c = √(12² + 5²)', { s: 17 }) + W(300, 128, '= √(144 + 25)', { s: 17 }) + W(300, 160, '= √169 = 13', { s: 20, c: '#ffe08a' }) + '</g>');

  /* papan 4: tiga stasiun */
  const B4 = () => svg(
    [[70, '1', '📱', 'Eksplorasi', 'memahami'], [200, '2', '🧩', 'Puzzle bukti', 'membuktikan'], [330, '3', '🕵️', 'Kartu detektif', 'menggunakan']].map((s, i) =>
      '<g class="cpb-st" style="animation-delay:' + (i * 1.1) + 's"><circle cx="' + s[0] + '" cy="95" r="40" fill="#1b6f66" stroke="#ffe08a" stroke-width="4"/><text x="' + s[0] + '" y="108" text-anchor="middle" font-size="38">' + s[2] + '</text>' +
      '<circle cx="' + (s[0] - 32) + '" cy="62" r="12" fill="#ffd23f" stroke="#3a2012" stroke-width="2.5"/>' + W(s[0] - 32, 67, s[1], { s: 13, c: '#3a2012' }) + W(s[0], 158, s[3], { s: 14 }) + W(s[0], 178, s[4], { s: 12, c: '#ffe08a' }) + '</g>').join('') +
    '<path d="M112 95 H158 M242 95 H288" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 7" class="cpb-dash"/><path d="M152 87 L162 95 L152 103 M282 87 L292 95 L282 103" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
    W(200, 215, 'Tiga stasiun rotasi = tiga langkah capaian', { s: 12, c: '#cfeee8' }));

  const BEATS = [
    ['halaman', 'o', 'Hoo hoo! Petualang, pernah dengar istilah “Capaian Pembelajaran”? Apa sih itu?'],
    ['halaman', 'd', 'Capaian Pembelajaran itu peta tujuan belajarmu: apa yang akan kamu kuasai di akhir Fase D, kelas VIII.', null, 'wave'],
    ['halaman', 'o', 'Seperti peta harta karun! Ayo masuk kelas dan kita lihat petanya.', null, null, 'Masuk kelas'],
    ['kelas', 'd', 'Mata pelajaran kita Matematika, elemen Geometri. Di Teorema Pythagoras, capaiannya ada dua langkah besar.', B1, 'point'],
    ['kelas', 'd', 'Langkah 1: MEMBUKTIKAN. Susun persegi di tiap sisi segitiga siku-siku, lalu lihat: 9 + 16 = 25!', B2, 'idea'],
    ['kelas', 'o', 'Jadi a² + b² = c² bukan sekadar hafalan, tapi bisa dibuktikan dengan berbagai cara!'],
    ['kelas', 'd', 'Langkah 2: MENGGUNAKAN. Tiang 12 m, jarak tali 5 m. Berapa panjang talinya? c = √169 = 13 m!', B3, 'point'],
    ['kelas', 'o', 'Tangga, layar televisi, layang-layang… semuanya segitiga siku-siku, ya!'],
    ['kelas', 'd', 'Kedua langkah itu kamu jalani lewat tiga stasiun rotasi: eksplorasi, puzzle bukti, dan kartu detektif.', B4, 'idea'],
    ['kelas', 'd', 'Pertemuan ini fokus pada membuktikan dan menghitung sisi segitiga. Bangun datar dan jarak dua titik di koordinat kita dalami di pertemuan berikutnya.'],
    ['kelas', 'o', 'Siap jadi Petualang Pythagoras? Ayo lihat ringkasannya dan cek dirimu!', null, null, 'Lihat ringkasan']
  ];
  PP.csKit.add('cp', BEATS);

  const CEK = [
    'Aku bisa menunjukkan sisi miring dan sisi siku-siku.',
    'Aku bisa membuktikan a² + b² = c² dengan puzzle persegi.',
    'Aku bisa menghitung sisi segitiga siku-siku dengan rumus.',
    'Aku bisa memakai Pythagoras pada soal cerita.'
  ];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const save = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { } };

  function ringkasHTML() {
    const C = PP._cp || { fase: 'Fase D (Kelas VIII)', elemen: 'Geometri', mapel: 'Matematika', poin: [], catatan: '' };
    return '<div class="cpr-grid">' +
      '<section class="cpr-card cpr-cp"><div class="cpr-tag">🎯 Capaian Pembelajaran</div><div class="cpr-sub">' + esc(C.mapel) + ' · ' + esc(C.fase) + ' · Elemen ' + esc(C.elemen) + '</div>' +
      '<ol>' + C.poin.map((t, i) => '<li style="--i:' + i + '"><span class="cpr-n">' + (i + 1) + '</span><span>' + esc(t) + '</span></li>').join('') + '</ol><p class="cpr-cat">' + esc(C.catatan) + '</p></section>' +
      '<section class="cpr-card cpr-cek"><div class="cpr-tag">✅ Cek dirimu</div><div class="cpr-ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="32" class="bg"/><circle cx="40" cy="40" r="32" class="fg" id="cprFg"/></svg><b id="cprPct">0%</b></div>' +
      '<ul id="cprList">' + CEK.map((t, i) => '<li><label><input type="checkbox" data-i="' + i + '"><span class="cpr-box"></span><span>' + esc(t) + '</span></label></li>').join('') + '</ul><p class="cpr-done" id="cprDone" hidden>🌟 Hebat! Capaianmu tercapai. Lanjutkan ke Peta Petualangan!</p></section></div>' +
      '<div class="cpr-btns"><button class="btn gold" data-go="peta">🗺️ Ke Peta Petualangan</button><button class="btn green" data-go="materi_hub">📖 Buka Materi</button></div>';
  }

  PP.screens.capaian = function () {
    return {
      html: '<div class="wrap cp-wrap"><div class="cp-top"><div class="cp-ttl"><span class="cp-ico" aria-hidden="true">🎯</span><div><h2>Capaian Pembelajaran</h2><p>Matematika · Fase D · Geometri — Teorema Pythagoras</p></div></div>' +
        '<div class="cp-tabs" role="tablist"><button type="button" class="cp-tab on" data-t="cerita" role="tab">📖 Cerita</button><button type="button" class="cp-tab" data-t="ringkas" role="tab">🎯 Ringkasan</button></div></div>' +
        '<div class="cp-pane cp-story on" data-p="cerita">' + PP.csKit.html('cp') + '</div>' +
        '<div class="cp-pane cp-ring" data-p="ringkas">' + ringkasHTML() + '</div></div>',
      mount(root) {
        const tabs = [...root.querySelectorAll('.cp-tab')], panes = [...root.querySelectorAll('.cp-pane')];
        const show = t => { tabs.forEach(b => b.classList.toggle('on', b.dataset.t === t)); panes.forEach(p => p.classList.toggle('on', p.dataset.p === t)); if (t === 'ringkas') { const r = root.querySelector('.cpr-grid'); if (r) { r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); } } };
        tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.t)));
        PP.csKit.mount(root, 'cp', () => show('ringkas'));
        const boxes = [...root.querySelectorAll('#cprList input')], fg = root.querySelector('#cprFg'), pct = root.querySelector('#cprPct'), done = root.querySelector('#cprDone');
        const saved = load(); boxes.forEach((b, i) => { b.checked = !!saved[i]; });
        const upd = () => {
          const n = boxes.filter(b => b.checked).length, p = Math.round(n / boxes.length * 100);
          fg.style.strokeDashoffset = String(201 - 201 * p / 100); pct.textContent = p + '%'; done.hidden = n < boxes.length;
          root.querySelector('.cpr-cek').classList.toggle('full', n === boxes.length);
        };
        boxes.forEach(b => b.addEventListener('change', () => { save(boxes.map(x => x.checked)); upd(); try { PP.PPAudio && PP.PPAudio.sfx && PP.PPAudio.sfx(b.checked ? 'ok' : 'tick'); } catch (e) { } }));
        upd();
      }
    };
  };
})();
