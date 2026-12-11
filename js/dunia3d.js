/* DUNIA 3D — tekstur tanah dari tileset. (Hewan sekarang digambar oleh hewan_vektor.js.) Dimuat setelah art.js. */
(function () {
  if (!window.PPArt) return;
  /* tekstur tanah dari tileset (rumput + pasir untuk jalan) */
  const tl = n => { const i = new Image(); i.src = 'assets/img/d3/' + n + '.png'; return i; };
  const T = window.PPTiles = { grass: [tl('t_grass_a'), tl('t_grass_b')], sand: null, ready: () => T.grass.every(i => i.complete && i.naturalWidth) && T.sandOk() };
  const sa = tl('t_sand_a'); T.sandOk = () => { if (!T.sand && sa.complete && sa.naturalWidth) { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(sa, 0, 0, 64, 64); T.sand = c; } return !!T.sand; };
})();
