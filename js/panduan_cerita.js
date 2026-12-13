/* =========================================================
   Panduan versi CERITA (Didit + Hoot, gaya adegan game).
   Tombol "🎬 Lihat versi cerita" muncul otomatis di:
   - Panduan Lengkap (splash): mengikuti tab yang sedang terbuka (Cara Main, Peta, Jelajah, Online)
   - Panduan 3D Nyata
   - Foto & Coret (LKPD)
   Memakai mesin PP.csKit dari cerita_sinema.js. Dimuat SETELAH cerita_sinema.js.
   API: PP.panduanCerita('cara'|'peta'|'jelajah'|'online'|'3d'|'fotocoret')
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.csKit || PP.__pcerita) return; PP.__pcerita = true;
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  /* papan tulis kapur: judul + baris */
  const chalk = (title, rows) => () => {
    const n = rows.length, step = Math.min(30, 170 / n), y0 = 66;
    return '<svg class="bdsvg nb" viewBox="0 0 400 230" xmlns="http://www.w3.org/2000/svg" font-family="Nunito,sans-serif">' +
      '<text x="200" y="38" text-anchor="middle" font-size="22" font-weight="900" fill="#ffe27a">' + esc(title) + '</text>' +
      '<line x1="60" y1="48" x2="340" y2="48" stroke="#ffffff88" stroke-width="2" stroke-dasharray="6 5"/>' +
      rows.map((r, i) => '<text x="34" y="' + (y0 + i * step) + '" font-size="' + (n > 6 ? 15 : 17) + '" font-weight="800" fill="#fff">' + esc(r) + '</text>').join('') + '</svg>';
  };
  const D = 'd', O = 'o';
  const pos = () => (PP.POS || []).map(p => p.id + '. ' + p.name).slice(0, 7);
  const T = {
    cara: () => [
      ['halaman', O, 'Hoo hoo! Selamat datang, Petualang! Mau tahu cara bermain? Dengarkan Pak Didit ya.'],
      ['halaman', D, 'Pertama, daftar dulu. Tekan MULAI PETUALANGAN, pilih Siswa, isi nama, kelas, sekolah, lalu pilih karakter favoritmu.', null, 'wave'],
      ['kelas', D, 'Setelah masuk, buka menu Peta. Ada 6 pos misi, dan semuanya sudah terbuka. Pilih pos mana saja!', chalk('Cara Main', ['1 Daftar dulu', '2 Buka Peta', '3 Pelajari Materi', '4 Jawab Tantangan', '5 Game dan Kuis', '6 Jelajah Dunia']), 'point'],
      ['kelas', O, 'Di setiap pos ada tab Materi. Baca penjelasan Teorema Pythagoras dulu, ya!'],
      ['kelas', D, 'Lalu buka tab Tantangan. Jawab 3 pertanyaan. Minimal 2 benar untuk mendapat bintang.', null, 'idea'],
      ['kelas', O, 'Ada juga Game dan Kuis yang seru. Kumpulkan bintang dan XP!'],
      ['kelas', D, 'Terakhir, menu Jelajah: gerakkan karakter dengan joystick, temui warga bertanda tanda seru, jawab soalnya, kumpulkan koin.', null, 'point', 'Selesai']],
    peta: () => [
      ['halaman', O, 'Hoo! Peta itu seperti papan permainan. Ada banyak pos misi di sana.'],
      ['kelas', D, 'Ini daftar pos misi. Semuanya sudah terbuka, jadi kamu bebas memilih.', chalk('Pos Misi', pos().length ? pos() : ['6 Pos Misi']), 'point'],
      ['kelas', O, 'Apa yang ada di dalam setiap pos?'],
      ['kelas', D, 'Ada 4 tab: Materi, Tantangan, Game, dan Kuis. Kerjakan semuanya untuk nilai maksimal!', chalk('Isi Tiap Pos', ['Materi', 'Tantangan', 'Game', 'Kuis']), 'idea', 'Selesai']],
    jelajah: () => [
      ['halaman', O, 'Hoo hoo! Mau berpetualang keliling dunia Pythagoras?'],
      ['perpus', D, 'Ada 5 dunia yang bisa dijelajahi. Mulai dari yang mudah sampai yang sulit.', chalk('5 Dunia', ['Desa Siku-siku (Mudah)', 'Hutan Hipotenusa (Sedang)', 'Kota Kuadrat (Sulit)', 'Penjelajah Laut', 'Nusantara (Bonus)']), 'point'],
      ['perpus', O, 'Bagaimana cara menggerakkan karakternya?'],
      ['perpus', D, 'Pakai joystick atau tombol panah untuk jalan. Shift atau LARI untuk lari cepat. E, Spasi, atau BICARA untuk bicara dengan warga.', chalk('Kontrol', ['Joystick / Panah = jalan', 'Shift / LARI = lari cepat', 'E / Spasi / BICARA = bicara']), 'idea', 'Selesai']],
    online: () => [
      ['halaman', O, 'Hoo! Main bersama teman sekelas lebih seru. Caranya mudah!'],
      ['kelas', D, 'Langkah 1: minta kode ruang kelas ke gurumu. Contohnya KELAS8A.', chalk('Mode Online', ['1 Minta kode ke guru', '2 Masukkan kode', '3 Mulai bermain', '4 Lihat teman online']), 'point'],
      ['kelas', D, 'Langkah 2: ketik kode di kotak Kode Ruang Kelas di halaman utama, lalu tekan Simpan.'],
      ['kelas', O, 'Setelah itu?'],
      ['kelas', D, 'Langkah 3: tekan MULAI PETUALANGAN. Kamu langsung terhubung dengan temanmu. Tekan Pemain Online untuk melihat siapa yang aktif.', null, 'idea'],
      ['kelas', O, 'Untuk guru: pilih Guru, masukkan PIN, lalu tekan Buat kode di profil dan bagikan ke siswa.', null, null, 'Selesai']],
    '3d': () => [
      ['kelas', O, 'Hoo! Aku penasaran dengan 3D Nyata. Bagaimana cara memakainya, Pak Didit?'],
      ['kelas', D, 'Tekan Jalankan 3D Nyata. Tautannya terbuka di tab baru, yaitu halaman Assembler Edu.', chalk('3D Nyata', ['1 Jalankan 3D Nyata', '2 Pakai HP? Pindai QR', '3 Guru atur tautan aktif', '4 Unggah QR bebas', '5 Kembali ke Eksplorasi']), 'point'],
      ['kelas', D, 'Pakai HP? Buka tab Kode QR, pilih QR-nya, lalu pindai dengan kamera HP lain atau tekan Buka tautan.'],
      ['kelas', O, 'Siapa yang boleh mengatur tautan?'],
      ['kelas', D, 'Guru, lewat PIN di Atur Tautan. Semua siswa langsung memakai tautan aktif itu. Unggah QR boleh siapa saja, dan yang bisa menghapus hanya pengunggah atau guru.', null, 'idea'],
      ['kelas', O, 'Ingat ya, objek 3D tampil di Assembler Edu, bukan di dalam game.', null, null, 'Selesai']],
    fotocoret: () => [
      ['halaman', O, 'Hoo hoo! Foto dan Coret itu apa, Pak Didit?'],
      ['halaman', D, 'Kita memotret benda di sekitar yang berbentuk segitiga siku-siku, lalu mencoret garisnya. Jangan sertakan wajah temanmu ya.', null, 'wave'],
      ['kelas', D, 'Buka foto di galeri atau WhatsApp. Pakai alat pensil, tarik garis: tegak, alas, lalu sisi miring.', chalk('Foto dan Coret', ['1 Foto objek (tanpa wajah)', '2 Buka foto di galeri', '3 Gambar garis segitiga', '4 Tulis label dengan alat teks', '5 Simpan lalu unggah']), 'point'],
      ['kelas', O, 'Lalu aku tulis nama sisinya?'],
      ['kelas', D, 'Betul! Pakai alat teks untuk label. Simpan, lalu unggah di langkah 5.', null, 'idea', 'Selesai']]
  };
  const TAB2 = { gCara: 'cara', gPeta: 'peta', gJelajah: 'jelajah', gOnline: 'online' };

  const st = document.createElement('style');
  st.textContent = `
.pc-ov{position:fixed;inset:0;z-index:100000;background:#0b0b1acc;display:grid;place-items:center;padding:10px;animation:pcIn .25s both}
@keyframes pcIn{from{opacity:0}}
.pc-box{position:relative;width:min(980px,100%);height:min(640px,calc(100dvh - 20px));background:linear-gradient(#fff3d0,#f4d9a0);border:5px solid #5e3a16;border-radius:16px;padding:10px;box-shadow:0 8px 0 #3a2012,0 18px 40px #0008;display:flex;flex-direction:column}
.pc-box .cs{flex:1;min-height:0}
.pc-x{position:absolute;right:-6px;top:-6px;z-index:20;width:34px;height:34px;border-radius:50%;border:3px solid #5e3a16;background:#e2493f;color:#fff;font:900 16px/1 Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #5e3a16}
.pc-btn{display:inline-flex;align-items:center;gap:6px;margin:6px 0;padding:7px 14px;border:3px solid #5e3a16;border-radius:99px;background:linear-gradient(#ffd96a,#f2a81d);color:#3a2012;font:900 .9rem Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #5e3a16}
.pc-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #5e3a16}
.pc-btn-w{text-align:center}`;
  document.head.appendChild(st);

  let n = 0;
  PP.panduanCerita = function (key) {
    const f = T[key]; if (!f) return;
    const id = 'pc' + (++n); PP.csKit.add(id, f());
    const ov = document.createElement('div'); ov.className = 'pc-ov';
    ov.innerHTML = '<div class="pc-box"><button class="pc-x nosfx" aria-label="Tutup">✕</button>' + PP.csKit.html(id) + '</div>';
    document.body.appendChild(ov);
    const close = () => { document.removeEventListener('keydown', esck, true); ov.remove(); };
    const esck = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', esck, true);
    ov.querySelector('.pc-x').onclick = close;
    PP.csKit.mount(ov, id, close);
  };

  /* tombol otomatis di tiap panduan */
  const mk = (key, getKey) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-btn nosfx'; b.textContent = '🎬 Lihat versi cerita'; b.onclick = e => { e.preventDefault(); e.stopPropagation(); PP.panduanCerita(getKey ? getKey() : key); }; return b; };
  function scan(root) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll('.panduan-modal').forEach(m => {
      if (m.querySelector('.pc-btn')) return; const h = m.querySelector('.h-title'), tabs = m.querySelector('.pp-guide-tabs'); if (!h) return;
      const w = document.createElement('div'); w.className = 'pc-btn-w';
      w.appendChild(mk('', () => { const a = m.querySelector('.pp-guide-tab.active'); return TAB2[a && a.dataset.gtab] || 'cara'; }));
      (tabs || h).insertAdjacentElement(tabs ? 'beforebegin' : 'afterend', w);
    });
    root.querySelectorAll('.x3-steps').forEach(o => { if (o.previousElementSibling && o.previousElementSibling.classList.contains('pc-btn-w')) return; const w = document.createElement('div'); w.className = 'pc-btn-w'; w.appendChild(mk('3d')); o.insertAdjacentElement('beforebegin', w); });
    root.querySelectorAll('.lkpd-anim#fcA').forEach(o => { if (o.nextElementSibling && o.nextElementSibling.classList.contains('pc-btn-w')) return; const w = document.createElement('div'); w.className = 'pc-btn-w'; w.appendChild(mk('fotocoret')); o.insertAdjacentElement('afterend', w); });
  }
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => scan(document), 60); }).observe(document.body, { childList: true, subtree: true });
  scan(document);
})();
