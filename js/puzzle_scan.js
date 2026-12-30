/* =========================================================
   PINDAI PUZZLE (Stasiun 2)
   - Guru mengunggah 1 foto acuan per puzzle (5 puzzle) di halaman Puzzle Stasiun.
   - Siswa memotret susunan puzzle di meja. Aplikasi membandingkan foto siswa dengan foto acuan (tanpa QR).
   - Jika cocok: ceklis puzzle terisi otomatis dan audio penjelasan tujuan puzzle diputar.
   - Foto acuan: rotasi/ref_puzzle/p0..p4 = {i: dataURL JPEG kecil, t: waktu}; batas kemiripan: rotasi/ref_puzzle/cfg = {tol: 0.3-0.9}
   Perbandingan memakai pola warna 32x32 dan pola tepi 64x64, tahan terhadap cahaya, geser, zoom ringan, dan putaran 90 derajat.
   Tidak mengubah ceklis manual untuk puzzle yang belum punya foto acuan.
   ========================================================= */
(function () {
  'use strict';
  const C = () => window.PPCloud;
  const REF = 'rotasi/ref_puzzle', LKR = 'pp_pzref_';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TOL0 = 0.5;
  let refs = {}, cfg = { tol: TOL0 }, loaded = false, loading = null;

  /* ---------------- audio penjelasan ---------------- */
  const AUDIO = [
    'Hebat, susunan Puzzle 1 sudah benar. Bingkai besar bersisi a tambah b diisi empat segitiga siku-siku dan satu persegi miring di tengah. Tujuan puzzle ini: kamu melihat sendiri bahwa luas persegi miring, yaitu c kuadrat, adalah sisa luas bingkai setelah dikurangi empat segitiga. Kalau dihitung, luas bingkai a kuadrat tambah dua a b tambah b kuadrat, dikurangi dua a b dari empat segitiga, tersisa a kuadrat tambah b kuadrat. Jadi c kuadrat sama dengan a kuadrat tambah b kuadrat. Inilah teorema Pythagoras.',
    'Bagus, Puzzle 2 sudah tersusun benar. Kamu mengisi bingkai yang sama dengan Puzzle 1, tetapi sekarang dengan persegi a kuadrat, persegi b kuadrat, dan empat segitiga yang sama. Karena bingkainya sama dan empat segitiganya sama, bagian sisanya pasti punya luas yang sama. Sisa di Puzzle 1 adalah c kuadrat, sisa di Puzzle 2 adalah a kuadrat tambah b kuadrat. Maka c kuadrat sama dengan a kuadrat tambah b kuadrat. Dua susunan berbeda membuktikan hal yang sama, jadi kesimpulannya meyakinkan.',
    'Mantap, Puzzle 3 sudah benar. Di sini persegi a kuadrat dan potongan persegi b kuadrat dipindahkan untuk menutup persegi besar di sisi miring, yaitu c kuadrat. Tujuannya: kamu membuktikan dengan tanganmu sendiri bahwa luas persegi di sisi miring sama dengan jumlah luas persegi di dua sisi lainnya. Jadi a kuadrat tambah b kuadrat sama dengan c kuadrat, dan kamu bisa menjelaskannya dengan pecahan puzzle yang kamu pegang.',
    'Keren, Puzzle 4 sudah benar. Puzzle ini melatih kamu mengenali sisi alas, sisi tegak, dan sisi miring. Sisi miring selalu berhadapan dengan sudut siku-siku dan selalu yang terpanjang. Mengenali sisi dengan tepat itu penting, karena kalau salah menaruh angka pada rumus, hasil hitunganmu ikut salah. Setelah itu kamu menyusun rumus c kuadrat sama dengan a kuadrat tambah b kuadrat, yang menjadi dasar semua soal Pythagoras.',
    'Luar biasa, Puzzle 5 sudah benar. Kamu baru saja menyusun rumus untuk mencari sisi miring, sisi tegak, dan sisi alas. Mencari sisi miring memakai penjumlahan, karena c kuadrat adalah gabungan a kuadrat dan b kuadrat. Mencari sisi tegak atau alas memakai pengurangan, karena kita mengambil salah satu bagian dari c kuadrat. Tujuannya agar kamu siap memakai rumus ini pada soal nyata, seperti panjang tangga, tinggi layang-layang, dan jarak diagonal.'
  ];

  /* ---------------- pembanding gambar ---------------- */
  const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function square(src, n) {                      // potong tengah jadi persegi, kecilkan bertahap supaya halus
    const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height, s = Math.min(w, h);
    let cur = cnv(Math.min(s, 256), Math.min(s, 256)), x = cur.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, cur.width, cur.height);
    while (cur.width > n * 2) { const nx = cnv(Math.max(n, cur.width >> 1), Math.max(n, cur.width >> 1)), g = nx.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, nx.width, nx.height); cur = nx; }
    const o = cnv(n, n), g2 = o.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(cur, 0, 0, n, n);
    return g2.getImageData(0, 0, n, n).data;
  }
  const N = 64, M = 32;
  function feat(src) {
    const d = square(src, N), gray = new Float32Array(N * N), col = new Float32Array(M * M * 3);
    for (let i = 0; i < N * N; i++) gray[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) for (let c = 0; c < 3; c++) {
      let s = 0; for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) s += d[((y * 2 + dy) * N + x * 2 + dx) * 4 + c]; col[(y * M + x) * 3 + c] = s / 4;
    }
    const z = (a, step) => { const n = a.length; let m = 0; for (let i = 0; i < n; i++) m += a[i]; m /= n; let v = 0; for (let i = 0; i < n; i++) v += (a[i] - m) * (a[i] - m); const sd = Math.sqrt(v / n) || 1; for (let i = 0; i < n; i++) a[i] = (a[i] - m) / sd; return a; };
    for (let c = 0; c < 3; c++) { const ch = new Float32Array(M * M); for (let i = 0; i < M * M; i++) ch[i] = col[i * 3 + c]; z(ch); for (let i = 0; i < M * M; i++) col[i * 3 + c] = ch[i]; }
    const bl = new Float32Array(N * N);      // blur 3x3 lalu sobel
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += gray[(y + dy) * N + x + dx]; bl[y * N + x] = s / 9; }
    const ed = new Float32Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) {
      const gx = bl[(y - 1) * N + x + 1] + 2 * bl[y * N + x + 1] + bl[(y + 1) * N + x + 1] - bl[(y - 1) * N + x - 1] - 2 * bl[y * N + x - 1] - bl[(y + 1) * N + x - 1];
      const gy = bl[(y + 1) * N + x - 1] + 2 * bl[(y + 1) * N + x] + bl[(y + 1) * N + x + 1] - bl[(y - 1) * N + x - 1] - 2 * bl[(y - 1) * N + x] - bl[(y - 1) * N + x + 1];
      ed[y * N + x] = Math.min(60, Math.sqrt(gx * gx + gy * gy));
    }
    const eb = new Float32Array(M * M);      // peta tepi 32x32 (jumlah tiap blok 2x2) supaya tidak terlalu sensitif geseran kecil
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) eb[y * M + x] = ed[(y * 2) * N + x * 2] + ed[(y * 2) * N + x * 2 + 1] + ed[(y * 2 + 1) * N + x * 2] + ed[(y * 2 + 1) * N + x * 2 + 1];
    let me = 0; for (let i = 0; i < eb.length; i++) me += eb[i]; me = me / eb.length || 1; for (let i = 0; i < eb.length; i++) eb[i] /= me;
    return { col, ed: eb };
  }
  const rot90 = (a, ch) => { const o = new Float32Array(a.length); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) for (let c = 0; c < ch; c++) o[(x * M + (M - 1 - y)) * ch + c] = a[(y * M + x) * ch + c]; return o; };
  const zoomA = (a, ch, f) => { if (f === 1) return a; const o = new Float32Array(a.length), c0 = (M - 1) / 2; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const sx = Math.max(0, Math.min(M - 1, Math.round(c0 + (x - c0) / f))), sy = Math.max(0, Math.min(M - 1, Math.round(c0 + (y - c0) / f))); for (let c = 0; c < ch; c++) o[(y * M + x) * ch + c] = a[(sy * M + sx) * ch + c]; } return o; };
  function ncc(A, B, ch, dx, dy) {
    let sa = 0, sb = 0, n = 0; const x0 = Math.max(0, dx), x1 = Math.min(M, M + dx), y0 = Math.max(0, dy), y1 = Math.min(M, M + dy);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) for (let c = 0; c < ch; c++) { sa += A[(y * M + x) * ch + c]; sb += B[((y - dy) * M + x - dx) * ch + c]; n++; }
    if (n < M * M * ch * .5) return -1; const ma = sa / n, mb = sb / n; let ab = 0, aa = 0, bb = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) for (let c = 0; c < ch; c++) { const p = A[(y * M + x) * ch + c] - ma, q = B[((y - dy) * M + x - dx) * ch + c] - mb; ab += p * q; aa += p * p; bb += q * q; }
    return aa > 1e-6 && bb > 1e-6 ? ab / Math.sqrt(aa * bb) : 0;
  }
  /* Bagian kecil gambar yang berbeda sendiri (pecahan tertukar, terputar, atau hilang) hanya mengubah sedikit blok.
     Karena itu dipakai rata-rata 8 blok yang paling berbeda (dari 64), bukan rata-rata seluruh gambar, supaya kesalahan kecil tetap terdeteksi. */
  function blockDev(A, c2, dx, dy) {
    const BS = 4, nb = M / BS, arr = [];
    for (let by = 0; by < nb; by++) for (let bx = 0; bx < nb; bx++) {
      let dc = 0, n = 0;
      for (let y = by * BS; y < (by + 1) * BS; y++) for (let x = bx * BS; x < (bx + 1) * BS; x++) {
        const sx = x - dx, sy = y - dy; if (sx < 0 || sy < 0 || sx >= M || sy >= M) continue; n++;
        for (let c = 0; c < 3; c++) dc += Math.abs(A.col[(y * M + x) * 3 + c] - c2[(sy * M + sx) * 3 + c]);
      }
      if (n >= BS * BS * .5) arr.push(dc / n / 3);
    }
    arr.sort((x, y) => y - x); if (!arr.length) return 9; const k = Math.min(arr.length, 8); let t = 0; for (let i = 0; i < k; i++) t += arr[i]; return t / k;
  }
  function compare(fa, fb, dbg) {                 // fa = acuan, fb = foto siswa; hasil 0..1
    let best = -1, bp = null, cB = fb.col, eB = fb.ed;
    for (let r = 0; r < 4; r++) {
      for (const f of [0.9, 1, 1.1]) {
        const c2 = zoomA(cB, 3, f), e2 = zoomA(eB, 1, f);
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const sc = .5 * ncc(fa.col, c2, 3, dx, dy) + .5 * ncc(fa.ed, e2, 1, dx, dy); if (sc > best) { best = sc; bp = { c2, dx, dy }; }
        }
      }
      cB = rot90(cB, 3); eB = rot90(eB, 1);
    }
    const g = Math.max(0, best), p90 = bp ? blockDev(fa, bp.c2, bp.dx, bp.dy) : 9, q = Math.max(0, Math.min(1, (1.2 - p90) / .8));
    const sc = Math.max(0, Math.min(1, g * q));
    return dbg ? { g, p90, sc } : sc;
  }

  /* ---------------- data acuan ---------------- */
  async function load(force) {
    if (loaded && !force) return refs; if (loading && !force) return loading;
    loading = (async () => {
      let v; try { v = await C().get(REF); } catch (e) { v = undefined; }
      if (v && typeof v === 'object') { refs = {}; for (let i = 0; i < 5; i++) { const r = v['p' + i]; if (r && typeof r.i === 'string' && r.i.indexOf('data:image') === 0) refs[i] = r; } if (v.cfg && +v.cfg.tol >= .3 && +v.cfg.tol <= .9) cfg.tol = +v.cfg.tol; loaded = true; try { localStorage.setItem(LKR + 'c', JSON.stringify({ refs, tol: cfg.tol })); } catch (e) { } }
      else if (v === undefined || v === null) { try { const l = JSON.parse(localStorage.getItem(LKR + 'c') || 'null'); if (l && l.refs && !loaded) { refs = l.refs; cfg.tol = +l.tol || TOL0; } } catch (e) { } if (v === null) { loaded = true; if (!Object.keys(refs).length) refs = {}; } }
      loading = null; return refs;
    })();
    return loading;
  }
  const featCache = {};
  const imgOf = url => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
  const refFeat = async i => { const r = refs[i]; if (!r) return null; if (featCache[i] && featCache[i].t === r.t) return featCache[i].f; const f = feat(await imgOf(r.i)); featCache[i] = { t: r.t, f }; return f; };
  async function test(i, imgEl) { const fa = await refFeat(i); if (!fa) return null; const s = compare(fa, feat(imgEl)); return { s, ok: s >= cfg.tol }; }
  async function fileToSmall(file, max, q) {
    const url = URL.createObjectURL(file); try { const im = await imgOf(url); const sc = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); const c = cnv(Math.round(im.naturalWidth * sc), Math.round(im.naturalHeight * sc)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); } finally { URL.revokeObjectURL(url); }
  }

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
    ov = document.createElement('div'); ov.id = 'pzsOv'; ov.setAttribute('role', 'dialog');
    ov.innerHTML = `<div id="pzsBox"><h3>📷 Pindai ${esc(meta.judul)}</h3><p>Untuk: <b>${esc(meta.nama || '')}</b></p>
      <p>Letakkan puzzle yang sudah disusun di meja yang terang. Pastikan seluruh puzzle masuk ke dalam bingkai kuning, difoto dari atas.</p>
      <div id="pzsCam"><div class="fr"></div></div><div id="pzsRes" hidden></div>
      <div class="row" id="pzsBt"></div><div class="row"><button class="btn" type="button" id="pzsX">Tutup</button></div></div>`;
    document.body.appendChild(ov);
    const box = ov.querySelector('#pzsCam'), bt = ov.querySelector('#pzsBt'), res = ov.querySelector('#pzsRes'); let vid = null, busy = false;
    ov.querySelector('#pzsX').onclick = closeScan;
    const file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*'; file.setAttribute('capture', 'environment'); file.style.display = 'none'; ov.appendChild(file);
    const showRes = (ok, s, note) => {
      const pc = Math.round(s * 100), need = Math.round(cfg.tol * 100);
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
      try { await new Promise(r2 => setTimeout(r2, 50)); const o = await test(i, el); if (!o) throw 0; showRes(o.ok, o.s); if (o.ok) pass(o.s); else retry(); }
      catch (e) { res.hidden = false; res.className = 'no'; res.textContent = 'Foto tidak bisa diperiksa. Coba ambil foto lagi.'; retry(); }
      busy = false;
    };
    const retry = () => { bt.innerHTML = ''; mkBtn(); };
    const shot = el => { const c = cnv(480, 480), w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight, s = Math.min(w, h); c.getContext('2d').drawImage(el, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 480, 480); return c; };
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
  let card = null;
  const TITLES = ['Puzzle 1 · Bukti Bingkai I', 'Puzzle 2 · Bukti Bingkai II', 'Puzzle 3 · Persegi pada Sisi', 'Puzzle 4 · Kenali Sisi dan Teorema', 'Puzzle 5 · Rumus Mencari Sisi'];
  function guruCard() {
    if (card) return card;
    card = document.createElement('div'); card.className = 'rt-card pzs-card'; card.id = 'pzsGuru';
    card.addEventListener('click', e => {
      const b = e.target.closest('[data-pzs]'); if (!b) return; const a = b.dataset.pzs, i = +b.dataset.i;
      if (a === 'up') card.querySelector('[data-pzsf="' + i + '"]').click();
      if (a === 'del') { PP.ui.modal && 0; delete refs[i]; delete featCache[i]; C().del(REF + '/p' + i); try { localStorage.setItem(LKR + 'c', JSON.stringify({ refs, tol: cfg.tol })); } catch (x) { } draw(); }
      if (a === 'say') speak(AUDIO[i]);
      if (a === 'tes') card.querySelector('[data-pzst="' + i + '"]').click();
    });
    card.addEventListener('change', async e => {
      const t = e.target; if (t.dataset.pzsf !== undefined) {
        const i = +t.dataset.pzsf, f = t.files && t.files[0]; if (!f) return; setMsg('Memproses foto…');
        try {
          const url = await fileToSmall(f, 560, .72), rec = { i: url, t: Date.now() }; refs[i] = rec; delete featCache[i];
          try { localStorage.setItem(LKR + 'c', JSON.stringify({ refs, tol: cfg.tol })); } catch (x) { }
          let ok = false; try { await C().put(REF + '/p' + i, rec); const back = await C().get(REF + '/p' + i); ok = !!(back && back.i === url) && C().online(); } catch (x) { }
          draw(ok ? 'Foto acuan tersimpan di server. Siswa bisa memindai puzzle ini.' : 'Foto hanya tersimpan di perangkat ini (belum masuk server). Periksa koneksi atau aturan database, lalu unggah lagi.');
        } catch (x) { setMsg('Foto tidak bisa dibaca. Coba foto lain.'); }
      }
      if (t.dataset.pzst !== undefined) {
        const i = +t.dataset.pzst, f = t.files && t.files[0]; if (!f) return; setMsg('Menguji…');
        try { const url = await fileToSmall(f, 640, .85), im = await imgOf(url), o = await test(i, im); if (!o) return setMsg('Unggah foto acuan dulu.'); setMsg((o.ok ? '✅ LULUS' : '❌ TIDAK LULUS') + ' · kemiripan ' + Math.round(o.s * 100) + '% (batas ' + Math.round(cfg.tol * 100) + '%). Uji juga foto susunan yang salah untuk memastikan batasnya pas.'); } catch (x) { setMsg('Foto uji tidak bisa dibaca.'); }
      }
      if (t.id === 'pzsTol') { cfg.tol = Math.max(.3, Math.min(.9, +t.value / 100)); try { C().put(REF + '/cfg', { tol: cfg.tol }); localStorage.setItem(LKR + 'c', JSON.stringify({ refs, tol: cfg.tol })); } catch (x) { } const l = card.querySelector('#pzsTolV'); if (l) l.textContent = t.value + '%'; setMsg('Batas kemiripan disimpan: ' + t.value + '%'); }
    });
    card.addEventListener('input', e => { if (e.target.id === 'pzsTol') { const l = card.querySelector('#pzsTolV'); if (l) l.textContent = e.target.value + '%'; } });
    return card;
  }
  const setMsg = t => { const m = card && card.querySelector('#pzsMsg'); if (m) m.textContent = t; };
  function draw(msg) {
    if (!card) return;
    const tol = Math.round(cfg.tol * 100);
    card.innerHTML = `<b>📸 Foto acuan puzzle (khusus guru)</b><p class="rt-note" style="margin:4px 0 8px">Unggah foto susunan puzzle yang BENAR, difoto dari atas dalam bingkai persegi. Siswa akan memindai susunan mereka dan aplikasi mencocokkannya dengan foto ini. Puzzle yang belum punya foto acuan tetap memakai ceklis biasa.</p>
      <div class="pzs-g">${TITLES.map((t, i) => `<div class="pzs-s">${refs[i] ? `<img src="${refs[i].i}" alt="Acuan ${esc(t)}">` : '<div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;background:#f3ead3;border-radius:8px;margin-bottom:4px">Belum ada foto</div>'}<b>${esc(t)}</b>
        <div class="rt-row" style="justify-content:center;margin-top:4px"><button class="btn sm" type="button" data-pzs="up" data-i="${i}">${refs[i] ? 'Ganti' : 'Unggah'}</button>${refs[i] ? `<button class="btn sm" type="button" data-pzs="tes" data-i="${i}">Uji</button><button class="btn sm" type="button" data-pzs="say" data-i="${i}">🔊</button><button class="btn sm red" type="button" data-pzs="del" data-i="${i}">Hapus</button>` : ''}</div>
        <input type="file" accept="image/*" data-pzsf="${i}" hidden>${refs[i] ? `<input type="file" accept="image/*" data-pzst="${i}" hidden>` : ''}</div>`).join('')}</div>
      <label class="small" style="display:block;margin-top:8px"><b>Batas kemiripan: <span id="pzsTolV">${tol}%</span></b> (makin tinggi makin ketat)<input type="range" id="pzsTol" min="30" max="90" step="1" value="${tol}" style="width:100%"></label>
      <p class="small" style="margin:6px 0 0"><b>Cara menyetel:</b> tekan Uji, pilih foto susunan benar (harus lulus) lalu foto susunan salah (harus tidak lulus). Geser batas bila perlu.</p><p class="small" id="pzsMsg" style="margin:6px 0 0;font-weight:800">${esc(msg || '')}</p>`;
  }
  async function mountGuru(slot) {
    if (!slot) return; const c = guruCard(); if (c.parentNode !== slot) { slot.innerHTML = ''; slot.appendChild(c); }
    if (!c.dataset.ready) { c.dataset.ready = '1'; draw('Memuat…'); await load(true); draw(''); }
  }

  window.PPPzScan = { load, has: i => !!refs[i], scan, mountGuru, AUDIO, _t: { feat, compare, test, cfg, refs: () => refs, setRef: (i, url) => { refs[i] = { i: url, t: Date.now() }; delete featCache[i]; } } };
  setTimeout(() => { try { load(); } catch (e) { } }, 2500);
})();
