/* =========================================================
   CHIBI GURU — karakter guru gambar vektor (kode), proporsi sama dengan Pak Guru & Bu Fatimah.
   Pak Ahmad, Pak Bima, Bu Kartini, Bu Guru. Berjalan dengan siklus langkah sungguhan:
   kaki melangkah bergantian, lengan mengayun berlawanan, badan naik-turun, rok dan hijab ikut bergoyang.
   PPChibi.draw(ctx, nama, tinggi, fase(0..1), amp)  — titik acuan di tengah kaki, gambar ke atas.
   Dipakai oleh explore_life.js (Jelajah Dunia). Gambar diam (PNG) dibuat dari kode yang sama.
   ========================================================= */
(function () {
  'use strict';
  const OL = '#3a2012', SK = ['#ffe0c2', '#f6c49a'], TAU = Math.PI * 2;
  const CH = {
    guru_laki_0:       { m: 1, shirt: ['#d9a23a', '#b9801f'], pant: ['#7a4a22', '#5a3315'], hat: 1, glass: 0, belt: '#2b1a10' },
    guru_laki_1:       { m: 1, shirt: ['#3f84e8', '#2457b3'], pant: ['#27407a', '#1a2c58'], hat: 1, glass: 1, belt: '#1b1b2b' },
    guru_cewek_0:      { m: 0, shirt: ['#9a57d8', '#6f2fb0'], skirt: ['#7a3bb8', '#552288'], hij: ['#a867e6', '#7b3fc4'], pin: '#f4d65a' },
    guru_cewek_kaca_0: { m: 0, shirt: ['#46d06a', '#25a04a'], skirt: ['#27457c', '#1a2f5a'], hij: ['#8a5a3a', '#5d3a22'], pin: '#ffffff' }
  };
  const has = n => !!CH[n];

  function lin(g, y0, y1, a, b) { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, a); l.addColorStop(1, b); return l; }
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const fs = (g, fill) => { g.fillStyle = fill; g.fill(); g.stroke(); };

  function shoe(g, cx, y, w, lift) {
    g.save(); g.translate(0, -lift); rr(g, cx - w / 2, y - 8, w, 9, 4.5); fs(g, '#2a1a12'); g.fillStyle = '#ffffff22'; rr(g, cx - w / 2 + 2, y - 5.5, w - 6, 2.2, 1.1); g.fill(); g.restore();
  }
  function hand(g, x, y) { g.beginPath(); g.arc(x, y, 4.9, 0, TAU); fs(g, lin(g, y - 4, y + 4, SK[0], SK[1])); }
  function arm(g, sx, sy, ang, len, w, c, short) {
    g.save(); g.translate(sx, sy); g.rotate(ang);
    rr(g, -w / 2, -2, w, len, w / 2); fs(g, lin(g, 0, len, c[0], c[1]));
    if (short) { rr(g, -w / 2, len - 9, w, 9, 3); g.fillStyle = c[1]; g.fill(); }
    hand(g, 0, len + 0.5); g.restore();
  }

  function render(g, ch, ph, amp) {
    const s = Math.sin(ph * TAU) * amp, ab = Math.abs(s), bob = ab * 2.4, lg = Math.max(0, s) * 4.2, rg = Math.max(0, -s) * 4.2;
    g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 1.5;
    g.save(); g.translate(0, -bob);
    /* ---------- kaki / rok (di bawah badan) ---------- */
    if (ch.m) {
      [[-6.4, lg, s], [6.4, rg, -s]].forEach(([dx, lift, sw]) => {
        g.save(); g.translate(38 + dx, 90 + bob); g.rotate(sw * 0.2); g.translate(0, -lift * 0.5);
        rr(g, -6.4, -3, 12.8, 48 - lift * 0.4, 5.5); fs(g, lin(g, 0, 40, ch.pant[0], ch.pant[1]));
        g.beginPath(); g.moveTo(-6, 30); g.lineTo(6, 30); g.stroke();
        g.restore();
        shoe(g, 38 + dx + sw * 5.5, 137.5 + bob, 16, lift * 0.9);
      });
    } else {
      /* kaki mengintip di bawah rok */
      shoe(g, 38 - 6.5 + s * 4.2, 137.5 + bob, 14.5, lg * 0.9); shoe(g, 38 + 6.5 + s * 4.2 * -1, 137.5 + bob, 14.5, rg * 0.9);
      const sw = s * 2.6, hy = 127 + bob;
      g.beginPath(); g.moveTo(21, 86); g.quadraticCurveTo(17 + sw * .3, 108, 12 + sw, hy); g.quadraticCurveTo(38 + sw * 1.3, hy + 5 + ab * 1.2, 64 + sw, hy); g.quadraticCurveTo(59 + sw * .3, 108, 55, 86); g.closePath(); fs(g, lin(g, 86, 132, ch.skirt[0], ch.skirt[1]));
      g.strokeStyle = '#ffffff30'; g.lineWidth = 1; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(38 + i * 7, 96); g.quadraticCurveTo(38 + i * 9 + sw * .4, 112, 38 + i * 12 + sw, hy - 1); g.stroke(); } g.strokeStyle = OL; g.lineWidth = 1.5;
    }
    /* ---------- lengan belakang ---------- */
    const aL = -s * 0.55, aR = s * 0.55, ay = 58 + bob * 0; const lenA = ch.m ? 27 : 26;
    arm(g, 19.5, ay, 0.12 + aL, lenA, 10.4, ch.shirt, ch.m);
    /* ---------- badan ---------- */
    g.beginPath(); g.moveTo(17.5, 59); g.quadraticCurveTo(17.5, 53, 26, 53); g.lineTo(50, 53); g.quadraticCurveTo(58.5, 53, 58.5, 59); g.lineTo(57, ch.m ? 91 : 88); g.quadraticCurveTo(38, ch.m ? 95 : 92, 19, ch.m ? 91 : 88); g.closePath();
    fs(g, lin(g, 53, 94, ch.shirt[0], ch.shirt[1]));
    if (ch.m) {
      g.beginPath(); g.moveTo(31, 53); g.lineTo(38, 63); g.lineTo(45, 53); g.closePath(); fs(g, '#ffffff22');   // kerah
      g.beginPath(); g.moveTo(38, 63); g.lineTo(38, 91); g.stroke();
      rr(g, 43, 68, 9, 9, 1.6); g.fillStyle = ch.shirt[1] + '99'; g.fill(); g.stroke();                       // saku
      g.beginPath(); g.arc(38, 72, .9, 0, TAU); g.arc(38, 80, .9, 0, TAU); g.fillStyle = OL; g.fill();
      rr(g, 19.5, 86, 37, 5.4, 2); fs(g, ch.belt); rr(g, 35.5, 86.6, 5, 3.8, 1); g.fillStyle = '#e8c84a'; g.fill();
    } else {
      g.beginPath(); g.moveTo(38, 60); g.lineTo(38, 88); g.stroke();
      rr(g, 19.5, 85, 37, 4.8, 2); g.fillStyle = ch.skirt[0]; g.fill(); g.stroke();
    }
    /* ---------- lengan depan ---------- */
    arm(g, 56.5, ay, -0.12 + aR, lenA, 10.4, ch.shirt, ch.m);
    /* ---------- leher ---------- */
    rr(g, 33.5, 48, 9, 9, 3); fs(g, SK[1]);
    /* ---------- kepala ---------- */
    g.save(); g.translate(38, 54); g.rotate(s * 0.03); g.translate(-38, -54);
    if (!ch.m) {   // hijab belakang & bahu
      g.beginPath(); g.moveTo(38, 1); g.bezierCurveTo(8, 1, 6, 34, 9, 52); g.quadraticCurveTo(8, 62 + ab, 15 + s, 71); g.quadraticCurveTo(38, 77 + ab, 61 + s, 71); g.quadraticCurveTo(68, 62 + ab, 67, 52); g.bezierCurveTo(70, 34, 68, 1, 38, 1); g.closePath();
      fs(g, lin(g, 2, 76, ch.hij[0], ch.hij[1]));
    } else {      // rambut belakang + telinga
      g.beginPath(); g.ellipse(11.4, 32, 4, 5.4, 0, 0, TAU); fs(g, SK[0]); g.beginPath(); g.ellipse(64.6, 32, 4, 5.4, 0, 0, TAU); fs(g, SK[0]);
    }
    g.beginPath(); g.ellipse(38, 30, 26, 24.5, 0, 0, TAU); fs(g, lin(g, 6, 54, SK[0], SK[1]));
    if (ch.m) {
      g.beginPath(); g.moveTo(12.5, 25); g.quadraticCurveTo(13, 12, 26, 11); g.quadraticCurveTo(38, 14, 50, 11); g.quadraticCurveTo(63, 12, 63.5, 25); g.quadraticCurveTo(60, 17, 50, 17); g.quadraticCurveTo(38, 19, 26, 17); g.quadraticCurveTo(16, 17, 12.5, 25); g.closePath(); fs(g, '#241812');
      /* songkok */
      g.beginPath(); g.moveTo(14.5, 17); g.lineTo(17, 3); g.quadraticCurveTo(38, -2, 59, 3); g.lineTo(61.5, 17); g.quadraticCurveTo(38, 21, 14.5, 17); g.closePath(); fs(g, lin(g, 0, 20, '#2a2a2e', '#0e0e12'));
      g.strokeStyle = '#ffffff25'; g.beginPath(); g.moveTo(22, 9); g.quadraticCurveTo(38, 6, 54, 9); g.stroke(); g.strokeStyle = OL;
    } else {
      /* kerudung depan: bingkai wajah */
      g.beginPath(); g.moveTo(38, 3); g.bezierCurveTo(14, 3, 11, 24, 13.5, 35); g.bezierCurveTo(17, 22, 26, 15, 38, 15); g.bezierCurveTo(50, 15, 59, 22, 62.5, 35); g.bezierCurveTo(65, 24, 62, 3, 38, 3); g.closePath(); fs(g, lin(g, 4, 34, ch.hij[0], ch.hij[1]));
      g.beginPath(); g.arc(58, 50, 2.8, 0, TAU); fs(g, ch.pin);
    }
    /* wajah */
    const ey = 33, eyes = [28.8, 47.2];
    eyes.forEach(x => { g.beginPath(); g.ellipse(x, ey, 4.1, 5.5, 0, 0, TAU); g.fillStyle = '#2a1608'; g.fill(); g.beginPath(); g.arc(x + 1.2, ey - 1.8, 1.5, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(x - 1, ey + 2, .8, 0, TAU); g.fill(); });
    g.strokeStyle = '#3a2012'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(24.5, 25.5); g.quadraticCurveTo(29.5, 22.5, 34.5, 25.5); g.moveTo(41.5, 25.5); g.quadraticCurveTo(46.5, 22.5, 51.5, 25.5); g.stroke();
    g.beginPath(); g.ellipse(22.5, 41, 4.8, 3, 0, 0, TAU); g.ellipse(53.5, 41, 4.8, 3, 0, 0, TAU); g.fillStyle = '#ff8f8666'; g.fill();
    g.beginPath(); g.moveTo(38, 36.5); g.quadraticCurveTo(39.6, 38.4, 38, 39.4); g.lineWidth = 1; g.stroke(); g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(32.5, 43); g.quadraticCurveTo(38, 49.5, 43.5, 43); g.quadraticCurveTo(38, 45.6, 32.5, 43); g.closePath(); g.fillStyle = '#c4423a'; g.fill(); g.stroke();
    if (ch.glass) {
      g.lineWidth = 1.5; g.strokeStyle = '#1c1c24'; eyes.forEach(x => { g.beginPath(); g.ellipse(x, ey, 7.6, 7.2, 0, 0, TAU); g.fillStyle = '#ffffff22'; g.fill(); g.stroke(); });
      g.beginPath(); g.moveTo(36.5, ey); g.quadraticCurveTo(38, ey - 2, 39.5, ey); g.stroke(); g.beginPath(); g.moveTo(22.5, ey - 1); g.lineTo(14.5, ey - 3); g.moveTo(53.5, ey - 1); g.lineTo(61.5, ey - 3); g.stroke(); g.strokeStyle = OL;
    }
    g.restore(); g.restore();
  }

  /* gambar di kanvas pemakai: (0,0) = tengah kaki, tinggi = h px */
  function draw(ctx, name, h, ph, amp) {
    const ch = CH[name]; if (!ch) return false; const k = h / 138;
    ctx.save(); ctx.scale(k, k); ctx.translate(-38, -138); render(ctx, ch, ph || 0, amp == null ? 1 : amp); ctx.restore(); return true;
  }
  /* diam: napas pelan */
  function still(name, scale) {
    const c = document.createElement('canvas'), k = scale || 3; c.width = 76 * k; c.height = 138 * k; const g = c.getContext('2d'); g.scale(k, k);
    const ch = CH[name]; render(g, ch, 0, 0); return c;
  }
  window.PPChibi = { has, draw, still, names: Object.keys(CH) };
})();
