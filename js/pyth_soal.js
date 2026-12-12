/* =========================================================
   PPPyth — pembuat soal KHUSUS Teorema Pythagoras untuk "Jelajah Dunia".
   Tiga materi (tidak ada topik lain):
     kenal  : mengenali sisi segitiga siku-siku (sisi alas, sisi tegak, sisi miring)
     rumus  : rumus a² + b² = c², mencari sisi miring / sisi tegak / sisi alas, tripel, cek siku-siku
     cerita : soal cerita (tangga, tiang bendera, lapangan, Lancang Kuning, dst.)
   Bentuk soal sama dengan PPGen: {lv,q,o[],a,e,tp,fig,kind,seed,hi}
   Angka diacak dengan SEED (seed sama = soal sama). Kunci dihitung kode, pengecoh dari kesalahan umum siswa.
   PPPyth.batch(n, seed, {materi:'all'|'kenal'|'rumus'|'cerita', lv:'Semua'|'Mudah'|'Sedang'|'Sulit'})
   ========================================================= */
(function () {
  'use strict';
  const P = {};
  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const shuf = (r, arr) => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[x[i], x[j]] = [x[j], x[i]]; } return x; };
  const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  const lvOf = (r, lv) => lv && lv !== 'Semua' ? lv : pick(r, ['Mudah', 'Mudah', 'Sedang', 'Sedang', 'Sulit']);
  /* tripel menurut tingkat: [a,b,c] sudah diskalakan */
  const tri = (r, lv) => {
    const t = TRI[lv === 'Mudah' ? ri(r, 0, 1) : lv === 'Sedang' ? ri(r, 0, 2) : ri(r, 0, 4)];
    const k = lv === 'Mudah' ? ri(r, 1, 2) : lv === 'Sedang' ? ri(r, 1, 3) : (t[2] > 20 ? 1 : ri(r, 2, 4));
    let x = t.map(v => v * k); if (r() < .5) x = [x[1], x[0], x[2]]; return x;
  };
  /* pilihan ganda: jawaban benar + pengecoh unik (angka) */
  function mc(r, good, bad, fmt) {
    const seen = { [fmt(good)]: 1 }, wr = [];
    bad.forEach(b => { if (!(b > 0) || !isFinite(b) || b === good) return; const s = fmt(b); if (!seen[s]) { seen[s] = 1; wr.push(s); } });
    let k = 1; while (wr.length < 3) { const s = fmt(good + k * (r() < .5 ? 1 : 2)); if (!seen[s] && good + k > 0) { seen[s] = 1; wr.push(s); } k++; }
    const all = shuf(r, [fmt(good)].concat(wr.slice(0, 3)));
    return { o: all, a: all.indexOf(fmt(good)) };
  }
  /* pilihan ganda: teks. good = teks benar, bad = daftar teks salah */
  function mt(r, good, bad) { const all = shuf(r, [good].concat(bad.slice(0, 3))); return { o: all, a: all.indexOf(good) }; }

  /* ---------- gambar segitiga siku-siku (SVG) ----------
     lab = {alas, tegak, miring} teks label tiap sisi; hl = sisi yang disorot ('alas'|'tegak'|'miring')
     flip = siku-siku di kanan; verts = ['A','B','C'] huruf titik sudut (opsional) */
  const COL = { alas: '#14a085', tegak: '#f2a516', miring: '#e04a5a' };
  function fig(lab, o) {
    o = o || {}; const flip = !!o.flip, hl = o.hl, V = o.verts;
    const W = 300, H = 172, ax = flip ? 232 : 68, ay = 128, bx = flip ? 68 : 232, by = 128, cx = ax, cy = 22;   // siku-siku di (ax,ay)
    const sw = s => hl ? (hl === s ? 8 : 3) : 5, op = s => hl && hl !== s ? .4 : 1;
    const line = (x1, y1, x2, y2, s) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#10181c" stroke-width="${sw(s) + 4}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COL[s]}" stroke-width="${sw(s)}" stroke-linecap="round" opacity="${op(s)}"/>`;
    const sq = flip ? `M${ax - 16},${ay} V${ay - 16} H${ax}` : `M${ax + 16},${ay} V${ay - 16} H${ax}`;
    const pill = (s, x, y) => { const t = String(lab[s] == null ? '' : lab[s]); if (!t) return ''; const w = t.length * 9.2 + 16; return `<g class="pf-lab"><rect x="${(x - w / 2).toFixed(1)}" y="${y - 14}" width="${w.toFixed(1)}" height="24" rx="10" fill="#fff" stroke="#10181c" stroke-width="2.4"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="15" fill="${COL[s]}">${t}</text></g>`; };
    const vl = (t, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="16" fill="#3a2418">${t}</text>`;
    const mx = (bx + cx) / 2, my = (by + cy) / 2, dx = mx - ax, dy = my - ay, dl = Math.hypot(dx, dy) || 1, hx = mx + dx / dl * 30, hy = my + dy / dl * 30;
    return `<svg class="pf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Segitiga siku-siku">` +
      `<polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="#fff6d6"/>` +
      line(ax, ay, bx, by, 'alas') + line(ax, ay, cx, cy, 'tegak') + line(bx, by, cx, cy, 'miring') +
      `<path d="${sq}" fill="none" stroke="#10181c" stroke-width="3"/>` +
      pill('alas', (ax + bx) / 2, ay + 26) + pill('tegak', flip ? ax + 34 : ax - 34, (ay + cy) / 2 + 4) + pill('miring', hx, hy + 4) +
      (V ? vl(V[0], ax + (flip ? 16 : -16), ay + 8) + vl(V[1], bx + (flip ? -14 : 14), by + 8) + vl(V[2], cx + (flip ? 16 : -16), cy - 4) : '') +
      `</svg>`;
  }
  P.fig = fig;
  const wrapFig = svg => `<div class="pf-wrap">${svg}</div>`;

  /* ---------- jenis soal ---------- */
  const SET = [['A', 'B', 'C'], ['K', 'L', 'M'], ['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['D', 'E', 'F']];
  const KIND = {
    /* ===== materi: KENAL ===== */
    miringHuruf(r, lv) {
      const v = pick(r, SET), k = ri(r, 0, 2), others = [0, 1, 2].filter(i => i !== k);
      const nm = (i, j) => v[Math.min(i, j)] + v[Math.max(i, j)], hyp = nm(others[0], others[1]);
      const m = mt(r, hyp, [nm(k, others[0]), nm(k, others[1]), 'Tidak dapat ditentukan']);
      return { q: `Pada segitiga siku-siku ${v.join('')}, sudut siku-sikunya ada di titik ${v[k]}. Manakah sisi miringnya?`, o: m.o, a: m.a, e: `Sisi miring adalah sisi di depan sudut siku-siku.\nSudut siku-siku di ${v[k]}, jadi sisi di depannya adalah ${hyp}.`, fig: '', hi: 'Sisi miring selalu di depan sudut siku-siku' };
    },
    peran(r, lv) {
      const role = pick(r, ['alas', 'tegak', 'miring']), flip = r() < .5, NM = { alas: 'sisi alas', tegak: 'sisi tegak', miring: 'sisi miring' };
      const m = mt(r, NM[role], Object.keys(NM).filter(x => x !== role).map(x => NM[x]).concat(['sisi sejajar']));
      return { q: `Pada segitiga siku-siku di bawah, sisi yang disorot disebut ...`, o: m.o, a: m.a, e: `Sisi alas berada di bawah, sisi tegak berdiri tegak lurus, dan sisi miring ada di depan sudut siku-siku (yang paling panjang).\nSisi yang disorot adalah ${NM[role]}.`, fig: wrapFig(fig({}, { hl: role, flip })), hi: 'Perhatikan letak sisinya' };
    },
    terpanjang(r, lv) {
      const [a, b, c] = tri(r, lv), order = shuf(r, [a, b, c]);
      const m = mc(r, c, [a, b, a + b, c + 2], v => v + ' cm');
      return { q: `Sebuah segitiga siku-siku memiliki sisi ${order.join(' cm, ')} cm. Berapa panjang sisi miringnya?`, o: m.o, a: m.a, e: `Sisi miring adalah sisi terpanjang pada segitiga siku-siku.\nDari ${order.join(', ')}, yang terpanjang adalah ${c}. Jadi sisi miringnya ${c} cm.`, fig: '', hi: 'Sisi miring = sisi terpanjang' };
    },
    definisi(r, lv) {
      const B = [
        ['Sisi alas dan sisi tegak pada segitiga siku-siku saling ...', 'tegak lurus (membentuk sudut 90°)', ['sejajar', 'berimpit', 'sama panjang'], 'Sisi alas dan sisi tegak membentuk sudut siku-siku, yaitu 90°, sehingga saling tegak lurus.'],
        ['Sisi terpanjang pada segitiga siku-siku disebut ...', 'sisi miring', ['sisi alas', 'sisi tegak', 'sisi sejajar'], 'Sisi terpanjang berada di depan sudut siku-siku dan disebut sisi miring.'],
        ['Besar sudut siku-siku adalah ...', '90°', ['45°', '60°', '180°'], 'Sudut siku-siku besarnya 90°.'],
        ['Sebuah segitiga siku-siku memiliki ... sudut siku-siku.', '1', ['2', '3', 'tidak ada'], 'Jumlah sudut segitiga 180°. Satu sudut 90°, jadi dua sudut lainnya masing-masing kurang dari 90°. Maka hanya ada 1 sudut siku-siku.'],
        ['Sisi miring berada di depan sudut ...', 'siku-siku (90°)', ['lancip terkecil', '45°', 'tumpul'], 'Sisi miring selalu berhadapan dengan sudut siku-siku.'],
        ['Sisi tegak pada segitiga siku-siku sering juga disebut ...', 'tinggi', ['diagonal', 'hipotenusa', 'busur'], 'Sisi tegak adalah sisi yang berdiri tegak, sering disebut tinggi.'],
        ['Nama lain sisi miring pada segitiga siku-siku adalah ...', 'hipotenusa', ['alas', 'tinggi', 'sisi sejajar'], 'Sisi miring juga disebut hipotenusa.']
      ], x = pick(r, B), m = mt(r, x[1], x[2]);
      return { q: x[0], o: m.o, a: m.a, e: x[3], fig: '', hi: 'Kenali istilahnya' };
    },
    /* ===== materi: RUMUS ===== */
    rumusBenar(r, lv) {
      const L = pick(r, [['a', 'b', 'c'], ['p', 'q', 'r'], ['x', 'y', 'z']]), [a, b, c] = L;
      const good = `${a}² + ${b}² = ${c}²`, m = mt(r, good, [`${a} + ${b} = ${c}`, `${a}² − ${b}² = ${c}²`, `${a}² + ${b}² = ${c}`]);
      return { q: `Pada segitiga siku-siku, ${a} adalah sisi alas, ${b} sisi tegak, dan ${c} sisi miring. Rumus Pythagoras yang benar adalah ...`, o: m.o, a: m.a, e: `Teorema Pythagoras: kuadrat sisi miring sama dengan jumlah kuadrat kedua sisi siku-sikunya.\n${c}² = ${a}² + ${b}²`, fig: wrapFig(fig({ alas: a, tegak: b, miring: c }, { flip: r() < .5 })), hi: 'Sisi miring dikuadratkan' };
    },
    ubahRumus(r, lv) {
      const t = pick(r, [0, 1, 2]);
      if (t === 0) { const m = mt(r, '√(a² + b²)', ['a + b', 'a² + b²', '√(a² − b²)']); return { q: 'Jika a² + b² = c² dan c adalah sisi miring, maka c = ...', o: m.o, a: m.a, e: 'c² = a² + b², sehingga c = √(a² + b²).', fig: '', hi: 'Ambil akarnya' }; }
      if (t === 1) { const m = mt(r, 'c² − b²', ['c² + b²', 'b² − c²', 'c − b']); return { q: 'Dari c² = a² + b², maka a² = ...', o: m.o, a: m.a, e: 'Pindahkan b² ke ruas kiri: a² = c² − b².', fig: '', hi: 'Pindah ruas' }; }
      const m = mt(r, '√(c² − a²)', ['√(c² + a²)', 'c − a', 'c² − a²']); return { q: 'Jika c adalah sisi miring dan a sisi alas, maka sisi tegak b = ...', o: m.o, a: m.a, e: 'b² = c² − a², sehingga b = √(c² − a²).', fig: '', hi: 'Sisi miring dikurangi dulu' };
    },
    hip(r, lv) {
      const [a, b, c] = tri(r, lv), flip = r() < .5;
      const m = mc(r, c, [a + b, a * a + b * b, Math.abs(b - a), c + 2], v => v + ' cm');
      return { q: `Sebuah segitiga siku-siku memiliki sisi alas ${a} cm dan sisi tegak ${b} cm. Berapa panjang sisi miringnya?`, o: m.o, a: m.a, e: `c² = a² + b² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}\nc = √${c * c} = ${c} cm`, fig: wrapFig(fig({ alas: a + ' cm', tegak: b + ' cm', miring: '?' }, { flip })), hi: 'Cari sisi miring' };
    },
    kaki(r, lv) {
      const [a, b, c] = tri(r, lv), flip = r() < .5, cariAlas = r() < .5, known = cariAlas ? b : a, ans = cariAlas ? a : b, nm = cariAlas ? 'alas' : 'tegak', knm = cariAlas ? 'tegak' : 'alas';
      const m = mc(r, ans, [c - known, c * c - known * known, c + known, ans + 1], v => v + ' cm');
      return { q: `Sebuah segitiga siku-siku memiliki sisi miring ${c} cm dan sisi ${knm} ${known} cm. Berapa panjang sisi ${nm}nya?`, o: m.o, a: m.a, e: `${nm}² = c² − ${knm}² = ${c}² − ${known}² = ${c * c} − ${known * known} = ${ans * ans}\n${nm} = √${ans * ans} = ${ans} cm`, fig: wrapFig(fig({ alas: (cariAlas ? '?' : known + ' cm'), tegak: (cariAlas ? known + ' cm' : '?'), miring: c + ' cm' }, { flip })), hi: `Cari sisi ${nm}` };
    },
    tripel(r, lv) {
      const t = tri(r, lv), bad = [[t[0], t[1], t[2] + 1], [t[0] + 1, t[1], t[2]], [t[0], t[1] + 2, t[2]]], f = x => x.join(', ');
      const m = mt(r, f(t), bad.map(f));
      return { q: 'Manakah yang merupakan tripel Pythagoras?', o: m.o, a: m.a, e: `Tripel Pythagoras memenuhi a² + b² = c².\n${t[0]}² + ${t[1]}² = ${t[0] * t[0]} + ${t[1] * t[1]} = ${t[2] * t[2]} = ${t[2]}².`, fig: '', hi: 'Uji dengan a² + b² = c²' };
    },
    cekSiku(r, lv) {
      const [a, b, c] = tri(r, lv), ok = r() < .6, cc = ok ? c : c + ri(r, 1, 2), lhs = a * a + b * b, rhs = cc * cc;
      const good = ok ? `Ya, karena ${a}² + ${b}² = ${cc}²` : `Bukan, karena ${a}² + ${b}² ≠ ${cc}²`;
      const m = mt(r, good, [ok ? `Bukan, karena ${a}² + ${b}² ≠ ${cc}²` : `Ya, karena ${a}² + ${b}² = ${cc}²`, `Ya, karena ${a} + ${b} > ${cc}`, `Bukan, karena sisinya bilangan bulat`]);
      return { q: `Apakah segitiga dengan sisi ${a} cm, ${b} cm, dan ${cc} cm merupakan segitiga siku-siku?`, o: m.o, a: m.a, e: `Uji: ${a}² + ${b}² = ${a * a} + ${b * b} = ${lhs}\n${cc}² = ${rhs}\n${lhs === rhs ? 'Sama, jadi siku-siku.' : 'Tidak sama, jadi bukan segitiga siku-siku.'}`, fig: '', hi: 'Bandingkan a² + b² dengan c²' };
    },
    /* ===== materi: CERITA ===== */
    cerita(r, lv) {
      const [a, b, c] = tri(r, lv), mk = (good, bad, u) => mc(r, good, bad, v => v + ' ' + u);
      const T = [
        () => { const m = mk(b, [c - a, c + a, c * c - a * a, b + 1], 'm'); return { q: `Sebuah tangga sepanjang ${c} m disandarkan ke dinding. Jarak kaki tangga ke dinding ${a} m. Berapa tinggi dinding yang dicapai ujung tangga?`, m, e: `tinggi² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}\ntinggi = ${b} m`, f: { alas: a + ' m', tegak: '?', miring: c + ' m' } }; },
        () => { const m = mk(b, [c - a, c + a, c * c - a * a, b + 1], 'm'); return { q: `Tali sepanjang ${c} m dipasang dari puncak tiang bendera ke tanah. Tali itu terikat ${a} m dari kaki tiang. Berapa tinggi tiang bendera?`, m, e: `tinggi² = ${c}² − ${a}² = ${b * b}\ntinggi = ${b} m`, f: { alas: a + ' m', tegak: '?', miring: c + ' m' } }; },
        () => { const m = mk(c, [a + b, a * a + b * b, Math.abs(b - a), c + 2], 'km'); return { q: `Lancang Kuning berlayar ${a} km ke timur, lalu ${b} km ke utara. Berapa jarak lurus kapal dari titik berangkat?`, m, e: `jarak² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}\njarak = ${c} km`, f: { alas: a + ' km', tegak: b + ' km', miring: '?' } }; },
        () => { const m = mk(c, [a + b, a * a + b * b, Math.abs(b - a), c + 2], 'm'); return { q: `Sebuah lapangan berbentuk persegi panjang berukuran ${a} m × ${b} m. Berapa panjang lintasan jika berjalan menyusuri diagonalnya?`, m, e: `diagonal² = ${a}² + ${b}² = ${c * c}\ndiagonal = ${c} m`, f: { alas: a + ' m', tegak: b + ' m', miring: '?' } }; },
        () => { const m = mk(b, [c - a, c + a, c * c - a * a, b + 2], 'm'); return { q: `Layang-layang terbang dengan benang sepanjang ${c} m. Jarak anak ke titik tepat di bawah layang-layang ${a} m. Berapa ketinggian layang-layang? (abaikan tinggi anak)`, m, e: `tinggi² = ${c}² − ${a}² = ${b * b}\ntinggi = ${b} m`, f: { alas: a + ' m', tegak: '?', miring: c + ' m' } }; },
        () => { const h = a + b - c; const m = mk(h, [c, a + b, a * a + b * b - c * c, h + 2], 'm'); return { q: `Pak Ali ke sekolah dengan berjalan ${a} m ke barat lalu ${b} m ke selatan. Jika ada jalan pintas lurus, berapa meter jarak yang dihemat?`, m, e: `jalan pintas = √(${a}² + ${b}²) = ${c} m\nhemat = (${a} + ${b}) − ${c} = ${h} m`, f: { alas: a + ' m', tegak: b + ' m', miring: '?' } }; }
      ];
      const t = (lv === 'Sulit' && r() < .5) ? T[5]() : T[ri(r, 0, 4)]();
      return { q: t.q, o: t.m.o, a: t.m.a, e: t.e, fig: wrapFig(fig(t.f, { flip: r() < .5 })), hi: 'Gambar dulu segitiganya' };
    }
  };
  const MATERI = [
    { id: 'kenal', n: 'Kenali Sisi', d: 'alas, tegak, miring', k: ['miringHuruf', 'peran', 'terpanjang', 'definisi'] },
    { id: 'rumus', n: 'Rumus Pythagoras', d: 'a² + b² = c²', k: ['rumusBenar', 'ubahRumus', 'hip', 'kaki', 'tripel', 'cekSiku'] },
    { id: 'cerita', n: 'Soal Cerita', d: 'tangga, jalan, perahu', k: ['cerita'] }
  ];
  P.MATERI = MATERI; P.LEVELS = ['Mudah', 'Sedang', 'Sulit'];
  const KINDS = [].concat.apply([], MATERI.map(m => m.k));
  P.topicOf = kind => (MATERI.find(m => m.k.indexOf(kind) >= 0) || {}).n || 'Teorema Pythagoras';

  P.item = function (seed, kind, lv) {
    const r = mul(seed >>> 0); kind = KIND[kind] ? kind : pick(r, KINDS); lv = lvOf(r, lv);
    const d = KIND[kind](r, lv);
    return { lv, q: d.q, o: d.o, a: d.a, e: d.e, tp: 'Teorema Pythagoras', kind, seed, fig: d.fig || '', hi: d.hi || 'Soal Pythagoras', mat: (MATERI.find(m => m.k.indexOf(kind) >= 0) || {}).id };
  };
  /* kumpulan soal; jenis dibagi rata dalam materi terpilih; tidak ada soal kembar */
  P.batch = function (n, seed, opt) {
    opt = opt || {}; const r = mul((seed || 1) >>> 0);
    const ms = opt.materi && opt.materi !== 'all' ? MATERI.filter(m => m.id === opt.materi) : MATERI;
    const lvs = opt.lv && opt.lv !== 'Semua' ? [opt.lv] : null;
    const pool = []; // urutan bergilir antar materi dan jenis
    for (let i = 0; i < 12; i++) ms.forEach(m => pool.push(m.k[i % m.k.length]));
    const out = [], seen = {}; let guard = 0, i = 0;
    while (out.length < n && guard++ < n * 30) {
      const kind = pool[i++ % pool.length], lv = lvs ? lvs[0] : pick(r, ['Mudah', 'Sedang', 'Sedang', 'Sulit']);
      const it = P.item(Math.floor(r() * 4e9), kind, lv), key = it.q + '|' + it.o.join('|');
      if (seen[key]) continue; seen[key] = 1; out.push(it);
    }
    /* soal definisi terbatas jumlahnya: bila kurang dari n, isi dengan jenis lain */
    const FILL = { kenal: 'terpanjang', rumus: 'hip', cerita: 'cerita' };
    while (out.length < n && guard++ < n * 80) { const it = P.item(Math.floor(r() * 4e9), FILL[pick(r, ms).id], lvs ? lvs[0] : pick(r, ['Mudah', 'Sedang', 'Sulit'])); const key = it.q + '|' + it.o.join('|'); if (!seen[key]) { seen[key] = 1; out.push(it); } }
    return out;
  };
  window.PPPyth = P;
})();
