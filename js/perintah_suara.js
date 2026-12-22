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
    var n = norm(txt);
    if (/ (jelaskan|panduan|bantuan|tolong|ulangi penjelasan) /.test(n) && !/ buka | ke /.test(n)) return { a: 'help' };
    if (/ (kembali|balik|sebelumnya) /.test(n)) return { a: 'back' };
    var best = null, bl = 0;
    R.forEach(function (r) { r[2].forEach(function (k) { var kk = norm(k); if (n.indexOf(kk) >= 0 && kk.length > bl) { bl = kk.length; best = r; } }); });
    if (!best) { /* kemiripan kata: cocokkan kata utama */
      var words = n.trim().split(' '), sc = 0;
      R.forEach(function (r) { var s = 0; r[2].forEach(function (k) { k.split(' ').forEach(function (w) { if (w.length > 3 && words.indexOf(w) >= 0) s++; }); }); if (s > sc) { sc = s; best = r; } });
    }
    return best ? { a: 'go', r: best } : null;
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
