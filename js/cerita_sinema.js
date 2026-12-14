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

  const DIDIT = () => (PP.Rafi && PP.Rafi.body) ? PP.Rafi.body() : '';
  const DHEAD = () => (PP.Rafi && PP.Rafi.head) ? PP.Rafi.head() : '';
  const bg = {
    halaman: `<i class="sk"></i><i class="sun"></i><i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i><i class="hl h1"></i><i class="hl h2"></i>
      <img class="pr pr-school" src="assets/img/school.png" alt=""><img class="pr pr-tree t1" src="assets/img/tree_a.png" alt=""><img class="pr pr-tree t2" src="assets/img/tree_b.png" alt="">
      <i class="gr"></i><i class="pth"></i><img class="pr pr-fence" src="assets/img/new/fence.png" alt=""><img class="pr pr-fl" src="assets/img/new/flowers.png" alt=""><img class="pr pr-bush" src="assets/img/bush_a.png" alt="">`,
    kelas: `<i class="wall"></i><i class="wain"></i><i class="win"><b></b></i><i class="clock"></i><i class="shelf"></i><i class="flr"></i><i class="rug"></i><img class="pr pr-plant" src="assets/img/new/bush_b.png" alt="">`,
    perpus: `<i class="wall"></i><i class="books"></i><i class="glow"></i><i class="flr"></i><i class="rug"></i><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i>`
  };

  const html0 = id => `<div class="cs" data-sid="${id}" data-sc="halaman">
    <div class="cs-stage">
      <div class="cs-bg"></div>
      <div class="cs-board"><div class="cs-bd" aria-live="polite"></div><i class="cs-chalk"></i></div>
      <div class="cs-char cs-didit"><span class="cs-tag">Didit</span><div class="cs-fig pose-wave">${DIDIT()}</div></div>
      <div class="cs-char cs-owl"><span class="cs-tag">${OWL.name}</span><img class="cs-fig" src="${OWL.img}" alt="Hoot, burung hantu"></div>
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
    let i = 0, timer = null, typing = false, started = false, curSc = '', lastB = null, busy = false;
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
      stop(); i = Math.max(0, Math.min(B.length - 1, k)); const b = B[i];
      const go = () => {
        el.dataset.who = b.who;
        didit.classList.toggle('on', b.who === 'didit'); owl.classList.toggle('on', b.who === 'owl');
        fig.className = 'cs-fig pose-' + (b.pose || 'idle');
        nm.textContent = b.who === 'didit' ? 'Didit Fakhrullah' : 'Hoot si Burung Hantu';
        por.innerHTML = b.who === 'didit' ? DHEAD() : '<img src="' + OWL.img + '" alt="">';
        if (b.b) { lastB = b.b; const svg = typeof b.b === 'function' ? b.b() : b.b; bd.classList.remove('swap'); void bd.offsetWidth; bd.innerHTML = svg; bd.classList.add('swap'); }
        else if (!b.keep) { bd.innerHTML = ''; }
        el.classList.toggle('has-board', b.sc !== 'halaman' && !!bd.innerHTML);
        dots.innerHTML = B.map((_, j) => `<i class="${j === i ? 'on' : j < i ? 'done' : ''}"></i>`).join('');
        cnt.textContent = (i + 1) + '/' + B.length;
        prevB.disabled = i === 0;
        nextB.textContent = b.last ? ((b.btn || 'Materi berikutnya') + ' ➜') : (b.btn ? b.btn + ' ➜' : 'Lanjut ➜');
        txt.textContent = ''; typing = true; talk(true); owl.classList.toggle('talk', b.who === 'owl'); let n = 0; const full = b.say;
        const tick = () => {
          if (!el.isConnected) return;
          n = Math.min(full.length, n + 2); txt.textContent = full.slice(0, n);
          if (n >= full.length) { typing = false; talk(false); owl.classList.remove('talk'); return; }
          timer = setTimeout(tick, /[.,!?]/.test(full[n - 1]) ? 120 : 24);
        };
        tick();
        try { PP.PPAudio && PP.PPAudio.sfx && PP.PPAudio.sfx('tick'); } catch (e) { }
      };
      setScene(b.sc, instant || i === 0, go);
    }
    const finish = () => { stop(); txt.textContent = B[i].say; };
    nextB.onclick = () => { if (busy) return; if (typing) { finish(); return; } if (B[i].last && el._end) { el._end(); return; } if (B[i].last) { const nb = document.getElementById('bkNext'); if (nb && !nb.disabled) nb.click(); else render(0); return; } render(i + 1); };
    prevB.onclick = () => { if (busy) return; render(i - 1); };
    $('[data-cs=skip]').onclick = finish;
    txt.onclick = () => { if (typing) finish(); };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !started) { started = true; curSc = ''; render(0, true); }
      else if (!e.isIntersecting && started) { stop(); started = false; }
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
