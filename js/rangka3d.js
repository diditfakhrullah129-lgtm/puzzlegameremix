/* =========================================================
   RANGKA ATAP 3D — Miniatur rangka atap segitiga siku-siku
   Menggunakan Three.js (dimuat dari CDN saat screen dibuka)
   Dimensi: a=5, b=12, c=13 (tripel Pythagoras)
   PP.screens.rangka3d  — bisa dipanggil dari mana saja
   PP.rangka3d.embed(container, opts) — embed ke halaman lain
   Made by Didit Fakhrullah
   ========================================================= */
(function () {
  'use strict';

  const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  let threeLoaded = false;
  let threeLoading = false;
  const threeCallbacks = [];

  function loadThree(cb) {
    if (threeLoaded) { cb(); return; }
    threeCallbacks.push(cb);
    if (threeLoading) return;
    threeLoading = true;
    const s = document.createElement('script');
    s.src = THREE_CDN;
    s.onload = () => { threeLoaded = true; threeCallbacks.forEach(f => f()); threeCallbacks.length = 0; };
    s.onerror = () => { threeCallbacks.forEach(f => f(new Error('Three.js gagal dimuat'))); threeCallbacks.length = 0; };
    document.head.appendChild(s);
  }

  /* ── Skala visual: 1 cm = 0.4 unit Three.js ── */
  const SC = 0.4;
  const A = 5 * SC, B = 12 * SC, C = 13 * SC;  /* sisi segitiga */
  const W = 6 * SC;   /* lebar rangka (kedalaman Z) */
  const R = 0.12;     /* radius silinder kayu */

  /* Warna */
  const COL_WOOD  = 0xb5651d;
  const COL_WOOD2 = 0x8B4513;
  const COL_A     = 0x2563eb;   /* tiang tegak — biru */
  const COL_B     = 0x16a34a;   /* alas — hijau */
  const COL_C     = 0xdc2626;   /* miring — merah */
  const COL_CONN  = 0x6b3a1f;   /* sambungan */

  function makeMat(hex, rough) {
    return new THREE.MeshLambertMaterial({ color: hex });
  }

  /* Daftar balok per sisi (a, b, c) untuk fitur sorot */
  let SIDE = { a: [], b: [], c: [] };
  /* Buat silinder antara dua titik */
  function beam(scene, p1, p2, color, r, side) {
    r = r || R;
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(r, r, len, 10);
    const mat = makeMat(color);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mesh.position.copy(mid);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    scene.add(mesh);
    if (side && SIDE[side]) SIDE[side].push(mesh);
    return mesh;
  }

  /* Bola sambungan di titik */
  function joint(scene, pos, r) {
    r = r || R * 1.4;
    const geo = new THREE.SphereGeometry(r, 10, 10);
    const mat = makeMat(COL_CONN);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.castShadow = true;
    scene.add(mesh);
    return mesh;
  }

  /* Papan alas (platform) */
  function platform(scene) {
    const geo = new THREE.BoxGeometry(B + 1.2, 0.08, W + 0.6);
    const mat = makeMat(COL_WOOD2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(B / 2 - 0.1, -0.04, W / 2);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  /* Bangun satu panel rangka segitiga pada z tertentu */
  function panel(scene, z) {
    const O  = new THREE.Vector3(0,  0,  z);   /* sudut siku-siku */
    const T  = new THREE.Vector3(0,  A,  z);   /* puncak (atas tiang) */
    const BR = new THREE.Vector3(B,  0,  z);   /* sudut kanan bawah */

    beam(scene, O, T,  COL_A, null, 'a');        /* tiang a */
    beam(scene, O, BR, COL_B, null, 'b');        /* alas  b */
    beam(scene, T, BR, COL_C, R*1.1, 'c');       /* miring c */

    joint(scene, O);
    joint(scene, T);
    joint(scene, BR);
    return { O, T, BR };
  }

  /* Bangun model lengkap */
  function buildModel(scene) {
    SIDE = { a: [], b: [], c: [] };
    platform(scene);

    const p0 = panel(scene, 0);
    const p1 = panel(scene, W);

    /* balok penghubung antar panel (alas, tiang, puncak, tengah miring) */
    beam(scene, p0.O,  p1.O,  COL_WOOD);
    beam(scene, p0.T,  p1.T,  COL_WOOD);
    beam(scene, p0.BR, p1.BR, COL_WOOD);

    /* penyangga diagonal silang tengah */
    const midA0 = p0.O.clone().lerp(p0.T, 0.5);
    const midA1 = p1.O.clone().lerp(p1.T, 0.5);
    beam(scene, midA0, midA1, COL_WOOD, R * 0.8);

    const midC0 = p0.T.clone().lerp(p0.BR, 0.5);
    const midC1 = p1.T.clone().lerp(p1.BR, 0.5);
    beam(scene, midC0, midC1, COL_WOOD, R * 0.8);

    /* penyangga diagonal silang tengah bawah */
    const midB0 = p0.O.clone().lerp(p0.BR, 0.5);
    const midB1 = p1.O.clone().lerp(p1.BR, 0.5);
    beam(scene, midB0, midB1, COL_WOOD, R * 0.8);

    /* tanda sudut siku-siku (90°) di panel depan */
    const q = 0.42, pts = [new THREE.Vector3(q, 0.02, -0.02), new THREE.Vector3(q, q, -0.02), new THREE.Vector3(0.02, q, -0.02)];
    const mk = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffd34e }));
    scene.add(mk);
    return { O: p0.O, T: p0.T, BR: p0.BR, mid: { a: p0.O.clone().lerp(p0.T, .5), b: p0.O.clone().lerp(p0.BR, .5), c: p0.T.clone().lerp(p0.BR, .5) } };
  }

  /* ── Inisialisasi Three.js scene ──
     opts: height (px) | fill (ikut ukuran wadah) | labels (label a/b/c melayang) | solidBg (latar polos lama) */
  function initScene(canvas, container, opts) {
    opts = opts || {};
    const sizeOf = () => ({ w: container.clientWidth || 400, h: opts.fill ? (container.clientHeight || 320) : (opts.height || 320) });
    let sz = sizeOf();
    canvas.width = sz.w; canvas.height = sz.h;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(sz.w, sz.h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    if (opts.solidBg) scene.background = new THREE.Color(0x1a1a2e);

    const cam = new THREE.PerspectiveCamera(45, sz.w / sz.h, 0.1, 100);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(5, 8, 5); dir.castShadow = true; scene.add(dir);
    const pt = new THREE.PointLight(0xffe0b2, 0.5, 20);
    pt.position.set(-2, 4, 4); scene.add(pt);

    /* lantai panggung: cakram + kisi tipis */
    if (!opts.solidBg) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(5.2, 56), new THREE.MeshLambertMaterial({ color: 0x2b2f66, transparent: true, opacity: 0.55 }));
      disc.rotation.x = -Math.PI / 2; disc.position.set(B / 2, -0.09, W / 2); disc.receiveShadow = true; scene.add(disc);
      const grid = new THREE.GridHelper(10, 20, 0x5560b8, 0x3a4290);
      grid.position.set(B / 2, -0.085, W / 2);
      grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);
    }

    const parts = buildModel(scene);

    /* pivot untuk orbit manual */
    const pivot = new THREE.Vector3(B / 2, A / 2 + 0.1, W / 2);
    let isDrag = false, lastX = 0, lastY = 0;
    let rotX = 0.32, rotY = -0.55, zoom = 1, auto = !!opts.auto;
    const camRadius = () => (cam.aspect < 0.9 ? 12.2 : cam.aspect < 1.4 ? 10 : 6.7) / zoom;
    function applyOrbit() {
      const r = camRadius();
      cam.position.set(
        pivot.x + r * Math.sin(rotY) * Math.cos(rotX),
        pivot.y + r * Math.sin(rotX),
        pivot.z + r * Math.cos(rotY) * Math.cos(rotX)
      );
      cam.lookAt(pivot);
    }
    applyOrbit();

    canvas.addEventListener('mousedown', e => { isDrag = true; lastX = e.clientX; lastY = e.clientY; canvas.style.cursor = 'grabbing'; });
    window.addEventListener('mouseup', () => { isDrag = false; canvas.style.cursor = 'grab'; });
    canvas.addEventListener('mousemove', e => {
      if (!isDrag) return;
      rotY += (e.clientX - lastX) * 0.01;
      rotX += (e.clientY - lastY) * 0.01;
      rotX = Math.max(-1.3, Math.min(1.3, rotX));
      lastX = e.clientX; lastY = e.clientY;
      applyOrbit();
    });
    canvas.addEventListener('wheel', e => {
      zoom = Math.max(0.4, Math.min(3, zoom - e.deltaY * 0.001));
      applyOrbit(); e.preventDefault();
    }, { passive: false });

    let t1 = 0;
    canvas.addEventListener('touchstart', e => {
      if (e.touches.length === 1) { isDrag = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; }
      if (e.touches.length === 2) { t1 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }
    }, { passive: true });
    canvas.addEventListener('touchend', () => { isDrag = false; t1 = 0; }, { passive: true });
    canvas.addEventListener('touchcancel', () => { isDrag = false; t1 = 0; }, { passive: true });
    canvas.addEventListener('touchmove', e => {
      if (e.touches.length === 1 && isDrag) {
        rotY += (e.touches[0].clientX - lastX) * 0.012;
        rotX += (e.touches[0].clientY - lastY) * 0.012;
        rotX = Math.max(-1.3, Math.min(1.3, rotX));
        lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
        applyOrbit();
      } else if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (t1 > 0) { zoom = Math.max(0.4, Math.min(3, zoom * (d / t1))); applyOrbit(); }
        t1 = d;
      }
    }, { passive: true });

    /* label a / b / c yang menempel pada sisinya */
    const labels = [];
    if (opts.labels && parts && parts.mid) {
      [['a', 'a = 5', '#2563eb'], ['b', 'b = 12', '#16a34a'], ['c', 'c = 13', '#dc2626']].forEach(([k, t, col]) => {
        const el = document.createElement('div');
        el.className = 'r3-lbl'; el.textContent = t; el.style.background = col;
        container.appendChild(el); labels.push({ el, p: parts.mid[k].clone().add(new THREE.Vector3(k === 'a' ? -0.45 : 0, k === 'b' ? -0.4 : k === 'c' ? 0.38 : 0, -0.1)) });
      });
    }
    const v = new THREE.Vector3();
    function placeLabels() {
      labels.forEach(l => {
        v.copy(l.p).project(cam);
        const x = (v.x * 0.5 + 0.5) * sz.w, y = (-v.y * 0.5 + 0.5) * sz.h;
        l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
        l.el.style.opacity = v.z < 1 ? '1' : '0';
      });
    }

    /* sorot satu sisi (a | b | c); null = semua normal */
    function highlight(side) {
      ['a', 'b', 'c'].forEach(k => (SIDE[k] || []).forEach(m => {
        const on = side === k, dim = side && !on;
        m.material.transparent = true; m.material.opacity = dim ? 0.28 : 1;
        m.material.emissive.setHex(on ? ({ a: 0x1e3a8a, b: 0x14532d, c: 0x7f1d1d }[side]) : 0x000000);
        m.scale.set(on ? 1.35 : 1, 1, on ? 1.35 : 1);
      }));
      labels.forEach((l, i) => { l.el.style.filter = side && ['a', 'b', 'c'][i] !== side ? 'grayscale(.8) opacity(.5)' : ''; });
    }
    function reset() { rotX = 0.32; rotY = -0.55; zoom = 1; applyOrbit(); }
    function setAuto(b) { auto = !!b; }

    /* tombol reset bawaan (hanya untuk penggunaan lama / embed) */
    if (opts.showReset !== false && !opts.noUi) {
      const btn = document.createElement('button');
      btn.textContent = '⟳ Reset';
      btn.style.cssText = 'position:absolute;bottom:10px;right:10px;background:rgba(0,0,0,.55);color:#fff;border:none;border-radius:8px;padding:5px 12px;cursor:pointer;font-size:12px;';
      btn.onclick = reset;
      container.appendChild(btn);
    }

    /* loop render — berhenti sendiri bila layar sudah ditinggalkan */
    let raf, dead = false;
    function destroy() { dead = true; cancelAnimationFrame(raf); try { renderer.dispose(); } catch (e) { } ro.disconnect(); labels.forEach(l => l.el.remove()); }
    function animate() {
      if (dead) return;
      if (!canvas.isConnected) { destroy(); return; }
      raf = requestAnimationFrame(animate);
      if (auto && !isDrag) { rotY += 0.006; applyOrbit(); }
      renderer.render(scene, cam);
      placeLabels();
    }

    const ro = new ResizeObserver(() => {
      const n = sizeOf();
      if (!container.clientWidth) return;
      sz = n; renderer.setSize(n.w, n.h, false);
      cam.aspect = n.w / n.h; cam.updateProjectionMatrix(); applyOrbit();
    });
    ro.observe(container);
    animate();

    return { renderer, scene, cam, highlight, reset, setAuto, isAuto: () => auto, destroy };
  }

  /* ── Embed API — dipakai halaman lain (perilaku lama tetap) ── */
  function embed(container, opts) {
    opts = opts || {};
    container.style.position = 'relative';
    if (!opts.fill) container.style.height = (opts.height || 320) + 'px';

    if (!opts.noUi) {
      const info = document.createElement('div');
      info.style.cssText = 'position:absolute;top:8px;left:10px;color:#fff;font:bold 12px sans-serif;z-index:1;pointer-events:none;';
      info.innerHTML = '<span style="color:#60a5fa">a=5 cm</span> &nbsp;<span style="color:#4ade80">b=12 cm</span> &nbsp;<span style="color:#f87171">c=13 cm</span>';
      container.appendChild(info);
      const hint = document.createElement('div');
      hint.style.cssText = 'position:absolute;bottom:38px;left:10px;color:rgba(255,255,255,.5);font:11px sans-serif;pointer-events:none;';
      hint.textContent = 'Geser ke samping untuk memutar · Cubit untuk zoom';
      container.appendChild(hint);
      const wm = document.createElement('div');
      wm.style.cssText = 'position:absolute;bottom:10px;left:10px;color:rgba(255,255,255,.3);font:10px sans-serif;pointer-events:none;';
      wm.textContent = 'Made by Didit Fakhrullah';
      container.appendChild(wm);
    }
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%;border-radius:inherit;cursor:grab;touch-action:pan-y;';
    container.insertBefore(canvas, container.firstChild);
    return initScene(canvas, container, Object.assign({ solidBg: !opts.noUi }, opts));
  }

  /* ── Gaya tampilan layar (berdiri sendiri, tidak bergantung CSS lain) ── */
  const CSS = `
  .r3{--ink:#4a2c14;--line:#eab36a;--gold1:#ffe27a;--gold2:#ffb83d;display:flex;flex-direction:column;gap:12px;padding:8px 4px 8px;color:var(--ink);font-family:Nunito,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
  .r3 *{box-sizing:border-box}
  .r3-card{position:relative;background:linear-gradient(#fffaf0,#fff0cf);border:4px solid var(--line);border-radius:18px;box-shadow:0 5px 0 rgba(150,84,28,.3),0 12px 26px rgba(0,0,0,.14),inset 0 0 0 2px #fff7e4}
  .r3-k{position:absolute;width:20px;height:20px;background:radial-gradient(circle,#fffbe0 20%,#ffc83d 70%);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);pointer-events:none}
  .r3-k.tl{left:-12px;top:-12px}.r3-k.tr{right:-12px;top:-12px}.r3-k.bl{left:-12px;bottom:-12px}.r3-k.br{right:-12px;bottom:-12px}
  .r3-head{padding:9px 16px 9px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
  .r3-head h2{margin:0;font:900 clamp(1.15rem,3.6vw,1.6rem)/1.15 Nunito,system-ui,sans-serif;color:#0f6f7a;flex:1 1 220px}
  .r3-chip{flex:none;background:linear-gradient(#ffe27a,#ffb83d);border:3px solid #c98318;color:#4a2c14;font:900 .8rem Nunito,system-ui,sans-serif;padding:4px 12px;border-radius:999px;box-shadow:0 2px 0 rgba(0,0,0,.2)}
  .r3-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:6px;background:rgba(255,248,230,.85);border:3px solid var(--line);border-radius:16px;box-shadow:0 4px 0 rgba(150,84,28,.25)}
  .r3-tab{display:flex;align-items:center;justify-content:center;gap:7px;border:0;border-radius:11px;padding:10px 6px;background:transparent;color:#8a5a2a;font:900 clamp(.82rem,2.6vw,1rem) Nunito,system-ui,sans-serif;cursor:pointer;transition:background .15s,transform .15s}
  .r3-tab b{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#f0d9ad;color:#7a4a1c;font-size:.82rem}
  .r3-tab:hover{background:rgba(255,211,110,.35)}
  .r3-tab[aria-selected=true]{background:linear-gradient(#ffe27a,#ffb83d);color:#4a2c14;box-shadow:0 3px 0 #c98318,inset 0 1px 0 rgba(255,255,255,.7)}
  .r3-tab[aria-selected=true] b{background:#4a2c14;color:#ffe27a}
  .r3-tab:focus-visible{outline:4px solid #2f7fd1;outline-offset:2px}
  .r3-body{padding:14px}
  .r3-pane[hidden]{display:none}
  .r3-pane{animation:r3in .25s ease-out}
  @keyframes r3in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}

  /* tab 1: model 3D */
  .r3-view{position:relative;border-radius:14px;overflow:hidden;height:clamp(230px,42vh,420px);background:radial-gradient(ellipse at 50% 30%,#3a3d85 0%,#20204f 55%,#101030 100%);box-shadow:inset 0 0 0 3px rgba(255,255,255,.08),0 4px 0 rgba(0,0,0,.2)}
  .r3-view canvas{touch-action:pan-y}
  .r3-lbl{position:absolute;left:0;top:0;padding:3px 11px;border-radius:999px;color:#fff;font:900 13px Nunito,system-ui,sans-serif;border:2px solid rgba(255,255,255,.9);box-shadow:0 2px 0 rgba(0,0,0,.35);white-space:nowrap;pointer-events:none;will-change:transform;transition:filter .2s}
  .r3-loading{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-weight:800;text-align:center;padding:16px}
  .r3-vb{position:absolute;top:10px;right:10px;display:flex;gap:8px}
  .r3-vb button{width:40px;height:40px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:rgba(10,10,40,.55);color:#fff;font-size:1.1rem;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.35)}
  .r3-vb button:hover{background:rgba(255,255,255,.2)}.r3-vb button[aria-pressed=true]{background:#ffb83d;color:#4a2c14}
  .r3-vb button:focus-visible{outline:3px solid #ffe27a}
  .r3-hint{position:absolute;left:0;right:0;bottom:10px;text-align:center;color:rgba(255,255,255,.72);font:700 12px Nunito,system-ui,sans-serif;pointer-events:none}
  .r3-wm{position:absolute;left:10px;top:8px;color:rgba(255,255,255,.35);font:10px sans-serif;pointer-events:none}
  .r3-leg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
  .r3-leg button{display:flex;flex-direction:column;align-items:center;gap:1px;border:3px solid transparent;border-radius:12px;padding:8px 4px;color:#fff;font:900 .95rem Nunito,system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.25);transition:transform .12s,border-color .12s}
  .r3-leg button small{font-size:.72rem;font-weight:700;opacity:.92}
  .r3-leg button:hover{transform:translateY(-2px)}
  .r3-leg button[aria-pressed=true]{border-color:#fff;transform:translateY(-2px) scale(1.03);box-shadow:0 0 0 3px #ffd34e,0 3px 0 rgba(0,0,0,.25)}
  .r3-leg .a{background:linear-gradient(#3b82f6,#1d4ed8)}.r3-leg .b{background:linear-gradient(#22c55e,#15803d)}.r3-leg .c{background:linear-gradient(#ef4444,#b91c1c)}
  .r3-leg button:focus-visible{outline:4px solid #2f7fd1;outline-offset:2px}
  .r3-tip{margin:10px 2px 0;text-align:center;color:#7a5a38;font-weight:700;font-size:.88rem}

  /* tab 2: hitung */
  .r3-calc{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:16px;align-items:start}
  @media (max-width:700px){.r3-calc{grid-template-columns:1fr}}
  .r3-dia{background:linear-gradient(#fffdf5,#fff3d6);border:3px solid #f0d19a;border-radius:14px;padding:10px}
  .r3-dia svg{display:block;width:100%;height:auto}
  .r3-dia .ln{stroke-width:7;stroke-linecap:round;transition:stroke-width .25s,opacity .25s,filter .25s}
  .r3-dia.dim .ln{opacity:.28}.r3-dia.dim .ln.hl{opacity:1;stroke-width:11;filter:drop-shadow(0 0 5px currentColor)}
  .r3-dia text{font:900 15px Nunito,system-ui,sans-serif}
  .r3-badge{margin-top:8px;text-align:center;font-weight:900;color:#7a4a1c;background:#ffe9b0;border:2px dashed #e0a43a;border-radius:10px;padding:5px 8px;font-size:.88rem}
  .r3-steps{display:flex;flex-direction:column;gap:8px}
  .r3-step{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:#fff;border:2px solid #f0d19a;opacity:.0;transform:translateY(8px);height:0;overflow:hidden;padding-top:0;padding-bottom:0;border-width:0;transition:opacity .3s,transform .3s}
  .r3-step.on{opacity:1;transform:none;height:auto;padding-top:9px;padding-bottom:9px;border-width:2px}
  .r3-step .n{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(#ffe27a,#ffb83d);border:2px solid #c98318;font:900 .85rem Nunito,system-ui,sans-serif}
  .r3-step .t{display:flex;flex-direction:column;min-width:0}.r3-step .t small{font-weight:800;color:#8a5a2a;font-size:.74rem}
  .r3-step .f{font:900 clamp(1.05rem,3.4vw,1.3rem) Nunito,system-ui,sans-serif;color:#3a2418;letter-spacing:.2px}
  .r3-step .f .a{color:#1d4ed8}.r3-step .f .b{color:#15803d}.r3-step .f .c{color:#b91c1c}
  .r3-step.last{background:linear-gradient(#e9ffe9,#c9f5cc);border-color:#4cae5a}
  .r3-step.last .n{background:linear-gradient(#7be08a,#2f9e44);border-color:#1f6f31;color:#fff}
  .r3-ctl{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center}
  .r3-btn{border:3px solid #4a2c14;border-radius:12px;padding:9px 16px;font:900 .95rem Nunito,system-ui,sans-serif;cursor:pointer;color:#4a2c14;background:linear-gradient(#fff6d6,#ffe39a);box-shadow:0 4px 0 #4a2c14;transition:transform .1s,box-shadow .1s}
  .r3-btn.main{background:linear-gradient(#ffe27a,#ffb83d)}
  .r3-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #4a2c14}.r3-btn:disabled{opacity:.55;cursor:default}
  .r3-btn:focus-visible{outline:4px solid #2f7fd1;outline-offset:2px}
  .r3-dots{display:flex;gap:5px;margin-left:auto}.r3-dots i{width:9px;height:9px;border-radius:50%;background:#e8cfa0}.r3-dots i.on{background:#ff9f1a}

  /* tab 3: lanjut */
  .r3-go{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  @media (max-width:420px){.r3-go{grid-template-columns:1fr}}
  .r3-go button{display:flex;align-items:center;gap:12px;text-align:left;border:3px solid #4a2c14;border-radius:14px;padding:12px 14px;cursor:pointer;color:#fff;font:900 1rem Nunito,system-ui,sans-serif;box-shadow:0 4px 0 #4a2c14;transition:transform .12s}
  .r3-go button:hover{transform:translateY(-2px)}.r3-go button:active{transform:translateY(3px);box-shadow:0 1px 0 #4a2c14}
  .r3-go button span.ic{flex:none;font-size:1.8rem;line-height:1}.r3-go button small{display:block;font-weight:700;font-size:.78rem;opacity:.92}
  .r3-go .g1{background:linear-gradient(#4ade80,#16a34a)}.r3-go .g2{background:linear-gradient(#60a5fa,#2563eb)}.r3-go .g3{background:linear-gradient(#ffd34e,#e08a00);color:#4a2c14}.r3-go .g4{background:linear-gradient(#e9c79a,#b07a3c)}
  .r3-go button:focus-visible{outline:4px solid #2f7fd1;outline-offset:2px}
  /* langkah dihitung: ringkas, satu baris per langkah, tanpa gulir */
  .r3-steps{gap:5px}
  .r3-step{padding:5px 10px;gap:8px;border-radius:10px}
  .r3-step.on{padding-top:5px;padding-bottom:5px}
  .r3-step .n{width:22px;height:22px;font-size:.72rem}
  .r3-step .t{flex-direction:row;align-items:baseline;gap:8px;flex-wrap:wrap}
  .r3-step .t small{font-size:.7rem;flex:0 0 auto;min-width:104px}
  .r3-step .f{font-size:clamp(.88rem,2.6vw,1.02rem);letter-spacing:0}
  .r3-calc{gap:12px}.r3-dia{padding:6px}.r3-badge{margin-top:6px;padding:3px 6px;font-size:.8rem}
  .r3-ctl{margin-top:6px}.r3-btn{padding:6px 12px;font-size:.88rem}
  @media (min-width:701px){.r3-dia svg{max-height:34vh}}
  @media (prefers-reduced-motion:reduce){.r3-pane{animation:none}.r3-step,.r3-leg button,.r3-go button{transition:none}}`;
  function injectCss() {
    if (document.getElementById('r3-css')) return;
    const st = document.createElement('style'); st.id = 'r3-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  const K = '<i class="r3-k tl"></i><i class="r3-k tr"></i><i class="r3-k bl"></i><i class="r3-k br"></i>';

  /* diagram segitiga siku-siku (a tegak, b alas, c miring) */
  const DIAGRAM = `<svg viewBox="0 0 320 190" role="img" aria-label="Segitiga siku-siku dengan sisi a = 5, b = 12, c = 13">
    <path d="M40 160 L40 50 L280 160 Z" fill="#fff7dd" stroke="none"/>
    <line class="ln" data-s="a" x1="40" y1="160" x2="40" y2="50" stroke="#2563eb" style="color:#2563eb"/>
    <line class="ln" data-s="b" x1="40" y1="160" x2="280" y2="160" stroke="#16a34a" style="color:#16a34a"/>
    <line class="ln" data-s="c" x1="40" y1="50" x2="280" y2="160" stroke="#dc2626" style="color:#dc2626"/>
    <path d="M40 136 H64 V160" fill="none" stroke="#c98318" stroke-width="3"/>
    <text x="28" y="112" text-anchor="end" fill="#1d4ed8">a=5</text><text x="148" y="182" fill="#15803d">b=12</text><text x="170" y="88" fill="#b91c1c" transform="rotate(24 170 88)">c=13</text>
    <circle cx="40" cy="160" r="5" fill="#4a2c14"/><circle cx="40" cy="50" r="5" fill="#4a2c14"/><circle cx="280" cy="160" r="5" fill="#4a2c14"/>
  </svg>`;
  const STEPS = [
    ['Tulis rumus', 'c² = a² + b²', [], ''],
    ['Masukkan angka', 'c² = 5² + 12²', ['a', 'b'], ''],
    ['Kuadratkan', 'c² = 25 + 144', ['a', 'b'], ''],
    ['Jumlahkan', 'c² = 169', [], ''],
    ['Tarik akar', 'c = √169', ['c'], ''],
    ['Hasil', 'c = 13 cm ✓', ['c'], 'last']
  ];
  const colorize = f => f.replace(/\ba(?=²| =)|\ba\b/g, m => m).replace(/5²/g, '<span class="a">5²</span>').replace(/12²/g, '<span class="b">12²</span>');

  /* ── Screen PP.screens.rangka3d ── */
  PP.screens = PP.screens || {};
  PP.screens.rangka3d = function () {
    injectCss();
    return {
      html: `<div class="wrap narrowish"><div class="r3">
        <div class="r3-card r3-head">${K}<h2>Miniatur Rangka Atap 3D</h2><span class="r3-chip">Kelompok Sedang · Pythagoras</span></div>
        <div class="r3-tabs" role="tablist" aria-label="Bagian materi">
          <button class="r3-tab" role="tab" id="r3t1" aria-selected="true" aria-controls="r3p1"><b>1</b>Lihat 3D</button>
          <button class="r3-tab" role="tab" id="r3t2" aria-selected="false" aria-controls="r3p2" tabindex="-1"><b>2</b>Hitung</button>
          <button class="r3-tab" role="tab" id="r3t3" aria-selected="false" aria-controls="r3p3" tabindex="-1"><b>3</b>Lanjut</button>
        </div>
        <div class="r3-card r3-body">${K}
          <section class="r3-pane" id="r3p1" role="tabpanel" aria-labelledby="r3t1">
            <div class="r3-view" id="r3-view">
              <div class="r3-loading" id="r3-loading">⏳ Memuat model 3D…</div>
              <div class="r3-wm">Made by Didit Fakhrullah</div>
              <div class="r3-vb"><button type="button" id="r3-auto" aria-pressed="false" aria-label="Putar otomatis" title="Putar otomatis">⟲</button><button type="button" id="r3-reset" aria-label="Kembalikan sudut pandang" title="Reset sudut pandang">⌖</button></div>
              <div class="r3-hint">Geser untuk memutar · Cubit untuk zoom</div>
            </div>
            <div class="r3-leg" role="group" aria-label="Sorot sisi rangka">
              <button type="button" class="a" data-s="a" aria-pressed="false">a = 5 cm<small>tiang tegak</small></button>
              <button type="button" class="b" data-s="b" aria-pressed="false">b = 12 cm<small>alas</small></button>
              <button type="button" class="c" data-s="c" aria-pressed="false">c = 13 cm<small>kayu miring</small></button>
            </div>
            <p class="r3-tip">Ketuk satu sisi untuk menyorotnya di model.</p>
          </section>
          <section class="r3-pane" id="r3p2" role="tabpanel" aria-labelledby="r3t2" hidden>
            <div class="r3-calc">
              <div><div class="r3-dia" id="r3-dia">${DIAGRAM}</div><div class="r3-badge">5 · 12 · 13 = tripel Pythagoras</div></div>
              <div>
                <div class="r3-steps" id="r3-steps" aria-live="polite">${STEPS.map((s, i) => `<div class="r3-step ${s[3]}" data-i="${i}"><span class="n">${i + 1}</span><span class="t"><small>${s[0]}</small><span class="f">${colorize(s[1])}</span></span></div>`).join('')}</div>
                <div class="r3-ctl"><button type="button" class="r3-btn main" id="r3-next">Mulai ▶</button><button type="button" class="r3-btn" id="r3-all">Tampilkan semua</button><button type="button" class="r3-btn" id="r3-redo" aria-label="Ulangi dari awal">↺</button><span class="r3-dots" id="r3-dots" aria-hidden="true">${STEPS.map(() => '<i></i>').join('')}</span></div>
              </div>
            </div>
          </section>
          <section class="r3-pane" id="r3p3" role="tabpanel" aria-labelledby="r3t3" hidden>
            <div class="r3-go">
              <button type="button" class="g1" data-go="materi"><span class="ic">📖</span><span>Materi<small>Baca penjelasan lengkap</small></span></button>
              <button type="button" class="g2" data-go="eksplorasi"><span class="ic">🔍</span><span>Eksplorasi<small>Coba sendiri, geser dan ukur</small></span></button>
              <button type="button" class="g3" data-go="lomba"><span class="ic">🏆</span><span>Rekap<small>Lihat hasil belajarmu</small></span></button>
              <button type="button" class="g4" data-act="back"><span class="ic">←</span><span>Kembali<small>Ke halaman sebelumnya</small></span></button>
            </div>
          </section>
        </div>
      </div></div>`,
      mount(root) {
        const $ = s => root.querySelector(s), $$ = s => Array.from(root.querySelectorAll(s));
        let inst = null;

        /* ---- tab ---- */
        const tabs = $$('.r3-tab'), panes = $$('.r3-pane');
        function show(i, focus) {
          tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
          panes.forEach((p, k) => { p.hidden = k !== i; });
          if (focus) tabs[i].focus();
        }
        tabs.forEach((t, i) => {
          t.addEventListener('click', () => show(i));
          t.addEventListener('keydown', e => {
            if (e.key === 'ArrowRight') { e.preventDefault(); show((i + 1) % 3, true); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); show((i + 2) % 3, true); }
          });
        });

        /* ---- model 3D ---- */
        const view = $('#r3-view'), loading = $('#r3-loading');
        loadThree(function (err) {
          if (err) { loading.textContent = '⚠ Model 3D tidak dapat dimuat. Periksa koneksi internet.'; return; }
          loading.remove();
          inst = embed(view, { fill: true, noUi: true, labels: true, auto: false, showReset: false });
          const hint = view.querySelector('.r3-hint'); if (hint) view.appendChild(hint);
        });
        let hl = null;
        $$('.r3-leg button').forEach(b => b.addEventListener('click', () => {
          const s = b.dataset.s; hl = hl === s ? null : s;
          $$('.r3-leg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.s === hl ? 'true' : 'false'));
          if (inst) inst.highlight(hl);
        }));
        $('#r3-reset').addEventListener('click', () => { if (inst) inst.reset(); });
        $('#r3-auto').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); if (inst) inst.setAuto(on); });

        /* ---- langkah hitung ---- */
        const steps = $$('.r3-step'), dots = $$('#r3-dots i'), dia = $('#r3-dia'), next = $('#r3-next');
        let shown = 0;
        function renderSteps() {
          steps.forEach((s, i) => s.classList.toggle('on', i < shown));
          dots.forEach((d, i) => d.classList.toggle('on', i < shown));
          const cur = shown > 0 ? STEPS[shown - 1][2] : [];
          dia.classList.toggle('dim', cur.length > 0);
          $$('#r3-dia .ln').forEach(l => l.classList.toggle('hl', cur.indexOf(l.dataset.s) >= 0));
          next.disabled = shown >= STEPS.length; next.textContent = shown >= STEPS.length ? 'Selesai ✓' : (shown === 0 ? 'Mulai ▶' : 'Berikutnya ▶');
        }
        next.addEventListener('click', () => { if (shown < STEPS.length) { shown++; renderSteps(); } });
        $('#r3-all').addEventListener('click', () => { shown = STEPS.length; renderSteps(); });
        $('#r3-redo').addEventListener('click', () => { shown = 0; renderSteps(); });
        renderSteps();
      }
    };
  };

  PP.rangka3d = { embed, loadThree };

  /* ── Daftarkan ke TITLES app.js ── */
  if (window.PP && PP.TITLES) PP.TITLES.rangka3d = 'Rangka Atap 3D';
  document.addEventListener('pp-ready', () => {
    if (window.PP && PP.TITLES) PP.TITLES.rangka3d = 'Rangka Atap 3D';
  });

})();
