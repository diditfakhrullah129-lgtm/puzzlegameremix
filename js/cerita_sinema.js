/* Cerita Didit versi SINEMATIK (gaya adegan game): latar dunia, karakter berlabel nama yang masuk dari tepi,
   kotak dialog bawah (potret, nama, teks diketik, tombol Lanjut), pindah adegan dengan efek gelap-terang,
   papan tulis turun di kelas. Isi pelajaran diambil dari PP.CERITA.s1 / s2 (materi_baru.js) – tidak diubah.
   Dimuat SETELAH materi_baru.js. API: PP.storyHTML/PP.storyMount dibungkus untuk id s1 dan s2; id lain tetap seperti semula. */
(function () {
  'use strict';
  if (!window.PP || !PP.CERITA || PP.__sinema) return; PP.__sinema = true;
  const IDS = { s1: 1, s2: 1, i1: 1, i2: 1, i3: 1, i3b: 1, i4: 1, i5: 1, i6: 1 };
  const OWL = { name: 'Hoot', img: 'assets/img/owl_0.png' };
  const SC = {
    halaman: { nama: 'Halaman Sekolah', ikon: '🏫' },
    kelas: { nama: 'Ruang Kelas', ikon: '📐' },
    perpus: { nama: 'Perpustakaan Kuno', ikon: '📜' }
  };
  /* skenario: adegan + pembicara tiap ketukan */
  /* pembuka sinematik tiap materi (slide pertama di tab materi) */
  const S1 = k => () => PP.CERITA.s1.steps[k].b();
  const INTRO = {
    i1: [['kelas', 'o', 'Hoo hoo! Pak Didit, segitiga apa sih yang istimewa itu?'],
      ['kelas', 'd', 'Segitiga siku-siku! Salah satu sudutnya tepat 90°, ditandai kotak kecil.', S1(0), 'point'],
      ['kelas', 'o', 'Jadi dua sudut lainnya pasti lancip, ya?'],
      ['kelas', 'd', 'Betul! Ketiga sudutnya selalu berjumlah 180°. Contohnya 30° + 60° + 90°.', S1(1), 'idea'],
      ['kelas', 'o', 'Ayo lihat materinya, lalu coba putar segitiganya!', null, null, 'Lihat materi']],
    i2: [['kelas', 'o', 'Hoo, apakah setiap sisi segitiga punya nama?'],
      ['kelas', 'd', 'Ya! Sisi alas dan sisi tegak disebut sisi siku-siku. Keduanya menempel di sudut 90°.', S1(2), 'point'],
      ['kelas', 'o', 'Lalu yang miring itu?'],
      ['kelas', 'd', 'Sisi miring (hipotenusa) ada di depan sudut siku-siku, dan selalu yang paling panjang.', S1(2), 'idea'],
      ['kelas', 'o', 'Siap! Ketuk sisi-sisinya di halaman berikutnya.', null, null, 'Lihat materi']],
    i3: [['kelas', 'd', 'Sekarang rahasia besarnya! Gambar persegi pada setiap sisi segitiga siku-siku.', S1(4), 'point'],
      ['kelas', 'o', 'Luasnya 9, 16, dan 25. Apakah ada hubungannya?'],
      ['kelas', 'd', 'Betul! 9 + 16 = 25. Itulah Teorema Pythagoras: a² + b² = c².', S1(3), 'idea'],
      ['kelas', 'o', 'Mari buktikan sendiri lewat kegiatan kelompok!', null, null, 'Lihat materi']],
    i3b: [['kelas', 'o', 'Pak Didit, bagaimana kita yakin rumus ini selalu benar?'],
      ['kelas', 'd', 'Kita buktikan! Susun empat segitiga yang sama di dalam sebuah persegi.', S1(5), 'point'],
      ['kelas', 'd', 'Luas totalnya dihitung dengan dua cara. Hasilnya menunjukkan a² + b² = c².', S1(5), 'idea'],
      ['kelas', 'o', 'Keren! Ayo ikuti langkah buktinya.', null, null, 'Lihat materi']],
    i4: [['kelas', 'd', 'Saatnya menghitung! Sisi siku-siku 3 cm dan 4 cm. Berapa sisi miringnya?', S1(6), 'point'],
      ['kelas', 'o', 'c² = 9 + 16 = 25. Jadi c = √25 = 5!'],
      ['kelas', 'd', 'Tepat! Kalau yang dicari sisi siku-siku, kuadrat sisi miring dikurangi kuadrat sisi lain.', S1(7), 'idea'],
      ['kelas', 'o', 'Ayo berlatih soal-soalnya!', null, null, 'Lihat materi']],
    i5: [['halaman', 'o', 'Hoo hoo! Untuk apa belajar ini, Pak Didit?'],
      ['halaman', 'd', 'Banyak gunanya! Mengukur tinggi tiang, panjang tangga, layar televisi, sampai layang-layang.', null, 'wave'],
      ['kelas', 'd', 'Misalnya tangga 10 m bersandar di tembok, kakinya 6 m dari dinding. Tingginya bisa dihitung!', S1(9), 'point'],
      ['kelas', 'o', 'Aku mau coba semua situasinya!', null, null, 'Lihat materi']],
    i6: [['kelas', 'o', 'Pak Didit, bagaimana kalau kita ragu segitiganya siku-siku atau bukan?'],
      ['kelas', 'd', 'Gunakan kebalikan teorema! Kuadratkan sisi terpanjang lalu bandingkan.', S1(12), 'point'],
      ['kelas', 'd', 'Kalau sama dengan jumlah kuadrat dua sisi lain, pasti siku-siku. Contoh 6, 8, 10.', S1(8), 'idea'],
      ['kelas', 'o', 'Ayo cek beberapa segitiga!', null, null, 'Lihat materi']]
  };
  function script(id) {
    if (INTRO[id]) return INTRO[id].map((x, k, a) => ({ sc: x[0], who: x[1] === 'd' ? 'didit' : 'owl', say: x[2], b: x[3] || undefined, keep: !x[3] && !!k, pose: x[4] || undefined, btn: x[5], last: k === a.length - 1 }));
    const st = PP.CERITA[id].steps, B = [];
    const D = (sc, say, o) => B.push(Object.assign({ sc, who: 'didit', say }, o || {}));
    const H = (sc, say, o) => B.push(Object.assign({ sc, who: 'owl', say }, o || {}));
    if (id === 's1') {
      H('halaman', 'Hoo hoo! Selamat datang, Petualang! Aku Hoot, burung hantu penjaga sekolah ini.', { enter: 1 });
      D('halaman', 'Halo! Aku Didit Fakhrullah, gurumu. Hari ini kita akan belajar sesuatu yang seru: Teorema Pythagoras!', { pose: 'wave' });
      H('halaman', 'Ayo masuk ke kelas sekarang, bel sudah berbunyi!', { btn: 'Masuk kelas' });
      st.forEach((s, i) => {
        D('kelas', s.say, { b: s.b, pose: s.pose, first: i === 0 });
        if (i === 4) H('kelas', 'Hoo! Jadi luas persegi terbesar sama dengan jumlah dua persegi lainnya. Keren sekali!', { keep: 1 });
        if (i === 8) H('kelas', 'Tripel Pythagoras bisa dipakai untuk menebak jawaban dengan cepat. Aku suka!', { keep: 1 });
        if (i === 11) H('kelas', 'Teorema ini ternyata dipakai di banyak tempat, ya. Tangga, layar, sampai layang-layang!', { keep: 1 });
        if (i === st.length - 1) H('kelas', 'Hebat! Sekarang coba buka tab lain untuk melihat bukti dan berlatih soal. Semangat, Petualang!', { keep: 1, last: 1 });
      });
    } else {
      H('perpus', 'Hoo hoo! Ayo kita masuk ke perpustakaan kuno. Di sini tersimpan kisah asal-usul teorema Pythagoras.', { enter: 1 });
      st.forEach((s, i) => D('perpus', s.say, { b: s.b, pose: s.pose, first: i === 0 }));
      H('perpus', 'Banyak peradaban ikut menemukannya. Sekarang kamu tahu ceritanya. Lanjutkan belajarmu ya!', { keep: 1, last: 1 });
    }
    return B;
  }


  /* ---- gambar vektor (SVG) beranimasi: Hoot & pepohonan; menggantikan gambar tempelan ---- */
  const OWL_SVG = `<svg class="hoot" viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hoot, burung hantu">
    <defs><radialGradient id="hfb" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#c98a52"/><stop offset="1" stop-color="#8a5028"/></radialGradient>
    <linearGradient id="hfw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8683a"/><stop offset="1" stop-color="#6e3d1a"/></linearGradient>
    <radialGradient id="hfe" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe9b8"/></radialGradient></defs>
    <ellipse cx="60" cy="123" rx="30" ry="5" fill="#0003"/>
    <g class="h-tail"><path d="M46 104 L40 124 L52 118 L60 126 L68 118 L80 124 L74 104Z" fill="#6e3d1a"/></g>
    <g class="h-body"><ellipse cx="60" cy="78" rx="35" ry="40" fill="url(#hfb)" stroke="#5e3a16" stroke-width="3"/>
      <ellipse cx="60" cy="88" rx="22" ry="28" fill="#f6dcae"/>
      <g fill="none" stroke="#c99a5a" stroke-width="2" stroke-linecap="round"><path d="M48 76q4 4 8 0M60 76q4 4 8 0M52 90q4 4 8 0M64 90q4 4 8 0M48 102q4 4 8 0M60 102q4 4 8 0"/></g>
      <g fill="#f0a02a" stroke="#8a5a14" stroke-width="2"><path d="M44 118l-3 6h6zM50 120l-2 6h6zM76 118l3 6h-6zM70 120l2 6h-6z"/></g>
    </g>
    <g class="h-wl"><path d="M28 62C14 72 12 100 26 112C36 104 40 82 36 62Z" fill="url(#hfw)" stroke="#5e3a16" stroke-width="3" stroke-linejoin="round"/><path d="M24 80q-3 12 3 22" fill="none" stroke="#4a2810" stroke-width="2" opacity=".5"/></g>
    <g class="h-wr"><path d="M92 62C106 72 108 100 94 112C84 104 80 82 84 62Z" fill="url(#hfw)" stroke="#5e3a16" stroke-width="3" stroke-linejoin="round"/><path d="M96 80q3 12-3 22" fill="none" stroke="#4a2810" stroke-width="2" opacity=".5"/></g>
    <g class="h-head"><path d="M30 40Q30 14 60 14Q90 14 90 40Q90 58 60 58Q30 58 30 40Z" fill="url(#hfb)" stroke="#5e3a16" stroke-width="3"/>
      <path d="M33 22L28 8L44 17ZM87 22L92 8L76 17Z" fill="#8a5028" stroke="#5e3a16" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="46" cy="38" r="13" fill="url(#hfe)" stroke="#5e3a16" stroke-width="2.5"/><circle cx="74" cy="38" r="13" fill="url(#hfe)" stroke="#5e3a16" stroke-width="2.5"/>
      <g class="h-eyes"><circle cx="47" cy="39" r="6.5" fill="#2a1608"/><circle cx="73" cy="39" r="6.5" fill="#2a1608"/><circle cx="49.5" cy="36.5" r="2.2" fill="#fff"/><circle cx="75.5" cy="36.5" r="2.2" fill="#fff"/></g>
      <g class="h-lids"><rect x="32" y="24" width="28" height="26" rx="13" fill="#a8683a"/><rect x="60" y="24" width="28" height="26" rx="13" fill="#a8683a"/></g>
      <g fill="none" stroke="#3a2012" stroke-width="2.4"><circle cx="46" cy="38" r="15.5"/><circle cx="74" cy="38" r="15.5"/><path d="M61.5 38h-3"/></g>
      <g class="h-bk"><ellipse class="h-mo" cx="60" cy="52" rx="4.2" ry="3" fill="#5a2410"/><path d="M60 44L54 53H66Z" fill="#f2a81c" stroke="#8a5a14" stroke-width="2" stroke-linejoin="round"/></g>
      <g class="h-cap"><path d="M26 18L60 6L94 18L60 30Z" fill="#26324f" stroke="#141c33" stroke-width="2.5" stroke-linejoin="round"/><path d="M42 24v10Q60 42 78 34V24L60 30Z" fill="#1d2640"/><path d="M60 18L88 20V32" fill="none" stroke="#f2c230" stroke-width="2.2"/><circle cx="88" cy="34" r="3.2" fill="#f2c230"/></g>
    </g></svg>`;
  const TREE = (a, b, c) => `<svg class="pr pr-tree ${c}" viewBox="0 0 110 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g class="zt-sway"><path d="M48 148Q50 110 46 80H64Q60 110 66 148Z" fill="#8a5a2b" stroke="#5e3a16" stroke-width="3" stroke-linejoin="round"/><path d="M55 112L40 94M57 100L72 84" stroke="#5e3a16" stroke-width="5" stroke-linecap="round"/>
      <g class="zt-lv"><circle cx="30" cy="70" r="26" fill="${b}" stroke="#2f7a2a" stroke-width="3"/><circle cx="80" cy="68" r="27" fill="${b}" stroke="#2f7a2a" stroke-width="3"/><circle cx="55" cy="44" r="32" fill="${a}" stroke="#2f7a2a" stroke-width="3"/><circle cx="55" cy="76" r="28" fill="${a}" stroke="#2f7a2a" stroke-width="3"/>
      <circle cx="44" cy="34" r="9" fill="#fff" opacity=".22"/><circle cx="68" cy="60" r="6" fill="#fff" opacity=".16"/><circle cx="24" cy="64" r="5" fill="#fff" opacity=".16"/>
      <circle cx="38" cy="56" r="3.2" fill="#ff5a5a"/><circle cx="72" cy="40" r="3.2" fill="#ff5a5a"/><circle cx="58" cy="86" r="3.2" fill="#ff5a5a"/></g></g></svg>`;
  const BUSH = `<svg class="pr pr-bush" viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g class="zt-sway2"><circle cx="26" cy="38" r="20" fill="#59b84a" stroke="#2f7a2a" stroke-width="3"/><circle cx="72" cy="38" r="22" fill="#59b84a" stroke="#2f7a2a" stroke-width="3"/><circle cx="50" cy="30" r="26" fill="#6fd05a" stroke="#2f7a2a" stroke-width="3"/><circle cx="40" cy="22" r="6" fill="#fff" opacity=".2"/><circle cx="58" cy="36" r="3" fill="#ff7aa8"/><circle cx="34" cy="40" r="3" fill="#ffd34a"/><circle cx="70" cy="28" r="3" fill="#ff7aa8"/></g></svg>`;

  const SCHOOL = `<svg class="pr pr-school" viewBox="0 0 220 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="szw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d0"/><stop offset="1" stop-color="#f0cf8e"/></linearGradient></defs>
    <rect x="14" y="62" width="192" height="84" rx="4" fill="url(#szw)" stroke="#8a5a2b" stroke-width="3"/>
    <path d="M6 66L110 28L214 66Z" fill="#d2483b" stroke="#8a2a20" stroke-width="3" stroke-linejoin="round"/><path d="M30 60L110 33L190 60" fill="none" stroke="#ff8c7a" stroke-width="2" opacity=".6"/>
    <rect x="86" y="6" width="48" height="50" rx="3" fill="url(#szw)" stroke="#8a5a2b" stroke-width="3"/><path d="M80 10L110 -4L140 10Z" fill="#d2483b" stroke="#8a2a20" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="110" cy="30" r="14" fill="#fff" stroke="#8a5a2b" stroke-width="3"/><path class="sz-h" d="M110 30V20" stroke="#3a2012" stroke-width="2.4" stroke-linecap="round"/><path d="M110 30L117 33" stroke="#3a2012" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="#8fd3ff" stroke="#8a5a2b" stroke-width="2.5"><rect x="26" y="78" width="26" height="28" rx="2"/><rect x="64" y="78" width="26" height="28" rx="2"/><rect x="130" y="78" width="26" height="28" rx="2"/><rect x="168" y="78" width="26" height="28" rx="2"/></g>
    <g stroke="#8a5a2b" stroke-width="2"><path d="M39 78v28M26 92h26M77 78v28M64 92h26M143 78v28M130 92h26M181 78v28M168 92h26"/></g>
    <rect x="96" y="96" width="28" height="50" rx="3" fill="#a8683a" stroke="#5e3a16" stroke-width="3"/><circle cx="118" cy="122" r="2.2" fill="#ffd34a"/>
    <rect x="8" y="142" width="204" height="6" rx="3" fill="#b9a678" stroke="#8a5a2b" stroke-width="2"/></svg>`;
  const DIDIT = () => (PP.Rafi && PP.Rafi.body) ? PP.Rafi.body() : '';
  const DHEAD = () => (PP.Rafi && PP.Rafi.head) ? PP.Rafi.head() : '';
  const bg = {
    halaman: `<i class="sk"></i><i class="sun"></i><i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i><i class="hl h1"></i><i class="hl h2"></i>
      ${SCHOOL}${TREE("#5cc24a","#47a63a","t1")}${TREE("#74d35a","#55b848","t2")}
      <i class="gr"></i><i class="pth"></i><img class="pr pr-fence" src="assets/img/new/fence.png" alt=""><img class="pr pr-fl" src="assets/img/new/flowers.png" alt="">${BUSH}`,
    kelas: `<i class="wall"></i><i class="wain"></i><i class="win"><b></b></i><i class="clock"></i><i class="shelf"></i><i class="flr"></i><i class="rug"></i><img class="pr pr-plant" src="assets/img/new/bush_b.png" alt="">`,
    perpus: `<i class="wall"></i><i class="books"></i><i class="glow"></i><i class="flr"></i><i class="rug"></i><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i>`
  };

  const html0 = id => `<div class="cs" data-sid="${id}" data-sc="halaman">
    <div class="cs-stage">
      <div class="cs-bg"></div>
      <div class="cs-board"><div class="cs-bd" aria-live="polite"></div><i class="cs-chalk"></i></div>
      <div class="cs-char cs-didit"><span class="cs-tag">Didit</span><div class="cs-fig pose-wave">${DIDIT()}</div></div>
      <div class="cs-char cs-owl"><span class="cs-tag">${OWL.name}</span><div class="cs-fig">${OWL_SVG}</div></div>
      <div class="cs-chap"><span></span></div>
      <div class="cs-fade"></div>
    </div>
    <div class="cs-dlg">
      <div class="cs-por"><div class="cs-por-in"></div></div>
      <div class="cs-box"><span class="cs-name"></span><span class="cs-count"></span>
        <p class="cs-text" tabindex="0"></p>
        <div class="cs-ctl"><button class="btn sm nosfx" data-cs="prev" aria-label="Sebelumnya">◀</button><div class="cs-dots"></div>
          <button class="btn sm gold nosfx" data-cs="skip" aria-label="Tampilkan semua teks">⏭</button><button class="btn sm green nosfx cs-next" data-cs="next">Lanjut ➜</button></div></div></div></div>`;

  function mount(root, id) {
    const el = root.querySelector('.cs[data-sid="' + id + '"]'); if (!el) return;
    const $ = s => el.querySelector(s), B = script(id);
    const stage = $('.cs-stage'), bgE = $('.cs-bg'), bd = $('.cs-bd'), fade = $('.cs-fade'), chap = $('.cs-chap'), chapT = chap.firstChild;
    const didit = $('.cs-didit'), owl = $('.cs-owl'), fig = $('.cs-didit .cs-fig'), rafi = el.querySelectorAll('.rafi');
    const txt = $('.cs-text'), nm = $('.cs-name'), cnt = $('.cs-count'), dots = $('.cs-dots'), nextB = $('.cs-next'), prevB = $('[data-cs=prev]'), por = $('.cs-por-in');
    let i = 0, timer = null, typing = false, started = false, curSc = '', lastB = null, busy = false, seq = 0;
    const talk = on => rafi.forEach(r => r.classList.toggle('talk', on && B[i] && B[i].who === 'didit'));
    const stop = () => { clearTimeout(timer); typing = false; talk(false); owl.classList.remove('talk'); };

    function setScene(sc, instant, cb) {
      if (sc === curSc) { cb && cb(); return; }
      const apply = () => {
        curSc = sc; el.dataset.sc = sc; bgE.innerHTML = bg[sc]; bgE.className = 'cs-bg bg-' + sc;
        el.classList.remove('walk'); void el.offsetWidth; el.classList.add('walk');   // karakter berjalan masuk
        chapT.textContent = SC[sc].ikon + ' ' + SC[sc].nama; chap.classList.remove('on'); void chap.offsetWidth; chap.classList.add('on');
      };
      if (instant) { apply(); cb && cb(); return; }
      busy = true; fade.classList.add('on');
      setTimeout(() => { apply(); fade.classList.remove('on'); setTimeout(() => { busy = false; cb && cb(); }, 380); }, 420);
    }

    function render(k, instant) {
      stop(); try { window.PPSuara && PPSuara.stop(); } catch (e) { }
      i = Math.max(0, Math.min(B.length - 1, k)); const b = B[i];
      const go = () => {
        el.dataset.who = b.who;
        didit.classList.toggle('on', b.who === 'didit'); owl.classList.toggle('on', b.who === 'owl');
        fig.className = 'cs-fig pose-' + (b.pose || 'idle');
        nm.textContent = b.who === 'didit' ? 'Didit Fakhrullah' : 'Hoot si Burung Hantu';
        por.innerHTML = b.who === 'didit' ? DHEAD() : OWL_SVG;
        if (b.b) { lastB = b.b; const svg = typeof b.b === 'function' ? b.b() : b.b; bd.classList.remove('swap'); void bd.offsetWidth; bd.innerHTML = svg; bd.classList.add('swap'); }
        else if (!b.keep) { bd.innerHTML = ''; }
        el.classList.toggle('has-board', b.sc !== 'halaman' && !!bd.innerHTML);
        dots.innerHTML = B.map((_, j) => `<i class="${j === i ? 'on' : j < i ? 'done' : ''}"></i>`).join('');
        cnt.textContent = (i + 1) + '/' + B.length;
        prevB.disabled = i === 0;
        nextB.textContent = b.last ? ((b.btn || 'Materi berikutnya') + ' ➜') : (b.btn ? b.btn + ' ➜' : 'Lanjut ➜');
        txt.textContent = ''; const full = b.say, mine = ++seq;
        const mouth = on => { talk(on); owl.classList.toggle('talk', on && b.who === 'owl'); };
        const typeIt = (perChar) => {                       // teks mengetik; dipakai bila suara tidak ada
          typing = true; mouth(true); let n = 0;
          const tick = () => {
            if (!el.isConnected || seq !== mine) return;
            n = Math.min(full.length, n + 2); txt.textContent = full.slice(0, n);
            if (n >= full.length) { typing = false; mouth(false); return; }
            timer = setTimeout(tick, /[.,!?]/.test(full[n - 1]) ? 120 : (perChar || 24));
          };
          tick();
        };
        try { PP.PPAudio && PP.PPAudio.sfx && PP.PPAudio.sfx('tick'); } catch (e) { }
        let voiced = false;
        if (window.PPSuara && PPSuara.ok && PPSuara.on()) {
          /* suara + mulut + teks berjalan bersama: mulut bergerak hanya saat suara terdengar */
          let began = false, t0 = 0, est = 0, hasB = false;
          const reveal = n => { if (seq !== mine) return; txt.textContent = full.slice(0, Math.min(full.length, n)); };
          voiced = PPSuara.speak(b.who, full, document.body.dataset.screen || 'materi', {
            start: () => {
              if (seq !== mine || began) return; began = true; typing = true; mouth(true); t0 = Date.now();
              est = Math.max(1800, full.length * 68);          // perkiraan lama bicara bila perangkat tidak memberi tanda kata
              (function tk() { if (!began || seq !== mine || !el.isConnected) return; if (!hasB) reveal(Math.ceil(full.length * Math.min(1, (Date.now() - t0) / est))); timer = setTimeout(tk, 60); })();
            },
            boundary: ci => { if (!began || seq !== mine) return; hasB = true; const m = /\S+/.exec(full.slice(ci)); reveal(ci + (m ? m[0].length : 1)); },
            end: () => { if (seq !== mine) return; began = false; clearTimeout(timer); typing = false; txt.textContent = full; mouth(false); }
          });
          if (voiced) setTimeout(() => { if (!began && i === mine && !typing) { try { PPSuara.stop(); } catch (e) { } voiced = false; typeIt(); } }, 1800);   // suara tidak mulai (diblokir peramban): pakai ketikan biasa
        }
        if (!voiced) typeIt();
      };
      setScene(b.sc, instant || i === 0, go);
    }
    const finish = () => { stop(); try { window.PPSuara && PPSuara.stop(); } catch (e) { } txt.textContent = B[i].say; };
    nextB.onclick = () => { if (busy) return; if (typing) { finish(); return; } if (B[i].last && el._end) { el._end(); return; } if (B[i].last) { const nb = document.getElementById('bkNext'); if (nb && !nb.disabled) nb.click(); else render(0); return; } render(i + 1); };
    prevB.onclick = () => { if (busy) return; render(i - 1); };
    $('[data-cs=skip]').onclick = finish;
    if (window.PPSuara && PPSuara.ok) {
      const sk = $('[data-cs=skip]'), vb = document.createElement('button');
      vb.type = 'button'; vb.className = 'btn sm nosfx'; vb.setAttribute('aria-label', 'Suara dialog');
      const paint = () => { vb.textContent = PPSuara.on() ? '🔊' : '🔇'; };
      vb.onclick = () => { const v = !PPSuara.on(); PPSuara.setOn(v); paint(); if (v && B[i]) render(i, true); };
      paint(); sk.parentNode.insertBefore(vb, sk);
    }
    txt.onclick = () => { if (typing) finish(); };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !started) { started = true; curSc = ''; render(0, true); }
      else if (!e.isIntersecting && started) { stop(); try { window.PPSuara && PPSuara.stop(); } catch (e2) { } started = false; }
    }), { threshold: 0.05 });
    io.observe(el);
    if (el.offsetParent && !started) { started = true; render(0, true); }
  }

  const oP = PP.materiParts;
  PP.materiParts = function (id) {
    const p = oP.apply(this, arguments); if (!INTRO['i' + id]) return p;
    const sid = 'i' + id;
    return Object.assign({}, p, { body: html0(sid) + '<h4 class="cs-brk" hidden></h4>' + p.body, mount(root) { if (p.mount) p.mount(root); mount(root, sid); } });
  };
  /* alat untuk adegan lain (mis. Panduan): PP.csKit.add(id, ketukan) lalu html(id) dan mount(root, id, onEnd) */
  PP.csKit = { add: (id, beats) => { INTRO[id] = beats; }, html: html0, mount: (root, id, end) => { const e = root.querySelector('.cs[data-sid="' + id + '"]'); if (e) e._end = end; mount(root, id); } };
  const oH = PP.storyHTML, oM = PP.storyMount;
  PP.storyHTML = id => IDS[id] ? html0(id) : oH(id);
  PP.storyMount = (root, id) => IDS[id] ? mount(root, id) : oM(root, id);
})();
