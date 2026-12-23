/* =========================================================
   KARAKTER KREATOR — pembuat karakter gaya "What does your wizard look like?"
   Pilihan: Gaya Rambut (6, termasuk hijab), Warna Rambut, Warna Mata, Warna Kulit (masing-masing 6).
   Karakter chibi digambar penuh dengan kode (kanvas 2D), jadi bisa diwarnai bebas dan beranimasi (napas, kedip).
   API:
     PPChar.get()                      -> {s,hc,ec,sk} (disimpan di localStorage 'pp_char_cfg_v1')
     PPChar.open({value,onDone})       -> buka layar pembuat karakter
     PPChar.draw(ctx, cfg, t)          -> gambar karakter utuh di kanvas 200x260 (transformasi diatur pemanggil)
     PPChar.portrait(cfg, size)        -> dataURL potret kepala-bahu (untuk avatar di bilah atas)
   Dipasang otomatis: tombol "Buat karakter sendiri" muncul di bawah "Pilih karakter" pada layar profil siswa.
   Made by Didit Fakhrullah
   ========================================================= */
(function (root) {
  'use strict';
  const HAIR = [['Pirang Muda', 0xf6e58d], ['Pirang Tua', 0xe3b866], ['Cokelat Muda', 0xa8773f], ['Cokelat', 0x6b4226], ['Hitam', 0x2f2a2e], ['Merah', 0xc4573a]];
  const EYES = [['Cokelat Muda', 0xa8754a], ['Cokelat Tua', 0x5b3a28], ['Jingga', 0xe58a2b], ['Kuning', 0xe2c21e], ['Hijau', 0x56c13a], ['Biru', 0x2d5be0]];
  const SKIN = [['Kulit 1', 0xfde3d0], ['Kulit 2', 0xf9c8aa], ['Kulit 3', 0xe2a679], ['Kulit 4', 0xc16a45], ['Kulit 5', 0x8c3f21], ['Kulit 6', 0x45261c]];
  const STYLES = ['Pendek', 'Bob', 'Panjang', 'Kuncir', 'Keriting', 'Hijab'];
  const KEY = 'pp_char_cfg_v1';
  const hexc = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
  const css = (c, a) => a == null ? 'rgb(' + c.map(v => Math.round(v)).join(',') + ')' : 'rgba(' + c.map(v => Math.round(v)).join(',') + ',' + a + ')';
  const shade = (c, f) => c.map(v => Math.max(0, Math.min(255, v * f)));
  const lite = (c, f) => c.map(v => Math.min(255, v + (255 - v) * f));
  const def = () => ({ s: 0, hc: 3, ec: 1, sk: 1 });
  function get() { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.s >= 0) return Object.assign(def(), o); } catch (e) { } return def(); }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { } }

  /* ---------- gambar karakter (kanvas 200x260) ---------- */
  function ell(g, x, y, rx, ry, fill, stroke, lw) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } }
  function poly(g, pts, fill, stroke, lw) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } }
  function path(g, d, fill, stroke, lw) {                                   // d: [['M',x,y],['C',x1,y1,x2,y2,x,y],['L',x,y],['Z']]
    g.beginPath(); for (const s of d) { if (s[0] === 'M') g.moveTo(s[1], s[2]); else if (s[0] === 'L') g.lineTo(s[1], s[2]); else if (s[0] === 'C') g.bezierCurveTo(s[1], s[2], s[3], s[4], s[5], s[6]); else if (s[0] === 'Q') g.quadraticCurveTo(s[1], s[2], s[3], s[4]); else g.closePath(); }
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.lineJoin = 'round'; g.stroke(); }
  }
  function line(g, x0, y0, x1, y1, col, lw) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); }

  function hairBack(g, s, H, Hd, Hl, t, sw) {
    const O = css(shade(H, 0.45));
    if (s === 1) path(g, [['M', 44, 92], ['C', 34, 56, 66, 22, 100, 22], ['C', 134, 22, 166, 56, 156, 92], ['L', 160, 140], ['C', 140, 154, 60, 154, 40, 140], ['Z']], css(H), O, 2.5);
    else if (s === 2) {
      path(g, [['M', 42, 92], ['C', 32, 50, 66, 20, 100, 20], ['C', 134, 20, 168, 50, 158, 92], ['L', 170, 212], ['C', 150, 226, 50, 226, 30, 212], ['Z']], css(H), O, 2.5);
      path(g, [['M', 60, 120], ['L', 56, 206]], null, css(Hd), 3); path(g, [['M', 140, 120], ['L', 144, 206]], null, css(Hd), 3);
    } else if (s === 3) {
      path(g, [['M', 142, 50], ['C', 178, 54, 190, 104, 176, 160], ['C', 172, 184, 150, 192, 146, 170], ['C', 156, 132, 154, 98, 138, 76], ['Z']], css(H), O, 2.5);
      path(g, [['M', 160, 90], ['C', 166, 120, 160, 150, 156, 170]], null, css(Hl), 3);
    } else if (s === 4) {
      [[100, 62, 58], [56, 86, 32], [144, 86, 32], [74, 40, 30], [128, 40, 30], [100, 34, 28]].forEach(c => ell(g, c[0], c[1], c[2], c[2], css(H), O, 2.5));
      [[100, 62, 58], [56, 86, 32], [144, 86, 32], [74, 40, 30], [128, 40, 30], [100, 34, 28]].forEach(c => ell(g, c[0], c[1], c[2] - 2, c[2] - 2, css(H)));
    } else if (s === 5) {
      path(g, [['M', 32, 108], ['C', 24, 40, 70, 10, 100, 10], ['C', 130, 10, 176, 40, 168, 108], ['C', 174, 150, 162, 178, 150, 190], ['L', 50, 190], ['C', 38, 178, 26, 150, 32, 108], ['Z']], css(H), O, 2.5);
    }
  }
  function hairFront(g, s, H, Hd, Hl, t, sw) {
    const O = css(shade(H, 0.45));
    if (s === 0) {                                                       // pendek, jambul miring
      path(g, [['M', 46, 100], ['C', 38, 52, 68, 24, 102, 24], ['C', 138, 24, 164, 54, 154, 100], ['C', 150, 88, 142, 78, 130, 72], ['C', 116, 86, 90, 88, 72, 76], ['C', 66, 86, 54, 92, 46, 100], ['Z']], css(H), O, 2.5);
      path(g, [['M', 80, 40], ['C', 92, 30, 118, 32, 128, 44]], null, css(Hl), 3.5); path(g, [['M', 98, 28], ['C', 92, 14, 112, 10, 118, 20], ['C', 112, 22, 106, 26, 98, 28], ['Z']], css(H), O, 2);
    } else if (s === 1) {                                                // bob, poni rata
      path(g, [['M', 48, 98], ['C', 42, 54, 68, 30, 100, 30], ['C', 132, 30, 158, 54, 152, 98], ['L', 152, 84], ['C', 136, 74, 120, 72, 100, 72], ['C', 80, 72, 64, 74, 48, 84], ['Z']], css(H), O, 2.5);
      path(g, [['M', 78, 42], ['C', 92, 36, 114, 38, 124, 46]], null, css(Hl), 3.5);
      path(g, [['M', 48, 96], ['C', 44, 118, 46, 134, 52, 144], ['L', 62, 140], ['C', 58, 124, 58, 108, 60, 96], ['Z']], css(H), O, 2); path(g, [['M', 152, 96], ['C', 156, 118, 154, 134, 148, 144], ['L', 138, 140], ['C', 142, 124, 142, 108, 140, 96], ['Z']], css(H), O, 2);
    } else if (s === 2) {                                                // panjang, belah samping
      path(g, [['M', 46, 100], ['C', 38, 52, 68, 24, 102, 24], ['C', 138, 24, 164, 54, 154, 100], ['C', 150, 86, 142, 76, 130, 70], ['C', 112, 84, 84, 88, 66, 74], ['C', 60, 86, 52, 92, 46, 100], ['Z']], css(H), O, 2.5);
      path(g, [['M', 80, 40], ['C', 92, 32, 116, 34, 128, 46]], null, css(Hl), 3.5);
      path(g, [['M', 46, 100], ['C', 40, 130, 42, 164, 52, 196], ['L', 66, 188], ['C', 60, 156, 60, 126, 66, 100], ['Z']], css(H), O, 2); path(g, [['M', 154, 100], ['C', 160, 130, 158, 164, 148, 196], ['L', 134, 188], ['C', 140, 156, 140, 126, 134, 100], ['Z']], css(H), O, 2);
    } else if (s === 3) {                                                // kuncir kuda
      path(g, [['M', 46, 100], ['C', 38, 52, 68, 24, 102, 24], ['C', 138, 24, 164, 54, 154, 100], ['C', 150, 88, 142, 76, 128, 70], ['C', 114, 82, 88, 86, 68, 74], ['C', 62, 86, 54, 92, 46, 100], ['Z']], css(H), O, 2.5);
      path(g, [['M', 80, 40], ['C', 92, 32, 116, 34, 128, 46]], null, css(Hl), 3.5); ell(g, 142, 50, 7, 7, '#e0453a', css(shade(hexc(0xe0453a), 0.5)), 2);
    } else if (s === 4) {                                                // keriting: ikal poni
      for (let i = 0; i < 5; i++) { const x = 62 + i * 19; ell(g, x, 66 + (i % 2) * 4, 12, 11, css(H), O, 2.2); }
      path(g, [['M', 70, 48], ['C', 86, 40, 114, 40, 130, 48]], null, css(Hl), 3.5);
    } else if (s === 5) {                                                // hijab: bingkai wajah
      path(g, [['M', 52, 108], ['C', 46, 52, 76, 36, 100, 36], ['C', 124, 36, 154, 52, 148, 108]], null, css(Hl), 4);
    }
  }
  function drawChar(g, cfg, t) {
    t = t || 0; const H = hexc(HAIR[cfg.hc][1]), E = hexc(EYES[cfg.ec][1]), K = hexc(SKIN[cfg.sk][1]), Hd = shade(H, 0.78), Hl = lite(H, 0.35), Kd = shade(K, 0.86), OL = css(shade(K, 0.5));
    const bob = Math.sin(t * 2.2) * 1.6, sw = Math.sin(t * 1.3), blink = (t % 3.6) > 3.45; const s = cfg.s;
    g.save();
    ell(g, 100, 247, 46, 9, css([20, 40, 20], 0.2));
    g.save(); g.translate(0, bob * 0.4); hairBack(g, s, H, Hd, Hl, t, sw); g.restore();
    g.save(); g.translate(0, bob * 0.6);
    // kaki dan sepatu
    const skirt = (s === 5 || s === 2 || s === 1 || s === 3); const navy = '#27386e', navyD = '#1b2750';
    path(g, [['M', 80, 198], ['L', 98, 198], ['L', 97, 234], ['L', 83, 234], ['Z']], skirt ? css(K) : navy, '#1b2750', 2); path(g, [['M', 102, 198], ['L', 120, 198], ['L', 117, 234], ['L', 103, 234], ['Z']], skirt ? css(K) : navy, '#1b2750', 2);
    ell(g, 88, 238, 14, 7, '#6b4226', '#3a2110', 2); ell(g, 112, 238, 14, 7, '#6b4226', '#3a2110', 2);
    // lengan
    const a1 = sw * 3; line(g, 76, 160, 62 + a1, 190, '#f4f6fa', 14); line(g, 124, 160, 138 - a1, 190, '#f4f6fa', 14); ell(g, 61 + a1, 196, 7.5, 7.5, css(K), OL, 2); ell(g, 139 - a1, 196, 7.5, 7.5, css(K), OL, 2);
    // badan: kemeja putih, rompi biru, dasi merah
    path(g, [['M', 72, 156], ['C', 72, 146, 128, 146, 128, 156], ['L', 130, 206], ['C', 130, 212, 70, 212, 70, 206], ['Z']], '#f4f6fa', '#33406b', 2.5);
    if (skirt) path(g, [['M', 70, 196], ['L', 130, 196], ['L', 138, 226], ['L', 62, 226], ['Z']], navy, navyD, 2.5);
    path(g, [['M', 72, 158], ['L', 92, 158], ['L', 100, 206], ['L', 70, 206], ['Z']], skirt ? '#cfd6e6' : '#3b5fb5', '#27386e', 2); path(g, [['M', 128, 158], ['L', 108, 158], ['L', 100, 206], ['L', 130, 206], ['Z']], skirt ? '#cfd6e6' : '#3b5fb5', '#27386e', 2);
    poly(g, [[91, 150], [109, 150], [100, 164]], '#d6e4ff', '#33406b', 1.5); poly(g, [[96, 164], [104, 164], [106, 186], [100, 192], [94, 186]], '#d9453a', '#7a1f18', 1.5);
    if (s === 5) path(g, [['M', 56, 150], ['C', 70, 142, 130, 142, 144, 150], ['L', 150, 196], ['C', 130, 210, 70, 210, 50, 196], ['Z']], css(H), css(shade(H, 0.45)), 2.5);
    // leher
    path(g, [['M', 90, 138], ['L', 110, 138], ['L', 110, 156], ['L', 90, 156], ['Z']], css(Kd), OL, 2);
    // kepala
    g.save(); g.translate(0, sw * 0.8);
    if (s !== 5) { ell(g, 47, 106, 9, 11, css(K), OL, 2.2); ell(g, 153, 106, 9, 11, css(K), OL, 2.2); ell(g, 49, 107, 4, 6, css(Kd)); ell(g, 151, 107, 4, 6, css(Kd)); }
    if (s === 5) { path(g, [['M', 32, 108], ['C', 24, 40, 70, 10, 100, 10], ['C', 130, 10, 176, 40, 168, 108], ['C', 172, 130, 166, 150, 156, 158], ['L', 44, 158], ['C', 34, 150, 28, 130, 32, 108], ['Z']], css(H), css(shade(H, 0.45)), 2.5); }
    ell(g, 100, 100, s === 5 ? 44 : 53, s === 5 ? 48 : 50, css(K), OL, 2.5);
    // wajah
    [[78, 112], [122, 112]].forEach((p, i) => {
      const x = p[0], y = p[1];
      if (blink) { path(g, [['M', x - 12, y], ['Q', x, y + 7, x + 12, y]], null, '#3a2418', 3); return; }
      ell(g, x, y, 14, 17, '#ffffff', '#4a3226', 2); ell(g, x, y + 1, 10.5, 14, css(E), css(shade(E, 0.5)), 1.5); ell(g, x, y + 2, 6, 8.5, '#1f1418');
      ell(g, x - 3.5, y - 5, 3.4, 3.4, '#ffffff'); ell(g, x + 3.5, y + 4, 1.8, 1.8, '#ffffff');
      path(g, [['M', x - 14, y - 6], ['Q', x, y - 22, x + 14, y - 6]], null, '#3a2418', 3.2);
    });
    path(g, [['M', 64, 88], ['Q', 78, 82, 92, 88]], null, css(shade(H, 0.7)), 3.2); path(g, [['M', 108, 88], ['Q', 122, 82, 136, 88]], null, css(shade(H, 0.7)), 3.2);
    ell(g, 66, 128, 9, 5.5, 'rgba(255,120,120,0.38)'); ell(g, 134, 128, 9, 5.5, 'rgba(255,120,120,0.38)');
    path(g, [['M', 98, 124], ['Q', 100, 127, 102, 124]], null, css(shade(K, 0.62)), 2);
    path(g, [['M', 88, 136], ['Q', 100, 146, 112, 136]], null, '#7a2a2a', 3.2); path(g, [['M', 92, 138], ['Q', 100, 143, 108, 138], ['Q', 100, 140, 92, 138], ['Z']], '#e86a6a');
    hairFront(g, s, H, Hd, Hl, t, sw);
    g.restore(); g.restore(); g.restore();
  }
  function portrait(cfg, size) {
    const c = root.document.createElement('canvas'); c.width = c.height = size || 96; const g = c.getContext('2d');
    g.fillStyle = '#cfe9ff'; g.fillRect(0, 0, c.width, c.height); g.save(); const k = c.width / 130; g.scale(k, k); g.translate(-35, -14); drawChar(g, cfg, 0); g.restore(); return c.toDataURL('image/png');
  }
  const api = { HAIR, EYES, SKIN, STYLES, get, save, draw: drawChar, portrait, def };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.PPChar = api;

  /* ---------- antarmuka (hanya di peramban) ---------- */
  const doc = root.document; if (!doc) return;
  const CSS = `
  .kk-ov{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:#2d5a3a;font-family:'Nunito',system-ui,sans-serif;color:#4a2a12}
  .kk-ov canvas.kk-bg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:0}
  .kk-top{position:relative;z-index:2;background:linear-gradient(#b0574d,#8f3f38);border-bottom:5px solid #5a2420;padding:10px 16px;text-align:center;color:#fff;font:800 clamp(1.1rem,3.4vw,1.7rem) 'Nunito',sans-serif;text-shadow:0 3px 0 #4a1d1a}
  .kk-main{position:relative;z-index:1;flex:1;min-height:0;display:grid;grid-template-columns:1fr minmax(180px,260px) 1fr;grid-template-rows:auto auto;gap:12px;padding:14px;align-content:center;max-width:1100px;width:100%;margin:0 auto}
  .kk-pnl{position:relative;background:#fdf0cf;border:4px solid #e9b98a;border-radius:16px;padding:10px 12px 12px;box-shadow:0 0 0 3px #fff6dd inset,0 5px 0 rgba(60,30,10,.45)}
  .kk-pnl h4{margin:0 0 8px;text-align:center;font-weight:800;font-size:1rem;color:#4a2a12}
  .kk-pnl::before,.kk-pnl::after{content:'';position:absolute;width:14px;height:14px;background:#f5c06a;transform:rotate(45deg);top:-9px;border:2px solid #e9b98a}.kk-pnl::before{left:-9px}.kk-pnl::after{right:-9px}
  .kk-sw{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 4px}
  .kk-o{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;cursor:pointer;font:700 .72rem 'Nunito',sans-serif;color:#4a2a12;padding:2px}
  .kk-o i{display:block;width:clamp(34px,6vw,46px);height:clamp(34px,6vw,46px);border-radius:50%;border:3px solid #6b4a2a;box-shadow:inset 0 3px 0 rgba(255,255,255,.4),inset 0 -3px 0 rgba(0,0,0,.22)}
  .kk-o.on i{box-shadow:0 0 0 3px #fdf0cf,0 0 0 6px #1d8f86,inset 0 3px 0 rgba(255,255,255,.4)}
  .kk-o canvas{width:clamp(40px,7vw,56px);height:clamp(40px,7vw,56px);border-radius:50%;border:3px solid #6b4a2a;background:#cfe9ff}.kk-o.on canvas{box-shadow:0 0 0 3px #fdf0cf,0 0 0 6px #1d8f86}
  .kk-mid{position:relative;display:flex;align-items:center;justify-content:center;grid-column:2;grid-row:1/3}
  .kk-mid canvas{width:100%;max-height:52vh;aspect-ratio:200/260;filter:drop-shadow(0 6px 0 rgba(0,0,0,.18))}
  .kk-bot{position:relative;z-index:2;background:#9a5a2a;border-top:5px solid #6b3d18;padding:10px 16px;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35);font-weight:700}
  .kk-btn{font:800 1rem 'Nunito',sans-serif;border:3px solid #123a6a;border-radius:10px;padding:10px 20px;color:#fff;background:linear-gradient(#3d8bf0,#1d57c0);box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 4px 0 #0e2a52;cursor:pointer;min-height:44px}
  .kk-btn.g{background:linear-gradient(#f6e4b8,#d9bf86);color:#4a2a12;border-color:#6b4a2a;box-shadow:inset 0 3px 0 rgba(255,255,255,.5),0 4px 0 #4a3018;text-shadow:none}
  .kk-btn:active{transform:translateY(3px)}
  @media(max-width:700px){.kk-main{grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto;padding:8px;gap:8px;overflow:auto;align-content:start}.kk-mid{grid-column:1/3;grid-row:1}.kk-mid canvas{max-height:30vh}.kk-pnl{padding:8px}.kk-pnl::before,.kk-pnl::after{display:none}}
  .pp-kk-open{margin-top:10px;font:800 .95rem 'Nunito',sans-serif;border:3px solid #6b4a2a;border-radius:12px;padding:8px 14px;color:#4a2a12;background:linear-gradient(#ffe08a,#f0b43a);box-shadow:inset 0 3px 0 rgba(255,255,255,.55),0 4px 0 #4a3018;cursor:pointer;min-height:44px}`;
  const st = doc.createElement('style'); st.textContent = CSS; (doc.head || doc.documentElement).appendChild(st);

  function open(opt) {
    opt = opt || {}; if (doc.querySelector('.kk-ov')) return; let cfg = Object.assign(def(), opt.value || get()); let raf = 0, bg = null;
    const ov = doc.createElement('div'); ov.className = 'kk-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Pembuat karakter');
    ov.innerHTML = '<canvas class="kk-bg"></canvas><div class="kk-top">Seperti apa penampilanmu?</div><div class="kk-main"><div class="kk-pnl" data-p="s" style="grid-column:1"><h4>Gaya Rambut</h4><div class="kk-sw"></div></div>' +
      '<div class="kk-pnl" data-p="ec" style="grid-column:3"><h4>Warna Mata</h4><div class="kk-sw"></div></div><div class="kk-mid"><canvas width="400" height="520" class="kk-pv"></canvas></div>' +
      '<div class="kk-pnl" data-p="hc" style="grid-column:1"><h4>Warna Rambut</h4><div class="kk-sw"></div></div><div class="kk-pnl" data-p="sk" style="grid-column:3"><h4>Warna Kulit</h4><div class="kk-sw"></div></div></div>' +
      '<div class="kk-bot"><span>Kamu bisa mengubahnya nanti.</span><button class="kk-btn g" data-a="rnd">Acak</button><button class="kk-btn" data-a="ok">Selesai ➜</button></div>';
    doc.body.appendChild(ov);
    if (root.HarvestScene) bg = root.HarvestScene.mount(ov.querySelector('.kk-bg'), { mood: 'siang', fps: 18 });
    const hairName = () => cfg.s === 5 ? 'Warna Hijab' : 'Warna Rambut'; const pv = ov.querySelector('.kk-pv'), pg = pv.getContext('2d');
    function fill() {
      ov.querySelectorAll('.kk-pnl').forEach(p => {
        const key = p.dataset.p, box = p.querySelector('.kk-sw'); box.innerHTML = '';
        const list = key === 's' ? STYLES.map((n, i) => [n, i]) : (key === 'hc' ? HAIR : key === 'ec' ? EYES : SKIN);
        list.forEach((it, i) => {
          const b = doc.createElement('button'); b.type = 'button'; b.className = 'kk-o' + (cfg[key] === i ? ' on' : ''); b.setAttribute('aria-label', it[0]); b.setAttribute('aria-pressed', cfg[key] === i);
          if (key === 's') { const c = doc.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#cfe9ff'; g.fillRect(0, 0, 96, 96); g.save(); g.scale(96 / 118, 96 / 118); g.translate(-41, -8); drawChar(g, Object.assign({}, cfg, { s: i }), 0); g.restore(); b.appendChild(c); }
          else { const d = doc.createElement('i'); d.style.background = css(hexc(it[1])); b.appendChild(d); }
          const l = doc.createElement('span'); l.textContent = it[0]; b.appendChild(l);
          b.addEventListener('click', () => { cfg[key] = i; save(cfg); fill(); }); box.appendChild(b);
        });
      });
      ov.querySelector('[data-p="hc"] h4').textContent = hairName();
    }
    fill();
    const t0 = performance.now(), loop = now => { raf = requestAnimationFrame(loop); pg.clearRect(0, 0, 400, 520); pg.save(); pg.scale(2, 2); drawChar(pg, cfg, (now - t0) / 1000); pg.restore(); }; raf = requestAnimationFrame(loop);
    const close = () => { cancelAnimationFrame(raf); if (bg) bg.stop(); ov.remove(); doc.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') close(); }; doc.addEventListener('keydown', esc);
    ov.querySelector('[data-a="rnd"]').addEventListener('click', () => { cfg = { s: Math.floor(Math.random() * 6), hc: Math.floor(Math.random() * 6), ec: Math.floor(Math.random() * 6), sk: 1 + Math.floor(Math.random() * 4) }; save(cfg); fill(); });
    ov.querySelector('[data-a="ok"]').addEventListener('click', () => { save(cfg); const png = portrait(cfg, 128); try { localStorage.setItem('pp_char_png_v1', png); } catch (e) { } close(); try { applyPng(); } catch (e) { } try { opt.onDone && opt.onDone(cfg, png); } catch (e) { } doc.dispatchEvent(new CustomEvent('pp:char', { detail: { cfg, png } })); });
  }
  api.open = open;

  /* potret hanya dipasang di avatar pemain (#hudPlayer), tidak menyentuh ikon HUD lain; dipasang ulang tiap HUD diperbarui */
  function applyPng() {
    let png = null; try { png = localStorage.getItem('pp_char_png_v1'); } catch (e) { } if (!png) return;
    doc.querySelectorAll('#hudPlayer .hud-av img').forEach(i => { if (i.src !== png) i.src = png; });
  }
  const hp = () => doc.getElementById('hudPlayer');
  new MutationObserver(() => { const h = hp(); if (h && !h.__kk) { h.__kk = 1; new MutationObserver(applyPng).observe(h, { childList: true, subtree: true }); applyPng(); } }).observe(doc.documentElement, { childList: true, subtree: true });
  /* ---------- pasang otomatis di layar profil siswa ---------- */
  function attachBtn() {
    const label = Array.from(doc.querySelectorAll('label,h3,h4,p,div,span')).find(e => e.children.length <= 1 && /^Pilih karakter(?!\s+guru)/i.test((e.textContent || '').trim()));
    if (!label || label.nextElementSibling && label.nextElementSibling.classList.contains('pp-kk-open')) return;
    const grid = label.nextElementSibling; if (!grid || doc.querySelector('.pp-kk-open')) return;
    const b = doc.createElement('button'); b.type = 'button'; b.className = 'pp-kk-open'; b.textContent = '🎨 Buat karakter sendiri';
    b.addEventListener('click', () => open({ onDone: (cfg, png) => { try { localStorage.setItem('pp_char_png_v1', png); } catch (e) { } try { window.PPStore.data.avPick = true; window.PPStore.save(); window.PP.updateHud && PP.updateHud(); } catch (e) { } applyPng(); } }));
    const hostCard = label.closest && label.closest('.mk-ch, .cp-card');            // layar Masuk baru: tombol ditaruh di bawah kartu karakter, bukan di dalam kolom teks
    if (hostCard && hostCard.parentNode) { b.classList.add('pp-kk-out'); hostCard.parentNode.insertBefore(b, hostCard.nextSibling); }
    else grid.parentNode.insertBefore(b, grid.nextSibling);
  }
  new MutationObserver(() => attachBtn()).observe(doc.documentElement, { childList: true, subtree: true }); attachBtn();
})(typeof window !== 'undefined' ? window : this);
