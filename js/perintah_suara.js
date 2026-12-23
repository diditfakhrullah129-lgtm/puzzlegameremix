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
  /* ---------- aksi lanjutan: ucapan "…langsung putar / mulai" ---------- */
  var VERB = / (putar|diputar|mainkan|main|mulai|jalankan|langsung|start|nyanyikan|nyalakan|setel) /;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function waitFor(fn, ms) { return new Promise(function (res) { var t0 = Date.now(), iv = setInterval(function () { var v = null; try { v = fn(); } catch (e) { } if (v) { clearInterval(iv); res(v); } else if (Date.now() - t0 > (ms || 7000)) { clearInterval(iv); res(null); } }, 150); }); }
  var pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };
  function hit(el) { if (!el) return false; el.classList.add('pv-hit'); setTimeout(function () { el.classList.remove('pv-hit'); }, 700); el.click(); return true; }
  async function macroJelajah(n) {
    var MAPN = { desa: 0, hutan: 1, kota: 2, laut: 3, pantai: 3, nusantara: 5 }, want = null;
    Object.keys(MAPN).forEach(function (k) { if (n.indexOf(' ' + k + ' ') >= 0) want = MAPN[k]; });
    var done = false, said = [];
    for (var i = 0; i < 14 && !done; i++) {
      var w = await waitFor(function () { return document.querySelector('.jb[data-step]') || document.querySelector('#jbGo'); }, 7000); if (!w) break;
      var step = +(document.querySelector('.jb') || {}).dataset.step || 4;
      if (step === 1) {
        var nm = document.querySelector('#jbN'); if (nm && nm.value.trim().length < 2) { nm.value = (PPStore.data.name || 'Pemain'); nm.dispatchEvent(new Event('input', { bubbles: true })); }
        if (!document.querySelector('.jb-chip.on') && document.querySelector('.jb-chip')) hit(document.querySelector('.jb-chip'));
        var ths = [].slice.call(document.querySelectorAll('.jb-th')), chosen = null;
        ths.forEach(function (t) { var nmx = norm(t.getAttribute('aria-label') || t.textContent); if (!chosen && nmx.trim().length > 2 && n.indexOf(nmx.trim().split(' ')[0]) >= 0 && nmx.trim().split(' ')[0].length > 3) chosen = t; });
        if (!chosen && ths.length) chosen = pick(ths); if (chosen) { hit(chosen); said.push('karakter ' + (chosen.getAttribute('aria-label') || '').replace(/^Pilih\s*/i, '')); }
        await sleep(900);
      } else if (step === 3) {
        var maps = [].slice.call(document.querySelectorAll('.jb-sw[data-g="map"]')), m = null;
        if (want !== null) m = maps.filter(function (x) { return +x.dataset.v === want; })[0]; if (!m && maps.length) m = pick(maps);
        if (m) { hit(m); said.push('peta ' + (m.textContent || '').trim().split('\n')[0].slice(0, 20)); } await sleep(900);
      } else if (step === 4) { await sleep(700); hit(document.querySelector('#jbGo')); done = true; break; }
      else await sleep(500);
      var nx = document.querySelector('#jbNextBtn'); if (nx) { hit(nx); await sleep(700); }
    }
    return done ? said : null;
  }
  async function afterGo(id, n) {
    if (!VERB.test(n) && !(id === 'jelajah' && /karakter|peta/.test(n))) return;
    if (id === 'jelajah' && !VERB.test(n) && !/karakter|peta/.test(n)) return;
    if (id === 'jelajah') { var sd = await macroJelajah(n); if (sd) { bubble('🚀 Jelajah Dunia dimulai: ' + sd.join(', '), 4000); say('Baik. ' + sd.join(', ') + '. Selamat berpetualang!'); } return; }
    if (id === 'pendahuluan-lagu') { var pb = await waitFor(function () { return document.querySelector('#vPlay'); }); if (pb) { await sleep(500); if (/▶/.test(pb.textContent)) { bubble('🎵 Memutar lagu kebangsaan…', 3000); hit(pb); } } return; }
    if (/^game-/.test(id)) { var gs = await waitFor(function () { return document.querySelector('#gStart'); }); if (gs) { await sleep(500); hit(gs); } return; }
    var any = await waitFor(function () { return [].slice.call(document.querySelectorAll('#app button, #app .btn')).filter(function (b) { var r = b.getBoundingClientRect(); return r.width > 8 && !b.disabled && /^(▶|mulai|main|putar|start|berangkat)/i.test((b.textContent || '').replace(/\s+/g, ' ').trim()); })[0]; }, 4000);
    if (any) { await sleep(400); hit(any); }
  }
  function go(r, n) {
    if (r[3] && !guru()) { bubble('🔒 <b>' + r[1] + '</b> khusus guru.', 3500); say(r[1] + ' khusus guru.'); return; }
    bubble('✅ Membuka <b>' + r[1] + '</b>…', 2500); say('Membuka ' + r[1] + '.');
    var c = document.querySelector('.menu-card[data-go="' + r[0] + '"]');
    if (c && scr() === 'menu') { c.classList.add('pv-hit'); setTimeout(function () { c.click(); afterGo(r[0], n || ''); }, 650); }
    else setTimeout(function () { PP.go(r[0]); afterGo(r[0], n || ''); }, 450);
  }
  /* ================= MESIN PERINTAH SERBA BISA ================= */
  var NUM = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10 };
  function vis(e) { var r = e.getBoundingClientRect(); return r.width > 6 && r.height > 6 && getComputedStyle(e).visibility !== 'hidden'; }
  function txtOf(e) { return norm(e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.textContent).trim(); }
  function setVal(el, v) {
    var proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    var d = Object.getOwnPropertyDescriptor(proto, 'value'); if (d && d.set) d.set.call(el, v); else el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function fieldLabel(el) {
    var t = [el.getAttribute('aria-label'), el.getAttribute('placeholder'), el.name, el.id];
    if (el.id) { var l = document.querySelector('label[for="' + el.id + '"]'); if (l) t.push(l.textContent); }
    var lab = el.closest('label, .fld, .jb-panel, .field'); if (lab) { var sp = lab.querySelector('span, b, h3'); t.push(sp ? sp.textContent : lab.textContent); }
    return norm(t.filter(Boolean).join(' '));
  }
  function findField(name) {
    var w = norm(name).trim().split(' ').filter(function (x) { return x.length > 1 && !/^(kolom|bagian|isian|di|pada)$/.test(x); }); if (!w.length) return null;
    var best = null, bs = 0;
    document.querySelectorAll('input:not([type=hidden]):not([type=range]):not([type=checkbox]):not([type=radio]), textarea, select').forEach(function (e) {
      if (!vis(e) || e.disabled) return; var lb = fieldLabel(e), sc = 0; w.forEach(function (x) { if (lb.indexOf(' ' + x + ' ') >= 0 || lb.indexOf(x) >= 0) sc++; });
      if (sc > bs) { bs = sc; best = e; }
    });
    return best;
  }
  function fillCmd(orig) {
    var m = orig.match(/(?:isi|isikan|tulis|tuliskan|ketik|ketikkan|masukkan)\s+(?:kolom\s+|bagian\s+)?(.+?)\s+(?:dengan|jadi|menjadi|adalah|yaitu|sama dengan)\s+(.+)$/i), f, v;
    if (m) { f = m[1]; v = m[2]; } else { m = orig.match(/(?:isi|isikan|tulis|tuliskan|ketik|ketikkan|masukkan)\s+(.+?)\s+(?:di|pada|ke)\s+(?:kolom\s+|bagian\s+)?(.+)$/i); if (m) { v = m[1]; f = m[2]; } }
    if (!m) return null; var el = findField(f); if (!el) return 'x:Kolom “' + f + '” tidak ditemukan';
    v = v.trim().replace(/[.。]+$/, '');
    if (el.tagName === 'SELECT') { var o = [].slice.call(el.options).filter(function (x) { return norm(x.textContent).indexOf(norm(v).trim()) >= 0; })[0]; if (!o) return 'x:Pilihan “' + v + '” tidak ada'; setVal(el, o.value); }
    else { if (/^[0-9 ]+$/.test(v)) v = v.replace(/ /g, ''); el.focus(); setVal(el, v); }
    return 'Mengisi ' + f.trim() + ': ' + v;
  }
  function groupOf(word) {
    var w = norm(word).trim().split(' ').filter(function (x) { return x.length > 2 && !/^(pilih|secara|yang|saya|acak|random|terserah|bebas|saja)$/.test(x); }), best = null, bs = 0;
    document.querySelectorAll('[role=radiogroup], [role=tablist], .opts, .jb-grid, .jb-thumbs').forEach(function (g) {
      if (!vis(g)) return; var lb = norm((g.getAttribute('aria-label') || '') + ' ' + (g.closest('section') ? g.closest('section').textContent.slice(0, 30) : '')), sc = 0;
      w.forEach(function (x) { if (lb.indexOf(x) >= 0) sc++; }); if (sc > bs) { bs = sc; best = g; }
    });
    return best;
  }
  function randomCmd(n) {
    if (!/ (acak|random|terserah|bebas|sembarang|apa saja) /.test(n)) return null;
    var g = groupOf(n.replace(/ (acak|random|terserah|bebas|sembarang|apa saja) /g, ' '));
    if (!g) { var any = [].slice.call(document.querySelectorAll('.opt, [role=radio], .jb-th')).filter(vis); if (!any.length) return null; var e0 = pick(any); hit(e0); return 'Memilih acak'; }
    var items = [].slice.call(g.querySelectorAll('button, [role=radio], [role=tab], .opt')).filter(vis); if (!items.length) return null;
    var e = pick(items); hit(e); return 'Memilih acak: ' + txtOf(e).slice(0, 24);
  }
  var SYN = [
    [/ (lanjut|lanjutkan|berikutnya|selanjutnya|next|teruskan) /, ['lanjut', 'berikutnya', 'selanjutnya', 'next', 'lanjutkan']],
    [/ (simpan|save) /, ['simpan', 'save']], [/ (selesai|kirim|submit|oke|ok|setuju|mengerti|siap) /, ['selesai', 'kirim', 'submit', 'oke', 'ok', 'setuju', 'mengerti', 'siap']],
    [/ (mulai|start|main|bermain|berangkat) /, ['mulai', 'start', 'main', 'berangkat']], [/ (ulangi|ulang|coba lagi) /, ['ulangi', 'ulang', 'coba lagi']],
    [/ (tutup|batal|batalkan|close) /, ['tutup', 'batal', 'close']], [/ (ya|iya|yakin) /, ['ya', 'iya']], [/ (tidak) /, ['tidak']],
    [/ (lewati|skip|loncat) /, ['lewati', 'skip']], [/ (cek|periksa|koreksi) /, ['cek', 'periksa']], [/ (unduh|download) /, ['unduh', 'download']]
  ];
  function synCmd(n) {
    for (var i = 0; i < SYN.length; i++) if (SYN[i][0].test(n)) {
      var terms = SYN[i][1], c = [].slice.call(document.querySelectorAll('#app button, #app a, #app .btn, #modal button, [role=button]')).filter(function (b) { return vis(b) && !b.disabled; });
      var e = null; for (var j = 0; j < c.length && !e; j++) { var t = txtOf(c[j]).replace(/[^a-z0-9 ]/g, ' ').trim().split(' '); if (terms.some(function (k) { return t.indexOf(k) >= 0; })) e = c[j]; }
      if (e) { hit(e); return 'Mengetuk ' + (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24); }
    }
    return null;
  }
  function mediaCmd(n) {
    var play = / (putar|mainkan|play|nyalakan) /.test(n), pause = / (jeda|pause|hentikan|stop) /.test(n); if (!play && !pause) return null;
    var m = [].slice.call(document.querySelectorAll('video, audio')).filter(function (x) { return x.src || x.currentSrc; })[0]; if (!m) return null;
    if (play) { m.play && m.play().catch(function () { }); return 'Memutar'; } m.pause(); return 'Menjeda';
  }
  function answerCmd(n) {
    var m = n.match(/ (?:jawab|jawaban|pilih|opsi|pilihan)(?: jawaban| opsi)? (a|b|be|c|ce|se|d|de) /);
    if (m) { var k = { a: 0, b: 1, be: 1, c: 2, ce: 2, se: 2, d: 3, de: 3 }[m[1]], ops = [].slice.call(document.querySelectorAll('.opt')).filter(vis); if (ops[k]) { hit(ops[k]); return 'Menjawab ' + m[1].toUpperCase(); } }
    var m2 = n.match(/ (?:jawab|jawaban(?: nya)?(?: adalah)?) (-?[0-9]+(?: koma [0-9]+)?|[a-z]+) /);
    var inp = document.querySelector('#gIn'); if (m2 && inp && vis(inp)) { var v = m2[1].replace(' koma ', '.'); if (NUM[v]) v = String(NUM[v]); inp.focus(); setVal(inp, v); var f = inp.closest('form'), bt = f && f.querySelector('button'); if (bt) hit(bt); return 'Menjawab ' + v; }
    return null;
  }
  function scrollCmd(n) {
    var up = / (atas|naik) /.test(n), dn = / (bawah|turun) /.test(n); if (!/ (gulir|scroll|geser|turun|naik) /.test(n) || !(up || dn)) return null;
    var sc = [].slice.call(document.querySelectorAll('#app *')).filter(function (e) { return e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY); })[0] || document.scrollingElement;
    sc.scrollBy({ top: (dn ? 1 : -1) * Math.max(200, sc.clientHeight * 0.8), behavior: 'smooth' }); return 'Menggulir';
  }
  /* satu klausa perintah → teks hasil, atau 'x:…' bila gagal */
  async function exec(orig, full) {
    var n = norm(orig).replace(/ (satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh) /g, function (m, w) { return ' ' + NUM[w] + ' '; });
    var r;
    if ((r = fillCmd(orig))) return r;
    if ((r = answerCmd(n))) return r;
    if ((r = scrollCmd(n))) return r;
    if (/ (jelaskan|panduan|bantuan|ulangi penjelasan) /.test(n) && !/ buka | ke /.test(n)) { if (window.PPPanduan) PPPanduan.open(); return 'Menjelaskan'; }
    if (/ (kembali|balik|sebelumnya) /.test(n)) { try { PP.acts && PP.acts.back ? PP.acts.back() : history.back(); } catch (e) { } return 'Kembali'; }
    var best = null, bl = 0;
    R.forEach(function (x) { x[2].forEach(function (k) { var kk = norm(k); if (n.indexOf(kk) >= 0 && kk.length > bl) { bl = kk.length; best = x; } }); });
    if (best && !(/ (acak|random|terserah) /.test(n) && !/ (buka|ke|pilih fitur|fitur) /.test(n))) {
      if (best[3] && !guru()) return 'x:' + best[1] + ' khusus guru';
      var c = document.querySelector('.menu-card[data-go="' + best[0] + '"]');
      if (c && scr() === 'menu') { c.classList.add('pv-hit'); await sleep(650); c.click(); } else PP.go(best[0]);
      await sleep(700); if (full) await afterGo(best[0], full); return 'Membuka ' + best[1];
    }
    if ((r = mediaCmd(n))) return r;
    if ((r = randomCmd(n))) return r;
    if ((r = synCmd(n))) return r;
    var el = findOnScreen(n); if (el) { hit(el); return 'Mengetuk ' + (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24); }
    var p = parse(orig); if (p && p.a === 'go') { go(p.r, n); return 'Membuka ' + p.r[1]; }
    return 'x:Belum paham “' + orig.trim().slice(0, 40) + '”';
  }
  var running = false;
  async function handle(txt) {
    if (running) return; running = true;
    try {
      var whole = norm(txt);
      /* makro besar: persiapan Jelajah Dunia / lagu kebangsaan dijalankan utuh dari satu kalimat */
      var rt = null, bl = 0; R.forEach(function (x) { x[2].forEach(function (k) { var kk = norm(k); if (whole.indexOf(kk) >= 0 && kk.length > bl) { bl = kk.length; rt = x; } }); });
      var clauses = String(txt).split(/\s*(?:,|\blalu\b|\bkemudian\b|\bsetelah itu\b|\bhabis itu\b|\bterus\b|\blantas\b|\bdan (?=(?:langsung|buka|pilih|mulai|putar|isi|tulis|jawab|lanjut|ketuk|tekan|klik|kembali|simpan)\b))\s*/i).filter(function (x) { return x && x.trim(); });
      if (rt && (rt[0] === 'jelajah' || rt[0] === 'pendahuluan-lagu') && (VERB.test(whole) || /karakter|peta/.test(whole))) { clauses = [txt]; }
      var done = [], fail = [];
      for (var i = 0; i < clauses.length; i++) {
        var res = await exec(clauses[i], clauses.length === 1 ? whole : (i === 0 ? '' : ''));
        if (/^x:/.test(res)) fail.push(res.slice(2)); else done.push(res);
        if (i < clauses.length - 1) await sleep(900);
      }
      if (done.length) { bubble('✅ ' + done.join(' → ').replace(/[<>&]/g, '') + (fail.length ? '<br>⚠ ' + fail.join('; ').replace(/[<>&]/g, '') : ''), 5000); say(done.length > 1 ? 'Baik, ' + done.length + ' perintah dijalankan.' : done[0] + '.'); }
      else { bubble('🤔 ' + (fail[0] || 'Belum paham').replace(/[<>&]/g, '') + '. Coba: <i>buka kegiatan pendahuluan</i>', 5000); say('Maaf, saya belum paham. Coba katakan, buka, lalu nama fitur.'); }
    } finally { running = false; }
  }
  function stopRec() { try { rec && rec.stop(); } catch (e) { } }
  function listen() {
    if (!SR) { bubble('🎤 Perintah suara belum didukung di peramban ini. Pakai Chrome atau Edge.', 5000); return; }
    if (listening) { stopRec(); return; }
    try { window.PPSuara && PPSuara.stop(); } catch (e) { }
    rec = new SR(); rec.lang = 'id-ID'; rec.interimResults = true; rec.maxAlternatives = 3; rec.continuous = false;
    var final = '', got = false;
    rec.onstart = function () { listening = true; btn.classList.add('on'); bubble('🎤 <b>Mendengarkan…</b><br><small>Contoh: “buka lagu kebangsaan dan langsung putar”</small>'); };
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
  var tagT0 = 0;
  function mount() {
    btn = document.createElement('button'); btn.id = 'pvMic'; btn.type = 'button'; btn.className = 'nosfx'; btn.setAttribute('aria-label', 'Perintah suara'); btn.title = 'Perintah suara'; btn.innerHTML = '🎤';
    btn.onclick = listen; document.body.appendChild(btn);
    var tag = document.createElement('button'); tag.id = 'pvTag'; tag.type = 'button'; tag.innerHTML = '<b>🧠 Fitur Cerdas</b><span>Tinggal bersuara, aplikasi dijalankan sesuai yang kita mau</span>'; tag.onclick = listen; document.body.appendChild(tag);
    setInterval(function () { var s = scr(), vis = !!s && !HIDE.test(s) && !document.getElementById('ppLoad'); btn.hidden = !vis; tag.hidden = !vis; if (vis && !tagT0) tagT0 = Date.now(); if (tagT0 && tag.parentNode && Date.now() - tagT0 > 15000) { tag.remove(); } var pm = document.querySelector('video'); if (tag.parentNode && pm && !pm.paused) tag.hidden = true; if (!vis && bub) bub.classList.remove('on'); }, 800);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.PPPerintah = { parse: parse, handle: handle };
})();
