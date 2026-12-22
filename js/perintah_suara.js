/* =========================================================
   PERINTAH SUARA — ucapkan "buka kegiatan pendahuluan", fitur langsung terbuka.
   Tombol 🎤 di pojok kanan bawah (di atas tombol Hoot). Memakai pengenalan suara peramban
   (Chrome/Edge di HP & laptop; butuh izin mikrofon dan internet). Bila peramban tidak mendukung,
   muncul pemberitahuan dan aplikasi tetap bisa dipakai seperti biasa.
   Contoh: "buka absen", "ke peta petualangan", "mulai kuis", "game", "menu utama", "kembali", "jelaskan".
   ========================================================= */
(function () {
  'use strict';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  /* rute, nama bacaan, [kata kunci], guruSaja */
  var R = [
    ['pendahuluan', 'Kegiatan Pendahuluan', ['kegiatan pendahuluan', 'pendahuluan']],
    ['planning', 'Planning Pembelajaran', ['planning pembelajaran', 'planning', 'perencanaan pembelajaran', 'perencanaan'], 1],
    ['absen', 'Absen Kehadiran', ['absen kehadiran', 'absensi', 'absen', 'kehadiran']],
    ['tujuan', 'Tujuan Pembelajaran', ['tujuan pembelajaran', 'tujuan']],
    ['peta', 'Peta Petualangan', ['peta petualangan', 'peta']],
    ['materi_hub', 'Materi Pembelajaran', ['materi pembelajaran', 'materi']],
    ['ebook', 'E-Book Materi', ['e book materi', 'ebook materi', 'e book', 'ebook', 'buku elektronik']],
    ['buku', 'Buku Digital', ['buku digital', 'buku']],
    ['video', 'Video Animasi', ['video animasi', 'video']],
    ['eksplorasi', 'Eksplorasi Pythagoras', ['eksplorasi pythagoras', 'eksplorasi', 'eksplor']],
    ['games', 'Game dan Tantangan', ['game dan tantangan', 'permainan', 'game', 'main game']],
    ['kuis', 'Kuis Interaktif', ['kuis interaktif', 'kuis', 'quiz']],
    ['refleksi', 'Refleksi', ['refleksi']],
    ['nilai', 'Program Penilaian', ['program penilaian', 'penilaian', 'nilai']],
    ['lomba', 'Rekap dan Upload', ['rekap dan upload', 'rekap', 'upload']],
    ['presentasi', 'Presentasi Kelas', ['presentasi kelas', 'presentasi']],
    ['pengaturan', 'Pengaturan Akun', ['pengaturan akun', 'pengaturan']],
    ['jelajah', 'Jelajah Dunia', ['jelajah dunia', 'jelajah']],
    ['papan', 'Peringkat', ['papan peringkat', 'peringkat']],
    ['rotasi', 'Station Rotation', ['station rotation', 'stasiun rotasi', 'rotasi']],
    ['scan_ar', 'Scan Kamera AR', ['scan kamera', 'scan ar', 'kamera ar']],
    ['offline', 'Mode Offline', ['mode offline', 'offline']],
    ['lkpd_detektif', 'LKPD Detektif', ['lkpd detektif', 'detektif']],
    ['akunguru', 'Data Akun', ['data akun'], 1],
    ['pendahuluan-doa', 'Doa Bersama', ['doa bersama', 'berdoa', 'doa']],
    ['pendahuluan-sepakat', 'Kesepakatan Kelas', ['kesepakatan kelas', 'kesepakatan']],
    ['pendahuluan-lagu', 'Lagu Pembuka', ['lagu pembuka', 'lagu kebangsaan', 'lagu']],
    ['pendahuluan-aps1', 'Asesmen Awal', ['asesmen awal', 'asesmen', 'assessment']],
    ['pos-1', 'Pos 1', ['pos 1', 'pos satu']], ['pos-2', 'Pos 2', ['pos 2', 'pos dua']], ['pos-3', 'Pos 3', ['pos 3', 'pos tiga']],
    ['pos-4', 'Pos 4', ['pos 4', 'pos empat']], ['pos-5', 'Pos 5', ['pos 5', 'pos lima']], ['pos-6', 'Pos 6', ['pos 6', 'pos enam']],
    ['finish', 'Finish', ['garis finish', 'finish']],
    ['game-A', 'Susun Segitiga', ['susun segitiga', 'game a']], ['game-B', 'Panjang Sisi', ['panjang sisi', 'game b']],
    ['game-C', 'Misi Jembatan', ['misi jembatan', 'jembatan', 'game c']], ['game-D', 'Tantangan Akhir', ['tantangan akhir', 'game d']],
    ['game_pesawat', 'Pesawat Pemburu', ['pesawat pemburu', 'pesawat']], ['game_tetris', 'Tetris Pythagoras', ['tetris pythagoras', 'tetris']],
    ['puzzle_stasiun', 'Puzzle Stasiun', ['puzzle stasiun', 'puzzle']], ['rangka3d', 'Rangka Atap 3D', ['rangka atap', 'atap 3d', 'rangka']],
    ['toko', 'Toko Kostum', ['toko kostum', 'toko']], ['lencana', 'Koleksi Lencana', ['koleksi lencana', 'lencana']],
    ['misi', 'Misi Harian', ['misi harian', 'misi']], ['laporan', 'Sertifikat dan Rapor', ['sertifikat', 'rapor', 'laporan']],
    ['jalur', 'Jalur Belajar', ['jalur belajar', 'jalur']], ['stasiun_hub', 'Stasiun Belajar', ['stasiun belajar', 'stasiun']],
    ['integrasi', 'Integrasi Platform', ['integrasi platform', 'integrasi']], ['lkpd', 'LKPD Proyek', ['lkpd proyek', 'lkpd']],
    ['capaian', 'Capaian Pembelajaran', ['capaian pembelajaran', 'capaian']], ['profil', 'Profil', ['profil saya', 'profil']],
    ['rekap', 'Rekap Nilai', ['rekap nilai'], 1], ['buatsoal', 'Buat Soal', ['buat soal'], 1], ['upload-soal', 'Unggah Soal', ['unggah soal', 'upload soal'], 1],
    ['rotasi-layar', 'Layar Rotasi', ['layar rotasi'], 1],
    ['menu', 'Menu Utama', ['menu utama', 'beranda', 'halaman utama', 'menu']]
  ];
  var HIDE = /^(splash|petunjuk|profil|profil-guru|capaian|game|game_pesawat|game_tetris|puzzle_stasiun|rangka3d)$/;
  var btn, bub, rec = null, listening = false, hideT = 0;
  function scr() { return document.body.dataset.screen || ''; }
  function norm(s) { return ' ' + String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function say(t) { try { if (window.PPSuara && PPSuara.ok && PPSuara.on()) PPSuara.speak('owl', t, scr()); } catch (e) { } }
  function bubble(html, ms) {
    if (!bub) { bub = document.createElement('div'); bub.id = 'pvBub'; document.body.appendChild(bub); }
    bub.innerHTML = html; bub.classList.add('on'); clearTimeout(hideT); if (ms) hideT = setTimeout(function () { bub.classList.remove('on'); }, ms);
  }
  function guru() { try { return !!PP.isTeacher(); } catch (e) { return false; } }
  /* cocokkan ucapan → perintah */
  function parse(txt) {
    var n = norm(txt).replace(/ satu /g, ' 1 ').replace(/ dua /g, ' 2 ').replace(/ tiga /g, ' 3 ').replace(/ empat /g, ' 4 ').replace(/ lima /g, ' 5 ').replace(/ enam /g, ' 6 ');
    if (/ (jelaskan|panduan|bantuan|tolong|ulangi penjelasan) /.test(n) && !/ buka | ke /.test(n)) return { a: 'help' };
    if (/ (kembali|balik|sebelumnya) /.test(n)) return { a: 'back' };
    var best = null, bl = 0;
    R.forEach(function (r) { r[2].forEach(function (k) { var kk = norm(k); if (n.indexOf(kk) >= 0 && kk.length > bl) { bl = kk.length; best = r; } }); });
    if (best) return { a: 'go', r: best };
    var el = findOnScreen(n); if (el) return { a: 'click', el: el };
    if (!best) { /* kemiripan kata: cocokkan kata utama */
      var words = n.trim().split(' '), sc = 0;
      R.forEach(function (r) { var s = 0; r[2].forEach(function (k) { k.split(' ').forEach(function (w) { if (w.length > 3 && words.indexOf(w) >= 0) s++; }); }); if (s > sc) { sc = s; best = r; } });
    }
    return best ? { a: 'go', r: best } : null;
  }
  /* tombol / kartu yang tampil di layar saat ini: sebut namanya, langsung diketuk */
  function findOnScreen(n) {
    var words = n.trim().split(' ').filter(function (w) { return w.length > 2 && !/^(buka|ke|mulai|tolong|pilih|ketuk|tekan|klik|yang|dan|saya|mau)$/.test(w); });
    if (!words.length) return null; var best = null, bs = 0;
    document.querySelectorAll('#app button, #app [data-go], #app a, #app .btn, #modal button').forEach(function (e) {
      var r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || e.disabled) return;
      var t = norm(e.getAttribute('aria-label') || e.textContent).trim().split(' ').filter(function (w) { return w.length > 2; }); if (!t.length) return;
      var hit = 0; words.forEach(function (w) { if (t.indexOf(w) >= 0) hit++; });
      var sc = hit / Math.max(words.length, t.length) + hit * 0.01; if (hit && sc > bs) { bs = sc; best = e; }
    });
    return bs >= 0.34 ? best : null;
  }
  function go(r) {
    if (r[3] && !guru()) { bubble('🔒 <b>' + r[1] + '</b> khusus guru.', 3500); say(r[1] + ' khusus guru.'); return; }
    bubble('✅ Membuka <b>' + r[1] + '</b>…', 2500); say('Membuka ' + r[1] + '.');
    var c = document.querySelector('.menu-card[data-go="' + r[0] + '"]');
    if (c && scr() === 'menu') { c.classList.add('pv-hit'); setTimeout(function () { c.click(); }, 650); }
    else setTimeout(function () { PP.go(r[0]); }, 450);
  }
  function handle(txt) {
    var p = parse(txt);
    if (!p) { bubble('🤔 Belum paham: “' + txt.replace(/[<>&]/g, '') + '”. Coba: <i>buka kegiatan pendahuluan</i>', 5000); say('Maaf, saya belum paham. Coba katakan, buka, lalu nama fitur.'); return; }
    if (p.a === 'help') { if (window.PPPanduan) PPPanduan.open(); return; }
    if (p.a === 'back') { bubble('↩️ Kembali…', 1500); try { PP.acts && PP.acts.back ? PP.acts.back() : history.back(); } catch (e) { } return; }
    if (p.a === 'click') { var nm = (p.el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40); bubble('✅ Mengetuk <b>' + nm.replace(/[<>&]/g, '') + '</b>…', 2500); say('Baik.'); p.el.classList.add('pv-hit'); setTimeout(function () { p.el.click(); }, 500); return; }
    go(p.r);
  }
  function stopRec() { try { rec && rec.stop(); } catch (e) { } }
  function listen() {
    if (!SR) { bubble('🎤 Perintah suara belum didukung di peramban ini. Pakai Chrome atau Edge.', 5000); return; }
    if (listening) { stopRec(); return; }
    try { window.PPSuara && PPSuara.stop(); } catch (e) { }
    rec = new SR(); rec.lang = 'id-ID'; rec.interimResults = true; rec.maxAlternatives = 3; rec.continuous = false;
    var final = '', got = false;
    rec.onstart = function () { listening = true; btn.classList.add('on'); bubble('🎤 <b>Mendengarkan…</b><br><small>Katakan: “buka kegiatan pendahuluan”</small>'); };
    rec.onresult = function (e) {
      var t = '';
      for (var i = e.resultIndex; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) { final = t; got = true; } }
      if (!got) bubble('🎤 <b>' + t.replace(/[<>&]/g, '') + '</b>…');
    };
    rec.onerror = function (e) {
      var m = e && e.error === 'not-allowed' ? 'Izin mikrofon ditolak. Aktifkan mikrofon untuk aplikasi ini.' : e && e.error === 'no-speech' ? 'Suara tidak terdengar. Coba lagi.' : e && e.error === 'network' ? 'Butuh internet untuk mengenali suara.' : 'Gagal mendengar. Coba lagi.';
      bubble('🎤 ' + m, 4500); got = true;
    };
    rec.onend = function () { listening = false; btn.classList.remove('on'); if (final) handle(final); else if (!got) bubble('🎤 Tidak terdengar. Ketuk lagi dan bicara.', 3000); };
    try { rec.start(); } catch (e) { listening = false; }
  }
  function mount() {
    btn = document.createElement('button'); btn.id = 'pvMic'; btn.type = 'button'; btn.className = 'nosfx'; btn.setAttribute('aria-label', 'Perintah suara'); btn.title = 'Perintah suara'; btn.innerHTML = '🎤';
    btn.onclick = listen; document.body.appendChild(btn);
    setInterval(function () { var s = scr(), vis = !!s && !HIDE.test(s) && !document.getElementById('ppLoad'); btn.hidden = !vis; if (!vis && bub) bub.classList.remove('on'); }, 800);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.PPPerintah = { parse: parse, handle: handle };
})();
