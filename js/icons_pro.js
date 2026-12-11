/* =========================================================
   IKON MENU PRO — set ikon vektor SVG seragam untuk semua kartu menu.
   Gaya mengikuti paket "dark game UI": garis tepi tebal navy gelap, warna datar cerah, kilau lembut.
   Menimpa PP.ICONS (icons.js & deco.js) — harus dimuat SETELAH keduanya. Tajam di semua ukuran layar.
   ========================================================= */
(function () {
  if (!window.PP) return;
  const K = '#10181c';
  const S = `stroke="${K}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
  const T = `stroke="${K}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const C = { amber: '#ffb82e', amberD: '#e8890c', pink: '#ee5fb8', pinkD: '#c43a96', teal: '#22c4a0', tealD: '#12917a', sky: '#9fdcf5', skyD: '#5cb3d9',
    blue: '#4f8ad6', blueD: '#2f5fa3', cream: '#fff3d6', creamD: '#e6cf9c', red: '#ef4b55', green: '#4cc46a', purple: '#8d6be0', purpleD: '#6a49c0', navy: '#2c3e50', grey: '#a9b9c6', greyD: '#7b8ea0' };
  const svg = (name, body) => `<svg class="mic mic-${name}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${body}</svg>`;
  const shine = (d) => `<path d="${d}" fill="#fff" opacity=".42"/>`;

  const I = {};

  /* Planning Pembelajaran: papan catatan + centang + pensil */
  I.planning = svg('planning', `
    <rect x="9" y="8" width="40" height="50" rx="6" fill="${C.blue}" ${S}/>
    <rect x="14" y="14" width="30" height="39" rx="3" fill="${C.cream}" ${T}/>
    <rect x="20" y="4" width="18" height="11" rx="4" fill="${C.amber}" ${S}/>
    <path d="M19 24l3.2 3.2 5.8-6.6" fill="none" stroke="${C.green}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M32 24h8M32 35h8M32 46h8" stroke="${C.greyD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M19 35l3.2 3.2 5.8-6.6" fill="none" stroke="${C.green}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="23" cy="46" r="3.4" fill="none" stroke="${C.greyD}" stroke-width="2.6"/>
    <g transform="translate(50 40) rotate(38)"><rect x="-5" y="-13" width="10" height="26" rx="2" fill="${C.amber}" ${S}/><path d="M-5 13h10l-5 9z" fill="${C.cream}" ${S}/><rect x="-5" y="-19" width="10" height="6" rx="2" fill="${C.pink}" ${S}/></g>`);

  /* Kegiatan Pendahuluan: masjid / kubah */
  I.pendahuluan = svg('pendahuluan', `
    <path d="M30 4a6 6 0 1 0 5 9 4.6 4.6 0 1 1 -5 -9z" fill="${C.amber}" ${T}/>
    <path d="M12 40Q12 20 32 16Q52 20 52 40z" fill="${C.teal}" ${S}/>
    ${shine('M17 36Q18 25 28 21Q22 27 21 36z')}
    <rect x="9" y="40" width="46" height="16" rx="3" fill="${C.cream}" ${S}/>
    <path d="M26 56V47a6 6 0 0 1 12 0v9z" fill="${C.blueD}" ${T}/>
    <rect x="3" y="26" width="8" height="30" rx="2" fill="${C.cream}" ${S}/><path d="M3 26l4-8 4 8z" fill="${C.tealD}" ${T}/>
    <rect x="53" y="26" width="8" height="30" rx="2" fill="${C.cream}" ${S}/><path d="M53 26l4-8 4 8z" fill="${C.tealD}" ${T}/>`);

  /* Absen Kehadiran: papan jalan + centang */
  I.absen = svg('absen', `
    <rect x="10" y="9" width="44" height="50" rx="6" fill="${C.amberD}" ${S}/>
    <rect x="15" y="15" width="34" height="39" rx="3" fill="${C.cream}" ${T}/>
    <rect x="22" y="4" width="20" height="11" rx="4" fill="${C.grey}" ${S}/><circle cx="32" cy="9" r="2" fill="${K}"/>
    <path d="M20 26l3.4 3.4 6-7" fill="none" stroke="${C.green}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20 38l3.4 3.4 6-7" fill="none" stroke="${C.green}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M34 26h10M34 38h10" stroke="${C.greyD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M21 47l7 5M28 47l-7 5" stroke="${C.red}" stroke-width="3.2" stroke-linecap="round"/><path d="M34 50h10" stroke="${C.greyD}" stroke-width="3" stroke-linecap="round"/>`);

  /* Tujuan Pembelajaran: sasaran + anak panah */
  I.tujuan = svg('tujuan', `
    <circle cx="29" cy="35" r="25" fill="#fff" ${S}/>
    <circle cx="29" cy="35" r="18" fill="${C.red}" ${S}/>
    <circle cx="29" cy="35" r="11" fill="#fff" ${S}/>
    <circle cx="29" cy="35" r="4.6" fill="${C.red}" ${S}/>
    <path d="M30 34L54 10" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M30 34L54 10" stroke="${C.amber}" stroke-width="3" stroke-linecap="round"/>
    <path d="M49 4l1 9 9 1-6 -4z" fill="${C.amber}" ${T}/><path d="M55 15l-2-8 -8 -1" fill="none" stroke="${K}" stroke-width="0"/>
    <path d="M44 6l2 10 10 2" fill="none" stroke="${C.pink}" stroke-width="3.4" stroke-linecap="round"/>`);

  /* Peta Petualangan: peta lipat + penanda */
  I.peta = svg('peta', `
    <path d="M4 18L21 12V52L4 58Z" fill="${C.green}" ${S}/>
    <path d="M21 12L43 18V58L21 52Z" fill="${C.cream}" ${S}/>
    <path d="M43 18L60 12V52L43 58Z" fill="${C.sky}" ${S}/>
    <path d="M9 46Q16 36 27 42T40 36" fill="none" stroke="${C.red}" stroke-width="2.6" stroke-dasharray="1 5" stroke-linecap="round"/>
    <path d="M47 34l8-8M55 34l-8-8" stroke="${C.red}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M32 3a9 9 0 0 1 9 9c0 7-9 15-9 15s-9-8-9-15a9 9 0 0 1 9-9z" fill="${C.red}" ${S}/><circle cx="32" cy="12" r="3.4" fill="#fff"/>`);

  /* Materi Pembelajaran: buku terbuka */
  I.materi = svg('materi', `
    <path d="M3 17V54Q17 48 32 57Q47 48 61 54V17Z" fill="${C.blueD}" ${S}/>
    <path d="M32 14Q19 6 6 10V49Q19 45 32 52Z" fill="${C.cream}" ${S}/>
    <path d="M32 14Q45 6 58 10V49Q45 45 32 52Z" fill="#fffaf0" ${S}/>
    <path d="M11 20Q19 18 27 22M11 28Q19 26 27 30M11 36Q19 34 27 38" fill="none" stroke="${C.skyD}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M37 22Q45 18 53 20M37 30Q45 26 53 28" fill="none" stroke="${C.skyD}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M44 4v18l4-3.5 4 3.5V6z" fill="${C.red}" ${T}/>`);

  /* Buku Digital: tablet dengan halaman */
  I.buku_digital = svg('buku_digital', `
    <rect x="7" y="7" width="50" height="50" rx="8" fill="${C.navy}" ${S}/>
    <rect x="12" y="12" width="40" height="38" rx="3" fill="${C.cream}" ${T}/>
    <path d="M32 12V50" stroke="${K}" stroke-width="2.4"/>
    <path d="M16 20h12M16 27h12M16 34h9" stroke="${C.blue}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M36 20h12M36 27h12M36 34h8" stroke="${C.blue}" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="32" cy="54" r="1.6" fill="${C.grey}"/>
    <path d="M44 12v12l3-2.5 3 2.5V12z" fill="${C.red}" ${T}/>`);

  /* Video Animasi: layar + tombol putar */
  I.video = svg('video', `
    <rect x="5" y="8" width="54" height="38" rx="7" fill="${C.purple}" ${S}/>
    <rect x="10" y="13" width="44" height="28" rx="3" fill="${C.navy}" ${T}/>
    ${shine('M12 15h20l-14 24h-6z')}
    <path d="M27 20L43 27 27 34Z" fill="${C.amber}" ${S}/>
    <path d="M24 56h16M32 46v10" stroke="${K}" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="21" y="53" width="22" height="6" rx="3" fill="${C.purpleD}" ${S}/>`);

  /* Eksplorasi Pythagoras: segitiga siku-siku + tiga persegi */
  I.eksplorasi = svg('eksplorasi', `
    <path d="M24 22L42 4L60 22L42 40Z" fill="${C.pink}" ${S}/>
    <rect x="6" y="22" width="18" height="18" fill="${C.sky}" ${S}/>
    <rect x="24" y="40" width="18" height="18" fill="${C.amber}" ${S}/>
    <path d="M24 40V22L42 40Z" fill="${C.teal}" ${S}/>
    <path d="M24 35h5v5" fill="none" stroke="${K}" stroke-width="2.4"/>
    <path d="M12 31h6M30 49h6M38 20l6 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`);

  /* Game dan Tantangan: stik game */
  I.games = svg('games', `
    <path d="M12 21Q12 13 20 13H44Q52 13 52 21L58 42Q60 52 51 52Q44 52 41 45L38 41H26L23 45Q20 52 13 52Q4 52 6 42Z" fill="${C.purple}" ${S}/>
    ${shine('M14 20Q15 16 21 16H30Q22 17 18 24z')}
    <path d="M18 27h10M23 22v10" stroke="${C.cream}" stroke-width="5.4" stroke-linecap="round"/><path d="M18 27h10M23 22v10" stroke="${K}" stroke-width="0"/>
    <circle cx="44" cy="25" r="3.6" fill="${C.amber}" ${T}/><circle cx="51" cy="31" r="3.6" fill="${C.pink}" ${T}/><circle cx="37" cy="31" r="3.6" fill="${C.teal}" ${T}/><circle cx="44" cy="37" r="3.6" fill="${C.red}" ${T}/>`);

  /* Kuis Interaktif: balon tanya */
  I.kuis = svg('kuis', `
    <path d="M10 8H54Q60 8 60 14V40Q60 46 54 46H34L20 58V46H10Q4 46 4 40V14Q4 8 10 8Z" fill="${C.blue}" ${S}/>
    ${shine('M9 13h22l-9 12H9z')}
    <path d="M24 21Q24 14 32 14Q40 14 40 21Q40 26 34.500 28.500Q32 30 32 34" fill="none" stroke="${K}" stroke-width="8.2" stroke-linecap="round"/>
    <path d="M24 21Q24 14 32 14Q40 14 40 21Q40 26 34.500 28.500Q32 30 32 34" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="32" cy="40" r="4.4" fill="${K}"/><circle cx="32" cy="40" r="2.4" fill="${C.amber}"/>`);

  /* Refleksi: bola lampu */
  I.refleksi = svg('refleksi', `
    <path d="M32 4C19 4 11 13 11 24C11 32 16 36 19 41C21 44 21 46 21 48H43C43 46 43 44 45 41C48 36 53 32 53 24C53 13 45 4 32 4Z" fill="${C.amber}" ${S}/>
    ${shine('M17 20C17 13 23 9 29 8C22 11 20 17 21 24Z')}
    <path d="M26 36L29 28L32 34L35 28L38 36" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="21" y="48" width="22" height="6" rx="3" fill="${C.grey}" ${S}/><rect x="24" y="54" width="16" height="6" rx="3" fill="${C.greyD}" ${S}/>
    <path d="M6 10L11 14M58 10L53 14M3 28H9M61 28H55" stroke="${C.amber}" stroke-width="3.2" stroke-linecap="round"/>`);

  /* Program Penilaian: piala */
  I.nilai = svg('nilai', `
    <path d="M17 12H5Q5 30 20 32M47 12H59Q59 30 44 32" fill="none" stroke="${K}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M17 12H8Q8 28 20 30M47 12H56Q56 28 44 30" fill="none" stroke="${C.amber}" stroke-width="3.2" stroke-linecap="round" opacity="0"/>
    <path d="M14 6H50V22Q50 38 32 40Q14 38 14 22Z" fill="${C.amber}" ${S}/>
    ${shine('M19 10h8v14Q27 32 21 30Q19 24 19 10z')}
    <path d="M32 14l3.2 6.5 7.2 1-5.2 5 1.2 7.100-6.400-3.400-6.400 3.400 1.200-7.100-5.200-5 7.200-1z" fill="${C.cream}" ${T}/>
    <path d="M28 40h8v8h-8z" fill="${C.amberD}" ${S}/>
    <rect x="17" y="48" width="30" height="10" rx="3" fill="${C.blueD}" ${S}/><path d="M24 53h16" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`);

  /* LKPD Proyek: lembar kerja + pensil */
  I.m_lkpd = svg('m_lkpd', `
    <path d="M12 6H40L52 18V58H12Z" fill="${C.cream}" ${S}/><path d="M40 6V18H52" fill="${C.creamD}" ${S}/>
    <path d="M19 28h26M19 36h26M19 44h16" stroke="${C.skyD}" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(46 46) rotate(40)"><rect x="-4.500" y="-12" width="9" height="22" rx="2" fill="${C.amber}" ${S}/><path d="M-4.500 10h9l-4.500 8z" fill="${C.cream}" ${S}/></g>`);

  /* Integrasi Platform: simpul terhubung */
  I.m_integrasi = svg('m_integrasi', `
    <path d="M32 32L14 14M32 32L50 14M32 32L14 50M32 32L50 50" stroke="${K}" stroke-width="8" stroke-linecap="round"/>
    <path d="M32 32L14 14M32 32L50 14M32 32L14 50M32 32L50 50" stroke="${C.cream}" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="14" cy="14" r="9" fill="${C.pink}" ${S}/><circle cx="50" cy="14" r="9" fill="${C.teal}" ${S}/>
    <circle cx="14" cy="50" r="9" fill="${C.amber}" ${S}/><circle cx="50" cy="50" r="9" fill="${C.sky}" ${S}/>
    <circle cx="32" cy="32" r="12" fill="${C.blue}" ${S}/><circle cx="32" cy="32" r="5" fill="#fff"/>
    ${shine('M24 26a9 9 0 0 1 8-6c-5 2-7 6-8 6z')}`);

  /* Mode Offline: awan + unduh */
  I.m_offline = svg('m_offline', `
    <path d="M17 46Q5 46 5 35Q5 25 15 24Q17 11 31 11Q43 11 46 22Q59 22 59 35Q59 46 48 46Z" fill="${C.sky}" ${S}/>
    ${shine('M12 33Q12 28 18 27Q20 17 30 16Q22 19 21 28Q15 28 12 33z')}
    <circle cx="44" cy="46" r="14" fill="${C.green}" ${S}/>
    <path d="M44 38V50M38 45l6 6 6-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16 54h12" stroke="${K}" stroke-width="0"/>`);

  /* Rekap dan Upload: medali */
  I.lomba = svg('lomba', `
    <path d="M18 3L30 28L22 32L10 8Z" fill="${C.red}" ${S}/><path d="M46 3L34 28L42 32L54 8Z" fill="${C.blue}" ${S}/>
    <circle cx="32" cy="40" r="19" fill="${C.amber}" ${S}/>
    <circle cx="32" cy="40" r="13" fill="${C.amberD}" ${T}/>
    <path d="M32 29l3.400 7 7.600 1.100-5.500 5.300 1.300 7.600-6.800-3.600-6.800 3.600 1.300-7.600-5.500-5.300 7.600-1.100z" fill="${C.cream}" ${T}/>
    ${shine('M19 36a14 14 0 0 1 9-11c-5 3-8 8-8 14z')}`);

  /* Presentasi Kelas: papan presentasi + grafik */
  I.presentasi = svg('presentasi', `
    <path d="M32 44L18 60M32 44L46 60M32 44V60" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/>
    <rect x="4" y="4" width="56" height="42" rx="5" fill="${C.cream}" ${S}/>
    <rect x="12" y="30" width="8" height="10" fill="${C.green}" ${T}/><rect x="25" y="22" width="8" height="18" fill="${C.amber}" ${T}/><rect x="38" y="14" width="8" height="26" fill="${C.pink}" ${T}/>
    <path d="M10 41h42" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="32" cy="44" r="0" fill="none"/>`);

  /* Pengaturan Akun: roda gigi */
  const gear = [0, 45, 90, 135].map(a => `<rect x="26" y="2" width="12" height="60" rx="3" fill="${C.grey}" ${S} transform="rotate(${a} 32 32)"/>`).join('');
  I.pengaturan = svg('pengaturan', `${gear}
    <circle cx="32" cy="32" r="20" fill="${C.grey}" ${S}/>
    <circle cx="32" cy="32" r="9" fill="${C.navy}" ${S}/>
    ${shine('M17 29a16 16 0 0 1 11-12c-6 4-9 8-11 12z')}`);

  /* Station Rotation: dua panah memutar */
  I.rotasi = svg('rotasi', `
    <path d="M12 26A21 21 0 0 1 49 17" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"/>
    <path d="M52 38A21 21 0 0 1 15 47" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"/>
    <path d="M12 26A21 21 0 0 1 49 17" fill="none" stroke="${C.sky}" stroke-width="6" stroke-linecap="round"/>
    <path d="M52 38A21 21 0 0 1 15 47" fill="none" stroke="${C.amber}" stroke-width="6" stroke-linecap="round"/>
    <path d="M44 4L56 20L38 24Z" fill="${C.sky}" ${S}/><path d="M20 60L8 44L26 40Z" fill="${C.amber}" ${S}/>
    <circle cx="32" cy="32" r="6" fill="${C.pink}" ${S}/>`);

  /* Stasiun 1·2·3: tiga pos bernomor */
  const num = (x, y, c, n) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}" ${S}/><text x="${x}" y="${y + 5.200}" text-anchor="middle" font-family="Nunito,Arial Black,Arial,sans-serif" font-weight="900" font-size="15" fill="${K}">${n}</text>`;
  I.stasiun = svg('stasiun', `
    <path d="M14 46Q20 30 32 30T50 18" fill="none" stroke="${K}" stroke-width="3.200" stroke-dasharray="1 6" stroke-linecap="round"/>
    ${num(13, 48, C.teal, 1)}${num(32, 31, C.amber, 2)}${num(51, 15, C.pink, 3)}`);

  Object.keys(I).forEach(k => { PP.ICONS[k] = I[k]; });

  /* ---------- Ikon tombol layar pembuka (di dalam piringan navy, sama seperti kartu menu) ---------- */
  const bsvg = (b) => `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">${b}</svg>`;
  const B = {};
  B.play = bsvg(`<path d="M4 25 Q5 30 11 30 H22 Q28 30 29 22 H4Z" fill="${C.amber}" ${T}/><path d="M12 5 V21" ${T} fill="none"/><path d="M13 5 V22 H27Z" fill="${C.red}" ${T}/><path d="M17 17l3-3 3 3-3 3z" fill="${C.amber}"/><circle cx="8" cy="22" r="2" fill="#fff6c0"/>`);
  B.book = bsvg(`<path d="M3 8Q10 5 16 8V27Q10 24 3 27Z" fill="${C.cream}" ${T}/><path d="M29 8Q22 5 16 8V27Q22 24 29 27Z" fill="#fffaf0" ${T}/><path d="M6 13Q10 12 13 13.500M6 18Q10 17 13 18.500M19 13.500Q22 12 26 13M19 18.500Q22 17 26 18" fill="none" stroke="${C.skyD}" stroke-width="1.800" stroke-linecap="round"/>`);
  B.person = bsvg(`<path d="M5 29Q5 18 16 18Q27 18 27 29Z" fill="${C.pink}" ${T}/><circle cx="16" cy="11" r="6" fill="#ffd9ae" ${T}/><path d="M10 10Q11 4 17 5Q22 5 22 10Q19 8 16 8Q13 8 10 10Z" fill="#5a3a22" stroke="none"/>`);
  B.trophy = bsvg(`<path d="M9 5H23V14Q23 20 16 21Q9 20 9 14Z" fill="${C.amber}" ${T}/><path d="M9 7H4Q4 15 10 16M23 7H28Q28 15 22 16" fill="none" stroke="${K}" stroke-width="2.200" stroke-linecap="round"/><rect x="13" y="21" width="6" height="4" fill="${C.amberD}" ${T}/><rect x="9" y="25" width="14" height="5" rx="2" fill="${C.blue}" ${T}/><path d="M16 8l1.500 3 3.300.5-2.400 2.300.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.300 3.300-.5z" fill="${C.cream}" stroke="none"/>`);
  B.globe = bsvg(`<circle cx="16" cy="16" r="12" fill="${C.teal}" ${T}/><path d="M4 16H28M16 4Q9 16 16 28M16 4Q23 16 16 28" fill="none" stroke="${K}" stroke-width="1.800"/><path d="M8 9Q12 11 11 14Q8 13 8 9ZM19 18Q24 17 24 22Q21 24 19 21Z" fill="${C.green}" stroke="none"/>`);
  B.speaker = bsvg(`<path d="M4 12H9L16 6V26L9 20H4Z" fill="${C.sky}" ${T}/><path d="M20 11Q23 16 20 21M23.500 8Q29 16 23.500 24" fill="none" stroke="${C.cream}" stroke-width="2.600" stroke-linecap="round"/>`);
  B.exit = bsvg(`<path d="M5 4H17V28H5Z" fill="${C.amber}" ${T}/><circle cx="14" cy="16" r="1.400" fill="${K}"/><path d="M17 16H29M24 10L29 16L24 22" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 16H29M24 10L29 16L24 22" fill="none" stroke="${C.red}" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>`);
  const zi = k => `<span class="zi">${B[k]}</span>`;

  /* kapal Lancang Kuning kecil yang berlayar di langit layar pembuka */
  const SHIP = `<svg viewBox="0 0 64 46" aria-hidden="true" focusable="false"><g ${S}><path d="M17 3V28" fill="none"/><path d="M19 6V27H49Z" fill="url(#zp-songket)"/><path d="M17 3Q24 0 30 3Q24 6 17 6Z" fill="${C.red}" ${T}/><path d="M5 28Q3 21 8 17Q8 25 15 28H52Q57 26 59 19Q63 30 53 37Q47 41 40 41H21Q10 41 5 28Z" fill="${C.amber}"/><path d="M13 31H55" fill="none" stroke="${C.red}" stroke-width="3.400"/></g><circle cx="9" cy="24" r="3.200" fill="#fff6c0" stroke="${K}" stroke-width="1.800"/><circle cx="31" cy="36" r="2" fill="#fff6c0"/><circle cx="43" cy="36" r="2" fill="#fff6c0"/><defs><pattern id="zp-songket" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#a3193a"/><path d="M4.500 1L8 4.500 4.500 8 1 4.500Z" fill="#ffd23f"/></pattern></defs></svg>`;

  /* Layar pembuka: pasang ikon pada tombol + kapal berlayar */
  try {
    const baseSp = PP.screens.splash;
    PP.screens.splash = function () {
      const r = baseSp.apply(this, arguments);
      if (r && typeof r.html === 'string') {
        let h = r.html;
        h = h.replace('<span class="tri">▶</span> MULAI PETUALANGAN', zi('play') + '<span class="zt">MULAI PETUALANGAN</span>');
        h = h.replace('data-act="show-panduan">Panduan<', 'data-act="show-panduan">' + zi('book') + '<span class="zt">Panduan</span><');
        h = h.replace('data-go="profil">Profil<', 'data-go="profil">' + zi('person') + '<span class="zt">Profil</span><');
        h = h.replace('data-go="nilai">Prestasi<', 'data-go="nilai">' + zi('trophy') + '<span class="zt">Prestasi</span><');
        h = h.replace('data-act="show-online">Pemain Online<', 'data-act="show-online">' + zi('globe') + '<span class="zt">Pemain Online</span><');
        h = h.replace('data-act="audio-toggle">Suara<', 'data-act="audio-toggle">' + zi('speaker') + '<span class="zt">Suara</span><');
        h = h.replace('<span>Keluar</span>', '<span class="zt">Keluar</span>');
        r.html = '<div class="zp-sail" aria-hidden="true">' + SHIP + '</div>' + h;
      }
      return r;
    };
  } catch (e) { }


  /* Kartu tambahan dari rotasi.js memakai emoji → ganti ke ikon vektor yang sama */
  try {
    const base = PP.screens.menu;
    PP.screens.menu = function () {
      const r = base.apply(this, arguments);
      if (r && typeof r.html === 'string') {
        const sw = (data, key) => {
          const re = new RegExp('(data-go="' + data + '"[^>]*><span class="mc-ic"><span class="mc-plate")[^>]*>[^<]*(</span>)');
          r.html = r.html.replace(re, '$1>' + I[key] + '$2');
        };
        sw('rotasi', 'rotasi'); sw('stasiun', 'stasiun'); sw('stasiun_hub', 'stasiun');
      }
      return r;
    };
  } catch (e) { }
})();
