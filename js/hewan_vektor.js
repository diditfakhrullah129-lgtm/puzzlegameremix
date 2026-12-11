/* HEWAN VEKTOR — hewan digambar langsung dengan kode (bukan gambar 3D).
   Kerangka tulang: tiap kaki memakai IK dua ruas sehingga telapak SELALU menapak tanah saat melangkah.
   Dipakai oleh peta Jelajah (frame sprite) dan oleh duel (digambar langsung tiap frame).
   PPAnimal.draw(ctx, spesies, {m:'idle'|'walk'|'run'|'attack'|'hurt', p:0..1, k:0..1})  -> kaki di y=0, menghadap kanan.
   Dimuat setelah art.js. */
(function () {
  'use strict';
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function shade(hex, a) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = a < 0 ? 0 : 255, t = abs(a);
    return `rgb(${Math.round(r + (f - r) * t)},${Math.round(g + (f - g) * t)},${Math.round(b + (f - b) * t)})`;
  }
  const OUT = '#26150c';

  /* ---------- data spesies (satuan model; tinggi kira-kira H, lebar W) ---------- */
  const SPEC = {
    wolf: { L: 62, bh: 24, lh: 45, neck: [15, -.5], hs: 24, col: '#80868c', bel: '#dde0e2', dk: '#4b4f54', snout: 14, ear: 'pt', tail: { len: 38, w: 8, ang: -.45, fluff: 1 }, W: 150, H: 98, w: 40, name: 'Serigala' },
    lion: { L: 68, bh: 30, lh: 41, neck: [13, -.75], hs: 24, col: '#dba74b', bel: '#f3deaa', dk: '#8a5a22', snout: 11, ear: 'rd', mane: '#7a4519', tail: { len: 44, w: 5, ang: .35, tuft: '#6b3a14' }, W: 160, H: 106, w: 46, name: 'Singa' },
    tiger: { L: 72, bh: 27, lh: 40, neck: [14, -.45], hs: 23, col: '#ec8a2c', bel: '#fff2d8', dk: '#2b1a10', snout: 11, ear: 'rd', stripes: 1, tail: { len: 46, w: 6, ang: .3, ring: 1 }, W: 165, H: 90, w: 44, name: 'Harimau' },
    deer: { L: 54, bh: 21, lh: 50, neck: [27, -1.0], hs: 15, col: '#b67a41', bel: '#f2ddb8', dk: '#6b4223', snout: 9, ear: 'lg', antler: 1, spots: 1, tail: { len: 9, w: 6, ang: -.4 }, W: 140, H: 125, w: 54, name: 'Rusa', gentle: 1 },
    rabbit: { L: 26, bh: 19, lh: 14, neck: [6, -.9], hs: 14, col: '#dcd5ca', bel: '#ffffff', dk: '#8a8378', snout: 5, ear: 'rab', tail: { len: 6, w: 8, ang: -.2, pom: 1 }, hop: 1, W: 70, H: 62, w: 22, name: 'Kelinci', gentle: 1 },
    trex: { biped: 1, lh: 78, hs: 40, col: '#5f9a3f', bel: '#d8e6a0', dk: '#2f5a22', W: 270, H: 190, w: 80, name: 'Dinosaurus' }
  };

  /* ---------- alat gambar ---------- */
  function limb(g, pts, w0, w1, col, outline) {
    const draw = (extra, c) => { g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < pts.length - 1; i++) { const t = i / Math.max(1, pts.length - 2); g.lineWidth = w0 + (w1 - w0) * t + extra; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); } };
    if (outline !== false) draw(2.6, OUT); draw(0, col);
  }
  function ik(hx, hy, fx, fy, a, b, bend) {
    let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy); const mx = a + b - .01;
    if (d > mx) { fx = hx + dx / d * mx; fy = hy + dy / d * mx; d = mx; }
    d = Math.max(d, abs(a - b) + .01);
    const ang = Math.atan2(fy - hy, fx - hx), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    return [[hx, hy], [hx + a * cos(ang + bend * A), hy + a * sin(ang + bend * A)], [fx, fy]];
  }
  function ell(g, x, y, rx, ry, rot, fill, line) {
    g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line !== false) { g.lineWidth = 2; g.strokeStyle = OUT; g.stroke(); }
  }
  function poly(g, pts, fill, line) {
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line !== false) { g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = OUT; g.stroke(); }
  }

  /* ---------- kepala (hadap kanan; titik 0,0 = tengah tengkorak) ---------- */
  function head(g, S, x, y, rot, jaw, mood) {
    const h = S.hs; g.save(); g.translate(x, y); g.rotate(rot);
    const mad = mood === 'mad', hurt = mood === 'hurt', big = S.biped;
    /* mane singa di belakang kepala */
    if (S.mane) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ell(g, cos(a) * h * .62 - 2, sin(a) * h * .62, h * .3, h * .22, a, S.mane); } ell(g, -2, 0, h * .78, h * .78, 0, shade(S.mane, .08)); }
    /* telinga */
    const ex = -h * .18, ey = -h * .38;
    if (S.ear === 'pt') { poly(g, [[ex - 5, ey + 4], [ex + 1, ey - h * .55], [ex + 8, ey + 4]], S.col); poly(g, [[ex - 2, ey + 3], [ex + 1, ey - h * .32], [ex + 5, ey + 3]], S.dk, false); }
    else if (S.ear === 'rd') { ell(g, ex, ey - 1, h * .2, h * .2, 0, S.col); ell(g, ex, ey, h * .1, h * .1, 0, S.stripes ? '#fff' : S.dk, false); }
    else if (S.ear === 'lg') { ell(g, ex - 2, ey - h * .25, h * .13, h * .42, -.5, S.col); ell(g, ex - 2, ey - h * .25, h * .06, h * .3, -.5, '#f3c9b0', false); }
    else if (S.ear === 'rab') { ell(g, ex - 2, ey - h * 1.05, h * .22, h * .95, -.18, S.col); ell(g, ex - 2, ey - h * 1.0, h * .1, h * .72, -.18, '#f5b6c4', false); }
    /* tanduk rusa */
    if (S.antler) { g.strokeStyle = '#e8d8b0'; g.lineCap = 'round'; for (const s of [-1, 1]) { g.lineWidth = 3; g.beginPath(); g.moveTo(ex + 4 + s * 3, ey); g.lineTo(ex + 8 + s * 9, ey - 24); g.moveTo(ex + 7 + s * 6, ey - 12); g.lineTo(ex + 17 + s * 8, ey - 18); g.moveTo(ex + 8 + s * 9, ey - 24); g.lineTo(ex + 16 + s * 8, ey - 34); g.stroke(); } }
    /* rahang bawah (berputar di engsel) */
    const sn = S.snout, jw = jaw * (big ? .7 : .6);
    g.save(); g.translate(h * .18, h * .14); g.rotate(jw);
    poly(g, [[-h * .1, 0], [h * .2 + sn, -1], [h * .22 + sn, h * .16], [-h * .05, h * .3]], shade(S.col, -.12));
    if (jaw > .12) { for (let i = 0; i < (big ? 5 : 2); i++) { const tx = (big ? .1 : .32) * h + sn * (big ? i * .2 : 0.4 + i * .3) - (big ? 0 : 0); poly(g, [[tx, 0], [tx + 3, -(big ? 9 : 6)], [tx + 6, 0]], '#fff', false); } }
    g.restore();
    /* tengkorak + moncong */
    ell(g, 0, 0, h * .56, h * .46, 0, S.col);
    poly(g, [[h * .2, -h * .22], [h * .46 + sn, -h * .12], [h * .5 + sn, h * .1], [h * .24, h * .2]], S.col);
    if (S.stripes) { g.strokeStyle = S.dk; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-h * .1 + i * 7, -h * .44); g.lineTo(-h * .06 + i * 7, -h * .2); g.stroke(); } }
    ell(g, h * .38 + sn * .55, h * .08, h * .22, h * .13, 0, shade(S.col, .35), false);
    if (S.ear === 'rab') { poly(g, [[h * .36 + sn, h * .14], [h * .4 + sn, h * .3], [h * .5 + sn, h * .14]], '#fff'); }
    ell(g, h * .5 + sn, -h * .02, h * .08, h * .07, 0, '#2a1a1a', false);              // hidung
    if (jaw > .12) { poly(g, [[h * .3 + sn * .6, h * .12], [h * .34 + sn * .6, h * .12 + (big ? 11 : 8)], [h * .4 + sn * .6, h * .12]], '#fff', false); }
    /* mata */
    const ex2 = h * .12, ey2 = -h * .12;
    if (hurt) { g.strokeStyle = '#1a0d08'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ex2 - 4, ey2 - 3); g.lineTo(ex2 + 4, ey2 + 3); g.moveTo(ex2 + 4, ey2 - 3); g.lineTo(ex2 - 4, ey2 + 3); g.stroke(); }
    else { ell(g, ex2, ey2, h * .12, h * .1, 0, S.eye || (S.gentle ? '#fff' : '#ffe15a')); ell(g, ex2 + 1.5, ey2, h * .045, h * .07, 0, '#150b06', false);
      if (!S.gentle) { g.strokeStyle = OUT; g.lineWidth = 3; g.beginPath(); g.moveTo(ex2 - h * .16, ey2 - h * (mad ? .1 : .05)); g.lineTo(ex2 + h * .14, ey2 - h * (mad ? .02 : .14)); g.stroke(); } }
    g.restore();
  }

  /* ---------- ekor ---------- */
  function tail(g, S, x, y, t, base) {
    const T = S.tail, n = 6, pts = []; let a = -base - (T.ang || 0);
    for (let i = 0; i <= n; i++) { pts.push([x, y]); a += sin(t - i * .55) * .22; x -= cos(a) * T.len / n; y += sin(a) * T.len / n; }
    pts.forEach(p => { p[0] = p[0]; });
    limb(g, pts, T.w, T.fluff ? T.w * 1.25 : T.w * .65, S.col);
    if (T.ring) { g.strokeStyle = S.dk; g.lineWidth = T.w * .6; for (let i = 2; i < n; i += 2) { g.beginPath(); g.arc(pts[i][0], pts[i][1], 1, 0, TAU); g.stroke(); } }
    const e = pts[n];
    if (T.tuft) ell(g, e[0] - 2, e[1] + 1, 7, 9, a, T.tuft);
    if (T.pom) ell(g, e[0], e[1], 7, 7, 0, '#fff');
    if (T.fluff) ell(g, e[0] - 1, e[1] + 2, 5, 6, a, S.dk);
  }

  /* ---------- berkaki empat ---------- */
  function quad(g, S, P) {
    const L = S.L, bh = S.bh, lh = S.lh, m = P.m, ph = (P.p || 0) * TAU, moving = m === 'walk' || m === 'run', run = m === 'run';
    const gait = S.hop ? [0, 0, .08, .08] : run ? [0, .07, .5, .57] : [0, .5, .75, .25];      // KD, KL, BD, BL  -> indeks 0:depan-jauh 1:depan-dekat 2:belakang-jauh 3:belakang-dekat
    const S0 = L * (run ? .46 : .32), lift = lh * (run ? .36 : .26);
    let up = 0; if (S.hop && moving) up = Math.max(0, sin(ph)) * lh * .9;
    const bob = moving && !S.hop ? -abs(sin(ph * 2)) * lh * .05 * (run ? 1.6 : 1) : 0, br = m === 'idle' ? sin(ph) * .012 : 0;
    const hipY = -lh * .9 + bob - up, bcy = hipY - bh * .1, yT = bcy - bh * .55, yB = bcy + bh * .5;
    const shX = L / 2 - 4, hiX = -L / 2 + 6, lean = m === 'hurt' ? -P.k * .1 : 0;
    g.save(); g.rotate(lean);
    const leg = i => {
      const front = i < 2, hx = front ? shX : hiX; let fx = hx + (front ? 4 : -4), fy = 0;
      if (moving) {
        const p = ((P.p || 0) + gait[i]) % 1;
        if (S.hop) { fx = hx + (front ? 12 : -4) + (front ? -1 : 1) * sin(ph) * 6; fy = -up * .95; if (up < 1) fy = 0; }
        else if (p < .6) { fx = hx + S0 * (.5 - p / .6); } else { const u = (p - .6) / .4; fx = hx + S0 * (-.5 + u); fy = -lift * sin(PI * u); }
      }
      if (m === 'attack' && i === 1) { const s = sin(clamp(P.k, 0, 1) * PI); fx = hx + lh * 1.05 * s + 6; fy = -lh * .7 * s; }
      const a = lh * (front ? .5 : .52), b = lh * (front ? .5 : .48);
      return ik(hx, hipY + bh * .15, fx, fy, a, b, front ? 1 : -1);
    };
    const lw = bh * .4, drawLeg = (pts, far) => {
      const c = far ? shade(S.col, -.28) : S.col; limb(g, pts, lw, lw * .72, c);
      const f = pts[2]; ell(g, f[0] + 3, f[1] - 2, lw * .85, lw * .5, 0, far ? shade(S.col, -.3) : shade(S.col, -.08));
    };
    const legs = [0, 1, 2, 3].map(leg);
    drawLeg(legs[0], 1); drawLeg(legs[2], 1);
    tail(g, S, hiX - 4, yT + bh * .25, ph + 1, m === 'idle' ? .1 + sin(ph) * .08 : moving ? .25 : .12);
    /* badan */
    g.save(); g.translate(0, bcy); g.scale(1, 1 + br); g.translate(0, -bcy);
    g.beginPath(); g.moveTo(-L / 2 - 4, yT + 6);
    g.bezierCurveTo(-L / 4, yT - 3, L / 4, yT - 5, L / 2 + 2, yT + 1);
    g.bezierCurveTo(L / 2 + 12, yT + 4, L / 2 + 10, yB - 2, L / 2 - 4, yB);
    g.bezierCurveTo(L / 4, yB + 3, -L / 4, yB + 1, -L / 2 + 2, yB - 3);
    g.bezierCurveTo(-L / 2 - 8, yB - 6, -L / 2 - 10, yT + 10, -L / 2 - 4, yT + 6); g.closePath();
    g.fillStyle = S.col; g.fill(); g.save(); g.clip();
    g.fillStyle = S.bel; g.beginPath(); g.ellipse(2, yB + 2, L * .5, bh * .26, 0, 0, TAU); g.fill();
    if (S.stripes) { g.strokeStyle = S.dk; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const x = -L / 2 + 4 + i * (L / 7.5); g.lineWidth = 3 + (i % 2); g.beginPath(); g.moveTo(x, yT - 2); g.quadraticCurveTo(x + 4, bcy - 2, x - 2, bcy + bh * .26); g.stroke(); } }
    if (S.spots) { g.fillStyle = '#fff6df'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-L / 2 + 6 + (i * 13.3) % (L - 8), yT + 5 + (i * 7) % (bh * .5), 1.9, 0, TAU); g.fill(); } }
    g.restore(); g.lineWidth = 2; g.strokeStyle = OUT; g.stroke(); g.restore();
    drawLeg(legs[3], 0); drawLeg(legs[1], 0);
    /* leher + kepala */
    const nl = S.neck[0], bb = m === 'attack' ? sin(clamp(P.k, 0, 1) * PI) : 0, hb = moving ? sin(ph * 2) * .05 : m === 'idle' ? sin(ph) * .03 : 0;
    const th = S.neck[1] + hb + bb * .55 + (m === 'hurt' ? -P.k * .5 : 0), nx = shX + 2, ny = yT + bh * .35;
    const hxp = nx + cos(th) * nl + bb * 12, hyp = ny + sin(th) * nl + bb * 6;
    if (S.mane) { /* mane menutup leher */ }
    limb(g, [[nx - 4, ny + 2], [(nx + hxp) / 2, (ny + hyp) / 2], [hxp, hyp]], bh * .55, bh * .42, S.col);
    const jaw = m === 'attack' ? clamp(sin(clamp(P.k, 0, 1) * PI) * 1.3, 0, 1) : m === 'hurt' ? .55 : (m === 'idle' ? .02 : 0);
    head(g, S, hxp, hyp, th * .45 + .3 + (m === 'hurt' ? -P.k * .35 : 0) + bb * .25, jaw, m === 'hurt' ? 'hurt' : 'mad');
    g.restore();
  }

  /* ---------- T-Rex berkaki dua ---------- */
  function trex(g, S, P) {
    const lh = S.lh, m = P.m, ph = (P.p || 0) * TAU, moving = m === 'walk' || m === 'run', run = m === 'run';
    const bob = moving ? -abs(sin(ph)) * 5 * (run ? 1.5 : 1) : sin(ph) * 1.2, hipY = -lh * .93 + bob, k = clamp(P.k || 0, 0, 1), bb = m === 'attack' ? sin(k * PI) : 0;
    const S0 = 46 * (run ? 1.3 : 1), lift = 22;
    const foot = (off) => {
      const p = ((P.p || 0) + off) % 1; let fx = 8, fy = 0;
      if (moving) { if (p < .6) fx = 8 + S0 * (.5 - p / .6); else { const u = (p - .6) / .4; fx = 8 + S0 * (-.5 + u); fy = -lift * sin(PI * u); } }
      return ik(0, hipY + 6, fx, fy, lh * .52, lh * .5, -1);
    };
    const drawLeg = (pts, far) => { const c = far ? shade(S.col, -.28) : S.col; limb(g, pts, 20, 11, c); const f = pts[2];
      ell(g, f[0] + 8, f[1] - 3, 15, 6, 0, far ? shade(S.col, -.3) : shade(S.col, -.06)); for (let i = 0; i < 3; i++) poly(g, [[f[0] + 18 + i * 0, f[1] - 6 + i * 3], [f[0] + 24, f[1] - 3 + i * 3], [f[0] + 17, f[1] - 2 + i * 3]], '#f4eeda', false); };
    const lean = m === 'hurt' ? -k * .12 : bb * .1;
    g.save(); g.translate(0, 0); g.rotate(lean);
    const fa = foot(0), fb = foot(.5); drawLeg(fb, 1);
    /* ekor */
    const tp = []; let a = .06 + sin(ph - .4) * .08, x = -26, y = hipY - 8; for (let i = 0; i <= 7; i++) { tp.push([x, y]); a += sin(ph * (moving ? 1 : .6) - i * .5) * .1; x -= cos(a) * 15; y += sin(a) * 15 + .6; }
    limb(g, tp, 26, 4, S.col);
    /* badan */
    g.save(); g.translate(8, hipY - 16); g.rotate(-.3);
    ell(g, 0, 0, 46, 27, 0, S.col); g.save(); g.beginPath(); g.ellipse(0, 0, 46, 27, 0, 0, TAU); g.clip(); ell(g, 6, 20, 44, 16, 0, S.bel, false); g.fillStyle = S.dk; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-34 + i * 14, -27); g.lineTo(-27 + i * 14, -41); g.lineTo(-20 + i * 14, -27); g.fill(); } g.restore(); g.restore();
    drawLeg(fa, 0);
    /* lengan kecil */
    const ax = 36, ay = hipY - 14, aw = sin(ph * 2) * 4 + (bb ? bb * 10 : 0), arm = [[ax, ay], [ax + 8 + aw * .4, ay + 7], [ax + 15 + aw, ay + 4 + aw * .3]]; limb(g, arm, 6, 4, S.col);
    for (let i = 0; i < 2; i++) poly(g, [[arm[2][0] + 1, arm[2][1] + i * 2 - 1], [arm[2][0] + 8, arm[2][1] + i * 3 + 1], [arm[2][0], arm[2][1] + i * 2 + 2]], '#f4eeda', false);
    /* leher & kepala besar */
    const hx = 50 + bb * 22, hy = hipY - 52 + bb * 14 + (m === 'hurt' ? k * 6 : 0) + (moving ? sin(ph * 2) * 1.5 : sin(ph) * 1);
    limb(g, [[30, hipY - 28], [40, (hipY + hy) / 2 - 10], [hx - 6, hy + 4]], 30, 24, S.col);
    const jaw = m === 'attack' ? clamp(bb * 1.4, 0, 1) : m === 'hurt' ? .8 : .08;
    S.snout = 30; head(g, S, hx, hy, .12 + bb * .18 + (m === 'hurt' ? -k * .3 : 0), jaw, m === 'hurt' ? 'hurt' : 'mad');
    g.restore();
  }

  function draw(g, name, P) {
    const S = SPEC[name]; if (!S) return; g.save(); g.lineJoin = 'round';
    (S.biped ? trex : quad)(g, S, P || { m: 'idle', p: 0 }); g.restore();
  }

  /* ---------- sprite per frame (untuk peta Jelajah) ---------- */
  const SCALE = 2;
  function mk(name, mode, wh) {
    return (f, n) => ({ finish() {
      const S = SPEC[name], u = wh * SCALE / S.H, pad = 6, c = document.createElement('canvas');
      c.width = Math.ceil(S.W * u) + pad * 2; c.height = Math.ceil((S.H + 8) * u) + pad * 2;
      const g = c.getContext('2d'); g.translate(c.width / 2, c.height - pad - 2 * u); g.scale(-u, u);
      draw(g, name, { m: mode, p: f / n, k: 0 });
      return { c, w: c.width, h: c.height, ax: c.width / 2, ay: c.height - pad };
    } });
  }
  const WORLD_H = { wolf: 40, lion: 46, tiger: 42, deer: 56, rabbit: 24, trex: 86 };
  if (window.PPArt && PPArt.def) {
    Object.keys(SPEC).forEach(k => {
      PPArt.def('v_' + k, { s: .5, n: 8, mk: mk(k, 'walk', WORLD_H[k]) });
      PPArt.def('v_' + k + '_idle', { s: .5, n: 8, mk: mk(k, 'idle', WORLD_H[k]) });
      PPArt.def('v_' + k + '_run', { s: .5, n: 8, mk: mk(k, 'run', WORLD_H[k]) });
    });
  }
  if (window.PPArt && PPArt.def) { PPArt.def('deer', { s: .5, n: 8, mk: mk('deer', 'walk', WORLD_H.deer) }); PPArt.def('deer_idle', { s: .5, n: 8, mk: mk('deer', 'idle', WORLD_H.deer) }); PPArt.def('deer_run', { s: .5, n: 8, mk: mk('deer', 'run', WORLD_H.deer) }); }
  window.PPAnimal = { SPEC, draw, shade };
})();
