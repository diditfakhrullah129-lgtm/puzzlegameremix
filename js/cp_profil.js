/* ZAPIN — Capaian Pembelajaran (di layar Tujuan) + Profil Pengembang (identitas resmi karya).
   Hanya menambah. Isi diambil dari Modul Ajar Teorema Pythagoras ZAPIN. Ubah teks di blok DATA. */
(function () {
  'use strict';
  const PP = window.PP; if (!PP) return;
  /* ---------------- DATA (boleh diubah) ---------------- */
  const CP = {
    fase: 'Fase D (Kelas VIII)', elemen: 'Geometri', mapel: 'Matematika',
    poin: [
      'Peserta didik dapat membuktikan keabsahan Teorema Pythagoras dengan berbagai cara.',
      'Peserta didik dapat menggunakan Teorema Pythagoras untuk menyelesaikan masalah yang berkaitan dengan segitiga siku-siku, termasuk dalam konteks nyata, bangun datar, dan jarak dua titik pada bidang koordinat.'
    ],
    catatan: 'Pertemuan ini menekankan pembuktian lewat puzzle dan penggunaan pada soal sederhana; bangun datar dan koordinat didalami di pertemuan berikutnya.'
  };
  PP._cp = CP;
  const DEV = {
    nama: 'Didit Fakhrullah, S.Pd.', sekolah: 'SMPIT Ibnu Qoyyim Pekanbaru', bidang: 'Guru Matematika SMP', nuptk: '4555775676130232',
    karya: 'ZAPIN — Zona Belajar Mandiri · Aplikasi Digital Pythagoras Interaktif berbasis Navigasi Stasiun Rotasi',
    materi: 'Teorema Pythagoras · Kelas VIII / Fase D', model: 'Station Rotation (3 stasiun) · Game-Based Learning · kooperatif & tutor sebaya',
    tahun: '2026',
    bio: [
      'Didit Fakhrullah, S.Pd. adalah guru Matematika SMP di SMPIT Ibnu Qoyyim Pekanbaru yang mengampu Teorema Pythagoras di kelas VIII (Fase D).',
      'Dari refleksi di kelas, pembelajaran awal Pythagoras masih banyak bertumpu pada penjelasan guru, pemberian rumus, dan latihan tertulis. Asesmen awal terhadap 15 peserta didik menunjukkan rata-rata 62,7; 10 peserta didik (66,7%) belum mencapai KKM 70.',
      'Dari kebutuhan itu ia merancang dan membangun ZAPIN sendiri: aplikasi digital yang dipadukan dengan Station Rotation tiga stasiun (eksplorasi digital dan AR, puzzle fisik, serta Card Detektif dengan LKPD digital), dibalut nuansa budaya Melayu Riau.',
      'Pada catatan implementasi yang terpisah, rata-rata nilai 19 peserta didik tercatat naik dari 62,42 menjadi 88,53 (+26,11 poin). Ini indikasi positif pada kelompok yang diukur, bukan bukti sebab-akibat tunggal.'
    ],
    orisinal: 'ZAPIN dirancang, dikembangkan, dan diujicobakan sendiri oleh pengembang di atas untuk pembelajaran Matematika di kelas. Nama pengembang tertera di setiap layar sebagai tanda identitas karya.'
  };
  /* ----------------------------------------------------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* 1) Kartu Capaian Pembelajaran di layar Tujuan Pembelajaran */
  const cpHTML = '<div class="cp-kartu" role="note"><span class="cp-ik" aria-hidden="true">🎯</span><div><div class="cp-kick">Capaian Pembelajaran · ' + esc(CP.mapel) + ' · ' + esc(CP.fase) + '</div>' +
    '<div class="cp-el">Elemen ' + esc(CP.elemen) + '</div><ol class="cp-ol">' + CP.poin.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol><p class="cp-cat">' + esc(CP.catatan) + '</p></div></div>';
  try {
    const base = PP.screens.tujuan;
    if (typeof base === 'function') {
      PP.screens.tujuan = function () {
        const r = base.apply(this, arguments);
        if (r && typeof r.html === 'string' && r.html.indexOf('cp-kartu') < 0) {
          r.html = r.html.indexOf('<ol class="tb-list">') >= 0 ? r.html.replace('<ol class="tb-list">', cpHTML + '<ol class="tb-list">') : r.html;
        }
        return r;
      };
    }
  } catch (e) { }

  /* 2) Profil Pengembang */
  function tutup() { const e = document.getElementById('zdv'); if (e) { e.remove(); document.removeEventListener('keydown', esk); } }
  function esk(ev) { if (ev.key === 'Escape') tutup(); }
  const KRD = [
    ['🤖', 'Aset oleh AI', 'Video, gambar, dan sebagian audio dibuat dengan bantuan AI: ChatGPT, Claude, dan ElevenLabs.'],
    ['🎶', 'Soundtrack pembuka', 'Terinspirasi lagu Melayu “Zapin Hati Melayang” karya Hari Putra.'],
    ['🎮', 'Backsound game', 'Menggunakan mp3 “Harvest Moon BGM”.'],
    ['✨', 'Dibantu Claude', 'Pengembangan aplikasi dibantu Claude (Anthropic).'],
    ['🐙', 'Hosting GitHub', 'Aplikasi diakses lewat platform GitHub Pages.'],
    ['🔥', 'Online · Firebase', 'Mode server dan data real-time dibantu Firebase.'],
    ['<svg viewBox="0 0 40 40" width="26" height="26"><path d="M20 4 34 11.5v17L20 36 6 28.5v-17z" fill="#7bd3ff" stroke="#2b1608" stroke-width="2" stroke-linejoin="round"/><path d="M20 4 34 11.5 20 19 6 11.5z" fill="#c9efff" stroke="#2b1608" stroke-width="2" stroke-linejoin="round"/><path d="M20 19v17" stroke="#2b1608" stroke-width="2"/><path d="M6 11.5v17L20 36V19z" fill="#3aa0ff" opacity=".65"/><path d="M3 22v-5M37 22v-5" stroke="#ff7a1a" stroke-width="2.4" stroke-linecap="round"/></svg>', 'Objek 3D AR · Assembler Edu', 'Objek 3D AR Assembler Edu dipindai langsung di ZAPIN.'],
    ['<svg viewBox="0 0 40 40" width="26" height="26"><path d="M20 10Q13 6 5 8v23q8-2 15 2z" fill="#fff6dc" stroke="#2b1608" stroke-width="2" stroke-linejoin="round"/><path d="M20 10Q27 6 35 8v23q-8-2-15 2z" fill="#f6e4b4" stroke="#2b1608" stroke-width="2" stroke-linejoin="round"/><path d="M20 10v23" stroke="#2b1608" stroke-width="2"/><path d="M9 14q5-1.5 8 .5M9 19q5-1.5 8 .5M23 14.5q3-2 8-.5M23 19.5q3-2 8-.5" fill="none" stroke="#6a4bd8" stroke-width="1.8" stroke-linecap="round"/><path d="M30 2l1.6 3.4L35 6.5l-3.4 1.6L30 11.5l-1.6-3.4L25 6.5l3.4-1.1z" fill="#ffd23f" stroke="#2b1608" stroke-width="1.2" stroke-linejoin="round"/></svg>', 'E-Book · Heyzine Flipbook', 'E-book materi Heyzine Flipbook dibaca di aplikasi.'],
    ['🎬', 'Video animasi', 'Animasi dan video YouTube dibuat dengan AI lalu disematkan (embed) ke aplikasi.']
  ];
  PP.profilPengembang = function () {
    tutup();
    const d = document.createElement('div'); d.id = 'zdv'; d.className = 'zdv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Profil pengembang');
    d.innerHTML = '<div class="zdv-box"><button class="zdv-x" type="button" aria-label="Tutup">✕</button><i class="zdv-bg" aria-hidden="true"></i>' +
      '<div class="zdv-top"><img src="assets/img/zapin_lambang.png" alt="" draggable="false"><div class="zdv-id"><div class="zdv-k">Profil Pengembang</div><h2>' + esc(DEV.nama) + '</h2>' +
      '<div class="zdv-tags"><span>📐 Mengajar: Teorema Pythagoras · Kelas VIII</span><span>🎓 Mata pelajaran: Matematika</span><span>🏫 ' + esc(DEV.sekolah) + '</span></div></div></div>' +
      '<div class="zdv-h">Di balik ZAPIN</div><div class="zdv-grid">' + KRD.map((k, i) => '<div class="zdv-c" style="--i:' + i + '"><span class="zdv-e" aria-hidden="true">' + k[0] + '</span><div><b>' + esc(k[1]) + '</b><small>' + esc(k[2]) + '</small></div></div>').join('') + '</div>' +
      '<div class="zdv-kode"><span class="zdv-kk">🔑 Kode Akses</span><span class="zdv-kt">Akses Online · PIN · Panel Guru</span><b class="zdv-kb">230297</b><span class="zdv-ku">berlaku untuk semua</span></div>' +
      '<div class="zdv-ins"><div class="zdv-logos"><figure><img src="assets/img/inspirasi/rumahpendidikan.png" alt="Rumah Pendidikan" draggable="false"></figure><figure><img src="assets/img/inspirasi/prodigy.png" alt="Prodigy Math" draggable="false"></figure><figure><img src="assets/img/inspirasi/geogebra.png" alt="GeoGebra" draggable="false"></figure></div>' +
      '<p><b>Terinspirasi dari</b> platform resmi <em>Rumah Pendidikan</em>. Aplikasi Android yang dijadikan referensi: <em>Prodigy Math</em> dan <em>GeoGebra</em>. Seluruh logo adalah milik pemiliknya masing-masing.</p></div>' +
      '<div class="zdv-ft"><button class="btn green" type="button" id="zdvOk">Tutup</button></div></div>';
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.zdv-x') || e.target.id === 'zdvOk') tutup(); });
    document.addEventListener('keydown', esk); document.body.appendChild(d);
    const ok = d.querySelector('#zdvOk'); if (ok) ok.focus({ preventScroll: true });
  };
  PP.acts = PP.acts || {};
  PP.acts['zapin-dev'] = () => { try { PP.ui.close(); } catch (e) { } PP.profilPengembang(); };

  /* Tombol pink "Profil" di layar pembuka → "Profil Pengembang" (profil siswa tetap lewat Masuk Siswa/Guru, avatar, dan Papan) */
  try {
    const baseSp = PP.screens.splash;
    if (typeof baseSp === 'function') {
      PP.screens.splash = function () {
        const r = baseSp.apply(this, arguments);
        if (r && typeof r.html === 'string') {
          r.html = r.html.replace(/<button class="btn purple" data-go="profil">([\s\S]*?)<\/button>/, (m, inner) => '<button class="btn purple zp-dev" data-act="zapin-dev">' + (/class="zt"/.test(inner) ? inner.replace(/(<span class="zt">)Profil(<\/span>)/, '$1Profil Pengembang$2') : 'Profil Pengembang') + '</button>');
        }
        return r;
      };
    }
  } catch (e) { }

  /* Tombol kuning "Prestasi" di layar pembuka → "Capaian Pembelajaran" (layar Prestasi/Nilai tetap lewat dock "Nilai") */
  try {
    const baseSp2 = PP.screens.splash;
    if (typeof baseSp2 === 'function') {
      const ICO = '<span class="zi"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="#fff" stroke="#10181c" stroke-width="2"/><circle cx="16" cy="16" r="8" fill="#ff5a4f"/><circle cx="16" cy="16" r="4.5" fill="#fff"/><circle cx="16" cy="16" r="2" fill="#ff5a4f"/><path d="M16 16 L27 5 M23 4 L28 4 L28 9" fill="none" stroke="#ffd23f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
      PP.screens.splash = function () {
        const r = baseSp2.apply(this, arguments);
        if (r && typeof r.html === 'string') {
          r.html = r.html.replace(/<button class="btn gold" data-go="nilai">([\s\S]*?)<\/button>/, '<button class="btn gold zp-dev" data-go="capaian">' + ICO + '<span class="zt">Capaian Pembelajaran</span></button>');
        }
        return r;
      };
    }
  } catch (e) { }

  /* tombol "Profil Pengembang" di jendela Tentang ZAPIN, Lembar Identitas, dan Pengaturan */
  function pasang() {
    const t = document.querySelector('.zp-about .row.end');
    if (t && !t.querySelector('[data-act="zapin-dev"]')) { const b = document.createElement('button'); b.className = 'btn blue'; b.setAttribute('data-act', 'zapin-dev'); b.textContent = '👤 Profil Pengembang'; t.insertBefore(b, t.firstChild); }
    const f = document.querySelector('#zid .zid-foot');
    if (f && !f.querySelector('#zidDev')) { const b = document.createElement('button'); b.className = 'btn blue'; b.id = 'zidDev'; b.type = 'button'; b.textContent = '👤 Profil Pengembang'; b.onclick = () => { const z = document.getElementById('zid'); if (z) z.remove(); PP.profilPengembang(); }; f.insertBefore(b, f.querySelector('#zidOk')); }
    const p = document.querySelector('#ppZapinBox');
    if (p && !p.querySelector('.zdv-open')) { const b = document.createElement('button'); b.className = 'btn blue sm zdv-open'; b.type = 'button'; b.textContent = '👤 Profil Pengembang'; b.onclick = PP.profilPengembang; p.querySelector('.zb-row').appendChild(b); }
  }
  function mulai() { new MutationObserver(pasang).observe(document.body, { childList: true, subtree: true }); pasang(); }
  if (document.body) mulai(); else document.addEventListener('DOMContentLoaded', mulai);
})();
