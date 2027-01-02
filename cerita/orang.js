/* =====================================================================
   PPOrang - karakter animasi buatan kode (vektor, tajam di ukuran berapa pun)
   14 karakter, 4 arah (kanan, kiri, bawah/depan, atas/belakang), jalan + diam.

   PAKAI:
     <script src="js/orang.js"></script>
     PPOrang.draw(ctx, x, y, skala, PPOrang.CHARS.ujang.o, waktuDetik, {jalan:true, arah:'kanan'});
   (x,y) = titik kaki. Tinggi karakter = sekitar 86 * skala piksel.
   arah: 'kanan' | 'kiri' | 'bawah' | 'atas'
   Opsi pakaian ada di PPOrang.CHARS[id].o (boleh dibuat sendiri).
   ===================================================================== */
(function (root) {
  'use strict';
  const OL = '#2b1a12';
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function drawFB(c, x, y, s, o, t, st) {
    st = st || {}; const walk = !!st.jalan, arah = st.arah || 'kanan';
    const side = arah === 'kanan' || arah === 'kiri', front = arah === 'bawah', back = arah === 'atas';
    const flip = arah === 'kiri' ? -1 : 1;
    c.save(); c.translate(x, y); c.scale(s * flip, s); c.lineJoin = c.lineCap = 'round';
    const ph = t * 11, sw = walk ? Math.sin(ph) : 0;
    const bob = walk ? Math.abs(Math.cos(ph)) * 2.4 : Math.sin(t * 2.3) * 0.8;
    const F = col => { c.fillStyle = col; c.fill(); }, K = w => { c.lineWidth = w || 2.4; c.strokeStyle = OL; c.stroke(); };
    const hy = -66, shoe = o.shoe || '#3b2a22';
    // bayangan
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 1, 20, 6, 0, 0, 7); c.fill();
    // ---- kaki
    const longSkirt = o.sarung;
    for (const k of [-1, 1]) {
      const lx = side ? k * 6 + k * sw * 4.5 : k * 6.5;
      const lift = walk ? Math.max(0, k * sw) * 3 : 0;
      if (!longSkirt || !(side || front || back)) { }
      rr(c, lx - 4.5, -23 - lift, 9, 22, 3); F(o.skirt || o.sarung ? o.skin : o.bottom); K();
      c.beginPath(); c.ellipse(lx + (side ? 1 : 0), -1.5 - lift, 7, 4, 0, 0, 7); F(shoe); K(2);
    }
    c.translate(walk ? Math.sin(ph) * 1.5 : 0, -bob);
    if (walk) { c.translate(0, -24); c.rotate(Math.sin(ph) * .035); c.translate(0, 24); }
    if (st.behind) st.behind(c);
    // ---- tas (belakang badan pada tampak samping)
    if (o.bag && side) { rr(c, -22, -52, 12, 26, 5); F(o.bag); K(); }
    // ---- badan
    rr(c, -14, -52, 28, 31, 8); F(o.top); K();
    if (o.stripes) { c.save(); rr(c, -14, -52, 28, 31, 8); c.clip(); c.fillStyle = o.stripes; for (let yy = -48; yy < -22; yy += 9) c.fillRect(-15, yy, 30, 4); c.restore(); rr(c, -14, -52, 28, 31, 8); K(); }
    if (o.skirt) { c.beginPath(); c.moveTo(-14, -30); c.lineTo(14, -30); c.lineTo(19, -9); c.lineTo(-19, -9); c.closePath(); F(o.bottom); K(); }
    else if (o.sarung) {
      c.beginPath(); c.moveTo(-14, -30); c.lineTo(14, -30); c.lineTo(17, -4); c.lineTo(-17, -4); c.closePath(); F(o.sarung); K();
      c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1.6; for (let i = -16; i <= 16; i += 6) { c.beginPath(); c.moveTo(i, -30); c.lineTo(i * 1.2, -4); c.stroke(); } for (let yy = -26; yy < -4; yy += 6) { c.beginPath(); c.moveTo(-20, yy); c.lineTo(20, yy); c.stroke(); } c.restore();
    } else { rr(c, -14, -28, 28, 8, 3); F(o.bottom); K(); }
    if (o.tie && !back) { c.beginPath(); c.moveTo(0, -51); c.lineTo(-4, -44); c.lineTo(0, -30); c.lineTo(4, -44); c.closePath(); F(o.tie); K(1.8); }
    if (o.collar && !back) { c.beginPath(); c.moveTo(-8, -52); c.lineTo(0, -44); c.lineTo(8, -52); c.strokeStyle = o.collar; c.lineWidth = 3; c.stroke(); }
    if (o.sash) { rr(c, -14.5, -33, 29, 6, 2); F(o.sash); K(2); }
    if (o.bag && (front || back)) { if (back) { rr(c, -11, -50, 22, 26, 6); F(o.bag); K(); } else { c.beginPath(); c.moveTo(-9, -52); c.lineTo(-9, -36); c.moveTo(9, -52); c.lineTo(9, -36); c.lineWidth = 3; c.strokeStyle = o.bag; c.stroke(); } }
    if (st.mid) st.mid(c);
    // ---- lengan
    for (const k of [-1, 1]) {
      const ov = st.arm && st.arm(k);
      if (ov) {
        c.beginPath(); c.moveTo(k * 14, -47); c.lineTo(ov.ex, ov.ey); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
        c.beginPath(); c.moveTo(ov.ex, ov.ey); c.lineTo(ov.hx, ov.hy); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
        c.beginPath(); c.moveTo(k * 14, -47); c.lineTo(ov.ex, ov.ey); c.lineWidth = 4.4; c.strokeStyle = o.top; c.stroke();
        c.beginPath(); c.moveTo(ov.ex, ov.ey); c.lineTo(ov.hx, ov.hy); c.lineWidth = 3.6; c.strokeStyle = o.skin; c.stroke();
        c.beginPath(); c.arc(ov.hx, ov.hy, 4, 0, 7); F(o.skin); K(2); continue;
      }
      let ex, ey;
      if (side) { const a = walk ? -k * sw * 7 : 0; ex = k * 19 + a * .3; ey = -28 + Math.abs(a) * .3; }
      else { const a = walk ? k * sw * 3.2 : 0; ex = k * 19.5; ey = -28 + a; }
      c.beginPath(); c.moveTo(k * 14, -47); c.lineTo(ex, ey); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
      c.beginPath(); c.moveTo(k * 14, -47); c.lineTo(ex, ey); c.lineWidth = 4.4; c.strokeStyle = o.top; c.stroke();
      c.beginPath(); c.arc(ex, ey + 2, 4, 0, 7); F(o.skin); K(2);
    }
    // ---- kepala: lapisan belakang
    const hs = o.hs || 'short';
    if (hs === 'hijab') { c.beginPath(); c.arc(0, hy + 1, 22, 0, 7); F(o.hc || '#fff'); K(); rr(c, -18, -52, 36, 18, 9); F(o.hc || '#fff'); K(); }
    if (hs === 'ponytail') {
      if (side) { c.beginPath(); c.ellipse(-17, hy + 6, 6, 12, .3, 0, 7); F(o.hair); K(); }
      else if (back) { c.beginPath(); c.ellipse(0, hy + 14, 7, 15, 0, 0, 7); F(o.hair); K(); }
      else { c.beginPath(); c.ellipse(-17, hy + 8, 5, 11, .15, 0, 7); c.ellipse(17, hy + 8, 5, 11, -.15, 0, 7); F(o.hair); K(); }
    }
    if (hs === 'braids') {
      const bx = side ? [-17] : [-17, 17];
      for (const b of bx) { for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(b * (back || front ? 1 : 1), hy + 6 + i * 6, 5, 4.2, 0, 0, 7); F(o.hair); K(1.8); } c.beginPath(); c.arc(b, hy + 30, 3.4, 0, 7); F(o.bow || '#e8710a'); K(1.6); }
      if (back) { c.beginPath(); c.ellipse(0, hy + 6, 6, 14, 0, 0, 7); F(o.hair); K(); }
    }
    if (hs === 'bun') { c.beginPath(); c.arc(side ? -9 : 0, hy - 19, 8, 0, 7); F(o.hair); K(); }
    // kepala utama
    c.beginPath(); c.ellipse(0, hy, 16.5, 17.5, 0, 0, 7); F(o.skin); K();
    if (!side) { c.beginPath(); c.arc(-16.6, hy + 2, 3.3, 0, 7); c.arc(16.6, hy + 2, 3.3, 0, 7); F(o.skin); K(1.8); c.beginPath(); c.ellipse(0, hy, 16.5, 17.5, 0, 0, 7); F(o.skin); K(); }
    if (hs === 'hijab') { c.beginPath(); c.ellipse(0, hy + 1, 13, 14, 0, 0, 7); F(o.skin); }
    // ---- rambut depan / penutup
    if (hs === 'curly') {
      const n = 9; for (let i = 0; i < n; i++) { const a = Math.PI * (1.02 + .96 * i / (n - 1)); c.beginPath(); c.arc(Math.cos(a) * 15, hy - 2 + Math.sin(a) * 16, 7.5, 0, 7); F(o.hair); K(2); }
      c.beginPath(); c.arc(0, hy - 8, 15, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); F(o.hair);
      if (back) { c.beginPath(); c.ellipse(0, hy, 17.5, 18.5, 0, 0, 7); F(o.hair); K(); }
    } else if (hs === 'short' || hs === 'ponytail' || hs === 'braids' || hs === 'bun') {
      if (back) { c.beginPath(); c.ellipse(0, hy, 17.2, 18, 0, 0, 7); F(o.hair); K(); }
      else { c.beginPath(); c.arc(0, hy - 1, 18.5, Math.PI * 1.04, Math.PI * 1.96); c.lineTo(15, hy - 9); c.quadraticCurveTo(2, hy - 13, -15, hy - 7); c.closePath(); F(o.hair); K(); }
    } else if (hs === 'hijab') {
      if (back) { c.beginPath(); c.arc(0, hy + 1, 22, 0, 7); F(o.hc || '#fff'); K(); }
      else { c.beginPath(); c.arc(0, hy + 1, 22, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(0, hy - 12, -20, hy - 6); c.closePath(); F(o.hc || '#fff'); K(); }
    }
    if (o.peci) { c.beginPath(); c.moveTo(-14, hy - 12); c.quadraticCurveTo(0, hy - 27, 14, hy - 12); c.lineTo(14, hy - 7); c.lineTo(-14, hy - 7); c.closePath(); F(o.peci); K(); }
    if (o.udeng) { c.beginPath(); c.moveTo(-16, hy - 9); c.quadraticCurveTo(0, hy - 24, 16, hy - 9); c.lineTo(16, hy - 3); c.lineTo(-16, hy - 3); c.closePath(); F(o.udeng); K(); c.beginPath(); c.moveTo(side ? 8 : -5, hy - 20); c.lineTo(side ? 14 : 0, hy - 31); c.lineTo(side ? 20 : 5, hy - 20); c.closePath(); F(o.udeng); K(2); c.fillStyle = '#ffc83d'; c.fillRect(-16, hy - 8, 32, 2.4); }
    if (o.helm) { c.beginPath(); c.arc(0, hy - 2, 19.5, Math.PI, 0); c.lineTo(19.5, hy - 1); c.lineTo(-19.5, hy - 1); c.closePath(); F(o.helm); K(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-3, hy - 21, 6, 20); c.beginPath(); c.moveTo(-17, hy + 2); c.lineTo(-14, hy + 14); c.moveTo(17, hy + 2); c.lineTo(14, hy + 14); c.lineWidth = 1.8; c.strokeStyle = OL; c.stroke(); }
    if (o.bow && hs !== 'braids') { c.beginPath(); c.arc(side ? -15 : -12, hy - 10, 4.5, 0, 7); F(o.bow); K(1.8); }
    if (o.flower) { c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(side ? -12 : 12, hy - 11, 4.2, 0, 7); c.fill(); c.fillStyle = '#ff7043'; c.beginPath(); c.arc(side ? -12 : 12, hy - 11, 1.8, 0, 7); c.fill(); c.lineWidth = 1.6; c.strokeStyle = OL; c.beginPath(); c.arc(side ? -12 : 12, hy - 11, 4.2, 0, 7); c.stroke(); }
    // ---- wajah
    if (!back) {
      const ex = side ? 2 : 0, sp = side ? 5.5 : 6;
      c.fillStyle = OL; c.beginPath(); c.arc(-sp + ex, hy + 1, 2.3, 0, 7); c.arc(sp + ex, hy + 1, 2.3, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-sp + .7 + ex, hy, .8, 0, 7); c.arc(sp + .7 + ex, hy, .8, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,110,110,.35)'; c.beginPath(); c.arc(-9.5 + ex, hy + 6, 3.4, 0, 7); c.arc(9.5 + ex, hy + 6, 3.4, 0, 7); c.fill();
      const nb = typeof st.bicara === 'number';
      const talk = nb ? (st.bicara > .04 ? .9 + st.bicara * 4.6 : 0) : (st.bicara ? (Math.sin(t * 16) > 0 ? 3.2 : 1) : 0);
      if (talk) { c.beginPath(); c.ellipse(1 * (side ? 1 : 0) + ex, hy + 7, nb ? 2.4 + st.bicara * 1.6 : 3.2, talk, 0, 0, 7); F('#7a2e22'); K(1.6); }
      else { c.beginPath(); c.arc((side ? 1 : 0) + ex, hy + 5, 4.4, .15 * Math.PI, .85 * Math.PI); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); }
      if (o.glass) { c.lineWidth = 1.8; c.strokeStyle = OL; c.beginPath(); c.arc(-sp + ex, hy + 1, 5.2, 0, 7); c.moveTo(sp + ex + 5.2, hy + 1); c.arc(sp + ex, hy + 1, 5.2, 0, 7); c.moveTo(-sp + ex + 5.2, hy + 1); c.lineTo(sp + ex - 5.2, hy + 1); c.stroke(); }
    }
    if (st.front) st.front(c);
    c.restore();
  }

  /* ---------- tampak samping: tulang sendi asli (paha, betis, lutut, bahu, siku) ---------- */
  function drawSide(c, x, y, s, o, t, st) {
    const walk = !!st.jalan, flip = st.arah === 'kiri' ? -1 : 1;
    const ph = t * 9.5, sn = Math.sin, cs = Math.cos;
    c.save(); c.translate(x, y); c.scale(s * flip, s); c.lineJoin = c.lineCap = 'round';
    const F = col => { c.fillStyle = col; c.fill(); }, K = w => { c.lineWidth = w || 2.4; c.strokeStyle = OL; c.stroke(); };
    const rot = (px, py, a) => [px * cs(a) - py * sn(a), px * sn(a) + py * cs(a)];
    const limb = (pts, w, col, shade) => {
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.strokeStyle = OL; c.stroke();
      c.lineWidth = w - 3.6; c.strokeStyle = col; c.stroke(); if (shade) { c.strokeStyle = 'rgba(0,0,0,.2)'; c.stroke(); }
    };
    // gaya jalan: i=0 kaki dekat, i=1 kaki jauh
    const gait = i => { const p = ph + i * Math.PI; return walk ? { h: .6 * sn(p), k: .1 + .95 * Math.pow(Math.max(0, cs(p + .3)), 1.3) } : { h: i ? .09 : -.09, k: .04 }; };
    const g = [gait(0), gait(1)], HIP = -24, TH = 12, SH = 12.5;
    const legs = g.map(q => { const kx = TH * sn(q.h), ky = HIP + TH * cs(q.h); const a2 = q.h - q.k; return { kx, ky, fx: kx + SH * sn(a2), fy: ky + SH * cs(a2), a2 }; });
    const dy = -Math.max(legs[0].fy, legs[1].fy);       // kaki terendah selalu menyentuh tanah
    const bob = walk ? Math.abs(sn(ph)) * -1.2 : sn(t * 2.3) * .6;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(1, 1, 19, 5.5, 0, 0, 7); c.fill();
    c.translate(0, dy + bob);
    const legCol = (o.skirt || o.sarung) ? o.skin : o.bottom, shoe = o.shoe || '#3b2a22';
    const drawLeg = (i, shade) => { const L = legs[i]; limb([[0, HIP], [L.kx, L.ky], [L.fx, L.fy]], 10, legCol, shade);
      c.save(); c.translate(L.fx + 3.5, L.fy - 1.5); c.rotate(L.a2 * .35); c.beginPath(); c.ellipse(0, 0, 7.5, 4.2, 0, 0, 7); F(shoe); K(2); c.restore(); };
    const lean = walk ? .07 + .02 * sn(2 * ph) : .01;
    const armA = i => walk ? (i ? 1 : -1) * .62 * sn(ph) : (i ? .06 : -.04);
    const SHY = -47;
    const drawArm = (i, shade) => { const a = armA(i), e = walk ? .22 + .75 * Math.max(0, a) + .1 : .15;
      let sx = 0, sy = SHY, ex = sx + 10 * sn(a), ey = sy + 10 * cs(a), hx = ex + 10 * sn(a + e), hy2 = ey + 10 * cs(a + e);
      const ov = st.armS && st.armS(i); if (ov) { ex = ov.ex; ey = ov.ey; hx = ov.hx; hy2 = ov.hy; }
      limb([[sx, sy], [ex, ey]], 9, o.top, shade); limb([[ex, ey], [hx, hy2]], 8, o.skin, shade);
      c.beginPath(); c.arc(hx, hy2, 3.8, 0, 7); F(o.skin); K(1.8); if (shade) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fill(); } };
    if (st.behind) st.behind(c);
    // --- lapisan jauh
    drawArm(1, true); drawLeg(1, true);
    // --- badan (miring ke depan)
    c.save(); c.translate(0, HIP); c.rotate(lean); c.translate(0, -HIP);
    if (o.bag) { rr(c, -19, -50, 12, 27, 5); F(o.bag); K(); }
    const swing = walk ? (sn(g[0].h) + sn(g[1].h)) * 3 : 0;
    if (o.skirt) { c.beginPath(); c.moveTo(-10, -31); c.lineTo(10, -31); c.lineTo(14 + swing, -8); c.lineTo(-14 + swing * .5, -8); c.closePath(); F(o.bottom); K(); }
    else if (o.sarung) { c.beginPath(); c.moveTo(-10, -31); c.lineTo(10, -31); c.lineTo(12 + swing * .6, -4); c.lineTo(-12 + swing * .3, -4); c.closePath(); F(o.sarung); K(); c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1.6; for (let yy = -26; yy < -4; yy += 6) { c.beginPath(); c.moveTo(-20, yy); c.lineTo(20, yy); c.stroke(); } for (let i = -12; i <= 12; i += 6) { c.beginPath(); c.moveTo(i, -31); c.lineTo(i * 1.1 + swing * .4, -4); c.stroke(); } c.restore(); }
    else { rr(c, -10, -31, 20, 11, 4); F(o.bottom); K(); }
    rr(c, -10, -52, 20, 29, 8); F(o.top); K();
    if (o.stripes) { c.save(); rr(c, -10, -52, 20, 29, 8); c.clip(); c.fillStyle = o.stripes; for (let yy = -48; yy < -24; yy += 9) c.fillRect(-12, yy, 24, 4); c.restore(); rr(c, -10, -52, 20, 29, 8); K(); }
    if (o.sash) { rr(c, -10.5, -34, 21, 6, 2); F(o.sash); K(2); }
    if (o.tie) { c.beginPath(); c.moveTo(8, -50); c.lineTo(4, -43); c.lineTo(8, -30); c.lineTo(11, -43); c.closePath(); F(o.tie); K(1.6); }
    // --- lapisan dekat (kaki dan lengan di depan badan)
    c.restore();
    drawLeg(0, false);
    c.save(); c.translate(0, HIP); c.rotate(lean); c.translate(0, -HIP); drawArm(0, false);
    if (st.hand) st.hand(c);
    // --- kepala
    const hx = 2, HY = -66, hs = o.hs || 'short', sw = walk ? sn(ph - 1) : sn(t * 1.7) * .3;
    c.save(); c.translate(hx, HY + 2); c.rotate(-lean * .7 + (walk ? sn(ph) * .02 : 0)); c.translate(-hx, -(HY + 2));
    rr(c, -2, HY + 14, 8, 8, 3); F(o.skin); K(1.8);                       // leher
    const tail = (ax, ay, len, wd, ang, col) => { c.save(); c.translate(ax, ay); c.rotate(ang); c.beginPath(); c.ellipse(0, len / 2, wd, len / 2, 0, 0, 7); F(col); K(); c.restore(); };
    if (hs === 'hijab') { c.beginPath(); c.arc(-1, HY + 1, 21, 0, 7); F(o.hc || '#fff'); K(); rr(c, -14, HY + 14, 27, 24, 9); F(o.hc || '#fff'); K(); }
    if (hs === 'ponytail') tail(-12, HY - 4, 26, 6, .5 + sw * .45, o.hair);
    if (hs === 'braids') { c.save(); c.translate(-12, HY); c.rotate(sw * .3); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-3, 6 + i * 6, 5, 4.2, 0, 0, 7); F(o.hair); K(1.8); } c.beginPath(); c.arc(-3, 30, 3.4, 0, 7); F(o.bow || '#e8710a'); K(1.6); c.restore(); }
    if (hs === 'bun') { c.beginPath(); c.arc(-7, HY - 20, 8, 0, 7); F(o.hair); K(); }
    if (hs === 'hijab') { c.beginPath(); c.ellipse(hx + 1.5, HY + 2, 11.5, 14, 0, 0, 7); F(o.skin); K(2); }
    else { c.beginPath(); c.ellipse(hx, HY, 15.5, 17.2, 0, 0, 7); F(o.skin); K(); }
    // telinga dan hidung
    if (hs !== 'hijab') { c.beginPath(); c.ellipse(hx - 4, HY + 3, 3, 4.2, 0, 0, 7); F(o.skin); K(1.6); }
    c.beginPath(); c.arc(hx + 14.5, HY + 3.5, 2.8, -Math.PI * .6, Math.PI * .6); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke();
    // rambut / penutup
    if (hs === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI * (.86 + 1.0 * i / 8); c.beginPath(); c.arc(hx + Math.cos(a) * 14, HY - 1 + Math.sin(a) * 15.5, 7.3, 0, 7); F(o.hair); K(2); } c.beginPath(); c.arc(hx - 1, HY - 8, 14, Math.PI, 2 * Math.PI); F(o.hair); }
    else if (hs === 'short' || hs === 'ponytail' || hs === 'braids' || hs === 'bun') {
      c.beginPath(); c.ellipse(hx - .5, HY - .5, 17.4, 18.6, 0, Math.PI * .72, Math.PI * 1.8); c.lineTo(hx + 12.5, HY - 9); c.quadraticCurveTo(hx + 3, HY - 12, hx - 6, HY - 3); c.lineTo(hx - 8, HY + 5); c.closePath(); F(o.hair); K(); }
    else if (hs === 'hijab') { c.beginPath(); c.arc(-1, HY + 1, 21, Math.PI * .85, Math.PI * 1.78); c.quadraticCurveTo(hx + 8, HY - 12, hx + 11, HY - 6); c.lineTo(hx + 10, HY + 12); c.quadraticCurveTo(hx - 6, HY + 14, hx - 10, HY + 4); c.closePath(); F(o.hc || '#fff'); K(); }
    if (o.peci) { c.save(); c.translate(hx, HY - 9); c.rotate(.06); c.beginPath(); c.moveTo(-14, 2); c.quadraticCurveTo(-1, -17, 14, 2); c.lineTo(14, 6); c.lineTo(-14, 6); c.closePath(); F(o.peci); K(); c.restore(); }
    if (o.udeng) { c.beginPath(); c.moveTo(hx - 15, HY - 7); c.quadraticCurveTo(hx, HY - 22, hx + 15, HY - 7); c.lineTo(hx + 15, HY - 1); c.lineTo(hx - 15, HY - 1); c.closePath(); F(o.udeng); K(); c.beginPath(); c.moveTo(hx + 4, HY - 17); c.lineTo(hx + 10, HY - 29); c.lineTo(hx + 17, HY - 15); c.closePath(); F(o.udeng); K(2); c.fillStyle = '#ffc83d'; c.fillRect(hx - 15, HY - 6, 30, 2.4); }
    if (o.helm) { c.beginPath(); c.ellipse(hx, HY - 2, 19.5, 18.5, 0, Math.PI, 2 * Math.PI); c.lineTo(hx + 19.5, HY + 1); c.lineTo(hx - 19.5, HY + 1); c.closePath(); F(o.helm); K(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(hx - 3, HY - 21, 6, 20); c.beginPath(); c.moveTo(hx + 4, HY + 1); c.lineTo(hx + 9, HY + 14); c.lineWidth = 1.8; c.strokeStyle = OL; c.stroke(); }
    if (o.bow && hs !== 'braids') { c.beginPath(); c.arc(hx - 9, HY - 14, 4.5, 0, 7); F(o.bow); K(1.8); }
    if (o.flower) { c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(hx - 5, HY - 14, 4.2, 0, 7); c.fill(); c.fillStyle = '#ff7043'; c.beginPath(); c.arc(hx - 5, HY - 14, 1.8, 0, 7); c.fill(); c.lineWidth = 1.6; c.strokeStyle = OL; c.beginPath(); c.arc(hx - 5, HY - 14, 4.2, 0, 7); c.stroke(); }
    // wajah
    const ex = hx + 7.5; c.fillStyle = OL; c.beginPath(); c.arc(ex, HY + 1.5, 2.4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + .8, HY + .6, .85, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,110,110,.38)'; c.beginPath(); c.arc(ex - 2, HY + 8, 3.2, 0, 7); c.fill();
    if (st.bicara) { const m = Math.sin(t * 16) > 0 ? 3 : 1; c.beginPath(); c.ellipse(ex + 3, HY + 10, 2.8, m, 0, 0, 7); F('#7a2e22'); K(1.5); }
    else { c.beginPath(); c.arc(ex + 2.5, HY + 7.5, 3.6, .2 * Math.PI, .85 * Math.PI); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); }
    if (o.glass) { c.lineWidth = 1.8; c.strokeStyle = OL; c.beginPath(); c.arc(ex + .5, HY + 1.5, 5.4, 0, 7); c.moveTo(ex - 5, HY + 1.5); c.lineTo(hx - 5, HY + 2); c.stroke(); }
    c.restore(); c.restore();
    if (st.front) st.front(c);
    c.restore();
  }
  function draw(c, x, y, s, o, t, st) {
    st = st || {};
    if (st.arah === 'kanan' || st.arah === 'kiri' || !st.arah) return drawSide(c, x, y, s, o, t, st);
    return drawFB(c, x, y, s, o, t, st);
  }
  const KELAS = { putih: '#ffffff', merah: '#c62828' };
  const SD = (extra) => Object.assign({ top: '#ffffff', bottom: '#c62828', tie: '#c62828' }, extra);
  const CHARS = {
    siswa:    { nama: 'Siswa',          o: SD({ skin: '#e0a877', hair: '#2a1a12', hs: 'short', bag: '#2b6cb0' }) },
    siswi:    { nama: 'Siswi',          o: SD({ skin: '#e8b58a', hair: '#2a1a12', hs: 'ponytail', skirt: true, bag: '#d6336c', bow: '#ffd54f' }) },
    siswi_hijab: { nama: 'Siswi berhijab', o: SD({ skin: '#e8b58a', hs: 'hijab', hc: '#ffffff', skirt: true, bag: '#2e7d32' }) },
    ujang:    { nama: 'Ujang',          o: { skin: '#d9a066', hair: '#2a1a12', hs: 'short', helm: '#d32f2f', top: '#fbc02d', bottom: '#1e4fa3', bag: null } },
    sari:     { nama: 'Sari',           o: { skin: '#d9a066', hair: '#3b2416', hs: 'braids', bow: '#e8710a', top: '#43a047', bottom: '#f4d35e', skirt: true } },
    dimas:    { nama: 'Dimas',          o: SD({ skin: '#e8b58a', hair: '#1b1b1b', hs: 'short', bag: '#00838f' }) },
    bela:     { nama: 'Bela',           o: SD({ skin: '#f0c8a0', hair: '#2a1a12', hs: 'ponytail', skirt: true, glass: true, flower: true, bag: null }) },
    mario:    { nama: 'Mario',          o: { skin: '#a8663a', hair: '#2b1608', hs: 'curly', top: '#d32f2f', bottom: '#1e4fa3' } },
    marta:    { nama: 'Marta',          o: { skin: '#b97a4a', hair: '#2a1a12', hs: 'ponytail', glass: true, flower: true, top: '#c2185b', stripes: '#ffd54f', bottom: '#d32f2f', skirt: true, shoe: '#d6336c' } },
    rizal:    { nama: 'Rizal',          o: { skin: '#e0a877', hair: '#2a1a12', hs: 'short', peci: '#1b1b1b', top: '#fafafa', bottom: '#1565c0', sarung: '#1565c0', collar: '#cfd8dc' } },
    wayan:    { nama: 'Wayan',          o: { skin: '#d9a066', hair: '#2a1a12', hs: 'short', udeng: '#fafafa', top: '#fafafa', bottom: '#fafafa', sarung: '#f9a825', sash: '#f9a825' } },
    maria:    { nama: 'Maria',          o: { skin: '#e8b98d', hair: '#3b2416', hs: 'ponytail', bow: '#d6336c', top: '#ffffff', bottom: '#3949ab', skirt: true, bag: '#e8710a' } },
    chen:     { nama: 'Chen',           o: { skin: '#f1c9a0', hair: '#1b1b1b', hs: 'short', top: '#c62828', bottom: '#1b1b1b', collar: '#f9a825' } },
    joni:     { nama: 'Joni',           o: SD({ skin: '#a8663a', hair: '#2b1608', hs: 'curly', bag: '#7b1fa2' }) }
  };
  root.PPOrang = { draw, CHARS, IDS: Object.keys(CHARS) };
})(typeof window !== 'undefined' ? window : this);
