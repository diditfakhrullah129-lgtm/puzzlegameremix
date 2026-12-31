/* =========================================================
   PINDAI PUZZLE (Stasiun 2)
   - Guru mengunggah 1 foto acuan per puzzle (5 puzzle) di halaman Puzzle Stasiun.
   - Siswa memotret susunan puzzle di meja. Aplikasi membandingkan foto siswa dengan foto acuan (tanpa QR).
   - Jika cocok: ceklis puzzle terisi otomatis dan audio penjelasan tujuan puzzle diputar.
   - Foto acuan: rotasi/ref_puzzle/p0..p4 = {i: dataURL JPEG kecil, t: waktu}; kekerasan: rotasi/ref_puzzle/cfg = {adj: -0.2..0.2}; tiap foto membawa tol hasil penyetelan otomatis. Foto bawaan: img/puzzle_acuan/p1-p4.jpg
   Perbandingan memakai pola warna 32x32 dan pola tepi 64x64, tahan terhadap cahaya, geser, zoom ringan, dan putaran 90 derajat.
   Tidak mengubah ceklis manual untuk puzzle yang belum punya foto acuan.
   ========================================================= */
(function () {
  'use strict';
  const C = () => window.PPCloud;
  const REF = 'rotasi/ref_puzzle', LKR = 'pp_pzref_';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TOL0 = 0.5;
  let refs = {}, cfg = { adj: 0 }, loaded = false, loading = null;

  /* ---------------- audio penjelasan ---------------- */
  const AUDIO = [
    'Hebat, susunan Puzzle 1 sudah benar. Bingkai besar bersisi a tambah b diisi empat segitiga siku-siku dan satu persegi miring di tengah. Tujuan puzzle ini: kamu melihat sendiri bahwa luas persegi miring, yaitu c kuadrat, adalah sisa luas bingkai setelah dikurangi empat segitiga. Kalau dihitung, luas bingkai a kuadrat tambah dua a b tambah b kuadrat, dikurangi dua a b dari empat segitiga, tersisa a kuadrat tambah b kuadrat. Jadi c kuadrat sama dengan a kuadrat tambah b kuadrat. Inilah teorema Pythagoras.',
    'Bagus, Puzzle 2 sudah tersusun benar. Kamu mengisi bingkai yang sama dengan Puzzle 1, tetapi sekarang dengan persegi a kuadrat, persegi b kuadrat, dan empat segitiga yang sama. Karena bingkainya sama dan empat segitiganya sama, bagian sisanya pasti punya luas yang sama. Sisa di Puzzle 1 adalah c kuadrat, sisa di Puzzle 2 adalah a kuadrat tambah b kuadrat. Maka c kuadrat sama dengan a kuadrat tambah b kuadrat. Dua susunan berbeda membuktikan hal yang sama, jadi kesimpulannya meyakinkan.',
    'Mantap, Puzzle 3 sudah benar. Di sini persegi a kuadrat dan potongan persegi b kuadrat dipindahkan untuk menutup persegi besar di sisi miring, yaitu c kuadrat. Tujuannya: kamu membuktikan dengan tanganmu sendiri bahwa luas persegi di sisi miring sama dengan jumlah luas persegi di dua sisi lainnya. Jadi a kuadrat tambah b kuadrat sama dengan c kuadrat, dan kamu bisa menjelaskannya dengan pecahan puzzle yang kamu pegang.',
    'Keren, Puzzle 4 sudah benar. Puzzle ini melatih kamu mengenali sisi alas, sisi tegak, dan sisi miring. Sisi miring selalu berhadapan dengan sudut siku-siku dan selalu yang terpanjang. Mengenali sisi dengan tepat itu penting, karena kalau salah menaruh angka pada rumus, hasil hitunganmu ikut salah. Setelah itu kamu menyusun rumus c kuadrat sama dengan a kuadrat tambah b kuadrat, yang menjadi dasar semua soal Pythagoras.',
    'Luar biasa, Puzzle 5 sudah benar. Kamu baru saja menyusun rumus untuk mencari sisi miring, sisi tegak, dan sisi alas. Mencari sisi miring memakai penjumlahan, karena c kuadrat adalah gabungan a kuadrat dan b kuadrat. Mencari sisi tegak atau alas memakai pengurangan, karena kita mengambil salah satu bagian dari c kuadrat. Tujuannya agar kamu siap memakai rumus ini pada soal nyata, seperti panjang tangga, tinggi layang-layang, dan jarak diagonal.'
  ];

  /* ---------------- pembanding gambar ----------------
     Hanya bagian PUZZLE pada foto acuan yang dibandingkan (latar transparan, tepi, atau kertas putih diabaikan),
     sehingga meja atau lantai tempat siswa memotret tidak berpengaruh. */
  const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const N = 64, M = 32;
  function pixels(src, n) {                      // seluruh gambar dimuat utuh ke kotak n x n (sisa transparan); alpha dipertahankan
    const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height, sc = Math.min(1, 512 / Math.max(w, h));
    let cur = cnv(Math.max(2, Math.round(w * sc)), Math.max(2, Math.round(h * sc))); cur.getContext('2d').drawImage(src, 0, 0, cur.width, cur.height);
    while (cur.width > n * 2 || cur.height > n * 2) { const nx = cnv(Math.max(n, cur.width >> 1), Math.max(n, cur.height >> 1)), g = nx.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, nx.width, nx.height); cur = nx; }
    const o = cnv(n, n), g2 = o.getContext('2d'); g2.imageSmoothingQuality = 'high';
    const f = Math.min(n / cur.width, n / cur.height), dw = Math.max(1, Math.round(cur.width * f)), dh = Math.max(1, Math.round(cur.height * f)), ox = Math.floor((n - dw) / 2), oy = Math.floor((n - dh) / 2);
    g2.drawImage(cur, ox, oy, dw, dh);
    const d = g2.getImageData(0, 0, n, n).data; let cut = false;
    for (let y = oy + 1; y < oy + dh - 1 && !cut; y++) for (let x = ox + 1; x < ox + dw - 1; x++) if (d[(y * n + x) * 4 + 3] < 200) { cut = true; break; }
    return { d, cut };
  }
  const MASKD = (() => { const m = new Uint8Array(M * M), c0 = (M - 1) / 2; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) m[y * M + x] = Math.hypot(x - c0, y - c0) <= M * .5 * .98 ? 1 : 0; return m; })();
  const cdf = vals => { const a = Float32Array.from(vals).sort(); return v => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } let lo2 = lo, hi2 = a.length; while (lo2 < hi2) { const m = (lo2 + hi2) >> 1; if (a[m] <= v) lo2 = m + 1; else hi2 = m; } return a.length ? ((lo + lo2) / 2) / a.length : .5; }; };
  const zr = p => (p - .5) / .2887;               // peringkat (0..1) -> skala baku
  function rankZ(raw, sel) {                      // tiap kanal diganti peringkatnya di antara sel terpilih: kebal terang gelap, kontras, warna lampu
    const o = new Float32Array(raw.length);
    for (let c = 0; c < 3; c++) { const vals = []; for (let i = 0; i < M * M; i++) if (sel[i]) vals.push(raw[i * 3 + c]); const F = cdf(vals); for (let i = 0; i < M * M; i++) o[i * 3 + c] = zr(F(raw[i * 3 + c])); }
    return o;
  }
  function feat(src, opt) {
    opt = opt || {}; const P = pixels(src, N), d = P.d, al = new Float32Array(N * N), lum = new Float32Array(N * N);
    let mr = 0, mg = 0, mb = 0, mn = 0;
    for (let i = 0; i < N * N; i++) { al[i] = d[i * 4 + 3] / 255; if (al[i] > .5) { mr += d[i * 4]; mg += d[i * 4 + 1]; mb += d[i * 4 + 2]; mn++; } }
    if (mn) { mr /= mn; mg /= mn; mb /= mn; } else { mr = mg = mb = 128; }
    for (let i = 0; i < N * N; i++) { if (al[i] <= .5) { d[i * 4] = mr; d[i * 4 + 1] = mg; d[i * 4 + 2] = mb; } lum[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; }
    const raw = new Float32Array(M * M * 3), ok = new Uint8Array(M * M);
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
      let a = 0; for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const k = (y * 2 + dy) * N + x * 2 + dx; a += al[k]; for (let c = 0; c < 3; c++) raw[(y * M + x) * 3 + c] += d[k * 4 + c] / 4; }
      ok[y * M + x] = a / 4 >= .99 ? 1 : 0;
    }
    let mask = ok.slice();
    if (opt.ref) {
      if (!P.cut) for (let i = 0; i < M * M; i++) mask[i] = mask[i] && MASKD[i] ? 1 : 0;
      if (opt.pp) {                                  // kertas putih diabaikan: hanya sel yang berisi pecahan, garis, atau warna
        const ls = []; for (let i = 0; i < N * N; i++) if (al[i] > .5) ls.push(lum[i]); ls.sort((x, y) => x - y); const level = ls[Math.floor(ls.length * .8)] || 200;
        const ink = new Uint8Array(M * M);
        for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { let h = 0; for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const k = (y * 2 + dy) * N + x * 2 + dx, mx = Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]), mi = Math.min(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]); if (lum[k] < .82 * level || mx - mi > .06 * level) h = 1; } ink[y * M + x] = h; }
        const di = new Uint8Array(M * M); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { let h = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && xx >= 0 && yy < M && xx < M && ink[yy * M + xx]) h = 1; } di[y * M + x] = h; }
        for (let i = 0; i < M * M; i++) mask[i] = mask[i] && di[i] ? 1 : 0;
      }
      if (P.cut) for (let it = 0; it < (opt.er == null ? 3 : opt.er); it++) { const m2 = mask.slice(); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (mask[y * M + x]) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy < 0 || xx < 0 || yy >= M || xx >= M || !mask[yy * M + xx]) m2[y * M + x] = 0; } } mask = m2; }   // kikis sel dari tepi potongan
    }
    let nMask = 0; for (let i = 0; i < M * M; i++) nMask += mask[i];
    const col = rankZ(raw, opt.ref ? mask : ok);
    const gray = new Float32Array(N * N), bl = new Float32Array(N * N), ed = new Float32Array(N * N); for (let i = 0; i < N * N; i++) gray[i] = lum[i];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { let sm = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) sm += gray[(y + dy) * N + x + dx]; bl[y * N + x] = sm / 9; }
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) {
      const gx = bl[(y - 1) * N + x + 1] + 2 * bl[y * N + x + 1] + bl[(y + 1) * N + x + 1] - bl[(y - 1) * N + x - 1] - 2 * bl[y * N + x - 1] - bl[(y + 1) * N + x - 1];
      const gy = bl[(y + 1) * N + x - 1] + 2 * bl[(y + 1) * N + x] + bl[(y + 1) * N + x + 1] - bl[(y - 1) * N + x - 1] - 2 * bl[(y - 1) * N + x] - bl[(y - 1) * N + x + 1];
      ed[y * N + x] = Math.min(60, Math.sqrt(gx * gx + gy * gy));
    }
    const eb = new Float32Array(M * M); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) eb[y * M + x] = ed[(y * 2) * N + x * 2] + ed[(y * 2) * N + x * 2 + 1] + ed[(y * 2 + 1) * N + x * 2] + ed[(y * 2 + 1) * N + x * 2 + 1];
    return { col, ed: eb, raw, ok, okF: Float32Array.from(ok), mask, nMask };
  }
  const xform = (a, ch, ang, f) => {              // putar sebesar ang (radian) dan perbesar f kali, di sekitar pusat (interpolasi halus)
    if (!ang && f === 1) return a; const o = new Float32Array(a.length), c0 = (M - 1) / 2, cs = Math.cos(ang), sn = Math.sin(ang);
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
      const px = (x - c0) / f, py = (y - c0) / f, fx = c0 + px * cs + py * sn, fy = c0 - px * sn + py * cs, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      if (x0 < 0 || y0 < 0 || x0 >= M - 1 || y0 >= M - 1) continue;
      for (let c = 0; c < ch; c++) { const i00 = (y0 * M + x0) * ch + c; o[(y * M + x) * ch + c] = (a[i00] * (1 - tx) + a[i00 + ch] * tx) * (1 - ty) + (a[i00 + M * ch] * (1 - tx) + a[i00 + M * ch + ch] * tx) * ty; }
    }
    return o;
  };
  function ncc(A, B, ch, dx, dy, mask, nMask) {    // korelasi hanya pada sel puzzle acuan (mask)
    let sa = 0, sb = 0, n = 0;
    for (let y = 0; y < M; y++) { const yy = y - dy; if (yy < 0 || yy >= M) continue; for (let x = 0; x < M; x++) { const xx = x - dx; if (xx < 0 || xx >= M || !mask[y * M + x]) continue; for (let c = 0; c < ch; c++) { sa += A[(y * M + x) * ch + c]; sb += B[(yy * M + xx) * ch + c]; n++; } } }
    if (n < nMask * ch * .5) return -1; const ma = sa / n, mb = sb / n; let ab = 0, aa = 0, bb = 0;
    for (let y = 0; y < M; y++) { const yy = y - dy; if (yy < 0 || yy >= M) continue; for (let x = 0; x < M; x++) { const xx = x - dx; if (xx < 0 || xx >= M || !mask[y * M + x]) continue; for (let c = 0; c < ch; c++) { const p = A[(y * M + x) * ch + c] - ma, q = B[(yy * M + xx) * ch + c] - mb; ab += p * q; aa += p * p; bb += q * q; } } }
    return aa > 1e-6 && bb > 1e-6 ? ab / Math.sqrt(aa * bb) : 0;
  }
  const BLK_T = 0.5, FS0 = 0.12;                  // BLK_T: selisih blok dianggap berbeda; FS0: fraksi blok berbeda yang dianggap nol kemiripan (disetel per puzzle)
  const toScore = (o, fs) => Math.max(0, Math.min(1, o.g * (1 - o.frac / (fs || FS0))));
  function compare(fa, fb) {                      // fa = acuan, fb = foto siswa; hasil {g: kemiripan, frac: blok puzzle yang berbeda, deg}
    let best = -1, bp = null;
    const tryAng = (deg, zs, sx0, sy0, rng, st) => {
      const ang = deg * Math.PI / 180;
      for (const f of zs) {
        const c2 = xform(fb.col, 3, ang, f), e2 = xform(fb.ed, 1, ang, f);
        for (let dy = sy0 - rng; dy <= sy0 + rng; dy += st) for (let dx = sx0 - rng; dx <= sx0 + rng; dx += st) {
          if (Math.abs(dx) > 5 || Math.abs(dy) > 5) continue;
          const sc = .5 * ncc(fa.col, c2, 3, dx, dy, fa.mask, fa.nMask) + .5 * ncc(fa.ed, e2, 1, dx, dy, fa.mask, fa.nMask); if (sc > best) { best = sc; bp = { dx, dy, deg, f, e2 }; }
        }
      }
    };
    for (let deg = 0; deg < 360; deg += 15) tryAng(deg, [0.7, 0.8, 0.9, 1, 1.12, 1.25], 0, 0, 4, 2);        // kasar: sudut putar, ukuran, dan geser (foto boleh miring, lebih jauh atau dekat)
    { const b0 = bp.deg, f0 = bp.f, x0 = bp.dx, y0 = bp.dy; for (let d2 = -10; d2 <= 10; d2 += 2.5) tryAng((b0 + d2 + 360) % 360, [f0 * .94, f0, f0 * 1.06], x0, y0, 2, 1); }   // halus
    /* tahap 2: setelah sejajar, peringkat warna dihitung ulang HANYA pada sel puzzle, jadi lantai/meja tidak ikut */
    const ang = bp.deg * Math.PI / 180, rawT = xform(fb.raw, 3, ang, bp.f), okT = xform(fb.okF, 1, ang, bp.f), dx = bp.dx, dy = bp.dy;
    const sh = new Float32Array(M * M * 3), val = new Uint8Array(M * M), used = new Uint8Array(M * M); let nu = 0;
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const xx = x - dx, yy = y - dy; if (xx < 0 || yy < 0 || xx >= M || yy >= M || okT[yy * M + xx] < .99) continue; val[y * M + x] = 1; for (let c = 0; c < 3; c++) sh[(y * M + x) * 3 + c] = rawT[(yy * M + xx) * 3 + c]; if (fa.mask[y * M + x]) { used[y * M + x] = 1; nu++; } }
    if (nu < fa.nMask * .5) return { g: 0, frac: 1, deg: bp.deg };
    const A2 = new Float32Array(M * M * 3), B2 = new Float32Array(M * M * 3);
    for (let c = 0; c < 3; c++) {
      const va = [], vb = []; for (let i = 0; i < M * M; i++) if (used[i]) { va.push(fa.raw[i * 3 + c]); vb.push(sh[i * 3 + c]); } const Fa = cdf(va), Fb = cdf(vb);
      for (let i = 0; i < M * M; i++) { A2[i * 3 + c] = zr(Fa(fa.raw[i * 3 + c])); if (val[i]) B2[i * 3 + c] = zr(Fb(sh[i * 3 + c])); }
    }
    let g2 = 0; for (let c = 0; c < 3; c++) { let sa = 0, sb = 0, n = 0; for (let i = 0; i < M * M; i++) if (used[i]) { sa += A2[i * 3 + c]; sb += B2[i * 3 + c]; n++; } const ma = sa / n, mb = sb / n; let ab = 0, aa = 0, bb = 0; for (let i = 0; i < M * M; i++) if (used[i]) { const p = A2[i * 3 + c] - ma, q = B2[i * 3 + c] - mb; ab += p * q; aa += p * p; bb += q * q; } g2 += aa > 1e-6 && bb > 1e-6 ? ab / Math.sqrt(aa * bb) : 0; }
    g2 /= 3; const ge = ncc(fa.ed, bp.e2, 1, dx, dy, fa.mask, fa.nMask), g = Math.max(0, .5 * g2 + .5 * Math.max(0, ge));
    /* blok 4x4 sel: berapa persen blok puzzle yang jelas berbeda (toleransi geser 1 sel) */
    const BS = 4, nb = M / BS; let bad = 0, tot = 0;
    for (let by = 0; by < nb; by++) for (let bx = 0; bx < nb; bx++) {
      let cnt = 0; for (let y = by * BS; y < (by + 1) * BS; y++) for (let x = bx * BS; x < (bx + 1) * BS; x++) cnt += used[y * M + x];
      if (cnt < BS * BS * .5) continue; let bst = 9;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        let dc = 0, n = 0;
        for (let y = by * BS; y < (by + 1) * BS; y++) for (let x = bx * BS; x < (bx + 1) * BS; x++) { if (!used[y * M + x]) continue; const sx = x + ox, sy = y + oy; if (sx < 0 || sy < 0 || sx >= M || sy >= M || !val[sy * M + sx]) continue; n++; for (let c = 0; c < 3; c++) dc += Math.abs(A2[(y * M + x) * 3 + c] - B2[(sy * M + sx) * 3 + c]); }
        if (n >= cnt * .5) { const v = dc / n / 3; if (v < bst) bst = v; }
      }
      tot++; if (bst > BLK_T) bad++;
    }
    return { g, frac: tot ? bad / tot : 1, deg: bp.deg };
  }

  /* ---------------- data acuan ---------------- */
  /* Foto acuan bawaan P1-P4 (dari guru). P3 sudah tanpa latar (transparan). P4 = lembar kertas: kertas putih diabaikan (pp), batas lulus longgar ("minimal mirip"). */
  const DEF = [{ u: 'p1.jpg', tol: .5, fs: .2 }, { u: 'p2.jpg', tol: .55, fs: .15 }, { u: 'p3.webp', tol: .4, fs: .3 }, { u: 'p4.jpg', tol: .3, fs: .45, pp: 1 }];
  const defaults = () => { for (let i = 0; i < DEF.length; i++) if (!refs[i]) refs[i] = { i: 'img/puzzle_acuan/' + DEF[i].u, t: 1, d: 1, tol: DEF[i].tol, fs: DEF[i].fs, pp: DEF[i].pp || 0 }; };
  async function load(force) {
    if (loaded && !force) return refs; if (loading && !force) return loading;
    loading = (async () => {
      let v; try { v = await C().get(REF); } catch (e) { v = undefined; }
      if (v && typeof v === 'object') { refs = {}; for (let i = 0; i < 5; i++) { const r = v['p' + i]; if (r && typeof r.i === 'string' && r.i.indexOf('data:image') === 0) refs[i] = r; } if (v.cfg && isFinite(+v.cfg.adj) && Math.abs(+v.cfg.adj) <= .25) cfg.adj = +v.cfg.adj; loaded = true; try { localStorage.setItem(LKR + 'c', JSON.stringify({ refs, adj: cfg.adj })); } catch (e) { } }
      else { try { const l = JSON.parse(localStorage.getItem(LKR + 'c') || 'null'); if (l && l.refs && !loaded) { refs = l.refs; cfg.adj = +l.adj || 0; } } catch (e) { } if (v === null) loaded = true; }
      defaults(); loading = null; return refs;
    })();
    return loading;
  }
  const featCache = {};
  const imgOf = url => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
  const refFeat = async i => { const r = refs[i]; if (!r) return null; const key = r.t + '|' + (r.pp ? 1 : 0) + '|' + r.i.length; if (featCache[i] && featCache[i].t === key) return featCache[i].f; const f = feat(await imgOf(r.i), { ref: true, pp: !!r.pp }); featCache[i] = { t: key, f }; return f; };
  async function test(i, imgEl) { const fa = await refFeat(i); if (!fa) return null; const o = compare(fa, feat(imgEl)), s = toScore(o, refs[i].fs); return { s, ok: s >= tolOf(i), need: tolOf(i) }; }
  async function fileToSmall(file, max, q) {
    const url = URL.createObjectURL(file); try { const im = await imgOf(url); const sc = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); const c = cnv(Math.round(im.naturalWidth * sc), Math.round(im.naturalHeight * sc)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); } finally { URL.revokeObjectURL(url); }
  }


  /* ---------------- penyetelan otomatis per puzzle ----------------
     Dari foto acuan dibuat variasi BENAR (putar, gelap, bergeser, lampu kuning) dan variasi SALAH (potongan tertukar atau hilang).
     Batas lulus diletakkan di antara keduanya. Bila keduanya terlalu dekat, foto acuan ditandai "lemah". */
  function calibrate(im, pp) {
    const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, sc0 = Math.min(1, 320 / Math.max(w, h)), W = Math.round(w * sc0), H = Math.round(h * sc0);
    const base = cnv(W, H); base.getContext('2d').drawImage(im, 0, 0, W, H);
    const mean = (() => { const t = cnv(1, 1), g = t.getContext('2d'); g.drawImage(base, 0, 0, 1, 1); const m = g.getImageData(0, 0, 1, 1).data; return 'rgb(' + m[0] + ',' + m[1] + ',' + m[2] + ')'; })();
    const tf = o => { const c = cnv(W, H), g = c.getContext('2d'); g.fillStyle = '#8d867a'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2 + (o.dx || 0) * W, H / 2 + (o.dy || 0) * H); g.rotate((o.rot || 0) * Math.PI / 180); g.scale(o.sc || 1, o.sc || 1); g.drawImage(base, -W / 2, -H / 2); g.restore();
      if (o.br) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(' + o.br + ',' + o.br + ',' + o.br + ')'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
      if (o.warm) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(255,232,195)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
      if (o.noise) { const d = g.getImageData(0, 0, W, H); for (let i = 0; i < d.data.length; i += 4) { const n = (Math.random() - .5) * o.noise; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0); }
      return c; };
    const blank = r => { const c = tf({}), g = c.getContext('2d'); g.fillStyle = '#ecece4'; g.fillRect(r[0] * W, r[1] * H, r[2] * W, r[3] * H); return c; };
    const fa = feat(im, { ref: true, pp: !!pp }), raw = c => compare(fa, feat(c));
    const R = [tf({ rot: 12 }), tf({ rot: -12, dx: .02 }), tf({ br: 150, noise: 18 }), tf({ warm: 1, br: 210 }), tf({ dx: .03, dy: -.02, sc: .96 }), tf({ rot: 8, br: 170, noise: 20, dx: .02, sc: .97 })].map(raw);
    const Wr = [blank([.25, .25, .5, .5]), blank([.15, .55, .7, .3]), blank([.15, .15, .7, .3])].map(raw);    // pecahan hilang = jelas salah
    const fs = Math.max(FS0, Math.min(.5, Math.max.apply(0, R.map(o => o.frac)) * 2));
    const rMin = Math.min.apply(0, R.map(o => toScore(o, fs))), wMax = Math.max.apply(0, Wr.map(o => toScore(o, fs))), tol = Math.max(.25, Math.min(.75, rMin * .8)), gap = tol - wMax;
    return { tol: Math.round(tol * 100) / 100, fs: Math.round(fs * 1000) / 1000, r: Math.round(rMin * 100), w: Math.round(wMax * 100), q: gap > .15 ? 'baik' : gap > .03 ? 'cukup' : 'lemah' };
  }
  const tolOf = i => { const r = refs[i], b = r && +r.tol > 0 ? +r.tol : TOL0; return Math.max(.1, Math.min(.9, b + (cfg.adj || 0))); };

  /* ---------------- suara ---------------- */
  const speak = t => { try { if (window.PPA11y && PPA11y.speak) return PPA11y.speak(t); } catch (e) { } try { if (!('speechSynthesis' in window)) return false; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; u.rate = .95; const v = speechSynthesis.getVoices().find(x => /^id/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); return true; } catch (e) { return false; } };
  const stopSpeak = () => { try { if (window.PPA11y && PPA11y.stop) PPA11y.stop(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } };

  /* ---------------- gaya ---------------- */
  const st = document.createElement('style');
  st.textContent = `#pzsOv{position:fixed;inset:0;z-index:10010;background:rgba(20,10,4,.82);display:flex;align-items:center;justify-content:center;padding:10px;font-family:Nunito,sans-serif}
#pzsBox{width:min(96vw,460px);max-height:96vh;overflow:auto;border:5px solid #3b2314;border-radius:22px;background:linear-gradient(#fffaf0,#ffeec7);color:#3b2314;padding:12px 14px;text-align:center}
#pzsBox h3{margin:0 0 2px;font-size:1.1rem}#pzsBox p{margin:4px 0;font-weight:700;font-size:.88rem}
#pzsCam{position:relative;width:100%;aspect-ratio:1;background:#111;border-radius:14px;overflow:hidden;margin:8px 0}
#pzsCam video,#pzsCam img{width:100%;height:100%;object-fit:cover;display:block}
#pzsCam .fr{position:absolute;inset:7%;border:3px dashed #ffe27a;border-radius:10px;pointer-events:none;box-shadow:0 0 0 999px rgba(0,0,0,.28)}
#pzsBox .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:6px 0}
#pzsRes{border-radius:14px;padding:10px;margin:8px 0;font-weight:800}#pzsRes.ok{background:#c9efc2;border:3px solid #2e8b3a;color:#14532d}#pzsRes.no{background:#ffd9d4;border:3px solid #b3261e;color:#7a1410}
.pzs-bar{height:12px;border-radius:99px;background:#0002;overflow:hidden;margin:6px 0;position:relative}.pzs-bar i{display:block;height:100%;background:#2e8b3a}.pzs-bar b{position:absolute;top:-3px;bottom:-3px;width:3px;background:#3b2314}
#pzsTx{max-height:22vh;overflow:auto;text-align:left;background:#fff;border:2px solid #d8c49a;border-radius:10px;padding:8px;font-size:.82rem!important;font-weight:600!important}
.pzs-card{border:3px solid #3b2314;border-radius:16px;background:linear-gradient(#fffaf0,#ffeec7);padding:10px;margin:10px 0}
.pzs-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.pzs-s{border:2px solid #c9b58a;border-radius:12px;padding:6px;background:#fff;text-align:center;font-size:.8rem}.pzs-s img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;background:#eee;display:block;margin-bottom:4px}`;
  document.head.appendChild(st);

  /* ---------------- jendela pindai (siswa) ---------------- */
  let ov = null, stream = null;
  const closeScan = () => { try { stream && stream.getTracks().forEach(t => t.stop()); } catch (e) { } stream = null; stopSpeak(); if (ov) { ov.remove(); ov = null; } };
  /* meta: {i: nomor puzzle 0-4, judul, nama anggota, sudah: bool, onPass: fn(skor)} */
  async function scan(meta) {
    closeScan(); await load();
    const i = meta.i, r = refs[i]; if (!r) { try { PP.ui.toast('Foto acuan puzzle ini belum diunggah guru.'); } catch (e) { } return; }
    let ar = 1; try { const ri = await imgOf(r.i); ar = Math.max(.5, Math.min(2, ri.naturalWidth / ri.naturalHeight)); } catch (e) { }
    ov = document.createElement('div'); ov.id = 'pzsOv'; ov.setAttribute('role', 'dialog');
    ov.innerHTML = `<div id="pzsBox"><h3>📷 Pindai ${esc(meta.judul)}</h3><p>Untuk: <b>${esc(meta.nama || '')}</b></p>
      <p>Letakkan puzzle yang sudah disusun di meja yang terang. Pastikan seluruh puzzle masuk ke dalam bingkai kuning, difoto dari atas (boleh agak miring).</p>
      <div id="pzsCam" style="aspect-ratio:${ar};max-height:52vh;margin-left:auto;margin-right:auto"><div class="fr"></div></div><div id="pzsRes" hidden></div>
      <div class="row" id="pzsBt"></div><div class="row"><button class="btn" type="button" id="pzsX">Tutup</button></div></div>`;
    document.body.appendChild(ov);
    const box = ov.querySelector('#pzsCam'), bt = ov.querySelector('#pzsBt'), res = ov.querySelector('#pzsRes'); let vid = null, busy = false;
    ov.querySelector('#pzsX').onclick = closeScan;
    const file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*'; file.setAttribute('capture', 'environment'); file.style.display = 'none'; ov.appendChild(file);
    const showRes = (ok, s, note) => {
      const pc = Math.round(s * 100), need = Math.round(tolOf(i) * 100);
      res.hidden = false; res.className = ok ? 'ok' : 'no';
      res.innerHTML = (ok ? '✅ Susunan puzzle BENAR!' : '❌ Susunan belum sama dengan yang benar.') + `<div class="pzs-bar"><i style="width:${pc}%;${ok ? '' : 'background:#b3261e'}"></i><b style="left:${need}%"></b></div><small>Kemiripan ${pc}% (perlu ${need}% atau lebih)</small>` +
        (ok ? '' : '<br><small>Susun ulang puzzle dengan teliti bersama kelompok, periksa tiap pecahan, lalu pindai lagi. Pastikan cahaya cukup dan seluruh puzzle ada di bingkai.</small>') + (note ? '<br><small>' + esc(note) + '</small>' : '');
    };
    const pass = s => {
      try { meta.onPass && meta.onPass(s); } catch (e) { }
      bt.innerHTML = '<button class="btn" type="button" id="pzsRe">🔊 Putar lagi</button><button class="btn" type="button" id="pzsSt">⏹ Hentikan suara</button>';
      bt.querySelector('#pzsRe').onclick = () => speak(AUDIO[i]); bt.querySelector('#pzsSt').onclick = stopSpeak;
      const tx = document.createElement('p'); tx.id = 'pzsTx'; tx.textContent = AUDIO[i]; res.after(tx);
      if (!speak(AUDIO[i])) { const n = document.createElement('p'); n.innerHTML = '<small>Suara tidak tersedia di perangkat ini. Baca penjelasan tertulis di atas.</small>'; tx.after(n); }
    };
    const judge = async el => {
      if (busy) return; busy = true; bt.innerHTML = '<p>Memeriksa susunan…</p>';
      try { await new Promise(r2 => setTimeout(r2, 50)); const o = await test(i, el); if (!o) throw 0; let note = ''; if (!o.ok) { try { for (const j of Object.keys(refs).map(Number)) { if (j === i) continue; const fj = await refFeat(j); if (!fj) continue; const sj = toScore(compare(fj, feat(el)), refs[j].fs); if (sj >= tolOf(j) && sj > o.s + .1) { note = 'Foto ini lebih mirip susunan Puzzle ' + (j + 1) + '. Pastikan kamu memindai puzzle yang benar.'; break; } } } catch (e2) { } }
        showRes(o.ok, o.s, note); if (o.ok) pass(o.s); else retry(); }
      catch (e) { res.hidden = false; res.className = 'no'; res.textContent = 'Foto tidak bisa diperiksa. Coba ambil foto lagi.'; retry(); }
      busy = false;
    };
    const retry = () => { bt.innerHTML = ''; mkBtn(); };
    const shot = el => { const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight; let cw = w, ch = w / ar; if (ch > h) { ch = h; cw = h * ar; } const c = cnv(Math.round(Math.min(640, cw)), Math.round(Math.min(640, cw) / ar)); c.getContext('2d').drawImage(el, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, c.width, c.height); return c; };
    const mkBtn = async () => {
      res.hidden = res.hidden && true; box.querySelectorAll('img,video').forEach(x => x.remove()); stopSpeak();
      const old = ov && ov.querySelector('#pzsTx'); old && old.remove();
      bt.innerHTML = '';
      const canCam = navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
      if (canCam) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
          vid = document.createElement('video'); vid.setAttribute('playsinline', ''); vid.muted = true; vid.srcObject = stream; box.insertBefore(vid, box.firstChild); await vid.play();
          const b1 = document.createElement('button'); b1.className = 'btn green'; b1.type = 'button'; b1.textContent = '📸 Ambil foto & periksa';
          b1.onclick = () => { if (!vid.videoWidth) return; const c = shot(vid); try { stream.getTracks().forEach(t => t.stop()); } catch (e) { } stream = null; const im = document.createElement('img'); im.src = c.toDataURL('image/jpeg', .8); vid.remove(); box.insertBefore(im, box.firstChild); judge(c); };
          bt.appendChild(b1);
        } catch (e) { vid = null; }
      }
      const b2 = document.createElement('button'); b2.className = 'btn' + (vid ? '' : ' green'); b2.type = 'button'; b2.textContent = vid ? '🖼 Pakai kamera bawaan / galeri' : '📸 Buka kamera & ambil foto';
      b2.onclick = () => { file.value = ''; file.click(); }; bt.appendChild(b2);
    };
    file.onchange = async () => {
      const f = file.files && file.files[0]; if (!f) return;
      try { stream && stream.getTracks().forEach(t => t.stop()); } catch (e) { } stream = null;
      try { const url = await fileToSmall(f, 640, .85), im = await imgOf(url); box.querySelectorAll('img,video').forEach(x => x.remove()); im.style.cssText = ''; box.insertBefore(im, box.firstChild); judge(im); } catch (e) { res.hidden = false; res.className = 'no'; res.textContent = 'Foto tidak bisa dibuka. Coba lagi.'; }
    };
    if (meta.sudah) { res.hidden = false; res.className = 'ok'; res.textContent = '✅ Puzzle ini sudah dinyatakan benar. Kamu boleh memindai lagi atau mendengarkan penjelasan.'; const b0 = document.createElement('button'); b0.className = 'btn'; b0.type = 'button'; b0.textContent = '🔊 Dengarkan penjelasan'; b0.onclick = () => speak(AUDIO[i]); res.after(b0); }
    mkBtn();
  }

  /* ---------------- kartu guru ---------------- */
  const TITLES = ['Puzzle 1 · Bukti Bingkai I', 'Puzzle 2 · Bukti Bingkai II', 'Puzzle 3 · Persegi pada Sisi', 'Puzzle 4 · Kenali Sisi dan Teorema', 'Puzzle 5 · Rumus Mencari Sisi'];
  const persist = () => { try { localStorage.setItem(LKR + 'c', JSON.stringify({ refs: Object.keys(refs).reduce((o, k) => { if (!refs[k].d) o[k] = refs[k]; return o; }, {}), adj: cfg.adj })); } catch (x) { } };
  let card = null;
  function guruCard() {
    if (card) return card;
    card = document.createElement('div'); card.className = 'rt-card pzs-card'; card.id = 'pzsGuru';
    card.addEventListener('click', e => {
      const b = e.target.closest('[data-pzs]'); if (!b) return; const a = b.dataset.pzs, i = +b.dataset.i;
      if (a === 'up') card.querySelector('[data-pzsf="' + i + '"]').click();
      if (a === 'del') { delete refs[i]; delete featCache[i]; C().del(REF + '/p' + i); defaults(); persist(); draw('Foto acuan dihapus' + (i < DEF.length ? ' (kembali ke foto bawaan).' : '.')); }
      if (a === 'say') speak(AUDIO[i]);
      if (a === 'tes') card.querySelector('[data-pzst="' + i + '"]').click();
    });
    card.addEventListener('change', async e => {
      const t = e.target; if (t.dataset.pzsf !== undefined) {
        const i = +t.dataset.pzsf, f = t.files && t.files[0]; if (!f) return; setMsg('Memproses dan menyetel foto…');
        try {
          const url = await fileToSmall(f, 560, .72), im = await imgOf(url); await new Promise(r => setTimeout(r, 30));
          const cal = calibrate(im, refs[i] && refs[i].pp), rec = { i: url, t: Date.now(), tol: cal.tol, fs: cal.fs, pp: refs[i] && refs[i].pp ? 1 : 0, cal: { r: cal.r, w: cal.w, q: cal.q } }; refs[i] = rec; delete featCache[i]; persist();
          let ok = false; try { await C().put(REF + '/p' + i, rec); const back = await C().get(REF + '/p' + i); ok = !!(back && back.i === url) && C().online(); } catch (x) { }
          draw((ok ? 'Foto acuan tersimpan di server. ' : 'Foto hanya tersimpan di perangkat ini (belum masuk server). Periksa koneksi atau aturan database, lalu unggah lagi. ') + (cal.q === 'lemah' ? 'Peringatan: foto ini kurang tegas, susunan benar dan salah sulit dibedakan. Coba foto dari atas dengan cahaya merata.' : 'Kualitas acuan: ' + cal.q + '.'));
        } catch (x) { setMsg('Foto tidak bisa dibaca. Coba foto lain.'); }
      }
      if (t.dataset.pzst !== undefined) {
        const i = +t.dataset.pzst, f = t.files && t.files[0]; if (!f) return; setMsg('Menguji…'); await new Promise(r => setTimeout(r, 30));
        try { const url = await fileToSmall(f, 640, .85), im = await imgOf(url), o = await test(i, im); if (!o) return setMsg('Unggah foto acuan dulu.'); setMsg((o.ok ? '✅ LULUS' : '❌ TIDAK LULUS') + ' · kemiripan ' + Math.round(o.s * 100) + '% (batas ' + Math.round(o.need * 100) + '%). Uji juga foto susunan yang salah untuk memastikan batasnya pas.'); } catch (x) { setMsg('Foto uji tidak bisa dibaca.'); }
      }
      if (t.id === 'pzsTol') { cfg.adj = Math.max(-.2, Math.min(.2, +t.value / 100)); try { C().put(REF + '/cfg', { adj: cfg.adj }); } catch (x) { } persist(); const l = card.querySelector('#pzsTolV'); if (l) l.textContent = lab(t.value); setMsg('Kekerasan pemeriksaan disimpan.'); }
    });
    card.addEventListener('input', e => { if (e.target.id === 'pzsTol') { const l = card.querySelector('#pzsTolV'); if (l) l.textContent = lab(e.target.value); } });
    return card;
  }
  const lab = v => (+v > 0 ? 'lebih ketat +' + v : +v < 0 ? 'lebih longgar ' + v : 'standar');
  const setMsg = t => { const m = card && card.querySelector('#pzsMsg'); if (m) m.textContent = t; };
  function draw(msg) {
    if (!card) return;
    const adj = Math.round((cfg.adj || 0) * 100);
    card.innerHTML = `<b>📸 Foto acuan puzzle (khusus guru)</b><p class="rt-note" style="margin:4px 0 8px">Foto susunan puzzle yang BENAR, dari atas. Siswa memindai susunan mereka dan aplikasi mencocokkannya dengan foto ini. Huruf yang terbalik tidak masalah, yang dinilai susunan dan letak pecahannya. Puzzle yang belum punya foto acuan memakai ceklis biasa.</p>
      <div class="pzs-g">${TITLES.map((t, i) => { const r = refs[i]; return `<div class="pzs-s">${r ? `<img src="${r.i}" alt="Acuan ${esc(t)}">` : '<div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;background:#f3ead3;border-radius:8px;margin-bottom:4px">Belum ada foto</div>'}<b>${esc(t)}</b>
        <div class="small" style="margin:2px 0">${r ? (r.d ? 'Foto bawaan aplikasi' : 'Foto unggahan guru') + (r.cal ? ' · kualitas ' + esc(r.cal.q) : '') : 'Ceklis manual'}</div>
        <div class="rt-row" style="justify-content:center;margin-top:4px"><button class="btn sm" type="button" data-pzs="up" data-i="${i}">${r && !r.d ? 'Ganti' : 'Unggah'}</button>${r ? `<button class="btn sm" type="button" data-pzs="tes" data-i="${i}">Uji</button><button class="btn sm" type="button" data-pzs="say" data-i="${i}">🔊</button>` : ''}${r && !r.d ? `<button class="btn sm red" type="button" data-pzs="del" data-i="${i}">Hapus</button>` : ''}</div>
        <input type="file" accept="image/*" data-pzsf="${i}" hidden>${r ? `<input type="file" accept="image/*" data-pzst="${i}" hidden>` : ''}</div>`; }).join('')}</div>
      <label class="small" style="display:block;margin-top:8px"><b>Kekerasan pemeriksaan: <span id="pzsTolV">${lab(adj)}</span></b><input type="range" id="pzsTol" min="-20" max="20" step="1" value="${adj}" style="width:100%"></label>
      <p class="small" style="margin:6px 0 0"><b>Cara menguji:</b> tekan Uji, pilih foto susunan benar (harus lulus) lalu foto susunan salah (harus tidak lulus). Batas lulus tiap puzzle disetel otomatis saat foto diunggah. Geser penggeser hanya bila perlu.</p><p class="small" id="pzsMsg" style="margin:6px 0 0;font-weight:800">${esc(msg || '')}</p>`;
  }
  async function mountGuru(slot) {
    if (!slot) return; const c = guruCard(); if (c.parentNode !== slot) { slot.innerHTML = ''; slot.appendChild(c); }
    if (!c.dataset.ready) { c.dataset.ready = '1'; draw('Memuat…'); await load(true); draw(''); }
  }

  window.PPPzScan = { load, has: i => !!refs[i], scan, mountGuru, AUDIO, _t: { toScore, feat, compare, test, cfg, calibrate, tolOf, refs: () => refs, setRef: (i, url, tol, fs, pp) => { refs[i] = { i: url, t: Date.now(), tol: tol || .5, fs: fs || FS0, pp: pp ? 1 : 0 }; delete featCache[i]; } } };
  setTimeout(() => { try { load(); } catch (e) { } }, 2500);
})();
