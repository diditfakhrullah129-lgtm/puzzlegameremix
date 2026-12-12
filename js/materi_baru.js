/* =========================================================
   MATERI BARU — file tambahan (tidak menimpa file lain)
   - Tab materi jadi ubin berwarna + ikon (Cerita 3 dihapus)
   - Cerita 1 = seluruh materi ajar (14 langkah), Cerita 2 = 3 langkah sejarah
   - Gambar bangun datar bergaya 3D + animasi (SVG)
   - Halaman 3 (Konsep) dan 5 (Penerapan) disusun ulang agar pas satu layar
   Dimuat SETELAH materi.js, cerita.js, bookfig.js.
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.CERITA || !PP.materiParts || !PP.screens || !PP.screens.materi) return;

  /* ---------- urutan tab: Cerita 3 dihapus ---------- */
  PP.MATERI_IDS = ['s1', 's2', '1', '2', '3', '3b', '4', '5', '6'];
  try { delete PP.CERITA.s3; } catch (e) { }

  /* =====================================================
     KIT SVG 3D
     ===================================================== */
  const f = n => String(n).replace('.', ',');
  const P = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const FILL = {
    A: ['url(#nbA)', '#2a68bd'], B: ['url(#nbB)', '#1f8a2f'], C: ['url(#nbC)', '#b5281c'], T: ['url(#nbT)', '#b87a08'],
    P: ['url(#nbP)', '#5a2aa0'], K: ['url(#nbK)', '#a02a6b'], W: ['url(#nbW)', '#6e3f16'], G: ['url(#nbG)', '#2c7a2c'],
    S: ['url(#nbS)', '#6f7a8c'], N: ['url(#nbN)', '#16324a']
  };
  const DEFS = `<defs>
    <linearGradient id="nbA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a6e0ff"/><stop offset="1" stop-color="#3d8be6"/></linearGradient>
    <linearGradient id="nbB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b4f59a"/><stop offset="1" stop-color="#2fae3e"/></linearGradient>
    <linearGradient id="nbC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbfa6"/><stop offset="1" stop-color="#ee4b3c"/></linearGradient>
    <linearGradient id="nbT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#f4a912"/></linearGradient>
    <linearGradient id="nbP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c4ff"/><stop offset="1" stop-color="#8a4fd8"/></linearGradient>
    <linearGradient id="nbK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc4e2"/><stop offset="1" stop-color="#e0559b"/></linearGradient>
    <linearGradient id="nbW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8b27a"/><stop offset=".5" stop-color="#f6cf9c"/><stop offset="1" stop-color="#b8743a"/></linearGradient>
    <linearGradient id="nbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9be67c"/><stop offset="1" stop-color="#3f9f3a"/></linearGradient>
    <linearGradient id="nbS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f9bb0"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#8794aa"/></linearGradient>
    <linearGradient id="nbN" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#27506f"/><stop offset="1" stop-color="#0f2638"/></linearGradient>
    <linearGradient id="nbBr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e58a62"/><stop offset="1" stop-color="#b24a2c"/></linearGradient>
    <radialGradient id="nbSh"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>`;
  const LINE = '#2b1a10';
  let UID = 0;
  /* id gradasi dibuat unik per gambar (gradasi di SVG yang disembunyikan tidak terbaca oleh SVG lain) */
  const svg = (inner, vb) => {
    const u = '_' + (++UID);
    return `<svg class="bdsvg nb" viewBox="${vb || '0 0 400 230'}" role="img" aria-label="Gambar bangun datar">${DEFS}${inner}</svg>`.replace(/(id="|url\(#)(nb[A-Za-z]+)/g, '$1$2' + u);
  };
  const pop = (inner, d) => `<g class="pop" style="--d:${d || 0}s">${inner}</g>`;
  const shadow = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#nbSh)"/>`;
  /* bangun cembung diberi ketebalan (efek 3D) */
  function ext(pts, key, d, o) {
    o = o || {}; d = d || [6, 6]; const fl = FILL[key] || FILL.T, off = pts.map(p => [p[0] + d[0], p[1] + d[1]]);
    let s = `<polygon points="${P(off)}" fill="${fl[1]}" stroke="${LINE}" stroke-width="1.2" stroke-linejoin="round"/>`;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += `<polygon points="${P([p, q, [q[0] + d[0], q[1] + d[1]], [p[0] + d[0], p[1] + d[1]]])}" fill="${fl[1]}" stroke="${LINE}" stroke-width="1" stroke-linejoin="round"/>`; });
    s += `<polygon points="${P(pts)}" fill="${o.fill || fl[0]}" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`;
    s += `<polygon points="${P(pts)}" fill="url(#nbSh)" opacity="0" />`;
    return s;
  }
  /* label berbentuk pil */
  function chip(x, y, t, col, o) {
    o = o || {}; const fs = o.fs || 13, w = Math.max(24, String(t).replace(/<[^>]+>/g, '').length * fs * 0.55 + 14), h = fs + 9;
    return `<g class="nbc" style="--d:${o.d == null ? 0.5 : o.d}s"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2.4}" fill="${o.bg || '#fff8dd'}" stroke="${col || '#3a2012'}" stroke-width="2"/>` +
      `<text x="${x}" y="${y + fs * 0.36}" text-anchor="middle" class="nbt" style="font-size:${fs}px;fill:${o.tc || '#3a2012'}">${t}</text></g>`;
  }
  const rt = (x, y, s) => `<path d="M${x},${y - s} h${s} v${s}" fill="rgba(255,255,255,.55)" stroke="#fff" stroke-width="2" class="pulse"/>`;
  const draw = (d, col, w, dl, extra) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w || 5}" stroke-linecap="round" pathLength="1" class="draw" style="--d:${dl || 0}s" ${extra || ''}/>`;
  const gridPar = (p0, p1, p3, n, m, o) => {
    let s = ''; o = o || {};
    for (let i = 1; i < n; i++) { const a = [p0[0] + (p1[0] - p0[0]) * i / n, p0[1] + (p1[1] - p0[1]) * i / n], b = [a[0] + p3[0] - p0[0], a[1] + p3[1] - p0[1]]; s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; }
    for (let j = 1; j < m; j++) { const a = [p0[0] + (p3[0] - p0[0]) * j / m, p0[1] + (p3[1] - p0[1]) * j / m], b = [a[0] + p1[0] - p0[0], a[1] + p1[1] - p0[1]]; s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; }
    return `<g stroke="rgba(255,255,255,.6)" stroke-width="1">${s}</g>`;
  };

  /* ---------- segitiga siku-siku 3D ---------- */
  function figTri(o) {
    o = o || {}; const A = [120, 192], Bt = [120, o.top || 58], C = [300, 192], d = [7, 7];
    let s = shadow(215, 214, 130, 9);
    s += pop(ext([A, Bt, C], 'T', d), 0);
    if (o.sides) {
      s += draw(`M${A[0]},${A[1]} L${Bt[0]},${Bt[1]}`, '#3d8be6', 6, .3) + draw(`M${A} L${C}`, '#2fae3e', 6, .6) + draw(`M${Bt} L${C}`, '#ee4b3c', 6, .9);
      s += chip(88, (A[1] + Bt[1]) / 2, 'tegak a', '#2a68bd', { d: 1.1, fs: 14 }) + chip(210, 216, 'alas b', '#1f8a2f', { d: 1.3, fs: 14 }) + chip(250, (A[1] + Bt[1]) / 2 - 8, 'miring c', '#b5281c', { d: 1.5, fs: 14 });
    }
    s += rt(A[0], A[1], 20);
    if (o.angles) s += chip(150, A[1] - 28, '90°', '#b87a08', { d: .6, fs: 14 }) + chip(268, A[1] - 12, o.angles[0], '#3a2012', { d: .8 }) + chip(144, Bt[1] + 40, o.angles[1], '#3a2012', { d: 1 });
    if (o.hint) s += chip(200, 30, o.hint, '#b87a08', { d: .4, fs: 14 });
    return svg(s);
  }

  /* ---------- tiga persegi pada sisi segitiga (3D, kotak satuan) ---------- */
  function figSquares(a, b, o) {
    o = o || {}; const W = o.w || 400, H = o.h || 230, d = 6, c = Math.hypot(a, b);
    const k = Math.min((W - 24) / (2 * a + b), (H - 24 - d) / (a + 2 * b)), x0 = (W - (2 * a + b) * k - d) / 2 + a * k, y0 = (H - (a + 2 * b) * k - d) / 2 + (a + b) * k;
    const A = [x0, y0], B = [x0, y0 - a * k], C = [x0 + b * k, y0];
    const sA = [[x0 - a * k, y0 - a * k], [x0, y0 - a * k], A, [x0 - a * k, y0]], sB = [A, C, [x0 + b * k, y0 + b * k], [x0, y0 + b * k]];
    const D = [a * k, -b * k], sC = [B, C, [C[0] + D[0], C[1] + D[1]], [B[0] + D[0], B[1] + D[1]]];
    const gr = o.grid !== false && Math.max(a, b, c) <= 13 && Math.abs(c - Math.round(c)) < 1e-9 && k * Math.min(a, b) / Math.min(a, b) > 5;
    let s = shadow(W / 2, H - 6, W * .34, 8);
    s += pop(ext(sA, 'A', [d, d]) + (gr ? gridPar(sA[0], sA[1], sA[3], a, a) : ''), .1);
    s += pop(ext(sB, 'B', [d, d]) + (gr ? gridPar(sB[0], sB[1], sB[3], b, b) : ''), .35);
    s += pop(ext(sC, 'C', [d, d]) + (gr ? gridPar(sC[0], sC[1], sC[3], Math.round(c), Math.round(c)) : ''), .6);
    s += pop(ext([A, B, C], 'T', [4, 4]), 0);
    s += rt(A[0], A[1], Math.min(14, a * k * .4));
    const cen = q => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
    const lab = (q, t, col, d0) => { const m = cen(q); return chip(m[0] + 3, m[1] + 3, t, col, { d: d0, fs: Math.max(11, Math.min(15, Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) / 5)) }); };
    s += lab(sA, `a² = ${f(a * a)}`, '#2a68bd', .9) + lab(sB, `b² = ${f(b * b)}`, '#1f8a2f', 1.1) + lab(sC, `c² = ${f(Math.round(c * c * 100) / 100)}`, '#b5281c', 1.3);
    return svg(s, `0 0 ${W} ${H}`);
  }

  /* ---------- rumus c² = a² + b² (kotak kunci) ---------- */
  function figFormula() {
    let s = pop(`<rect x="36" y="34" width="328" height="92" rx="20" fill="#fff6d0" stroke="#e9a413" stroke-width="5"/><rect x="36" y="34" width="328" height="92" rx="20" fill="none" stroke="#fff" stroke-width="2" transform="translate(0 0)" opacity=".7"/>` +
      `<text x="200" y="100" text-anchor="middle" class="nbt" style="font-size:52px"><tspan fill="#d63a2a">c²</tspan><tspan fill="#3a2012"> = </tspan><tspan fill="#2f7fd6">a²</tspan><tspan fill="#3a2012"> + </tspan><tspan fill="#2aa23a">b²</tspan></text>`, 0);
    s += chip(90, 158, 'c = sisi miring', '#b5281c', { d: .5, fs: 14, bg: '#ffe0da' }) + chip(215, 158, 'a = tegak', '#2a68bd', { d: .7, fs: 14, bg: '#dcefff' }) + chip(318, 158, 'b = alas', '#1f8a2f', { d: .9, fs: 14, bg: '#def8d8' });
    s += chip(200, 198, 'kuadrat miring = jumlah kuadrat dua sisi lain', '#b87a08', { d: 1.1, fs: 12.5 });
    return svg(s);
  }

  /* ---------- pembuktian dengan persegi besar (a + b) ---------- */
  function figProof() {
    const S = 140, x = 40, y = 44, a = 0.38 * S, d = 5;
    const P0 = [x, y], P1 = [x + S, y], P2 = [x + S, y + S], P3 = [x, y + S];
    const Q0 = [x + a, y], Q1 = [x + S, y + a], Q2 = [x + S - a, y + S], Q3 = [x, y + S - a];
    let s = shadow(x + S / 2, y + S + 14, 90, 7);
    s += pop(ext([P0, P1, P2, P3], 'W', [d, d], { fill: '#fff4d6' }), 0);
    s += pop(`<polygon points="${P([Q0, Q1, Q2, Q3])}" fill="url(#nbC)" stroke="${LINE}" stroke-width="1.6"/>`, .3);
    [[P0, Q0, Q3, 'A'], [P1, Q1, Q0, 'B'], [P2, Q2, Q1, 'A'], [P3, Q3, Q2, 'B']].forEach((t, i) => s += pop(`<polygon points="${P(t.slice(0, 3))}" fill="${FILL[t[3]][0]}" stroke="${LINE}" stroke-width="1.6"/>`, .5 + i * .18));
    s += chip(x + S / 2, y + S / 2, 'c²', '#b5281c', { d: 1.3, fs: 17 });
    s += chip(x + S / 2, y - 16, 'a + b', '#3a2012', { d: .3, fs: 13 }) + chip(x - 4, y + S + 20, 'a + b', '#3a2012', { d: .3, fs: 12 });
    const L = [['4 segitiga yang sama', '#2a68bd', 1.4], ['luas besar = (a + b)²', '#3a2012', 1.9], ['= c² + 4 · ½ab', '#b5281c', 2.4], ['a² + 2ab + b² = c² + 2ab', '#3a2012', 2.9], ['c² = a² + b²  ✓', '#1f8a2f', 3.4]];
    L.forEach((l, i) => s += chip(298, 52 + i * 38, l[0], l[1], { d: l[2] * .55, fs: 13, bg: i === 4 ? '#e2ffd6' : '#fff8dd' }));
    return svg(s);
  }

  /* ---------- contoh hitung (segitiga + langkah) ---------- */
  function figCalc(o) {
    const A = [60, 186], Bt = [60, 66], C = [190, 186];
    let s = shadow(125, 208, 85, 7) + pop(ext([A, Bt, C], 'T', [6, 6]), 0) + rt(A[0], A[1], 16);
    s += chip(36, 126, o.l1[0], o.l1[1], { d: .4, fs: 14, bg: o.l1[2] || '#fff8dd' }) + chip(125, 208, o.l2[0], o.l2[1], { d: .6, fs: 14, bg: o.l2[2] || '#fff8dd' }) + chip(150, 114, o.l3[0], o.l3[1], { d: .8, fs: 14, bg: o.l3[2] || '#fff8dd' });
    o.lines.forEach((t, i) => s += chip(300, 52 + i * 44, t, i === o.lines.length - 1 ? '#1f8a2f' : '#3a2012', { d: 1 + i * .55, fs: 14.5, bg: i === o.lines.length - 1 ? '#e2ffd6' : '#fff8dd' }));
    return svg(s);
  }

  /* ---------- tripel Pythagoras ---------- */
  function figTriple() {
    const T = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]; let s = '';
    T.forEach((t, i) => {
      const cx = 100 + (i % 2) * 200, cy = 62 + Math.floor(i / 2) * 100, w = 52, h = 44, A = [cx - 70, cy + 22], Bt = [cx - 70, cy - 22], C = [cx - 70 + w + 10, cy + 22];
      s += pop(`<rect x="${cx - 92}" y="${cy - 40}" width="184" height="84" rx="14" fill="#10324a" stroke="${['#3d8be6', '#2fae3e', '#f4a912', '#e0559b'][i]}" stroke-width="3"/>` + ext([A, Bt, C], ['A', 'B', 'T', 'K'][i], [4, 4]) + rt(A[0], A[1], 9), i * .3);
      s += chip(cx + 32, cy - 14, t.join(' · '), '#3a2012', { d: .5 + i * .3, fs: 14 }) + chip(cx + 32, cy + 14, `${t[0]}² + ${t[1]}² = ${t[2]}²`, '#1f8a2f', { d: .7 + i * .3, fs: 10.5, bg: '#e2ffd6' });
    });
    s += chip(200, 218, 'Kelipatannya juga tripel: 6 · 8 · 10, 9 · 12 · 15', '#b87a08', { d: 1.9, fs: 12 });
    return svg(s);
  }

  /* ---------- tangga bersandar pada tembok ---------- */
  function figLadder(o) {
    o = o || {}; const gy = 190, wx = 86, k = 15, top = [wx + 6, gy - 8 * k], foot = [wx + 6 + 6 * k, gy];
    let s = `<rect x="0" y="${gy}" width="400" height="40" fill="url(#nbG)"/>` + shadow(200, gy + 4, 160, 6);
    s += pop(`<rect x="${wx - 36}" y="26" width="42" height="${gy - 26}" fill="url(#nbBr)" stroke="${LINE}" stroke-width="1.6"/><polygon points="${wx + 6},26 ${wx + 16},34 ${wx + 16},${gy + 4} ${wx + 6},${gy}" fill="#8a3a1f" stroke="${LINE}"/>` +
      `<g stroke="#7a2e18" stroke-width="1" opacity=".7">${[50, 74, 98, 122, 146, 170].map(y => `<line x1="${wx - 36}" y1="${y}" x2="${wx + 6}" y2="${y}"/>`).join('')}</g>`, 0);
    s += `<polygon points="${P([top, [wx + 6, gy], foot])}" fill="rgba(255,220,90,.28)" stroke="none" class="pulse"/>`;
    const ux = (foot[0] - top[0]) / 150, uy = (foot[1] - top[1]) / 150;
    s += pop(`<line x1="${top[0]}" y1="${top[1]}" x2="${foot[0]}" y2="${foot[1]}" stroke="#7a4a1c" stroke-width="9" stroke-linecap="round"/><line x1="${top[0]}" y1="${top[1]}" x2="${foot[0]}" y2="${foot[1]}" stroke="#e8b27a" stroke-width="5" stroke-linecap="round"/>` +
      Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10; return `<line x1="${top[0] + (foot[0] - top[0]) * t - uy * 6}" y1="${top[1] + (foot[1] - top[1]) * t + ux * 6}" x2="${top[0] + (foot[0] - top[0]) * t + uy * 6}" y2="${top[1] + (foot[1] - top[1]) * t - ux * 6}" stroke="#7a4a1c" stroke-width="3"/>`; }).join(''), .3);
    s += rt(wx + 6, gy, 14);
    s += chip((top[0] + foot[0]) / 2 + 40, (top[1] + foot[1]) / 2 - 4, o.m || '10 m', '#b5281c', { d: .9, fs: 14 }) + chip((wx + 6 + foot[0]) / 2, gy + 20, o.g || '6 m', '#1f8a2f', { d: 1.1, fs: 14 }) + chip(wx - 15, (top[1] + gy) / 2, o.t || 't = ?', '#7a3fb8', { d: 1.3, fs: 14, bg: '#f0e2ff' });
    return svg(s);
  }

  /* ---------- pelat persegi panjang / layar dengan diagonal ---------- */
  function figRect(o) {
    o = o || {}; const w = o.w || 190, h = o.h || 100, x = (400 - w) / 2 - 4, y = (230 - h) / 2 - 6, d = o.d3 || 9;
    const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    let s = shadow(200, y + h + d + 14, w * .55, 8) + pop(ext(pts, o.key || 'N', [d, d]), 0);
    if (o.screen) s += `<rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" rx="4" fill="url(#nbA)" opacity=".85"/><path d="M${x + 14},${y + 14} L${x + 60},${y + 14} L${x + 24},${y + h - 14} L${x + 14},${y + h - 14} Z" fill="#fff" opacity=".18"/>`;
    s += draw(`M${x},${y + h} L${x + w},${y}`, '#ffd23a', 5, .5) + draw(`M${x},${y + h} L${x + w},${y + h} L${x + w},${y}`, 'rgba(255,255,255,.8)', 2.5, .2, 'stroke-dasharray="1"');
    s += rt(x + w, y + h, 14);
    s += chip(x + w / 2, y + h + d + 22, o.bl || 'p', '#1f8a2f', { d: .9, fs: 14 }) + chip(x + w + d + 30, y + h / 2, o.rl || 'l = ?', '#7a3fb8', { d: 1.1, fs: 14, bg: '#f0e2ff' }) + chip(x + w / 2 - 6, y + h / 2 - 22, o.dl || 'd', '#b5281c', { d: 1.3, fs: 14, bg: '#ffe0da' });
    return svg(s);
  }

  /* ---------- tali dan tiang ---------- */
  function figPole() {
    const gy = 188, px = 120, k = 9, top = gy - 15 * k, sx = px + 8 * k;
    let s = `<ellipse cx="200" cy="${gy + 10}" rx="190" ry="26" fill="url(#nbG)"/>` + `<polygon points="${P([[px, top], [px, gy], [sx, gy]])}" fill="rgba(255,220,90,.3)" class="pulse"/>`;
    s += pop(`<rect x="${px - 6}" y="${top}" width="12" height="${gy - top}" fill="url(#nbS)" stroke="${LINE}" stroke-width="1.4"/><ellipse cx="${px}" cy="${top}" rx="9" ry="4" fill="#f4a912" stroke="${LINE}"/><polygon points="${px + 6},${top + 2} ${px + 34},${top + 12} ${px + 6},${top + 22}" fill="url(#nbC)" stroke="${LINE}" class="flag"/>`, 0);
    s += draw(`M${px},${top + 4} L${sx},${gy}`, '#7a4a1c', 3.5, .4) + `<ellipse cx="${sx}" cy="${gy}" rx="7" ry="3" fill="#7a4a1c"/><rect x="${sx - 2.5}" y="${gy - 12}" width="5" height="14" fill="#c98a50" stroke="${LINE}" stroke-width="1"/>`;
    s += rt(px, gy, 14) + chip(px - 34, (top + gy) / 2, 't = ?', '#7a3fb8', { d: .9, fs: 14, bg: '#f0e2ff' }) + chip((px + sx) / 2 + 30, (top + gy) / 2 - 18, 'tali 17 m', '#b5281c', { d: 1.1, fs: 13, bg: '#ffe0da' }) + chip((px + sx) / 2, gy + 24, '8 m', '#1f8a2f', { d: 1.3, fs: 14 });
    return svg(s);
  }

  /* ---------- trapesium siku-siku ---------- */
  function figTrap() {
    const k = 4.6, x = 78, y = 36, hh = 24 * k, A = [x, y], D = [x + 27 * k, y], Bp = [x, y + hh], C = [x + 34 * k, y + hh], E = [D[0], Bp[1]];
    let s = shadow(200, y + hh + 16, 150, 8) + pop(ext([A, D, C, Bp], 'P', [7, 7]), 0);
    s += `<polygon points="${P([D, E, C])}" fill="rgba(255,225,90,.8)" stroke="${LINE}" stroke-width="1.6" class="pulse"/>` + draw(`M${D} L${E}`, '#fff', 3, .6, 'stroke-dasharray="1"');
    s += rt(Bp[0], Bp[1], 12) + rt(E[0], E[1], 10);
    s += chip(A[0] - 6, A[1] - 2, 'A', '#5a2aa0', { fs: 12, d: .3 }) + chip(Bp[0] - 6, Bp[1] + 6, 'B', '#5a2aa0', { fs: 12, d: .3 }) + chip(C[0] + 10, C[1] + 6, 'C', '#5a2aa0', { fs: 12, d: .3 }) + chip(D[0] + 8, D[1] - 6, 'D', '#5a2aa0', { fs: 12, d: .3 }) + chip(E[0], E[1] + 17, 'E', '#5a2aa0', { fs: 12, d: .3 });
    s += chip(A[0] - 28, (A[1] + Bp[1]) / 2, '24', '#2a68bd', { d: .8, fs: 13 }) + chip((A[0] + D[0]) / 2, A[1] - 12, '27', '#1f8a2f', { d: .9, fs: 13 }) + chip((Bp[0] + C[0]) / 2 - 20, Bp[1] + 20, '34', '#1f8a2f', { d: 1 }) + chip((D[0] + C[0]) / 2 + 24, (D[1] + C[1]) / 2, 'CD = ?', '#b5281c', { d: 1.1, fs: 13, bg: '#ffe0da' }) + chip((E[0] + C[0]) / 2, E[1] + 18, '7', '#7a3fb8', { d: 1.2, fs: 12, bg: '#f0e2ff' });
    return svg(s);
  }

  /* ---------- layang-layang ---------- */
  function figKite() {
    const k = 9, O = [190, 70 + 5 * k - 5], A = [O[0], O[1] - 5 * k], Cc = [O[0], O[1] + 9 * k], Bb = [O[0] - 12 * k, O[1]], Dd = [O[0] + 12 * k, O[1]];
    let s = shadow(200, Cc[1] + 14, 100, 7) + pop(ext([A, Dd, Cc, Bb], 'K', [7, 7]), 0);
    s += draw(`M${A} L${Cc}`, '#fff', 3, .5, 'stroke-dasharray="1"') + draw(`M${Bb} L${Dd}`, '#fff', 3, .7, 'stroke-dasharray="1"');
    s += `<polygon points="${P([A, O, Bb])}" fill="rgba(255,225,90,.75)" stroke="${LINE}" stroke-width="1.4" class="pulse"/>` + `<circle cx="${O[0]}" cy="${O[1]}" r="3.5" fill="#fff" stroke="${LINE}"/>`;
    s += rt(O[0], O[1], 10);
    s += chip(A[0], A[1] - 14, 'A', '#a02a6b', { fs: 12, d: .3 }) + chip(Bb[0] - 12, Bb[1], 'B', '#a02a6b', { fs: 12, d: .3 }) + chip(Cc[0], Cc[1] + 14, 'C', '#a02a6b', { fs: 12, d: .3 }) + chip(Dd[0] + 12, Dd[1], 'D', '#a02a6b', { fs: 12, d: .3 }) + chip(O[0] + 12, O[1] + 12, 'O', '#a02a6b', { fs: 12, d: .3 });
    s += chip(O[0] + 4, (A[1] + O[1]) / 2 - 2, '5', '#2a68bd', { d: .8, fs: 12 }) + chip(O[0] - 60, O[1] + 14, '12', '#1f8a2f', { d: .9, fs: 12 }) + chip(O[0] + 12, (O[1] + Cc[1]) / 2, '9', '#7a3fb8', { d: 1, fs: 12, bg: '#f0e2ff' }) + chip(O[0] - 98, (A[1] + Bb[1]) / 2 - 22, 'AB = 13', '#b5281c', { d: 1.2, fs: 12, bg: '#ffe0da' }) + chip(O[0] - 98, (Cc[1] + Bb[1]) / 2 + 22, 'CB = 15', '#b5281c', { d: 1.4, fs: 12, bg: '#ffe0da' });
    return svg(s);
  }

  /* ---------- jembatan Hangzhou ---------- */
  function figBridge() {
    const gy = 176, B = [40, gy], Cc = [360, gy], D = [200, gy], A = [200, 34];
    let s = `<rect x="0" y="${gy + 14}" width="400" height="40" fill="#3c8fd6" opacity=".85"/><path d="M0 ${gy + 24} q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#fff" stroke-width="2" opacity=".6" class="wave"/>`;
    s += `<polygon points="${P([A, B, D])}" fill="rgba(255,225,90,.32)" class="pulse"/>`;
    s += pop(`<rect x="${B[0] - 10}" y="${gy}" width="${Cc[0] - B[0] + 20}" height="14" rx="3" fill="url(#nbS)" stroke="${LINE}" stroke-width="1.4"/><polygon points="${B[0] - 10},${gy + 14} ${Cc[0] + 10},${gy + 14} ${Cc[0] + 16},${gy + 20} ${B[0] - 4},${gy + 20}" fill="#6f7a8c"/>`, 0);
    s += pop(`<polygon points="190,${gy} 194,${A[1]} 206,${A[1]} 210,${gy}" fill="url(#nbC)" stroke="${LINE}" stroke-width="1.6"/><polygon points="210,${gy} 206,${A[1]} 214,${A[1] + 8} 217,${gy}" fill="#b5281c" stroke="${LINE}"/>`, .15);
    for (let i = 0; i < 6; i++) { const t = (i + 1) / 6; s += draw(`M${A[0]},${A[1] + 6 + i * 4} L${B[0] + (D[0] - B[0]) * t * .9 + (1 - t) * 0},${gy}`, '#f4a912', 2, .5 + i * .08) + draw(`M${A[0]},${A[1] + 6 + i * 4} L${D[0] + (Cc[0] - D[0]) * t * .9},${gy}`, '#f4a912', 2, .5 + i * .08); }
    s += rt(D[0], gy, 14);
    s += chip(A[0], A[1] - 14, 'A', '#b5281c', { fs: 12, d: .3 }) + chip(B[0], gy + 30, 'B', '#b5281c', { fs: 12, d: .3 }) + chip(Cc[0], gy + 30, 'C', '#b5281c', { fs: 12, d: .3 }) + chip(D[0] + 24, gy + 28, 'D', '#b5281c', { fs: 12, d: .3 });
    s += chip(120, 100, 'AB² = AD² + BD²', '#b5281c', { d: .9, fs: 12, bg: '#ffe0da' }) + chip(290, 100, 'AC² = AD² + CD²', '#b5281c', { d: 1.1, fs: 12, bg: '#ffe0da' }) + chip(200, 126, 'BD = CD', '#1f8a2f', { d: 1.3, fs: 12 });
    return svg(s, '0 0 400 230');
  }

  /* ---------- cek kebalikan ---------- */
  function figConverse() {
    const rows = [['5 · 12 · 13', '5² + 12² = 25 + 144 = 169 = 13²', 'siku-siku ✓', '#1f8a2f', '#e2ffd6'], ['10 · 17 · 21', '10² + 17² = 389 ≠ 441 = 21²', 'bukan siku-siku ✗', '#b5281c', '#ffe0da']];
    let s = ''; rows.forEach((r, i) => { const y = 52 + i * 78; s += pop(`<rect x="20" y="${y - 30}" width="360" height="62" rx="16" fill="#10324a" stroke="${r[3]}" stroke-width="3"/>`, i * .5); s += chip(82, y - 8, r[0], '#3a2012', { d: .4 + i * .5, fs: 15 }) + chip(250, y - 10, r[1], '#3a2012', { d: .7 + i * .5, fs: 12 }) + chip(250, y + 17, r[2], r[3], { d: 1 + i * .5, fs: 13.5, bg: r[4] }); });
    s += chip(200, 214, 'Bandingkan c² dengan a² + b²', '#b87a08', { d: 1.8, fs: 13 });
    return svg(s);
  }

  /* ---------- rangkuman ---------- */
  function figSummary() {
    const cards = [['Rumus', 'c² = a² + b²', '#3d8be6', '#dcefff'], ['Cari sisi miring', 'c = √(a² + b²)', '#ee4b3c', '#ffe0da'], ['Cari sisi siku-siku', 'b = √(c² − a²)', '#2fae3e', '#def8d8']];
    let s = ''; cards.forEach((c, i) => { const y = 34 + i * 62; s += pop(`<rect x="30" y="${y}" width="340" height="52" rx="16" fill="${c[3]}" stroke="${c[2]}" stroke-width="4"/>`, i * .35) + chip(110, y + 26, c[0], c[2], { d: .4 + i * .35, fs: 13.5 }) + `<text x="272" y="${y + 33}" text-anchor="middle" class="nbt pop" style="font-size:23px;fill:#3a2012;--d:${.6 + i * .35}s">${c[1]}</text>`; });
    s += chip(200, 222, 'Kebalikannya: c² = a² + b² → siku-siku', '#b87a08', { d: 1.6, fs: 12 });
    return svg(s);
  }

  /* ---------- sejarah ---------- */
  function figHistory1() {
    let s = pop(`<rect x="28" y="44" width="150" height="136" rx="14" fill="#f3e2b8" stroke="#8a5a2b" stroke-width="4"/>` + `<g fill="#e8d198" stroke="#8a5a2b" stroke-width="2"><rect x="48" y="60" width="14" height="86"/><rect x="82" y="60" width="14" height="86"/><rect x="116" y="60" width="14" height="86"/><rect x="150" y="60" width="14" height="86"/></g><polygon points="36,60 103,34 170,60" fill="#d9b772" stroke="#8a5a2b" stroke-width="3"/><rect x="40" y="146" width="126" height="14" fill="#d9b772" stroke="#8a5a2b" stroke-width="2"/>`, 0);
    s += chip(103, 196, 'Pythagoras', '#8a5a2b', { d: .6, fs: 15 }) + chip(103, 216, '± 570–495 SM', '#b87a08', { d: .8, fs: 12 });
    s += pop(ext([[236, 126], [236, 66], [326, 126]], 'T', [6, 6]) + rt(236, 126, 14), .4);
    s += chip(222, 96, 'a', '#2a68bd', { d: .9, fs: 13 }) + chip(281, 142, 'b', '#1f8a2f', { d: 1 }) + chip(292, 92, 'c', '#b5281c', { d: 1.1 }) + chip(281, 172, 'Pulau Samos, Yunani', '#3a2012', { d: 1.2, fs: 12 }) + chip(281, 40, 'Kaum Pythagorean', '#b87a08', { d: 1.3, fs: 12.5 });
    return svg(s);
  }
  function figHistory2() {
    const it = [['Babilonia', '± 1800 SM', 'Plimpton 322', '#e8b27a'], ['India', '± 800 SM', 'Sulbasutra', '#ffd23a'], ['Tiongkok', 'Zhoubi Suanjing', 'segitiga 3 · 4 · 5', '#ee7b6c'], ['Mesir', 'tali berbuhul', 'perbandingan 3 : 4 : 5', '#7ccf6a']];
    let s = ''; it.forEach((c, i) => { const x = 14 + (i % 2) * 192, y = 24 + Math.floor(i / 2) * 100; s += pop(`<rect x="${x}" y="${y}" width="180" height="90" rx="14" fill="#10324a" stroke="${c[3]}" stroke-width="3.5"/><polygon points="${x + 14},${y + 66} ${x + 14},${y + 26} ${x + 54},${y + 66}" fill="${c[3]}" stroke="${LINE}" stroke-width="1.4"/>`, i * .3) + chip(x + 118, y + 26, c[0], '#3a2012', { d: .4 + i * .3, fs: 14 }) + chip(x + 118, y + 52, c[1], '#8a5a2b', { d: .6 + i * .3, fs: 11.5 }) + chip(x + 90, y + 76, c[2], '#3a2012', { d: .8 + i * .3, fs: 11 }); });
    return svg(s);
  }
  function figHistory3() {
    let s = pop(`<rect x="22" y="28" width="170" height="130" rx="14" fill="#10324a" stroke="#ee7b6c" stroke-width="3.5"/><rect x="40" y="46" width="62" height="94" rx="5" fill="url(#nbC)" stroke="${LINE}" stroke-width="1.6"/><path d="M71 46 V140" stroke="${LINE}"/><polygon points="${P([[124, 134], [124, 82], [172, 134]])}" fill="url(#nbT)" stroke="${LINE}" stroke-width="1.4"/>`, 0);
    s += chip(107, 182, 'Euclid ± 300 SM', '#b5281c', { d: .5, fs: 13.5 }) + chip(107, 204, 'Elements, Buku I', '#3a2012', { d: .7, fs: 11.5 });
    const L = [262, 132], R = [262 + 80, 132], tl = [262, 104], tr = [262 + 80, 80];
    s += pop(ext([L, tl, tr, R], 'N', [6, 6], { fill: '#fff4d6' }), .4);
    s += pop(`<polygon points="${P([L, tl, [262 + 28, 132]])}" fill="url(#nbA)" stroke="${LINE}" stroke-width="1.4"/><polygon points="${P([R, tr, [262 + 28, 132]])}" fill="url(#nbB)" stroke="${LINE}" stroke-width="1.4"/><polygon points="${P([tl, tr, [262 + 28, 132]])}" fill="url(#nbC)" stroke="${LINE}" stroke-width="1.4"/>`, .7);
    s += chip(300, 44, 'Bukti trapesium', '#b87a08', { d: 1.2, fs: 13 }) + chip(302, 182, 'Garfield · 1876', '#1f8a2f', { d: .9, fs: 13.5 }) + chip(302, 204, 'lalu menjadi Presiden AS', '#3a2012', { d: 1.1, fs: 11 });
    return svg(s);
  }

  /* =====================================================
     CERITA 1 (semua materi ajar) dan CERITA 2 (sejarah singkat)
     ===================================================== */
  PP.CERITA.s1 = {
    title: 'Cerita Didit 1: Semua Tentang Teorema Pythagoras', steps: [
      { b: () => figTri({ hint: 'Segitiga siku-siku' }), pose: 'wave', say: 'Halo, teman-teman! Aku Didit Fakhrullah. Hari ini kita belajar Teorema Pythagoras dari awal sampai bisa dipakai di kehidupan sehari-hari. Siap? Ayo mulai!' },
      { b: () => figTri({ angles: ['30°', '60°'], top: 90, hint: '30° + 60° + 90° = 180°' }), pose: 'point', say: 'Segitiga siku-siku punya satu sudut 90°, ditandai kotak kecil. Dua sudut lainnya lancip. Jumlah ketiga sudut selalu 180°, contohnya 30° + 60° + 90°.' },
      { b: () => figTri({ sides: 1 }), pose: 'point', say: 'Tiap sisi punya nama. Sisi alas dan sisi tegak berdekatan dengan sudut siku-siku, disebut sisi siku-siku. Sisi di depan sudut 90° adalah sisi miring (hipotenusa), dan ia paling panjang.' },
      { b: figFormula, pose: 'idea', say: 'Teorema Pythagoras: pada segitiga siku-siku, kuadrat sisi miring sama dengan jumlah kuadrat kedua sisi siku-siku. Ditulis c² = a² + b².' },
      { b: () => figSquares(3, 4), pose: 'point', say: 'Kuadrat bisa dibayangkan sebagai luas persegi. Pada segitiga 3, 4, 5: persegi kecilnya 9 dan 16. Jumlahnya 25, sama dengan luas persegi terbesar. Jadi 3² + 4² = 5².' },
      { b: figProof, pose: 'idea', say: 'Mengapa selalu benar? Susun empat segitiga yang sama di dalam persegi bersisi (a + b). Ruang tengahnya persegi bersisi c. Hitung luasnya, dan hasilnya c² = a² + b².' },
      { b: () => figCalc({ l1: ['3 cm', '#2a68bd', '#dcefff'], l2: ['4 cm', '#1f8a2f', '#def8d8'], l3: ['c = ?', '#b5281c', '#ffe0da'], lines: ['c² = a² + b²', 'c² = 3² + 4²', 'c² = 9 + 16 = 25', 'c = √25 = 5 cm'] }), pose: 'point', say: 'Contoh mencari sisi miring. Sisi siku-sikunya 3 cm dan 4 cm. Maka c² = 9 + 16 = 25, sehingga c = √25 = 5 cm. Jangan lupa menarik akarnya, ya!' },
      { b: () => figCalc({ l1: ['5 cm', '#2a68bd', '#dcefff'], l2: ['b = ?', '#7a3fb8', '#f0e2ff'], l3: ['13 cm', '#b5281c', '#ffe0da'], lines: ['b² = c² − a²', 'b² = 13² − 5²', 'b² = 169 − 25 = 144', 'b = √144 = 12 cm'] }), pose: 'point', say: 'Contoh mencari sisi siku-siku. Sisi miringnya 13 cm dan satu sisi lainnya 5 cm. Sisi yang dicari: b² = 169 − 25 = 144, jadi b = 12 cm. Kuncinya, kurangi kuadrat sisi miring.' },
      { b: figTriple, pose: 'idea', say: 'Tiga bilangan bulat yang memenuhi teorema ini disebut tripel Pythagoras. Contohnya 3, 4, 5 dan 5, 12, 13. Kelipatannya juga tripel, misalnya 6, 8, 10.' },
      { b: () => figLadder(), pose: 'wave', say: 'Penerapan 1: tangga 10 m bersandar pada tembok, kakinya 6 m dari dinding. Tinggi tembok yang dicapai: t² = 10² − 6² = 64, jadi t = 8 meter.' },
      { b: () => figRect({ screen: 1, w: 200, h: 86, key: 'N', bl: '12 cm', rl: '5 cm', dl: 'd = ?' }), pose: 'point', say: 'Penerapan 2: diagonal persegi panjang, misalnya layar 12 cm × 5 cm. Diagonal adalah sisi miring: d² = 144 + 25 = 169, sehingga d = 13 cm.' },
      { b: figKite, pose: 'point', say: 'Penerapan 3: layang-layang. Dua diagonalnya tegak lurus dan membentuk segitiga siku-siku. Sisi AB = √(5² + 12²) = 13 cm, sedangkan CB = √(9² + 12²) = 15 cm.' },
      { b: figConverse, pose: 'idea', say: 'Kebalikannya juga berlaku. Jika kuadrat sisi terpanjang sama dengan jumlah kuadrat dua sisi lain, segitiganya siku-siku. Sisi 5, 12, 13 siku-siku, tetapi 10, 17, 21 bukan.' },
      { b: figSummary, pose: 'wave', say: 'Ringkasnya: rumusnya c² = a² + b². Cari sisi miring dengan menjumlahkan, cari sisi siku-siku dengan mengurangkan, lalu tarik akar. Hebat! Lanjut ke materi dan latihan, ya.' }
    ]
  };
  PP.CERITA.s2 = {
    title: 'Cerita Didit 2: Asal Usul Singkat', steps: [
      { b: figHistory1, pose: 'point', say: 'Nama teorema ini diambil dari Pythagoras, matematikawan Yunani yang hidup sekitar 570 sampai 495 SM di Pulau Samos. Ia dan pengikutnya mempelajari bilangan dan bangun.' },
      { b: figHistory2, pose: 'idea', say: 'Padahal sifat ini sudah dikenal lebih dulu! Babilonia punya lempeng Plimpton 322, India punya kitab Sulbasutra, Tiongkok punya naskah Zhoubi, dan Mesir memakai tali berbuhul 3 : 4 : 5.' },
      { b: figHistory3, pose: 'wave', say: 'Bukti tertulis terkenal ada di buku Elements karya Euclid, sekitar 300 SM. Bukti lain datang dari James Garfield pada 1876, yang kemudian menjadi Presiden Amerika Serikat. Teorema ini milik banyak peradaban!' }
    ]
  };

  /* =====================================================
     HALAMAN 3 (Konsep) dan 5 (Penerapan) — disusun ulang agar pas layar
     ===================================================== */
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const NEW = {};

  NEW['3'] = function () {
    const ex = [[3, 4], [6, 8], [5, 12]];
    return {
      body: `<p class="m3-in">Gambar persegi pada setiap sisi segitiga siku-siku, hitung luasnya, lalu bandingkan.</p>
        <div class="chips" id="m3chips">${ex.map((e, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-i="${i}">Sisi ${e[0]} · ${e[1]} · ${Math.hypot(e[0], e[1])}</button>`).join('')}</div>
        <div class="two m3"><div class="figure"><div id="m3fig"></div><button class="btn sm m3-rp" id="m3rp">↻ Putar ulang</button></div>
          <div class="m3-r"><div class="calc" id="m3calc"></div><div class="formula">a² + b² = c²</div></div></div>
        <div class="note m3-note"><h4>Kegiatan kelompok</h4><ol class="small">
          <li>Buat persegi dari kertas berpetak dengan sisi 3, 4, dan 5 satuan.</li><li>Gunting, lalu tempel sehingga ketiganya membentuk segitiga di bagian tengah.</li>
          <li>Hitung luas tiap persegi: 3² = 9, 4² = 16, dan 5² = 25. Ternyata 9 + 16 = 25.</li><li>Ulangi dengan sisi 5, 12, 13: 25 + 144 = 169. Hasilnya juga sama.</li></ol></div>`,
      mount(root) {
        let i = 0;
        const upd = () => {
          const [a, b] = ex[i], c = Math.hypot(a, b);
          $('#m3fig', root).innerHTML = figSquares(a, b, { w: 400, h: 250 });
          $('#m3calc', root).innerHTML = `<div class="cl"><span class="dot sq-a"></span>Persegi tegak: ${a}² = <b>${a * a}</b></div><div class="cl"><span class="dot sq-b"></span>Persegi alas: ${b}² = <b>${b * b}</b></div>
            <div class="cl"><span class="dot sq-c"></span>Persegi miring: ${f(c)}² = <b>${f(c * c)}</b></div><div class="cl sum">${a * a} + ${b * b} = ${a * a + b * b} = ${f(c * c)} ✓</div>`;
          $$('#m3chips .chip', root).forEach((x, k) => x.classList.toggle('on', k === i));
        };
        $('#m3chips', root).addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { i = +c.dataset.i; upd(); } });
        $('#m3rp', root).onclick = upd; upd();
      }
    };
  };

  NEW['5'] = function () {
    const eq = t => `<span class="eq-line">${t}</span>`;
    const items = {
      pole: { ic: '🚩', n: 'Tali & tiang', t: 'Tali dan tiang', svg: figPole, steps: ['Tiang tegak lurus tanah, jadi tiang, tanah, dan tali membentuk segitiga siku-siku. Tali = sisi miring, jarak patok = alas, tinggi tiang = sisi tegak.', eq('t² = 17² − 8²'), eq('t² = 289 − 64 = 225'), eq('t = √225 = 15 m'), 'Jadi tinggi tiang adalah <b>15 m</b>.'] },
      rect: { ic: '▭', n: 'Persegi panjang', t: 'Diagonal persegi panjang', svg: () => figRect({ w: 190, h: 100, key: 'A', bl: '10,5 cm', rl: 'l = ?', dl: '14,5 cm' }), steps: ['Diagonal membagi persegi panjang menjadi dua segitiga siku-siku. Diagonal = sisi miring, panjang dan lebar = sisi siku-siku.', eq('l² = 14,5² − 10,5²'), eq('l² = 210,25 − 110,25 = 100, jadi l = 10 cm'), eq('Luas = 10,5 × 10 = 105 cm²'), eq('Keliling = 2 × (10,5 + 10) = 41 cm')] },
      trap: { ic: '⏢', n: 'Trapesium', t: 'Keliling trapesium', svg: figTrap, steps: ['Trapesium siku-siku punya sisi miring CD yang belum diketahui. Tarik garis dari D tegak lurus ke BC di titik E, sehingga terbentuk persegi panjang ABED dan segitiga siku-siku DEC.', eq('BE = AD = 27 cm, DE = AB = 24 cm'), eq('EC = BC − BE = 34 − 27 = 7 cm'), eq('CD² = 24² + 7² = 625, CD = 25 cm'), eq('Keliling = 24 + 34 + 25 + 27 = 110 cm')] },
      kite: { ic: '🪁', n: 'Layang-layang', t: 'Layang-layang', svg: figKite, steps: ['Diagonal layang-layang saling tegak lurus di titik O, sehingga terbentuk empat segitiga siku-siku. Sisi layang-layang menjadi sisi miring.', eq('AB² = AO² + BO² = 5² + 12² = 169, AB = 13 cm'), eq('CB² = CO² + BO² = 9² + 12² = 225, CB = 15 cm'), 'Dua pasang sisi yang sama panjang (13 cm dan 15 cm) memang ciri layang-layang.'] },
      hang: { ic: '🌉', n: 'Jembatan', t: 'Jembatan Hangzhou', svg: figBridge, steps: ['Jembatan ini memakai kabel pancang yang membentuk segitiga siku-siku. Tiang AD berdiri tegak lurus terhadap dasar BC di titik D.', eq('Pada ΔADB: AB² = AD² + BD²'), eq('Pada ΔADC: AC² = AD² + CD²'), 'Jika BD = CD maka AB = AC. Jika ∠BAC juga siku-siku, berlaku pula BC² = AB² + AC².'] }
    };
    const keys = Object.keys(items);
    return {
      body: `<div class="m5-top"><p class="m5-in">Pilih satu situasi dari buku.</p><div class="chips m5-chips" id="m5chips">${keys.map((k, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-k="${k}"><i>${items[k].ic}</i><b>${items[k].n}</b></button>`).join('')}</div></div>
        <div class="two m5"><div class="figure m5-fig" id="m5fig"></div><div class="m5-txt" id="m5txt"></div></div>`,
      mount(root) {
        const show = k => {
          const it = items[k];
          $('#m5fig', root).innerHTML = it.svg();
          $('#m5txt', root).innerHTML = `<h4>${it.t}</h4><ol class="m5-steps">${it.steps.map((s, i) => `<li style="--d:${.25 + i * .35}s">${s}</li>`).join('')}</ol>`;
          $$('#m5chips .chip', root).forEach(c => c.classList.toggle('on', c.dataset.k === k));
        };
        $('#m5chips', root).addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) show(c.dataset.k); });
        show(keys[0]);
      }
    };
  };

  const origParts = PP.materiParts;
  PP.materiParts = function (id) {
    if (NEW[id]) { const p = NEW[id](); return { id, title: 'Materi ' + id.toUpperCase() + ': ' + (id === '3' ? 'Konsep Teorema Pythagoras' : 'Penerapan pada Bangun Datar dan Kehidupan'), body: p.body, mount: p.mount }; }
    return origParts.apply(this, arguments);
  };

  /* =====================================================
     TAB: ubin berwarna + ikon
     ===================================================== */
  const TAB = {
    s1: ['📖', 'Cerita 1'], s2: ['🏛️', 'Cerita 2'], '1': ['📐', 'Segitiga'], '2': ['🏷️', 'Sisi'], '3': ['🟦', 'Konsep'],
    '3b': ['✅', 'Bukti'], '4': ['🧮', 'Contoh'], '5': ['🏗️', 'Terapan'], '6': ['🔁', 'Kebalikan']
  };
  function decorate(root) {
    const book = $('.book', root); if (!book) return; book.classList.add('mb');
    $$('.tab', root).forEach((t, i) => {
      const id = PP.MATERI_IDS[i], d = TAB[id]; if (!d) return;
      t.classList.add('mb-t' + (i % 9)); t.title = d[1]; t.setAttribute('aria-label', d[1]);
      t.innerHTML = `<i class="mb-ic">${d[0]}</i><b>${d[1]}</b>`;
    });
  }
  const origScr = PP.screens.materi;
  PP.screens.materi = function () {
    const r = origScr.apply(this, arguments), m = r.mount;
    r.mount = function (root) { const out = m.apply(this, arguments); try { decorate(root); } catch (e) { console.error(e); } return out; };
    return r;
  };
})();
