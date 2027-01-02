/* =========================================================
   AKTIVITAS FITUR (js/aktivitas.js)
   Mendata SEMUA fitur aplikasi yang dibuka siswa / pengguna / guru:
   - fitur non-penilaian  -> ceklis (✓ bila sudah diakses)
   - fitur penilaian      -> nilai terbaru ditarik
   Setiap 5 detik: memperbarui catatan, mengirim rapor bila berubah, dan mengirim "denyut" status
   (fitur yang sedang dibuka) ke rapor/{id}/lv supaya Pantauan guru tampil langsung.
   Kolom baru masuk Rekap Nilai lewat PPRapor.HEAD (ikut Excel/Word/PDF).
   Tidak mengubah berkas lain selain menambah kolom dan data.
   ========================================================= */
(function () {
  'use strict';
  if (window.PPAkt || !window.PPStore || !window.PPRapor) return;
  const S = PPStore, R = PPRapor;
  const TICK = 5000;

  /* id, nama, ikon, jenis: 'a' = ceklis akses, 'n' = nilai */
  const F = [
    ['pend', 'Kegiatan Pendahuluan', '📋', 'a'], ['tuj', 'Tujuan Pembelajaran', '🎯', 'a'],
    ['peta', 'Peta Petualangan', '🗺️', 'a'], ['pos', 'Pos Misi', '📍', 'n'],
    ['materi', 'Materi Pembelajaran', '📖', 'a'], ['buku', 'Buku Digital', '📕', 'a'], ['ebook', 'E-Book Materi', '📚', 'a'],
    ['vanim', 'Video Animasi', '🎬', 'a'], ['vyt', 'Video YouTube', '▶️', 'a'], ['desa', 'Desa Pythagoras Bersuara', '🏘️', 'a'],
    ['e3d', 'Eksplorasi 3D Assemblr', '🧊', 'a'], ['eslid', 'Eksplorasi Pythagoras (slider)', '🧪', 'a'], ['eedu', 'Eksplorasi Pythagoras', '🔬', 'a'],
    ['scan', 'Scan Kamera AR', '📷', 'a'], ['jel', 'Jelajah Dunia (soal dijawab)', '🌍', 'n'],
    ['gA', 'Game A Susun Segitiga', '🎮', 'n'], ['gB', 'Game B Temukan Sisi', '🎮', 'n'], ['gC', 'Game C Misi Jembatan', '🎮', 'n'], ['gD', 'Game D Tantangan', '🎮', 'n'],
    ['gp', 'Pesawat Pemburu', '✈️', 'n'], ['gt', 'Tetris Pythagoras', '🧱', 'n'],
    ['kuis', 'Kuis Interaktif', '📝', 'n'], ['kartu', 'Kartu Jawab Pythagoras', '🃏', 'n'], ['pzd', 'Puzzle Pythagoras Digital', '🧩', 'n'], ['cerita', 'Cerita Pilihan Pythagoras', '📖', 'n'],
    ['refl', 'Refleksi', '💭', 'a'], ['nilai', 'Program Penilaian', '📊', 'a'], ['lomba', 'Rekap dan Upload', '🏆', 'a'],
    ['pres', 'Presentasi Kelas', '🎤', 'a'], ['lkpd', 'LKPD Proyek', '📑', 'a'],
    ['rot', 'Station Rotation', '🔄', 'a'], ['st1', 'Stasiun 1 Misi Mandiri', '1️⃣', 'a'], ['st2', 'Stasiun 2 Puzzle', '2️⃣', 'a'], ['st3', 'Stasiun 3 LKPD Detektif', '3️⃣', 'a'],
    ['jalur', 'Jalur Belajar', '🛤️', 'a'], ['papan', 'Papan Peringkat', '🥇', 'a'], ['toko', 'Toko', '🛍️', 'a'], ['lenc', 'Lencana', '🎖️', 'a'],
    ['capai', 'Capaian', '✅', 'a'], ['absen', 'Absen Kehadiran', '🙋', 'a'], ['offl', 'Mode Offline', '📴', 'a']
  ];
  const BY = {}; F.forEach(f => { BY[f[0]] = f; });
  const NF = F.length;

  /* layar aplikasi -> fitur */
  const SCR = {
    pendahuluan: 'pend', tujuan: 'tuj', peta: 'peta', pos: 'pos', materi_hub: 'materi', materi: 'materi', buku: 'buku', ebook: 'ebook',
    eksplorasi: 'e3d', eksplorasiSlider: 'eslid', eksplorasiEdu: 'eedu', scan_ar: 'scan', jelajah: 'jel',
    game_pesawat: 'gp', game_tetris: 'gt', kuis: 'kuis', refleksi: 'refl', nilai: 'nilai', lomba: 'lomba', presentasi: 'pres', presentasi_kelas: 'pres',
    lkpd: 'lkpd', rotasi: 'rot', stasiun: 'rot', stasiun_hub: 'rot', misi_mandiri: 'st1', puzzle_stasiun: 'st2', lkpd_detektif: 'st3',
    jalur: 'jalur', papan: 'papan', toko: 'toko', lencana: 'lenc', capaian: 'capai', absen: 'absen', offline: 'offl'
  };

  /* nilai fitur penilaian: angka, atau -1 bila belum ada */
  const n0 = v => (isFinite(+v) ? Math.round(+v) : -1);
  function nilaiOf(id) {
    const d = S.data || {}, g = d.games || {}, mg = d.miniGames || {};
    try {
      switch (id) {
        case 'pos': return S.doneCount() > 0 ? Math.round(S.doneCount() / 6 * 100) : -1;
        case 'jel': { const k = Object.keys((d.explore && d.explore.solved) || {}).length; return k > 0 ? k : -1; }
        case 'gA': case 'gB': case 'gC': case 'gD': { const x = g[id[1]]; return x && x.best != null ? n0(x.best) : -1; }
        case 'gp': return mg.pesawat && mg.pesawat.best != null ? n0(mg.pesawat.best) : -1;
        case 'gt': return mg.tetris && mg.tetris.best != null ? n0(mg.tetris.best) : -1;
        case 'kuis': return d.quiz && d.quiz.best ? n0(d.quiz.best.score) : -1;
        case 'cerita': return d.cerita && d.cerita.total > 0 ? n0(d.cerita.total) : -1;
        case 'kartu': return d.kartu && d.kartu.main ? n0(d.kartu.terbaik) : -1;
        case 'pzd': return d.puzzle && +d.puzzle.nilai >= 0 ? n0(d.puzzle.nilai) : -1;
      }
    } catch (e) { }
    return -1;
  }

  /* catatan akses: data.aktif = { f: { id: [pertama, terakhir, kali, detik] }, m: totalDetik } */
  const rec = () => { const d = S.data; if (!d.aktif || typeof d.aktif !== 'object') d.aktif = { f: {}, m: 0 }; if (!d.aktif.f) d.aktif.f = {}; return d.aktif; };
  const diakses = id => { const a = rec().f[id]; return !!a || nilaiOf(id) >= 0; };
  const hitungAkses = () => F.filter(f => diakses(f[0])).length;

  /* fitur yang sedang dibuka */
  function sekarang() {
    const $ = s => document.querySelector(s);
    if ($('#ppzLayar')) return 'pzd';
    if ($('#kjLayar')) return 'kartu';
    if ($('#vpcDesa')) return 'desa';
    if ($('#cpLayar')) return 'cerita';
    const sc = document.body && document.body.dataset.screen || '';
    if (sc === 'game') { const m = /^#game-([A-D])/i.exec(location.hash || ''); return m ? 'g' + m[1].toUpperCase() : ''; }
    if (sc === 'video') { if ($('#ytCard')) return 'vyt'; if ($('#vid')) return 'vanim'; return ''; }
    return SCR[sc] || '';
  }

  let cur = '', since = 0, dirty = false, lastSave = 0, lastPush = 0;
  function tandai(id) {
    const a = rec(), t = Date.now();
    if (!id) { cur = ''; since = 0; return; }
    const x = a.f[id];
    if (!x) { a.f[id] = [t, t, 1, 0]; dirty = true; }
    else { x[1] = t; if (cur !== id) { x[2] = (x[2] | 0) + 1; dirty = true; } }
    if (cur !== id) { cur = id; since = t; }
  }
  function tick() {
    try {
      if (!S.data || !window.PP || !PP.registered || !PP.registered()) return;
      const hid = document.hidden, id = hid ? '' : sekarang(), a = rec();
      if (!hid) {
        tandai(id);
        if (id && a.f[id]) a.f[id][3] = (a.f[id][3] | 0) + TICK / 1000;
        a.m = (a.m | 0) + TICK / 1000;
      } else { cur = ''; since = 0; }
      const now = Date.now();
      if (dirty || now - lastSave > 30000) { dirty = false; lastSave = now; try { S.save(); } catch (e) { } }
      R.push(false);
      kirimDenyut(id);
    } catch (e) { }
  }
  async function kirimDenyut(id) {
    try {
      if (!window.PPNet || !window.PPCloud || !PPNet.id) return;
      const f = BY[id], lv = { f: id || '', l: f ? f[1] : '', i: f ? f[2] : '', s: since || 0, a: hitungAkses(), t: Date.now(), bg: document.hidden ? 1 : 0 };
      const ok = await PPCloud.patch('rapor/' + PPNet.id(), { lv });
      if (!ok && Date.now() - lastPush > 20000) { lastPush = Date.now(); R.push(true); }
    } catch (e) { }
  }

  /* kolom Rekap Nilai */
  const kolom = F.map(f => ['fx_' + f[0], 'Fitur: ' + f[1] + (f[3] === 'n' ? ' (nilai)' : ' (ceklis)')]).concat([['fxa', 'Fitur diakses (dari ' + NF + ')'], ['fxm', 'Waktu di aplikasi (menit)']]);
  if (Array.isArray(R.HEAD) && !R.HEAD.some(h => h[0] === 'fxa')) {
    const i = R.HEAD.findIndex(h => h[0] === 'fn');
    R.HEAD.splice(i < 0 ? R.HEAD.length : i, 0, ...kolom);
  }
  if (!R.__akt) {
    R.__akt = 1; const asli = R.mine;
    R.mine = function () {
      const o = asli.apply(this, arguments);
      try {
        F.forEach(f => { const v = nilaiOf(f[0]); o['fx_' + f[0]] = f[3] === 'n' ? (v >= 0 ? v : (diakses(f[0]) ? '✓' : '')) : (diakses(f[0]) ? '✓' : ''); });
        o.fxa = hitungAkses(); o.fxm = Math.round((rec().m | 0) / 60);
      } catch (e) { }
      return o;
    };
  }

  /* segera catat saat layar berganti */
  try { new MutationObserver(() => setTimeout(() => { try { tick1(); } catch (e) { } }, 250)).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] }); } catch (e) { }
  window.addEventListener('hashchange', () => setTimeout(() => { try { tick1(); } catch (e) { } }, 350));
  function tick1() { if (!S.data || !PP.registered || !PP.registered() || document.hidden) return; const id = sekarang(); if (id) tandai(id); else { cur = ''; since = 0; } }
  /* overlay (puzzle, kartu, desa) dibuka tanpa pindah layar: dipantau tiap detik */
  setInterval(() => { try { tick1(); } catch (e) { } }, 1000);
  setInterval(tick, TICK);
  setTimeout(tick, 3000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(tick, 300); });

  window.PPAkt = { F, BY, nilaiOf, diakses, sekarang, hitungAkses, NF, tick };
})();
