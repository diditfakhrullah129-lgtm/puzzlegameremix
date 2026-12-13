/* =========================================================
   HARVEST SCENE — latar animasi pixel-art gaya Harvest Moon, digambar penuh dengan kode (tanpa gambar).
   Resolusi logika kecil (default 320x180) lalu diperbesar tanpa penghalusan (image-rendering: pixelated).
   Isi: langit bergradasi, matahari, awan, bukit, lumbung + silo + asap cerobong, kincir angin berputar,
        pagar, pohon apel, orang-orangan sawah, ladang gandum bergoyang, ayam mematuk, sapi merumput,
        burung terbang, kupu-kupu, kelopak jatuh, kunang-kunang (suasana sore).
   API:  const sc = HarvestScene.create(320, 180, 'pagi'|'siang'|'sore');  sc.render(t);  sc.buf -> RGBA
         HarvestScene.mount(canvas, {mood}) -> {stop(), setMood(m)}   (pakai requestAnimationFrame)
   Made by Didit Fakhrullah
   ========================================================= */
(function (root) {
  'use strict';
  const rngf = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hex = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const MOODS = {
    pagi: { sky: [0xffd8b0, 0xffe9c7, 0xbfe6ff, 0x8fd0ff], sun: 0xfff2b0, sunAt: [0.8, 0.3], hill1: 0x86b98a, hill2: 0x6fae5f, hill3: 0x4f9a46, field: 0xe5bf55, tint: [255, 235, 210, 0.10], ff: 0 },
    siang: { sky: [0x7fcdf5, 0x9fdcff, 0xc6ecff, 0xe6f7ff], sun: 0xfffbd0, sunAt: [0.72, 0.2], hill1: 0x8cc79a, hill2: 0x6bbb55, hill3: 0x4ea540, field: 0xf0c84a, tint: [255, 255, 255, 0], ff: 0 },
    sore: { sky: [0x5b4a8c, 0xd0607a, 0xff9a5c, 0xffd08a], sun: 0xffd27a, sunAt: [0.22, 0.5], hill1: 0x6d6a97, hill2: 0x588a5a, hill3: 0x3f7a3f, field: 0xd9a03a, tint: [255, 150, 90, 0.16], ff: 1 },
  };
  /* sprite kecil: baris huruf -> warna lewat palet */
  const BARN = ['..........rrrr..........', '........rrRRRRrr........', '......rrRRRRRRRRrr......', '....rrRRRRRRRRRRRRrr....', '..rrRRRRRRRRRRRRRRRRrr..', 'rrRRRRRRRRRRRRRRRRRRRRrr', 'wwwwwwwwwwwwwwwwwwwwwwww', 'wRRRRRRRRRRRRRRRRRRRRRRw', 'wRRRRRRRRRwwwwRRRRRRRRRw', 'wRRRRRRRRwRRRRwRRRRRRRRw', 'wRRRRRRRRwRRRRwRRRRRRRRw', 'wRRwwRRRRwwwwwwRRRRwwRRw', 'wRRwwRRRRwRwRwRwRRRwwRRw', 'wRRRRRRRRwwRwRwwRRRRRRRw', 'wRRRRRRRRwRRRRwRRRRRRRRw', 'wwwwwwwwwwwwwwwwwwwwwwww'];
  const BARN_P = { r: 0x7a2e2a, R: 0xc4453a, w: 0xf4ead0 };
  const SILO = ['..ssss..', '.sSSSSs.', 'sSSSSSSs', 'sSSSSSSs', 'sSSSSSSs', 'cSSSSSSc', 'cSSSSSSc', 'cSSSSSSc', 'cSSSSSSc', 'cSSSSSSc', 'cSSSSSSc', 'cSSSSSSc'];
  const SILO_P = { s: 0x8a93a3, S: 0xc9d0dc, c: 0xaab3c2 };
  const MILL = ['....tt....', '...tTTt...', '...tTTt...', '..tTTTTt..', '..tTwTTt..', '.tTTTTTTt.', '.tTTwwTTt.', 'tTTTTTTTTt', 'tTTTwwTTTt', 'tTTTTTTTTt', 'tTTTwwTTTt', 'tTTTTTTTTt', 'tTTTTddTTt', 'tTTTTddTTt'];
  const MILL_P = { t: 0x7c5836, T: 0xd9b27c, w: 0x6fb3e6, d: 0x5a3a1e };
  const CHICK = ['..rr....', '.rWWw...', '.WWWWW..', 'yWWWWWW.', '.WWWWWW.', '..yy.yy.'];
  const CHICK_P = { r: 0xd83a3a, W: 0xfaf3e6, w: 0xf0e3c8, y: 0xf0a020 };
  const COW = ['.hh.....................', 'hWWWh................wW', 'WWWWWWWWWWWWWWWWWWWWWWWW', 'WWbbWWWWWWWWbbbWWWWWWWWW', 'WWbbbWWWWWWbbbbWWWWWWWWW', 'WWWWWWWWWWWWWWWWWWWWWWWW', '.WWW.WW.........WW.WWW..', '.w.w.w...........w.w.w..'];
  const COW_P = { h: 0xe8cf9a, W: 0xfaf8f2, b: 0x3a3030, w: 0xc9c2b0 };
  const SCARE = ['...yyyy...', '..yyyyyy..', '...hhhh...', '..hffffh..', '...ffff...', 'sbbbbbbbbs', 'bbbbppbbbb', '..bbppbb..', '..bb..bb..', '..pp..pp..'];
  const SCARE_P = { y: 0xe0b040, h: 0x7a5230, f: 0xf2c99c, s: 0xb08040, b: 0x3a6fc4, p: 0x5a4030 };

  function create(W, H, mood0) {
    W = W || 320; H = H || 180;
    const buf = new Uint8ClampedArray(W * H * 4);
    let M = MOODS[mood0] || MOODS.siang;
    const R = rngf(77);
    const px = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255; };
    const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const sprite = (x, y, rows, pal, flip) => { for (let j = 0; j < rows.length; j++) { const r = rows[j]; for (let i = 0; i < r.length; i++) { const k = r[flip ? r.length - 1 - i : i]; if (k !== '.' && pal[k] != null) px(x + i, y + j, hex(pal[k])); } } };
    const disc = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) px(cx + x, cy + y, c); };
    const horizon = H * 0.58;
    const hill = (x, base, a1, f1, p1, a2, f2, p2) => base + a1 * Math.sin(x * f1 + p1) + a2 * Math.sin(x * f2 + p2);
    const clouds = [[10, 24, 0.9, 0], [90, 16, 0.6, 1], [170, 34, 0.5, 0], [250, 20, 0.8, 1], [40, 46, 0.4, 1]].map(c => ({ x: c[0] / 320 * W, y: c[1] / 180 * H, v: c[2], k: c[3] }));
    const CLOUD = [['....cccc......', '..ccCCCCcc....', '.cCCCCCCCCcc..', 'cCCCCCCCCCCCc.', 'cCCCCCCCCCCCCc', '.cccccccccccc.'], ['...ccc....', '.ccCCCcc..', 'cCCCCCCCc.', 'cCCCCCCCCc', '.cccccccc.']];
    const trees = [[24, 0], [58, 1], [118, 0], [206, 1], [236, 0], [290, 1]].map(t => ({ x: Math.round(t[0] / 320 * W), k: t[1] }));
    const petals = Array.from({ length: 16 }, () => ({ x: R() * W, y: R() * H, v: 6 + R() * 8, s: 0.5 + R(), p: R() * 6, c: R() < 0.5 ? 0xffc8d8 : 0xfff0f4 }));
    const flies = Array.from({ length: 14 }, () => ({ x: R() * W, y: H * 0.62 + R() * H * 0.3, p: R() * 6, s: 0.4 + R() }));
    const flowers = Array.from({ length: 46 }, () => ({ x: R() * W, y: H * 0.9 + R() * H * 0.1, c: [0xff7aa8, 0xffe05a, 0xffffff, 0xb28aff, 0xff9a4a][Math.floor(R() * 5)], p: R() * 6 }));
    const blades = Array.from({ length: 150 }, () => ({ x: R() * W, y: H * 0.9 + R() * H * 0.1, h: 2 + Math.floor(R() * 3), p: R() * 6 }));

    function sky(t) {
      const top = M.sky, hh = Math.floor(horizon + 6);
      for (let y = 0; y < hh; y++) {
        const f = y / hh * (top.length - 1), i = Math.min(top.length - 2, Math.floor(f)), k = f - i, band = Math.floor(k * 5) / 5, dith = ((y & 1) ? 0.1 : -0.1) * (k > 0.3 && k < 0.7 ? 1 : 0.3);
        const c = mix(hex(top[i]), hex(top[i + 1]), Math.max(0, Math.min(1, band + dith)));
        for (let x = 0; x < W; x++) px(x, y, c);
      }
      const sx = M.sunAt[0] * W, sy = M.sunAt[1] * H, pulse = 1 + 0.12 * Math.sin(t * 1.6);
      for (let r = 26; r >= 10; r -= 4) { const a = (26 - r) / 16 * 0.08 * pulse; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r && ((x + y) & 1) === 0) { const i = ((sy + y | 0) * W + (sx + x | 0)) * 4; if (i >= 0 && i < buf.length - 3) { buf[i] = buf[i] + (255 - buf[i]) * a * 3; buf[i + 1] = buf[i + 1] + (240 - buf[i + 1]) * a * 3; buf[i + 2] = buf[i + 2] + (200 - buf[i + 2]) * a * 3; } } }
      disc(sx | 0, sy | 0, 9, hex(M.sun));
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + t * 0.2; for (let r = 13; r < 13 + (k % 2 ? 4 : 7); r++) px(sx + Math.cos(a) * r, sy + Math.sin(a) * r, hex(M.sun)); }
      for (const c of clouds) {
        const x = ((c.x + t * 3.5 * c.v) % (W + 40)) - 20, sp = CLOUD[c.k], pal = { c: 0xdce8f5, C: 0xffffff };
        sprite(x | 0, c.y | 0, sp, pal);
      }
    }
    function hills(t) {
      for (let x = 0; x < W; x++) {
        const h1 = hill(x, horizon, 5, 0.021, 0.5, 3, 0.063, 1.7) | 0, h2 = hill(x, horizon + H * 0.09, 4, 0.03, 2.1, 3, 0.08, 0.3) | 0, h3 = hill(x, horizon + H * 0.17, 2.5, 0.05, 0.9, 1.5, 0.11, 3) | 0;
        for (let y = h1; y < H; y++) px(x, y, hex(M.hill1));
        for (let y = h2; y < H; y++) px(x, y, hex(M.hill2));
        for (let y = h3; y < H; y++) px(x, y, hex(M.hill3));
        if ((x + h2) % 7 === 0) px(x, h2 + 1, mix(hex(M.hill2), [255, 255, 255], 0.2));
      }
    }
    function farm(t) {
      const gy = (x) => hill(x, horizon + H * 0.09, 4, 0.03, 2.1, 3, 0.08, 0.3) | 0;
      for (const tr of trees) {                              // pohon bulat di bukit
        const y = gy(tr.x) + 1; rect(tr.x, y - 4, 2, 5, hex(0x6a4528)); const c = tr.k ? hex(0x3e8f3f) : hex(0x58b04a); disc(tr.x + 1, y - 8, 5, c); disc(tr.x, y - 9, 2, mix(c, [255, 255, 255], 0.25));
        if (tr.k) { px(tr.x - 2, y - 8, hex(0xe03a3a)); px(tr.x + 3, y - 7, hex(0xe03a3a)); px(tr.x + 1, y - 11, hex(0xe03a3a)); }
      }
      const bx = Math.round(W * 0.1), by = gy(bx + 12) - 16;
      sprite(bx, by, BARN, BARN_P); sprite(bx + 26, by + 4, SILO, SILO_P);
      for (let i = 0; i < 5; i++) { const sm = (t * 6 + i * 3) % 14; disc(bx + 21 + Math.sin(sm * 0.5) * 2 | 0, by - 2 - sm | 0, 1 + (sm > 7 ? 1 : 0), mix(hex(0xffffff), hex(0xcfd8e4), sm / 14)); }
      const mx = Math.round(W * 0.84), my = gy(mx) - 14; sprite(mx, my, MILL, MILL_P);
      const cx = mx + 5, cy = my + 3;                           // bilah kincir berputar
      for (let b = 0; b < 4; b++) { const a = t * 0.9 + b * Math.PI / 2; for (let r = 2; r < 15; r++) { px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, hex(0xf4ead0)); if (r > 6) { px(cx + Math.cos(a) * r - Math.sin(a), cy + Math.sin(a) * r + Math.cos(a), hex(0xc9a56a)); px(cx + Math.cos(a) * r + Math.sin(a), cy + Math.sin(a) * r - Math.cos(a), hex(0xc9a56a)); } } }
      disc(cx, cy, 1, hex(0x5a3a1e));
      for (let x = Math.round(W * 0.34); x < Math.round(W * 0.72); x += 6) {  // pagar padang
        const y = gy(x) + 4; rect(x, y - 6, 2, 8, hex(0xb98a58)); rect(x, y - 5, 7, 1, hex(0xd9b27c)); rect(x, y - 2, 7, 1, hex(0xd9b27c));
      }
      const cxp = Math.round(W * 0.56), cyp = gy(cxp) + 2;     // sapi merumput
      const hd = Math.round(Math.sin(t * 0.8) * 1.2); sprite(cxp, cyp - 8 + (hd > 0 ? 1 : 0), COW, COW_P, false);
      for (let i = 0; i < 2; i++) {                             // ayam mematuk
        const x = Math.round(W * 0.42) + i * 18 + Math.round(Math.sin(t * 0.5 + i * 2) * 8), y = gy(x) + 8; sprite(x, y - 6 + (Math.sin(t * 5 + i) > 0.4 ? 1 : 0), CHICK, CHICK_P, Math.cos(t * 0.5 + i * 2) > 0);
      }
    }
    function field(t) {
      const y0 = Math.floor(H * 0.76), y1 = Math.floor(H * 0.9), rows = 5;
      for (let r = 0; r < rows; r++) {
        const y = y0 + Math.floor((y1 - y0) / rows * r), dirt = hex(0x8a5a30);
        rect(0, y + 5, W, 2, dirt);
        for (let x = 0; x < W; x += 3) {
          const sw = Math.round(Math.sin(t * 2 + x * 0.22 + r * 1.3) * 1.2), h = 4 + ((x * 7 + r * 3) % 3), col = (x + r) % 6 < 3 ? hex(M.field) : mix(hex(M.field), hex(0x7a9a2a), 0.45);
          for (let k = 0; k < h; k++) px(x + (k >= h - 2 ? sw : 0), y + 4 - k, k >= h - 1 ? mix(col, [255, 255, 255], 0.3) : col);
        }
      }
      sprite(Math.round(W * 0.62), y0 - 10, SCARE, SCARE_P);
    }
    function fore(t) {
      rect(0, Math.floor(H * 0.93), W, H, hex(M.hill3));
      for (const b of blades) { const s = Math.round(Math.sin(t * 2.2 + b.p) * 1); for (let k = 0; k < b.h; k++) px(b.x + (k >= b.h - 1 ? s : 0), b.y - k, mix(hex(M.hill3), [255, 255, 255], 0.12 + k * 0.06)); }
      for (const f of flowers) { const s = Math.round(Math.sin(t * 2 + f.p) * 0.6); px(f.x + s, f.y - 3, hex(0x3b7f30)); px(f.x + s, f.y - 2, hex(0x3b7f30)); px(f.x + s, f.y - 4, hex(f.c)); px(f.x + s - 1, f.y - 4, hex(f.c)); px(f.x + s + 1, f.y - 4, hex(f.c)); px(f.x + s, f.y - 5, hex(f.c)); px(f.x + s, f.y - 4, hex(0xffe9a0)); }
    }
    function critters(t) {
      for (let b = 0; b < 4; b++) {                            // burung terbang berkelompok
        const x = ((t * (14 + b * 3) + b * 90) % (W + 40)) - 20, y = H * (0.16 + b * 0.05) + Math.sin(t * 1.5 + b) * 4, up = Math.sin(t * 9 + b * 2) > 0, c = hex(0x3a3a4a);
        px(x, y, c); px(x - 1, y + (up ? -1 : 1), c); px(x - 2, y + (up ? -2 : 2), c); px(x + 1, y + (up ? -1 : 1), c); px(x + 2, y + (up ? -2 : 2), c);
      }
      for (let k = 0; k < 3; k++) {                            // kupu-kupu
        const x = W * (0.3 + k * 0.22) + Math.sin(t * 0.7 + k * 2) * 26, y = H * (0.72 + k * 0.05) + Math.sin(t * 1.3 + k) * 8, open = Math.sin(t * 12 + k) > 0, c = hex([0xffb0d0, 0xfff0a0, 0xa0d8ff][k]);
        px(x, y, hex(0x403030)); if (open) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 2, y, c); px(x + 2, y, c); } else { px(x - 1, y, c); px(x + 1, y, c); }
      }
      for (const p of petals) {                                // kelopak jatuh
        const y = (p.y + t * p.v) % (H + 10) - 5, x = p.x + Math.sin(t * p.s + p.p) * 8 + (t * 4) % 1;
        const xx = ((x % W) + W) % W; px(xx, y, hex(p.c)); px(xx + 1, y + 1, hex(p.c));
      }
      if (M.ff) for (const f of flies) { const x = f.x + Math.sin(t * f.s + f.p) * 10, y = f.y + Math.cos(t * f.s * 1.3 + f.p) * 6, on = Math.sin(t * 3 + f.p * 4) > -0.2; if (on) { px(x, y, hex(0xfff7a0)); px(x + 1, y, hex(0xffe870)); } }
    }
    function tint() { const a = M.tint[3]; if (!a) return; for (let i = 0; i < buf.length; i += 4) { buf[i] += (M.tint[0] - buf[i]) * a; buf[i + 1] += (M.tint[1] - buf[i + 1]) * a; buf[i + 2] += (M.tint[2] - buf[i + 2]) * a; } }
    return {
      W, H, buf,
      setMood(m) { if (MOODS[m]) M = MOODS[m]; },
      render(t) { sky(t); hills(t); farm(t); field(t); fore(t); critters(t); tint(); return buf; },
    };
  }
  /* pasang ke <canvas>: render di kanvas kecil, tampil diperbesar tanpa penghalusan */
  function mount(canvas, opt) {
    opt = opt || {}; const W = opt.w || 320, H = opt.h || 180, sc = create(W, H, opt.mood || 'siang');
    canvas.width = W; canvas.height = H; canvas.style.imageRendering = 'pixelated'; const ctx = canvas.getContext('2d'), img = ctx.createImageData(W, H);
    let raf = 0, run = true, t0 = performance.now(), last = 0; const fps = opt.fps || 24;
    const loop = now => { if (!run) return; raf = requestAnimationFrame(loop); if (now - last < 1000 / fps) return; last = now; img.data.set(sc.render((now - t0) / 1000)); ctx.putImageData(img, 0, 0); };
    raf = requestAnimationFrame(loop);
    return { stop() { run = false; cancelAnimationFrame(raf); }, setMood(m) { sc.setMood(m); }, scene: sc };
  }
  const api = { create, mount, MOODS: Object.keys(MOODS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HarvestScene = api;
})(typeof window !== 'undefined' ? window : this);
