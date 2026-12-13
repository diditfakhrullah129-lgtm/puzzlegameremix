/* =========================================================
   HARVEST OVERLAY — mempercantik layar presentasi (LKPD Detektif / Presentasi Kelas) tanpa mengubah kodenya.
   Cara kerja: memindai halaman tiap 0,6 detik. Bila menemukan teks "Slide N dari M" (layar presentasi), maka:
     1. memasang latar animasi pixel-art Harvest Moon (HarvestScene) di belakang isi slide,
     2. menyembunyikan hiasan kubus 3D lama (elemen preserve-3d),
     3. menata ulang tombol (Sebelumnya, Jeda, Lanjut, Layar penuh, Sembunyikan, Selesai, Menu Presentasi) bergaya kayu pixel,
     4. memberi teks bayangan agar terbaca di atas latar, dan stempel "KASUS DITUTUP" yang menghantam masuk,
     5. menambah tombol "Peta Slide": kotak-kotak berwarna seperti menu utama; ketuk satu kotak untuk loncat ke slide itu
        (dilakukan dengan menekan tombol Lanjut/Sebelumnya berulang, jadi aman untuk logika presentasi yang ada).
   Gagal-aman: bila tidak menemukan layar presentasi, tidak melakukan apa pun.
   Dipasang lewat ui_polish.js (juga ke dalam iframe sebangsa). Butuh js/harvest_scene.js dimuat lebih dulu.
   Made by Didit Fakhrullah
   ========================================================= */
