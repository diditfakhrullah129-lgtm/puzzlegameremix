/* =========================================================
   MODE EVALUASI "Jelajah Dunia"  (PPEval)
   - 3 level berurutan: Mudah (Desa) -> Sedang (Hutan) -> Sulit (Kota), tiap level 5 soal = 15 soal.
   - Waktu 10 menit, mulai saat siswa menekan "Mulai" di Jelajah Dunia.
   - Mudah: hitungan satuan. Sedang: soal cerita pilihan ganda (angka satuan). Sulit: puluhan/belasan.
   - Warga (NPC) memberi soal. Salah 1x -> boleh coba lagi 1x. Salah 2x -> dihitung salah,
     jawaban benar + cara penyelesaian ditampilkan.
   - Bangun datar di tanah memuat MATERI yang sama persis dengan soal warga (urutannya diacak).
   - Tiap dunia hanya 5 warga dan maksimal 4 satwa (hewan + burung + kupu-kupu).
   Dimuat setelah explore.js. Bila modul ini tidak ada, Jelajah Dunia berjalan seperti biasa.
   ========================================================= */
(function () {
  'use strict';
  const E = window.PPEval = { MIN: 10, N: 5, LV: ['Mudah', 'Sedang', 'Sulit'] };
  const S = () => window.PPStore, D0 = () => S().data;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- acak berbenih ---------- */
  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuf = (r, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  /* pilihan ganda angka: benar + 3 pengecoh unik, positif */
  function mc(r, good, bad, unit) {
    const f = v => v + (unit ? ' ' + unit : ''), seen = { [f(good)]: 1 }, wr = [];
    bad.concat([good + 1, good - 1, good + 2, good + 3, good - 2, good + 5]).forEach(b => { if (wr.length >= 3 || !(b > 0) || b === good) return; const s = f(b); if (!seen[s]) { seen[s] = 1; wr.push(s); } });
    const all = shuf(r, [f(good)].concat(wr)); return { o: all, a: all.indexOf(f(good)) };
  }
  function mt(r, good, bad) { const all = shuf(r, [good].concat(bad.slice(0, 3))); return { o: all, a: all.indexOf(good) }; }
  const fig = (lab, o) => (window.PPPyth && PPPyth.fig) ? PPPyth.fig(lab, o) : '';
  const sw = (r, a, b) => r() < .5 ? [a, b] : [b, a];

  /* ---------- BANK SOAL ---------- */
  const EASY = {
    hipotenusa(r) {
      const [a, b] = sw(r, 3, 4), m = mc(r, 5, [a + b, 25, 1], 'cm');
      return { q: `Sebuah segitiga siku-siku memiliki sisi alas ${a} cm dan sisi tegak ${b} cm. Berapa panjang sisi miringnya?`, fig: fig({ alas: a + ' cm', tegak: b + ' cm', miring: '?' }, { flip: r() < .5 }), o: m.o, a: m.a,
        e: `Rumus: c² = a² + b²\nc² = ${a}² + ${b}²\nc² = ${a * a} + ${b * b} = 25\nc = √25 = 5\nJadi sisi miringnya 5 cm.` };
    },
    sisiLain(r) {
      const [x, y] = sw(r, 3, 4), m = mc(r, y, [5, x + 1, 5 - 1 === y ? 2 : 6], 'cm');
      return { q: `Sisi miring sebuah segitiga siku-siku 5 cm. Salah satu sisi sikunya ${x} cm. Berapa panjang sisi siku yang lain?`, fig: fig({ alas: x + ' cm', tegak: '?', miring: '5 cm' }, { flip: r() < .5 }), o: m.o, a: m.a,
        e: `Rumus: a² = c² − b²\na² = 5² − ${x}²\na² = 25 − ${x * x} = ${y * y}\na = √${y * y} = ${y}\nJadi sisi yang lain ${y} cm.` };
    },
    kuadratC(r) {
      const a = ri(r, 1, 5), b = ri(r, a + 1, 6), c2 = a * a + b * b, m = mc(r, c2, [a + b, (a + b) * (a + b), a * a * b * b ? a * b : 3]);
      return { q: `Pada segitiga siku-siku, sisi sikunya ${a} dan ${b}. Berapa nilai c² (kuadrat sisi miring)?`, o: m.o, a: m.a,
        e: `c² = a² + b²\nc² = ${a}² + ${b}²\nc² = ${a * a} + ${b * b} = ${c2}\nJadi c² = ${c2}.` };
    },
    sebutSisi(r) {
      const m = mt(r, 'sisi miring (hipotenusa)', ['sisi alas', 'sisi tegak', 'sudut siku-siku']);
      return { q: `Pada segitiga siku-siku, sisi yang berhadapan dengan sudut siku-siku dan paling panjang disebut ...`, fig: fig({ alas: 'a', tegak: 'b', miring: 'c' }), o: m.o, a: m.a,
        e: `Sisi di depan sudut siku-siku adalah sisi miring (hipotenusa).\nSisi itu selalu yang paling panjang dan dilambangkan c.` };
    },
    cekSiku(r) {
      const T = pick(r, [[3, 4, 5, true], [2, 3, 4, false], [3, 4, 6, false], [3, 4, 5, true]]), [a, b, c, ok] = T, m = mt(r, ok ? 'Ya, siku-siku' : 'Bukan siku-siku', [ok ? 'Bukan siku-siku' : 'Ya, siku-siku', 'Tidak bisa dihitung', 'Semua segitiga siku-siku']);
      return { q: `Apakah segitiga dengan sisi ${a} cm, ${b} cm, dan ${c} cm adalah segitiga siku-siku?`, o: m.o, a: m.a,
        e: `Cek: ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}\n${c}² = ${c * c}\n${a * a + b * b === c * c ? `${a * a + b * b} = ${c * c}, jadi segitiga ini siku-siku.` : `${a * a + b * b} ≠ ${c * c}, jadi segitiga ini bukan siku-siku.`}` };
    },
    akar(r) {
      const c = pick(r, [4, 5, 6, 7, 8, 9]), m = mc(r, c, [c * c, c + 1, c * 2]);
      return { q: `Jika c² = ${c * c}, maka c = ...`, o: m.o, a: m.a, e: `c = √${c * c}\nKarena ${c} × ${c} = ${c * c}, maka c = ${c}.` };
    }
  };
  const MID = {
    tangga(r) {
      const [t, j] = sw(r, 4, 3), m = mc(r, 5, [t + j, 7, 25], 'm');
      return { q: `Sebuah tangga disandarkan pada dinding. Ujung atasnya mencapai ketinggian ${t} m dan kaki tangga berjarak ${j} m dari dinding. Berapa panjang tangga itu?`, o: m.o, a: m.a,
        e: `Dinding, tanah, dan tangga membentuk segitiga siku-siku.\nc² = ${t}² + ${j}² = ${t * t} + ${j * j} = 25\nc = √25 = 5\nJadi panjang tangga 5 m.` };
    },
    tali(r) {
      const m = mc(r, 5, [7, 1, 25], 'm');
      return { q: `Tiang bendera setinggi 4 m. Dari puncak tiang dipasang tali yang ditarik ke tanah sejauh 3 m dari kaki tiang. Berapa panjang tali itu?`, o: m.o, a: m.a,
        e: `Tiang tegak lurus tanah, sehingga terbentuk segitiga siku-siku.\nc² = 4² + 3² = 16 + 9 = 25\nc = √25 = 5\nJadi panjang tali 5 m.` };
    },
    jalan(r) {
      const [a, b] = sw(r, 3, 4), m = mc(r, 5, [7, 1, 6], 'km');
      return { q: `Rani berjalan ${a} km ke timur, lalu ${b} km ke utara. Berapa jarak lurus Rani dari tempat awal?`, o: m.o, a: m.a,
        e: `Arah timur dan utara saling tegak lurus.\nJarak = √(${a}² + ${b}²) = √(${a * a} + ${b * b}) = √25 = 5\nJadi jaraknya 5 km.` };
    },
    layang(r) {
      const m = mc(r, 3, [9, 1, 4], 'm');
      return { q: `Layang-layang terbang setinggi 4 m. Benang yang terulur 5 m lurus ke layang-layang. Berapa jarak mendatar anak itu dari titik tepat di bawah layang-layang?`, o: m.o, a: m.a,
        e: `Benang = sisi miring (5 m), tinggi = 4 m.\nJarak² = 5² − 4² = 25 − 16 = 9\nJarak = √9 = 3\nJadi jaraknya 3 m.` };
    },
    sungai(r) {
      const m = mc(r, 5, [7, 1, 12], 'm');
      return { q: `Sebuah perahu menyeberangi sungai selebar 4 m, tetapi arus membawanya bergeser 3 m ke hilir. Berapa jarak lintasan perahu dari tempat berangkat sampai tiba?`, o: m.o, a: m.a,
        e: `Lebar sungai dan geseran arus saling tegak lurus.\nc² = 4² + 3² = 16 + 9 = 25\nc = 5\nJadi lintasannya 5 m.` };
    },
    kolam(r) {
      const m = mc(r, 10, [14, 2, 100], 'm');
      return { q: `Kolam renang berbentuk persegi panjang dengan panjang 8 m dan lebar 6 m. Berapa panjang diagonal kolam itu?`, o: m.o, a: m.a,
        e: `Diagonal = sisi miring segitiga siku-siku.\nd² = 8² + 6² = 64 + 36 = 100\nd = √100 = 10\nJadi diagonal kolam 10 m.` };
    },
    tinggiTangga(r) {
      const m = mc(r, 4, [8, 2, 16], 'm');
      return { q: `Tangga sepanjang 5 m disandarkan ke tembok. Kaki tangga berjarak 3 m dari tembok. Berapa tinggi ujung tangga dari tanah?`, o: m.o, a: m.a,
        e: `t² = 5² − 3² = 25 − 9 = 16\nt = √16 = 4\nJadi tinggi ujung tangga 4 m.` };
    },
    pohon(r) {
      const m = mc(r, 3, [9, 1, 7], 'm');
      return { q: `Sebatang pohon patah. Ujung yang patah menyentuh tanah 4 m dari pangkal pohon, dan panjang bagian patah itu 5 m. Berapa tinggi bagian pohon yang masih tegak?`, o: m.o, a: m.a,
        e: `Bagian tegak² = 5² − 4² = 25 − 16 = 9\nBagian tegak = √9 = 3\nJadi bagian yang masih tegak 3 m.` };
    }
  };
  const TR = [[5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29], [12, 35, 37]];
  const HARD = {
    hipotenusa(r) {
      const [a, b, c] = pick(r, TR.slice(0, 6)), [x, y] = sw(r, a, b), m = mc(r, c, [x + y, c + 2, c * c], 'cm');
      return { q: `Sebuah segitiga siku-siku memiliki sisi siku ${x} cm dan ${y} cm. Berapa panjang sisi miringnya?`, fig: fig({ alas: x + ' cm', tegak: y + ' cm', miring: '?' }, { flip: r() < .5 }), o: m.o, a: m.a,
        e: `c² = ${x}² + ${y}²\nc² = ${x * x} + ${y * y} = ${c * c}\nc = √${c * c} = ${c}\nJadi sisi miringnya ${c} cm.` };
    },
    sisiLain(r) {
      const [a, b, c] = pick(r, TR.slice(0, 7)), m = mc(r, b, [c - a, c + a, a + c - 2], 'cm');
      return { q: `Sisi miring segitiga siku-siku ${c} cm dan salah satu sisi sikunya ${a} cm. Berapa panjang sisi siku yang lain?`, fig: fig({ alas: a + ' cm', tegak: '?', miring: c + ' cm' }, { flip: r() < .5 }), o: m.o, a: m.a,
        e: `b² = c² − a²\nb² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}\nb = √${b * b} = ${b}\nJadi sisi yang lain ${b} cm.` };
    },
    tangga(r) {
      const [a, b, c] = pick(r, [[5, 12, 13], [8, 15, 17], [7, 24, 25]]), m = mc(r, c, [a + b, c + 1, b - a], 'm');
      return { q: `Sebuah tangga bersandar pada tembok setinggi ${b} m. Kaki tangga berjarak ${a} m dari tembok. Berapa panjang tangga tersebut?`, o: m.o, a: m.a,
        e: `Panjang tangga² = ${b}² + ${a}² = ${b * b} + ${a * a} = ${c * c}\nPanjang tangga = √${c * c} = ${c}\nJadi panjang tangga ${c} m.` };
    },
    diagonal(r) {
      const [p, l, d] = pick(r, [[12, 9, 15], [16, 12, 20], [20, 15, 25], [24, 10, 26]]), m = mc(r, d, [p + l, d + 2, p - l], 'm');
      return { q: `Lapangan berbentuk persegi panjang berukuran ${p} m × ${l} m. Berapa panjang diagonal lapangan itu?`, o: m.o, a: m.a,
        e: `d² = ${p}² + ${l}² = ${p * p} + ${l * l} = ${d * d}\nd = √${d * d} = ${d}\nJadi diagonalnya ${d} m.` };
    },
    keliling(r) {
      const [a, b, c] = pick(r, [[5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]]), k = a + b + c, m = mc(r, k, [a + b, k - 2, k + 4], 'cm');
      return { q: `Dua sisi siku-siku sebuah segitiga siku-siku panjangnya ${a} cm dan ${b} cm. Berapa keliling segitiga itu?`, o: m.o, a: m.a,
        e: `Sisi miring: c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, c = ${c}\nKeliling = ${a} + ${b} + ${c} = ${k}\nJadi kelilingnya ${k} cm.` };
    },
    luas(r) {
      const [a, b, c] = pick(r, [[5, 12, 13], [8, 15, 17], [12, 16, 20], [7, 24, 25]]), L = a * b / 2, m = mc(r, L, [a * b, a + b, L + 10], 'cm²');
      return { q: `Segitiga siku-siku memiliki sisi miring ${c} cm dan salah satu sisi siku ${a} cm. Berapa luas segitiga itu?`, o: m.o, a: m.a,
        e: `Sisi siku lain: b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}, b = ${b}\nLuas = ½ × ${a} × ${b} = ${L}\nJadi luasnya ${L} cm².` };
    },
    jarak(r) {
      const [a, b, c] = pick(r, [[5, 12, 13], [8, 15, 17], [12, 16, 20], [9, 12, 15]]), x0 = ri(r, 1, 4), y0 = ri(r, 1, 4), m = mc(r, c, [a + b, c + 1, c - 2], 'satuan');
      return { q: `Titik A(${x0}, ${y0}) dan titik B(${x0 + a}, ${y0 + b}) pada bidang koordinat. Berapa jarak titik A ke titik B?`, o: m.o, a: m.a,
        e: `Selisih x = ${a}, selisih y = ${b}\nJarak² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}\nJarak = √${c * c} = ${c}\nJadi jaraknya ${c} satuan.` };
    },
    kapal(r) {
      const [a, b, c] = pick(r, [[12, 16, 20], [15, 20, 25], [9, 12, 15], [5, 12, 13]]), m = mc(r, c, [a + b, c + 2, b - a], 'km');
      return { q: `Sebuah kapal berlayar ${a} km ke utara, kemudian ${b} km ke timur. Berapa jarak kapal dari pelabuhan awal secara garis lurus?`, o: m.o, a: m.a,
        e: `Utara dan timur saling tegak lurus.\nJarak² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}\nJarak = √${c * c} = ${c}\nJadi jaraknya ${c} km.` };
    },
    tripel(r) {
      const good = pick(r, ['5, 12, 13', '8, 15, 17', '7, 24, 25']), m = mt(r, good, ['6, 8, 11', '7, 9, 12', '9, 12, 16']);
      const g = good.split(', ').map(Number);
      return { q: `Manakah kelompok bilangan berikut yang merupakan tripel Pythagoras?`, o: m.o, a: m.a,
        e: `Tripel Pythagoras memenuhi a² + b² = c².\n${g[0]}² + ${g[1]}² = ${g[0] * g[0]} + ${g[1] * g[1]} = ${g[2] * g[2]} = ${g[2]}²\nJadi ${good} adalah tripel Pythagoras.` };
    }
  };
  const BANK = [EASY, MID, HARD];

  E.make = function (seed) {
    const out = [];
    BANK.forEach((B, li) => {
      const r = mul(seed + li * 977), keys = shuf(r, Object.keys(B)).slice(0, E.N);
      out.push(keys.map(k => { const it = B[k](r); it.lv = E.LV[li]; it.kind = k; return it; }));
    });
    return out;
  };

  /* ---------- sesi ---------- */
  E.data = () => D0().evalJ;
  E.on = () => { const e = D0().evalJ; return !!(e && e.on && !e.fin); };
  E.start = function () {
    const seed = Math.floor(Math.random() * 4e9), items = E.make(seed), r = mul(seed ^ 0x5bd1e995);
    const d = D0(), now = Date.now();
    d.evalJ = { on: 1, fin: 0, t0: now, dl: now + E.MIN * 60000, items, mat: [0, 1, 2].map(() => shuf(r, [0, 1, 2, 3, 4])), res: {}, hasil: null };
    const ex = d.explore = d.explore || { w: 0, pos: null, coins: 0, solved: {}, taken: {}, done: {}, owned: {}, equip: {}, seen: {} };
    ex.solved = ex.solved || {}; ex.done = ex.done || {}; ex.seen = ex.seen || {};
    const W = PP.xW; if (W) [0, 1, 2].forEach(wi => { const w = W[wi]; (w._q0 || w.q).forEach(id => { delete ex.solved[id]; }); delete ex.done[wi]; Object.keys(ex.seen).forEach(k => { if (k.indexOf(wi + '_') === 0) delete ex.seen[k]; }); });
    ex.w = 0; ex.pos = null; S().save(); E.sync();
    return d.evalJ;
  };
  /* pasang / lepas pembatasan dunia (5 warga, satwa sedikit, portal terbatas, 5 bangun datar) */
  const SPREAD = (arr, n) => { if (arr.length <= n) return arr.slice(); const o = []; for (let i = 0; i < n; i++) o.push(arr[Math.round(i * (arr.length - 1) / (n - 1))]); return o; };
  E.sync = function () {
    const W = PP.xW; if (!W) return false;
    const on = E.on(), ev = E.data();
    [0, 1, 2].forEach(wi => {
      const w = W[wi]; if (!w) return;
      if (!w._q0) { w._q0 = w.q.slice(); w._n0 = w.npcs; w._a0 = { animals: w.animals, birds: w.birds, butterflies: w.butterflies }; w._p0 = w.portals; w._s0 = w.shapes; }
      if (on) {
        w.q = w._q0.slice(0, E.N); w.npcs = SPREAD(w._n0, E.N);
        let left = 4; const an = {}; Object.entries(w._a0.animals || {}).forEach(([k, c]) => { const n = Math.min(c, left, k === 'singa' || k === 'harimau' || k === 'gajah' ? 0 : 2); if (n > 0) { an[k] = n; left -= n; } });
        w.animals = an; const nb = Math.min(w._a0.birds || 0, Math.min(1, left)); left -= nb; w.birds = nb; w.butterflies = Math.min(w._a0.butterflies || 0, Math.min(1, left));
        w.portals = w._p0.filter(p => p.to <= 2); w.shapes = (w._s0 || []).slice(0, E.N);
        ev.items[wi].forEach((it, i) => { PP.JSESS = PP.JSESS || { map: {}, ready: true }; PP.JSESS.map = PP.JSESS.map || {}; PP.JSESS.map[w.q[i]] = it; });
        PP.JSESS.ready = true;
      } else {
        w.q = w._q0; w.npcs = w._n0; w.animals = w._a0.animals; w.birds = w._a0.birds; w.butterflies = w._a0.butterflies; w.portals = w._p0; w.shapes = w._s0;
      }
    });
    return on;
  };
  E.unlocked = (wi) => { const ex = D0().explore || {}; return wi <= 2 && (wi === 0 || !!(ex.done && ex.done[wi - 1])); };
  E.record = (wi, qid, ok, tries) => { const ev = E.data(); if (!ev) return; ev.res[wi + '_' + qid] = { ok: ok ? 1 : 0, tries }; S().save(); };
  E.left = () => Math.max(0, (E.data().dl || 0) - Date.now());
  E.counts = () => { const ev = E.data(); let ok = 0, bad = 0; Object.values(ev.res).forEach(v => v.ok ? ok++ : bad++); return { ok, bad, total: E.N * 3 }; };

  /* materi pada bangun datar = soal warga yang sama, urutan diacak */
  E.material = function (wi, k) {
    const ev = E.data(); if (!ev || !ev.items[wi]) return '';
    const it = ev.items[wi][ev.mat[wi][k % E.N]]; if (!it) return '';
    return `<div class="ev-mat"><div class="ev-mat-h">📘 Materi Panduan · ${esc(E.LV[wi])}</div>
      <p class="small muted" style="margin:2px 0 6px">Contoh ini sama dengan salah satu soal warga di dunia ini. Pelajari cara menghitungnya.</p>
      ${it.fig ? `<div class="ev-mat-fig">${it.fig}</div>` : ''}<p class="ev-mat-q"><b>Soal:</b> ${it.q}</p>
      <p class="ev-mat-a"><b>Jawaban:</b> ${it.o[it.a]}</p><p class="ev-mat-e"><b>Cara penyelesaian:</b><br>${String(it.e).replace(/\n/g, '<br>')}</p></div>`;
  };

  /* ---------- penghitung waktu di layar ---------- */
  const fmt = ms => { const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  E.mountHud = function (root, cleanup, hooks) {
    const el = document.createElement('div'); el.className = 'ev-hud'; el.id = 'evHud'; root.appendChild(el);
    const tick = () => {
      if (!E.on()) { el.remove(); return; }
      const l = E.left(), c = E.counts(), wi = (D0().explore || {}).w || 0;
      el.className = 'ev-hud' + (l < 60000 ? ' low' : '');
      el.innerHTML = `<span class="ev-lv">Level ${wi + 1}/3 · ${E.LV[wi] || ''}</span><b class="ev-t">⏱ ${fmt(l)}</b><span class="ev-sc">${c.ok + c.bad}/${c.total} soal</span>`;
      if (l <= 0) { clearInterval(iv); hooks && hooks.timeUp && hooks.timeUp(); E.finish('waktu'); }
    };
    const iv = setInterval(tick, 500); tick(); cleanup.push(() => { clearInterval(iv); el.remove(); });
  };

  /* ---------- selesai & hasil ---------- */
  E.finish = function (why) {
    const ev = E.data(); if (!ev || ev.fin) return; ev.fin = 1;
    const ex = D0().explore || {}, used = Math.min(E.MIN * 60, Math.round((Date.now() - ev.t0) / 1000));
    const per = [0, 1, 2].map(wi => { let ok = 0, n = 0; Object.keys(ev.res).forEach(k => { if (k.indexOf(wi + '_') === 0) { n++; if (ev.res[k].ok) ok++; } });
      const open = wi === 0 || n > 0; /* level dinilai bila sudah dikerjakan */
      return { lv: E.LV[wi], ok, n, open, nilai: open ? Math.round(ok / E.N * 100) : null }; });
    const op = per.filter(x => x.open), tot = op.length * E.N, ok = op.reduce((t, x) => t + x.ok, 0), bad = op.reduce((t, x) => t + x.n - x.ok, 0), nilai = Math.round(ok / tot * 100);   // nilai hanya dari level yang sudah dibuka
    const c = { ok, bad, total: tot };
    ev.hasil = { nilai, benar: ok, salah: bad, belum: tot - ok - bad, detik: used, why, per, tgl: Date.now() };
    try { const d = D0(); d.evalHistory = (d.evalHistory || []).concat([ev.hasil]).slice(-20); if (op.length === 3 && c.ok + c.bad === c.total) setTimeout(() => { try { S().award && S().award('jelajah', true); } catch (e) { } }, 4000); } catch (e) { }
    S().save(); E.sync();
    try { document.body.dataset.ev = ''; } catch (e) { }
    E.showResult(why);
  };
  E.showResult = function (why) {
    const h = (E.data() || {}).hasil; if (!h) return;
    const mm = Math.floor(h.detik / 60), ss = h.detik % 60, medal = h.nilai >= 80 ? '🏆' : h.nilai >= 60 ? '🥈' : h.nilai >= 40 ? '🥉' : '💪';
    const row = p => p.open ? `<tr><td>${esc(p.lv)}</td><td><b>${p.ok}</b> / ${E.N} benar · nilai <b>${p.nilai}</b></td></tr>` : `<tr><td>${esc(p.lv)}</td><td class="ev-lock">🔒 Belum diakses</td></tr>`;
    PP.ui.modal(`<div class="ev-res"><div class="ev-top"><span class="ev-medal">${medal}</span><div><h2 class="h-title">${why === 'waktu' ? 'Waktu Habis!' : 'Evaluasi Selesai!'}</h2><p class="ev-nilai"><b>${h.nilai}</b><small>/100 · dari level yang dibuka</small></p></div></div>
      <div class="ev-grid"><table class="ev-tb"><tr><td>Benar</td><td><b>${h.benar}</b></td></tr><tr><td>Salah</td><td><b>${h.salah}</b></td></tr><tr><td>Belum dijawab</td><td><b>${h.belum}</b></td></tr><tr><td>Waktu dipakai</td><td><b>${mm} mnt ${ss} dtk</b></td></tr></table>
      <table class="ev-tb">${h.per.map(row).join('')}</table></div>
      ${h.per.some(x => !x.open) ? '<p class="small muted" style="margin:4px 0">Level yang bertanda 🔒 belum diakses (belum dibuka atau belum dikerjakan), jadi tidak ikut dinilai.</p>' : ''}
      <div class="row center"><button class="btn green" id="evOk">Selesai</button></div></div>`);
    const b = PP.$('#evOk'); if (b) b.onclick = () => { PP.ui.close(); PP.go('menu'); };
  };
})();
