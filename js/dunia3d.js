/* DUNIA 3D — hewan low-poly (render dari model 3D) berjalan, bernapas, melompat. Dimuat setelah art.js. */
(function () {
  if (!window.PPArt) return;
  const TAU = Math.PI * 2, IMG = {};
  const load = n => IMG[n] || (IMG[n] = (() => { const i = new Image(); i.src = 'assets/img/d3/' + n + '.png'; return i; })());
  /* kunci: [berkas, tinggi di layar (satuan dunia), lompatan (hanya kelinci/tupai), ayun kaki] */
  const A = { rabbit: ['rabbit', 22, .10, .30], squirrel: ['squirrel', 25, .06, .30], hedgehog: ['hedhog', 20, 0, .18], fox: ['fox', 30, 0, .30],
    deer: ['deer_1', 48, 0, .28], boar: ['boar', 34, 0, .26], wolf: ['wolf', 40, 0, .30], bear: ['bear', 50, 0, .22] };
  /* Animasi kaki: badan naik-turun halus, kaki (bagian bawah gambar) berayun & terangkat bergantian per kolom,
     telapak kaki selalu menapak di garis tanah (tanpa memiringkan seluruh badan). */
  function make(file, hh, hop, swing, mode, extra) {
    return (f, n) => ({ finish() {
      const im = load(file), S = 2, h = Math.round(hh * S), nw0 = im.naturalWidth, nh0 = im.naturalHeight, w = Math.round(nw0 * h / nh0) || h, pad = 8;
      const c = document.createElement('canvas'); c.width = w + pad * 2 + Math.round(h * .3); c.height = h + pad * 2 + Math.round(h * .2);
      const g = c.getContext('2d'), ph = f / n * TAU, idle = mode === 'idle', amp = mode === 'run' ? (extra || 1.5) : 1;
      g.imageSmoothingQuality = 'high';
      if (!(im.complete && nw0)) return { c, w: c.width, h: c.height, ax: c.width / 2, ay: c.height - pad };
      const LEG = .62, topH = h * LEG, legH = h - topH, sy = Math.round(nh0 * LEG), cx = c.width / 2, base = c.height - pad - 1;
      const up = idle || !hop ? 0 : Math.abs(Math.sin(ph)) * h * hop;
      const bob = idle ? 0 : Math.abs(Math.sin(ph * 2)) * h * .014 * amp;
      const br = idle ? 1 + .018 * Math.sin(ph) : 1;
      g.translate(cx, base - up); g.scale(-1, 1);
      /* badan atas */
      g.save(); g.translate(0, -bob); g.scale(1, br);
      g.drawImage(im, 0, 0, nw0, sy, -w / 2, -h, w, topH + 1);
      g.restore();
      /* kaki: irisan kolom */
      const cols = Math.min(nw0, 120), cw = nw0 / cols, dw = w / cols;
      for (let i = 0; i < cols; i++) {
        const u = (i + .5) / cols, phi = ph + u * TAU * 1.1;
        const sw = idle ? 0 : Math.sin(phi) * swing * amp, lift = idle ? 0 : Math.max(0, Math.sin(phi + 1.2)) * legH * .16 * amp;
        const th = legH - lift;
        g.save(); g.translate(-w / 2 + i * dw, -legH - bob);
        g.transform(1, 0, sw, 1, 0, 0);
        g.drawImage(im, i * cw, sy, cw, nh0 - sy, 0, 0, dw + .8, th + bob + (lift ? 0 : 0));
        g.restore();
      }
      return { c, w: c.width, h: c.height, ax: c.width / 2, ay: c.height - pad };
    } });
  }
  Object.entries(A).forEach(([k, a]) => {
    PPArt.def(k, { s: .5, n: 8, mk: make(a[0], a[1], a[2], a[3], 'walk') });
    PPArt.def(k + '_idle', { s: .5, n: 8, mk: make(a[0], a[1], a[2], a[3], 'idle') });
  });
  PPArt.def('deer_run', { s: .5, n: 8, mk: make('deer_1', 48, 0, .28, 'run', 1.6) });
  Object.keys(A).forEach(k => PPArt.def(k === 'hedgehog' ? 'hedgehog' : k, PPArt.defs[k]));
  Object.values(A).forEach(a => load(a[0]));
  /* tekstur tanah dari tileset (rumput + pasir untuk jalan) */
  const tl = n => { const i = new Image(); i.src = 'assets/img/d3/' + n + '.png'; return i; };
  const T = window.PPTiles = { grass: [tl('t_grass_a'), tl('t_grass_b')], sand: null, ready: () => T.grass.every(i => i.complete && i.naturalWidth) && T.sandOk() };
  const sa = tl('t_sand_a'); T.sandOk = () => { if (!T.sand && sa.complete && sa.naturalWidth) { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(sa, 0, 0, 64, 64); T.sand = c; } return !!T.sand; };
})();
