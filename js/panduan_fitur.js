/* =========================================================
   PANDUAN FITUR PINTAR — karakter Hoot menjelaskan tiap fitur dengan SUARA + DIALOG.
   - Saat fitur dibuka pertama kali, Hoot muncul dan menjelaskan apa itu fitur tersebut
     dan apa saja yang bisa dilakukan (poin ikut menyala saat disebut).
   - Tombol 🦉 di pojok kanan bawah: ulangi penjelasan kapan saja.
   - Bisa dimatikan otomatisnya (tombol di kartu). Tidak mengganggu fitur lama; hanya menambah.
   Memakai PPSuara (suara perangkat, bahasa Indonesia). Tanpa internet.
   ========================================================= */
(function () {
  'use strict';
  var SEEN = 'zapin_pf_seen_v1', AUTO = 'zapin_pf_auto_v1';
  /* [judul, penjelasan, [[ikon, poin], ...], (tambahan khusus guru)] */
  var G = {
    pendahuluan: ['Kegiatan Pendahuluan', 'Ini adalah pembuka pelajaran. Kita mulai dengan tenang dan siap belajar.', [['🤲', 'Doa bersama sebelum belajar'], ['🤝', 'Kesepakatan kelas'], ['🎵', 'Menyanyikan lagu'], ['✅', 'Absen kehadiran'], ['🧠', 'Asesmen awal untuk mengukur pengetahuanmu']]],
    'pendahuluan-doa': ['Doa Bersama', 'Mari berdoa sebelum belajar. Bacalah doa dengan khusyuk, lalu lanjut ke langkah berikutnya.', [['📖', 'Baca teks doa'], ['🔊', 'Dengarkan bacaan doa'], ['➡️', 'Lanjut ke kesepakatan kelas']]],
    'pendahuluan-sepakat': ['Kesepakatan Kelas', 'Di sini kita menyepakati aturan belajar bersama supaya kelas nyaman.', [['📜', 'Baca kartu kesepakatan satu per satu'], ['👍', 'Tandai kesepakatan yang kamu setujui'], ['➡️', 'Lanjut ke lagu']]],
    'pendahuluan-lagu': ['Lagu Pembuka', 'Saatnya bernyanyi bersama untuk membangkitkan semangat belajar.', [['🎶', 'Putar lagu dan ikuti liriknya'], ['🇮🇩', 'Ada lagu kebangsaan'], ['➡️', 'Lanjut ke langkah berikutnya']]],
    'pendahuluan-aps1': ['Asesmen Awal', 'Asesmen ini bukan ujian. Ia hanya membantu bapak dan ibu guru mengenal kemampuan awalmu.', [['📝', 'Jawab pertanyaan sebisamu'], ['💡', 'Tidak ada nilai buruk, jawab jujur saja'], ['➡️', 'Lanjut setelah selesai']]],
    'pendahuluan-aps2': ['Asesmen Awal Lanjutan', 'Ini bagian kedua asesmen awal. Kerjakan dengan tenang dan jujur.', [['📝', 'Jawab pertanyaan lanjutan'], ['✅', 'Selesaikan untuk menuntaskan pendahuluan']]],
    absen: ['Absen Kehadiran', 'Di sini kehadiran dicatat. Cukup lakukan absen sekali setiap pertemuan.', [['📷', 'Absen dengan pemindai wajah'], ['🙋', 'Pilih nama dan kelasmu'], ['📅', 'Kehadiran tersimpan otomatis']], 'Guru dapat melihat rekap kehadiran dan mendaftarkan wajah siswa.'],
    planning: ['Planning Pembelajaran', 'Fitur ini khusus guru. Isinya panduan dan daftar periksa untuk menyiapkan pembelajaran mendalam.', [['📋', 'Checklist persiapan mengajar'], ['🧭', 'Alur kegiatan dari awal sampai akhir'], ['📂', 'Dokumen pendukung untuk guru']]],
    tujuan: ['Tujuan Pembelajaran', 'Di sini kamu tahu apa yang akan dikuasai setelah belajar teorema Pythagoras.', [['🎯', 'Baca tujuan pembelajaran satu per satu'], ['🗺️', 'Lanjut ke Peta Petualangan'], ['📘', 'Atau langsung buka materi']]],
    peta: ['Peta Petualangan', 'Ini peta perjalananmu. Ada enam pos misi menuju garis finis. Selesaikan berurutan ya.', [['📍', 'Ketuk pos yang menyala untuk memulai misi'], ['🔒', 'Pos berikutnya terbuka setelah pos sebelumnya selesai'], ['🏁', 'Selesai semua, menuju finish']]],
    pos: ['Pos Misi', 'Setiap pos punya materi singkat, lalu tantangan untuk membuktikan kamu paham.', [['📖', 'Baca atau dengarkan materi pos'], ['🎮', 'Kerjakan tantangan'], ['⭐', 'Raih bintang dan poin pengalaman']]],
    materi_hub: ['Materi Pembelajaran', 'Pusat materi. Ada konsep, contoh soal, dan penerapan teorema Pythagoras dalam kehidupan.', [['📚', 'Pilih bagian materi yang ingin dipelajari'], ['🦉', 'Ada cerita dialog bersama aku dan Didit'], ['✏️', 'Contoh soal dengan langkah lengkap']]],
    materi: ['Materi Pythagoras', 'Baca materinya pelan-pelan. Kalau belum paham, ulangi sampai mengerti.', [['📖', 'Geser atau ketuk untuk pindah halaman'], ['🔁', 'Boleh diulang kapan saja'], ['➡️', 'Lanjut ke latihan atau kuis']]],
    buku: ['Buku Digital', 'Baca materi seperti buku sungguhan, halamannya bisa dibalik.', [['📕', 'Balik halaman dengan tombol atau geser'], ['🔍', 'Perbesar bila tulisan terlalu kecil']]],
    ebook: ['E-Book Materi', 'E-book interaktif. Tarik pojok kanan atas halaman ke kiri untuk membalik.', [['👆', 'Tarik pojok kanan atas ke kiri'], ['⛶', 'Layar penuh agar lebih besar'], ['❓', 'Tombol cara balik halaman bila lupa']]],
    video: ['Video Animasi', 'Tonton penjelasan bergerak supaya konsepnya lebih mudah dibayangkan.', [['▶️', 'Putar video penjelasan'], ['⏸️', 'Jeda atau ulang bagian yang sulit'], ['⛶', 'Layar penuh']]],
    eksplorasi: ['Eksplorasi Pythagoras', 'Di sini kamu bereksperimen sendiri. Ubah panjang sisi, lalu lihat luas persegi berubah.', [['↔️', 'Geser penggeser untuk mengubah sisi segitiga'], ['🟦', 'Perhatikan luas persegi pada tiap sisi'], ['🧊', 'Ada pilihan model 3D untuk dilihat dari berbagai sisi']]],
    games: ['Game dan Tantangan', 'Belajar sambil bermain. Ada empat permainan seru bertema Pythagoras.', [['🎮', 'Pilih permainan yang kamu suka'], ['🏆', 'Kumpulkan skor dan poin'], ['⚔️', 'Beberapa game bisa melawan teman']]],
    kuis: ['Kuis Interaktif', 'Saatnya menguji pemahaman. Ada lima belas soal dengan pembahasan.', [['❓', 'Pilih jawaban yang paling tepat'], ['💬', 'Lihat pembahasan setelah menjawab'], ['⭐', 'Skor masuk ke penilaian']]],
    refleksi: ['Refleksi', 'Ceritakan apa yang sudah kamu pelajari dan bagaimana perasaanmu. Jawab jujur ya.', [['✍️', 'Tulis jawaban refleksi'], ['😊', 'Pilih perasaanmu setelah belajar'], ['💾', 'Jawaban tersimpan untuk guru']]],
    nilai: ['Program Penilaian', 'Semua hasil belajarmu terkumpul di sini, mulai dari skor, bintang, sampai laporan.', [['📊', 'Lihat skor tiap kegiatan'], ['⭐', 'Cek jumlah bintang'], ['📄', 'Buka laporan dan sertifikat']]],
    lomba: ['Rekap dan Upload', 'Pusat rekap. Ada misi, toko, dan sertifikat, serta unggah hasil.', [['🧾', 'Lihat rekap kegiatan'], ['🎯', 'Misi harian'], ['🛍️', 'Toko kostum dengan poinmu'], ['🏅', 'Sertifikat']]],
    presentasi: ['Presentasi Kelas', 'Tempat kelompok mengunggah hasil kerja untuk dipresentasikan di depan kelas.', [['📷', 'Unggah foto hasil kerja'], ['🎬', 'Unggah video'], ['📄', 'Unggah dokumen']]],
    pengaturan: ['Pengaturan Akun', 'Atur akunmu di sini.', [['✏️', 'Ubah nama'], ['🔑', 'Ganti kata sandi'], ['👩‍🏫', 'Masukkan kode guru bila punya']]],
    jelajah: ['Jelajah Dunia', 'Berpetualanglah di dunia tiga dimensi. Temukan bentuk segitiga siku-siku di sekitar kita.', [['🕹️', 'Gerakkan karakter dengan tombol atau joystick'], ['🔎', 'Dekati objek untuk melihat info'], ['🌍', 'Bisa bertemu pemain lain secara online']]],
    papan: ['Peringkat', 'Papan peringkat. Lihat siapa yang poinnya paling tinggi.', [['🥇', 'Lihat urutan teratas'], ['📈', 'Bandingkan dengan temanmu']]],
    rotasi: ['Station Rotation', 'Kelas dibagi menjadi tiga kelompok yang berpindah stasiun secara bergantian.', [['🧭', 'Lihat stasiun dan jadwal kelompokmu'], ['⏱️', 'Pantau waktu rotasi, ada peringatan dua menit terakhir'], ['📂', 'Unduh LKPD tiap kelompok']], 'Guru dapat mengatur stasiun, menekan tombol simpan agar jadwal ikut berubah, lalu menjalankan rotasi.'],
    'rotasi-layar': ['Layar Rotasi', 'Layar ini ditampilkan untuk seluruh kelas. Isinya waktu dan posisi tiap kelompok.', [['⏱️', 'Hitung mundur waktu rotasi'], ['🧭', 'Posisi kelompok di stasiun']]],
    stasiun_hub: ['Stasiun Belajar', 'Pilih stasiun sesuai rotasi kelompokmu.', [['1️⃣', 'Buka stasiun yang ditugaskan'], ['🧩', 'Kerjakan aktivitasnya bersama kelompok']]],
    scan_ar: ['Scan Kamera AR', 'Arahkan kamera ke penanda untuk memunculkan objek 3D di dunia nyata.', [['📷', 'Izinkan akses kamera'], ['🧊', 'Arahkan ke penanda yang disediakan'], ['🔄', 'Putar dan perbesar objek']]],
    offline: ['Mode Offline', 'Pasang aplikasi agar tetap bisa dimainkan tanpa internet.', [['📲', 'Pasang ke layar utama'], ['📶', 'Mainkan tanpa kuota']]],
    lkpd_detektif: ['LKPD Detektif', 'Ini lembar kerja berbentuk misi detektif. Pecahkan kasus dengan rumus Pythagoras.', [['🕵️', 'Baca kartu kasus'], ['🧮', 'Hitung dan isi jawaban'], ['📤', 'Unggah hasilnya ke ZAPIN']], 'Guru dapat mengunduh dokumen LKPD dan perangkat asesmen dari panel guru.'],
    lkpd: ['LKPD Proyek', 'Lembar kerja proyek kelompok dan persiapan presentasi.', [['👥', 'Kerjakan bersama kelompok'], ['📸', 'Foto dan coret hasil kerja'], ['📤', 'Siapkan bahan presentasi']]],
    integrasi: ['Integrasi Platform', 'Kumpulan platform pendukung belajar.', [['🧩', 'Pilih platform pendukung'], ['🔗', 'Dibuka di dalam aplikasi']]],
    toko: ['Toko Kostum', 'Tukar poinmu dengan kostum karakter yang keren.', [['🛍️', 'Pilih kostum'], ['⭐', 'Bayar dengan poin'], ['👕', 'Pakai kostum barumu']]],
    lencana: ['Koleksi Lencana', 'Lencana adalah penghargaan atas pencapaianmu.', [['🏅', 'Lihat lencana yang sudah kamu raih'], ['🔒', 'Lencana terkunci menunjukkan tantangan berikutnya']]],
    misi: ['Misi Harian', 'Selesaikan misi harian untuk mendapat poin tambahan.', [['🎯', 'Baca misi hari ini'], ['✅', 'Selesaikan untuk hadiah']]],
    laporan: ['Sertifikat dan Rapor', 'Hasil belajarmu dirangkum menjadi rapor dan sertifikat.', [['📄', 'Lihat rapor'], ['🏅', 'Unduh sertifikat setelah semua pos selesai']]],
    rekap: ['Rekap Nilai', 'Rekap nilai seluruh siswa untuk guru.', [['📊', 'Lihat nilai per siswa'], ['⬇️', 'Unduh rekap']]],
    buatsoal: ['Buat Soal', 'Guru dapat membuat soal sendiri untuk kelas.', [['✍️', 'Tulis soal dan pilihan jawaban'], ['💾', 'Simpan agar muncul di kuis']]],
    'upload-soal': ['Unggah Soal', 'Unggah soal dari berkas agar bisa dipakai di kuis.', [['📤', 'Pilih berkas soal'], ['✅', 'Periksa lalu simpan']]],
    jalur: ['Jalur Belajar', 'Jalur belajar menyesuaikan kemampuanmu.', [['🧭', 'Ikuti jalur yang disarankan'], ['🚀', 'Naik tingkat setelah lancar']]],
    capaian: null,
    akunguru: ['Data Akun', 'Fitur guru untuk melihat akun dan riwayat akses, serta membersihkan data lama.', [['📈', 'Ringkasan akun'], ['🕘', 'Riwayat akses dan tombol hapus riwayat'], ['🧹', 'Pembersihan akun tidak aktif']]],
    'profil-guru': null, profil: null
  };
  var HIDE = /^(splash|petunjuk|profil|profil-guru|capaian|game|game_pesawat|game_tetris|puzzle_stasiun|finish|rangka3d)$/;
  var cur = '', sheet = null, fab = null, timer = 0, tok = 0;
  function sc() { return document.body.dataset.screen || ''; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
  function seen() { try { return JSON.parse(ls(SEEN) || '{}'); } catch (e) { return {}; } }
  function mark(k) { var s = seen(); s[k] = 1; ls(SEEN, JSON.stringify(s)); }
  function isGuru() { try { return !!(window.PP && PP.isTeacher && PP.isTeacher()); } catch (e) { return false; } }
  function keyNow() {
    var h = (location.hash || '').replace(/^#/, '').split('?')[0], s = sc();
    if (G[h]) return h; if (s === 'pos') return 'pos'; return G[s] ? s : '';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function closeSheet(m) { tok++; if (window.PPSuara) PPSuara.stop(); if (sheet) { sheet.remove(); sheet = null; } if (m && cur) mark(cur + (isGuru() ? 'g' : 's')); }
  function open(k) {
    var g = G[k]; if (!g) return; closeSheet(); cur = k; var my = ++tok, guru = isGuru();
    var extra = guru && g[3] ? g[3] : '';
    var say = g[1], items = g[2].map(function (i) { return i[1]; });
    var full = say + ' Yang bisa kamu lakukan di sini. ' + items.join('. ') + '.' + (extra ? ' Khusus guru. ' + extra : '');
    var offs = [], pos = say.length + ' Yang bisa kamu lakukan di sini. '.length;
    items.forEach(function (t) { offs.push([pos, pos + t.length]); pos += t.length + 2; });
    var exOff = full.length - extra.length;
    sheet = document.createElement('div'); sheet.id = 'pfSheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Panduan ' + g[0]);
    sheet.innerHTML = '<div class="pf-card"><div class="pf-owl" id="pfOwl"><img src="assets/img/burung_hantu.svg" alt="" draggable="false"></div><div class="pf-tx"><b>Hoot menjelaskan · ' + esc(g[0]) + '</b><p id="pfSay"></p><ul class="pf-it">' + g[2].map(function (i, n) { return '<li data-n="' + n + '"><span>' + i[0] + '</span>' + esc(i[1]) + '</li>'; }).join('') + '</ul>' + (extra ? '<p class="pf-gu" id="pfGu">👩‍🏫 ' + esc(extra) + '</p>' : '') + '</div><div class="pf-bt"><button type="button" id="pfRep">🔊 Ulangi</button><button type="button" id="pfAuto"></button><button type="button" id="pfOk" class="ok">Mengerti ✓</button></div></div>';
    document.body.appendChild(sheet);
    var say$ = sheet.querySelector('#pfSay'), owl = sheet.querySelector('#pfOwl'), lis = sheet.querySelectorAll('.pf-it li'), gu = sheet.querySelector('#pfGu');
    var autoBtn = sheet.querySelector('#pfAuto'); var setAuto = function () { autoBtn.textContent = 'Otomatis: ' + (ls(AUTO) === '0' ? 'Mati' : 'Hidup'); };
    setAuto();
    autoBtn.onclick = function () { ls(AUTO, ls(AUTO) === '0' ? '1' : '0'); setAuto(); };
    sheet.querySelector('#pfOk').onclick = function () { closeSheet(true); };
    sheet.querySelector('#pfRep').onclick = function () { run(); };
    function reveal(ci) {
      var sp = say.indexOf(' ', ci), e = (ci >= say.length || sp < 0) ? say.length : sp; say$.textContent = say.slice(0, e);
      lis.forEach(function (li, n) { li.classList.toggle('now', ci >= offs[n][0] && ci < offs[n][1] + 2); li.classList.toggle('seen', ci >= offs[n][1]); });
      if (gu) gu.classList.toggle('now', ci >= exOff);
    }
    function showAll() { say$.textContent = say; lis.forEach(function (li) { li.classList.add('seen'); }); }
    function run() {
      var my2 = ++tok; say$.textContent = ''; lis.forEach(function (li) { li.classList.remove('now', 'seen'); });
      var started = false, ok = false;
      if (window.PPSuara && PPSuara.ok && PPSuara.on()) {
        ok = PPSuara.speak('owl', full, sc(), {
          start: function () { if (my2 !== tok) return; started = true; owl.classList.add('talk'); },
          boundary: function (ci) { if (my2 === tok) reveal(ci); },
          end: function () { if (my2 !== tok) return; owl.classList.remove('talk'); showAll(); lis.forEach(function (li) { li.classList.remove('now'); }); if (gu) gu.classList.remove('now'); }
        });
      }
      if (!ok) { showAll(); return; }
      setTimeout(function () { if (my2 === tok && !started) { showAll(); owl.classList.remove('talk'); } }, 1800);
    }
    sheet._run = run; run();
  }
  function ensureFab() {
    if (fab) return; fab = document.createElement('button'); fab.id = 'pfFab'; fab.type = 'button'; fab.className = 'nosfx'; fab.setAttribute('aria-label', 'Tanya Hoot: penjelasan fitur ini'); fab.title = 'Tanya Hoot';
    fab.innerHTML = '<img src="assets/img/burung_hantu.svg" alt="" draggable="false"><i>?</i>';
    fab.onclick = function () { var k = keyNow(); if (!k) return; if (sheet && cur === k) closeSheet(false); else open(k); };
    document.body.appendChild(fab);
  }
  function onScreen() {
    clearTimeout(timer); closeSheet(false);
    var k = keyNow(), s = sc(), vis = !!k && !HIDE.test(s) && s !== 'menu' && !document.getElementById('ppLoad');
    ensureFab(); fab.hidden = !vis; if (!vis) return;
    if (ls(AUTO) === '0') return;
    var sk = k + (isGuru() ? 'g' : 's'); if (seen()[sk]) return;
    timer = setTimeout(function () {
      var md = document.getElementById('modal'); if (md && !md.hidden) return;
      if (keyNow() !== k || document.getElementById('ppLoad')) return; open(k);
    }, 900);
  }
  var lastKey = '';
  function poll() { var k = sc() + '|' + location.hash; if (k !== lastKey) { lastKey = k; onScreen(); } }
  new MutationObserver(poll).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
  window.addEventListener('hashchange', function () { setTimeout(poll, 50); });
  setInterval(poll, 1000);
  window.PPPanduan = { open: function (k) { open(k || keyNow()); }, close: function () { closeSheet(false); } };
})();