(function () {
  'use strict';
  if (window.__hmOverlay) return; window.__hmOverlay = true;
  const doc = document;
  const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap');
  .hm-stage{isolation:isolate;overflow:hidden}
  .hm-stage>.hm-canvas{position:absolute;left:0;top:0;width:100%;height:100%;z-index:-2;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none;border-radius:inherit}
  .hm-stage::after{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(24,14,6,.46),rgba(24,14,6,.14) 62%,rgba(24,14,6,.28));border-radius:inherit}
  .hm-stage *{text-shadow:0 2px 0 rgba(34,18,8,.88),0 0 10px rgba(34,18,8,.55)}
  .hm-stage .hm-btn,.hm-stage .hm-btn *,.hm-stage .hm-tile,.hm-stage .hm-tile *{text-shadow:none}
  .hm-hide{display:none!important}
  .hm-btn{font-family:'Pixelify Sans','Nunito',system-ui,sans-serif!important;font-weight:700!important;letter-spacing:.02em;border:3px solid #3a2110!important;border-radius:6px!important;color:#fff8e6!important;
    background:linear-gradient(#b9814a,#8d5a2c)!important;box-shadow:inset 3px 3px 0 rgba(255,255,255,.34),inset -3px -3px 0 rgba(0,0,0,.28),0 4px 0 #2a170b!important;cursor:pointer;transition:transform .08s}
  .hm-btn:active{transform:translateY(3px);box-shadow:inset 3px 3px 0 rgba(255,255,255,.3),inset -3px -3px 0 rgba(0,0,0,.28),0 1px 0 #2a170b!important}
  .hm-btn.hm-go{background:linear-gradient(#58c34a,#2f8a2b)!important}.hm-btn.hm-stop{background:linear-gradient(#e0653f,#b13a1b)!important}.hm-btn.hm-warn{background:linear-gradient(#f4b73a,#c9831a)!important;color:#3a2110!important}
  .hm-btn.hm-ghost{background:linear-gradient(#f6e4b8,#d9bf86)!important;color:#4a2a12!important}
  .hm-stamp{display:inline-block;animation:hmSlam .7s cubic-bezier(.2,1.4,.3,1) both;border-radius:4px;box-shadow:0 0 0 3px rgba(94,230,190,.4)}
  @keyframes hmSlam{0%{transform:scale(2.6) rotate(-14deg);opacity:0}55%{transform:scale(.92) rotate(-5deg);opacity:1}70%{transform:scale(1.06) rotate(-6deg)}100%{transform:scale(1) rotate(-4deg)}}
  .hm-map{position:absolute;left:14px;top:48px;z-index:5}
  .hm-ov{position:fixed;inset:0;z-index:99999;background:rgba(18,10,4,.72);display:grid;place-items:center;padding:16px;backdrop-filter:blur(2px)}
  .hm-ovb{width:min(860px,100%);max-height:92vh;overflow:auto;background:#fdf0cf;border:5px solid #6b3f1d;border-radius:14px;box-shadow:0 0 0 3px #e8c77a,0 10px 0 #2a170b;padding:14px 16px 18px}
  .hm-ovb h3{margin:0 0 10px;font:700 1.25rem 'Pixelify Sans','Nunito',sans-serif;color:#5a3216;text-shadow:none;text-align:center}
  .hm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
  .hm-tile{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:112px;padding:10px 8px;border:3px solid #2a170b;border-radius:12px;color:#fff;font:700 .92rem 'Pixelify Sans','Nunito',sans-serif;cursor:pointer;
    background:linear-gradient(var(--a),var(--b));box-shadow:inset 0 3px 0 rgba(255,255,255,.35),inset 0 -4px 0 rgba(0,0,0,.25),0 4px 0 #2a170b;text-align:center}
  .hm-tile .ic{font-size:2.2rem;filter:drop-shadow(0 3px 0 rgba(0,0,0,.35));text-shadow:none}
  .hm-tile:active{transform:translateY(3px)}
  .hm-tile.on{outline:4px solid #ffe36a;outline-offset:2px}
  .hm-tile .now{position:absolute;top:-10px;right:8px;background:#fff;color:#3a2110;border:2px solid #3a2110;border-radius:999px;padding:1px 8px;font-size:.7rem}
  @media(prefers-reduced-motion:reduce){.hm-stamp{animation:none}}
  `;
  const style = doc.createElement('style'); style.textContent = CSS; (doc.head || doc.documentElement).appendChild(style);

  const TILES = [['#58c34a', '#2f8a2b', '🕵️', 'Pembuka'], ['#3d8bf0', '#1d57c0', '🧩', 'Kelompok Dasar'], ['#f4b73a', '#d7861a', '🔍', 'Kelompok Sedang'], ['#e0653f', '#b13a1b', '🏆', 'Kelompok Mahir'],
    ['#a35bd8', '#6a2fa8', '📐', 'Pembuktian'], ['#1fc7d4', '#0f8f9c', '📊', 'Nilai'], ['#ec5fa5', '#b82e78', '⭐', 'Peringkat'], ['#8d6e63', '#5d4037', '📜', 'Penutup']];
  let stage = null, canvas = null, mount = null, tilesBtn = null, lastKey = '';

  const txt = el => (el.textContent || '').replace(/\s+/g, ' ').trim();
  function findSlideLabel() {
    const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const m = /Slide\s+(\d+)\s+dari\s+(\d+)/i.exec(n.nodeValue || ''); if (m && n.parentElement && n.parentElement.offsetParent !== null) return { el: n.parentElement, cur: +m[1], total: +m[2] }; }
    return null;
  }
  function findStage(el) {
    const vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight; let p = el, best = null;
    while (p && p !== doc.body && p !== doc.documentElement) { const r = p.getBoundingClientRect(); if (r.width >= vw * 0.7 && r.height >= vh * 0.45) { best = p; break; } p = p.parentElement; }
    return best;
  }
  const btnByText = (root, re) => Array.from(root.querySelectorAll('button,[role=button],a')).find(b => re.test(txt(b)));
  function styleButtons(root) {
    const map = [[/^◀?\s*Sebelumnya/i, 'hm-ghost'], [/^Jeda|^Putar|^Lanjutkan/i, 'hm-warn'], [/Lanjut\s*▶?$/i, 'hm-go'], [/Layar penuh/i, 'hm-ghost'], [/Sembunyikan|Tampilkan/i, 'hm-ghost'], [/Selesai presentasi/i, 'hm-go'], [/Menu Presentasi/i, ''], [/Selesai/i, 'hm-go'], [/Keluar/i, 'hm-stop']];
    root.querySelectorAll('button,[role=button]').forEach(b => { if (b.closest('.hm-ov')) return; const t = txt(b); for (const [re, cls] of map) if (re.test(t)) { b.classList.add('hm-btn'); if (cls) b.classList.add(cls); break; } });
  }
  function hideCubes(root) {
    root.querySelectorAll('*').forEach(e => {
      if (e.classList.contains('hm-canvas') || e.closest('.hm-ov')) return; const cs = getComputedStyle(e);
      if (cs.transformStyle === 'preserve-3d' && !txt(e)) { const par = e.parentElement; const sibs = par ? Array.from(par.children) : []; (par && par !== root && sibs.every(s => getComputedStyle(s).transformStyle === 'preserve-3d') ? par : e).classList.add('hm-hide'); }
    });
  }
  function stampIt(root) {
    root.querySelectorAll('*').forEach(e => { if (e.children.length === 0 && /KASUS\s+DITUTUP/i.test(txt(e)) && !e.classList.contains('hm-stamp')) e.classList.add('hm-stamp'); });
  }
  function moodFor(cur, total) { const f = total > 1 ? (cur - 1) / (total - 1) : 0; return f < 0.34 ? 'pagi' : f < 0.75 ? 'siang' : 'sore'; }
  function attach(st, info) {
    stage = st; if (getComputedStyle(st).position === 'static') st.style.position = 'relative'; st.classList.add('hm-stage');
    canvas = doc.createElement('canvas'); canvas.className = 'hm-canvas'; st.insertBefore(canvas, st.firstChild);
    mount = window.HarvestScene ? window.HarvestScene.mount(canvas, { mood: moodFor(info.cur, info.total), fps: 24 }) : null;
    tilesBtn = doc.createElement('button'); tilesBtn.type = 'button'; tilesBtn.className = 'hm-btn hm-map'; tilesBtn.textContent = '▦ Peta Slide'; tilesBtn.addEventListener('click', openTiles); st.appendChild(tilesBtn);
  }
  function detach() {
    try { mount && mount.stop(); } catch (e) { }
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas); if (tilesBtn && tilesBtn.parentNode) tilesBtn.parentNode.removeChild(tilesBtn);
    if (stage) stage.classList.remove('hm-stage'); stage = canvas = mount = tilesBtn = null;
  }
  function gotoSlide(target) {
    const info = findSlideLabel(); if (!info || !stage) return; let delta = target - info.cur, step = 0;
    const btn = btnByText(stage, delta > 0 ? /Lanjut/i : /Sebelumnya/i); if (!btn) return; delta = Math.abs(delta);
    const tick = () => { if (step >= delta) return; btn.click(); step++; setTimeout(tick, 140); }; tick();
  }
  function openTiles() {
    const info = findSlideLabel(); if (!info) return; if (doc.querySelector('.hm-ov')) return;
    const ov = doc.createElement('div'); ov.className = 'hm-ov'; const box = doc.createElement('div'); box.className = 'hm-ovb';
    box.innerHTML = '<h3>Menu Presentasi</h3><div class="hm-grid"></div><div style="text-align:center;margin-top:12px"><button type="button" class="hm-btn hm-ghost" data-x style="padding:8px 18px;font-size:1rem">Tutup</button></div>';
    const grid = box.querySelector('.hm-grid');
    for (let k = 1; k <= info.total; k++) {
      const t = info.total === TILES.length ? TILES[k - 1] : TILES[(k - 1) % TILES.length], b = doc.createElement('button'); b.type = 'button'; b.className = 'hm-tile' + (k === info.cur ? ' on' : '');
      b.style.setProperty('--a', t[0]); b.style.setProperty('--b', t[1]);
      b.innerHTML = (k === info.cur ? '<span class="now">sedang tampil</span>' : '') + '<span class="ic">' + t[2] + '</span><span>' + (info.total === TILES.length ? t[3] : 'Slide ' + k) + '</span>';
      b.addEventListener('click', () => { ov.remove(); gotoSlide(k); }); grid.appendChild(b);
    }
    box.querySelector('[data-x]').addEventListener('click', () => ov.remove()); ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
    ov.appendChild(box); doc.body.appendChild(ov);
  }
  function scan() {
    try {
      const info = findSlideLabel();
      if (!info) { if (stage) detach(); return; }
      const st = findStage(info.el); if (!st) return;
      if (stage !== st) { if (stage) detach(); attach(st, info); }
      const key = info.cur + '/' + info.total; if (key !== lastKey) { lastKey = key; if (mount) mount.setMood(moodFor(info.cur, info.total)); }
      styleButtons(stage); hideCubes(stage); stampIt(stage);
      if (tilesBtn && tilesBtn.parentNode !== stage) stage.appendChild(tilesBtn);
      if (canvas && canvas.parentNode !== stage) stage.insertBefore(canvas, stage.firstChild);
    } catch (e) { /* gagal-aman */ }
  }
  setInterval(scan, 600); scan();
  window.HarvestOverlay = { scan, openTiles };
})();
