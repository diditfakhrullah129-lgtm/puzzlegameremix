/* DUEL SIHIR — lawan hewan liar. Pilih sihir → jawab soal Pythagoras (tanpa batas waktu): benar = serangan kena, salah = gagal. */
(function () {
  const ENEMY = { rabbit: ['Kelinci', 60, 'rabbit'], deer: ['Rusa', 100, 'deer'], wolf: ['Serigala', 130, 'wolf'], tiger: ['Harimau', 150, 'tiger'], lion: ['Singa', 160, 'lion'], trex: ['Dinosaurus', 210, 'trex'] };
  const SPELL = [{ ic: '🔥', n: 'Api', t: 'fire', lv: 1, d: 45 }, { ic: '❄️', n: 'Es', t: 'ice', lv: 2, d: 65 }, { ic: '⚡', n: 'Petir', t: 'bolt', lv: 3, d: 90 }];
  const TR = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 12, 15], [6, 8, 10], [12, 16, 20], [9, 40, 41]];
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  function opts(ans) { const s = new Set([ans]); while (s.size < 4) { const v = ans + rnd([-3, -2, -1, 1, 2, 3, 5, -5]); if (v > 0) s.add(v); } return [...s].sort(() => Math.random() - .5); }
  function soal(lv) {
    const [a, b, c] = rnd(TR), sw = Math.random() < .5 ? [a, b] : [b, a];
    if (lv === 1) return { t: `Segitiga siku-siku punya sisi siku ${sw[0]} dan ${sw[1]}. Berapa sisi miringnya?`, ans: c, o: opts(c) };
    if (lv === 2) return Math.random() < .5 ? { t: `Sisi miring ${c} dan satu sisi siku ${sw[0]}. Berapa sisi siku yang lain?`, ans: sw[1], o: opts(sw[1]) }
      : { t: `Pada segitiga siku-siku, a = ${a} dan b = ${b}. Berapa nilai a² + b²?`, ans: a * a + b * b, o: opts(a * a + b * b) };
    const w = rnd([[`Tangga ${c} m bersandar di dinding. Kaki tangga ${a} m dari dinding. Berapa tinggi dinding yang dicapai?`, b], [`Layar berukuran ${a} × ${b}. Berapa panjang diagonalnya?`, c], [`Tiang setinggi ${b} m diikat kawat ke tanah sejauh ${a} m dari kakinya. Berapa panjang kawat?`, c]]);
    return { t: w[0], ans: w[1], o: opts(w[1]) };
  }
  const css = document.createElement('style');
  css.textContent = `#duel{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;font-family:Nunito,sans-serif;color:#fff;background:#7fd6ff;overflow:hidden}
  #duel .ar{flex:1;position:relative;min-height:0;background:linear-gradient(#35b4ff,#9fe3ff 52%,#d8f6ff 62%)}
  #duel .sun{position:absolute;right:9%;top:7%;width:15vmin;height:15vmin;border-radius:50%;background:radial-gradient(#fff6b0,#ffd23f 60%,#ffd23f00 72%);animation:dPulse 4s ease-in-out infinite}
  #duel .cl{position:absolute;height:5vmin;width:18vmin;background:#fff;border-radius:5vmin;box-shadow:5vmin -2vmin 0 -1vmin #fff,-4vmin 1vmin 0 -1.5vmin #fff;opacity:.9;animation:dCloud 40s linear infinite}
  #duel .hl{position:absolute;left:-10%;right:-10%;bottom:34%;height:22%;background:radial-gradient(ellipse at 30% 100%,#5cc24a 60%,#0000 61%),radial-gradient(ellipse at 75% 100%,#3fae45 62%,#0000 63%)}
  #duel .gr{position:absolute;left:0;right:0;bottom:0;height:38%;background:linear-gradient(#0000 0,#0000 100%),url(assets/img/d3/t_grass_a.png) 0 0/90px;box-shadow:inset 0 14px 18px -8px #1d7a2a99}
  #duel .dc{position:absolute;bottom:30%;height:11vmin}#duel .u{position:absolute;bottom:14%;text-align:center}
  #duel .me:before{content:'';position:absolute;left:50%;bottom:-2%;width:130%;height:14%;transform:translateX(-50%);background:radial-gradient(#0006,#0000 70%)}
  #duel .u img{position:relative;display:block;margin:0 auto;height:min(30vh,210px);animation:dBob 1.6s ease-in-out infinite}#duel .me img{image-rendering:pixelated;height:min(27vh,190px)}
  #duel .me{left:9%}#duel .en{right:9%}#duel .hp{width:120px;height:13px;background:#0007;border:2px solid #fff;border-radius:8px;margin:0 auto 3px;overflow:hidden}#duel .hp i{display:block;height:100%;background:linear-gradient(#8bff8b,#27b34a);transition:width .4s}
  #duel .nm{font-weight:900;font-size:.85rem;text-shadow:0 2px 0 #000a}#duel .fx{position:absolute;font-size:3rem;transition:all .5s ease-in;pointer-events:none;z-index:5}
  #duel .hit{animation:dHit .35s}@keyframes dHit{30%{transform:translateX(-12px);filter:brightness(2.2)}60%{transform:translateX(9px)}}@keyframes dBob{50%{transform:translateY(-6px)}}@keyframes dPulse{50%{transform:scale(1.08)}}@keyframes dCloud{from{transform:translateX(-30vw)}to{transform:translateX(130vw)}}
  #duel .dock{background:#1b1238;border-top:4px solid #ffd23f;padding:6px 8px calc(8px + env(safe-area-inset-bottom));min-height:112px}
  #duel .msg{text-align:center;font-weight:800;min-height:1.5em;margin-bottom:5px;font-size:.95rem}
  #duel .row{display:flex;gap:7px;justify-content:center;flex-wrap:wrap}
  #duel button{font:inherit;font-weight:900;color:#fff;background:#3a7bd5;border:3px solid #fff;border-radius:12px;padding:7px 10px;min-width:70px}
  #duel .qt{max-width:640px;margin:0 auto 5px;text-align:center;font-weight:700;font-size:.95rem}#duel .tm{height:8px;max-width:640px;margin:0 auto 6px;background:#fff3;border-radius:6px;overflow:hidden}
  #duel .tm i{display:block;height:100%;width:100%;background:#ffd23f;transform-origin:left;animation:dTm 15s linear forwards}@keyframes dTm{to{transform:scaleX(0);background:#ff5a4d}}
  #duel .op button{background:#fff;color:#222;border-color:#ffd23f;min-width:80px;font-size:1.05rem}#duel .op{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-width:640px;margin:0 auto}`;
  document.head.appendChild(css);
  const c2 = document.createElement('style');
  c2.textContent = `#duel .u img{animation:dBr 2.2s ease-in-out infinite;transform-origin:50% 100%;max-width:38vw;object-fit:contain}
  #duel .u .ei{display:block;margin:0 auto;max-width:none;animation:none}#duel .fxc{position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none}#duel .me:before{content:none}
  #duel .mv{position:relative}#duel .fig{position:relative;transform-origin:50% 100%}
  #duel .sh{position:absolute;left:50%;bottom:-5%;width:92%;height:13%;transform:translateX(-50%);background:radial-gradient(#000a,#0000 70%);pointer-events:none}
  @keyframes dBr{50%{transform:scaleY(1.03) scaleX(.995)}}
  #duel.hostile .ar{background:linear-gradient(#4a1838,#b8402e 46%,#ffae55 63%)}
  #duel.hostile .sun{background:radial-gradient(#fff0c0,#ff7a2f 58%,#ff7a2f00 72%)}
  #duel.hostile .cl{filter:brightness(.45) sepia(.6);opacity:.7}
  #duel.hostile .ar:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 14vmin 3vmin #000b;pointer-events:none;z-index:6}
  #duel .ex{position:absolute;font-size:3.2rem;z-index:7;pointer-events:none;transform:translate(-50%,-50%);animation:dEx .6s ease-out forwards}#duel .ex.big{font-size:5.5rem}
  @keyframes dEx{0%{transform:translate(-50%,-50%) scale(.3) rotate(-30deg);opacity:1}60%{transform:translate(-50%,-60%) scale(1.5) rotate(15deg);opacity:1}100%{transform:translate(-50%,-90%) scale(1.8);opacity:0}}
  #duel .dn{position:absolute;z-index:8;font-weight:900;font-size:2rem;color:#ff4d4d;text-shadow:0 2px 0 #fff,0 0 8px #000;transform:translate(-50%,-50%);animation:dDn 1s ease-out forwards;pointer-events:none}
  @keyframes dDn{to{transform:translate(-50%,-190%);opacity:0}}
  #duel .fl{position:absolute;inset:0;z-index:7;background:#fff;opacity:0;animation:dFl .5s ease-out}@keyframes dFl{0%{opacity:.9}100%{opacity:0}}
  #duel .bn{position:absolute;left:0;right:0;top:20%;z-index:9;text-align:center;pointer-events:none;animation:dBn 1.7s ease-out forwards}
  #duel .bn b{display:block;font-size:clamp(1.6rem,7vw,3.4rem);font-weight:900;letter-spacing:.04em;color:#ffe066;-webkit-text-stroke:2px #5a0f0f;text-shadow:0 4px 0 #8a1c1c,0 0 22px #ff5a2f}
  #duel .bn small{display:block;margin-top:4px;font-size:clamp(.9rem,3vw,1.3rem);font-weight:800;text-shadow:0 2px 0 #000a}
  @keyframes dBn{0%{transform:scale(3);opacity:0}15%{transform:scale(1);opacity:1}80%{transform:scale(1.04);opacity:1}100%{transform:scale(1.2);opacity:0}}`;
  document.head.appendChild(c2);

  const SZ = { rabbit: .4, deer: 1, wolf: .85, tiger: .85, lion: .95, trex: 1.5 };
  window.PPDuel = { ENEMY, start(o) {
    const E = ENEMY[o.kind]; if (!E || document.getElementById('duel')) return;
    const me = PP.me(); let hp = 100, eh = E[1], busy = true, tm = 0;
    const el = document.createElement('div'); el.id = 'duel'; if (!o.peaceful) el.classList.add('hostile'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Duel sihir');
    el.innerHTML = `<div class="ar"><i class="sun"></i><i class="cl" style="top:12%;animation-delay:-8s"></i><i class="cl" style="top:24%;animation-delay:-26s;transform:scale(.7)"></i><i class="hl"></i><div class="gr"></div>
      <img class="dc" style="left:3%" src="assets/img/d3/bush_1.png" alt=""><img class="dc" style="right:2%;height:8vmin" src="assets/img/d3/flower_1.png" alt=""><img class="dc" style="left:42%;bottom:24%;height:6vmin" src="assets/img/d3/flower_3.png" alt="">
      <div class="u me"><div class="nm">${PP.nm()}</div><div class="hp"><i id="dh1"></i></div><div class="mv"><i class="sh"></i><div class="fig"><img src="assets/img/${me.idle}.png" alt=""></div></div></div>
      <div class="u en"><div class="nm">${E[0]}</div><div class="hp"><i id="dh2"></i></div><div class="mv"><i class="sh"></i><div class="fig"><canvas class="ei" id="ec"></canvas></div></div></div></div>
      <div class="dock"><div class="msg" id="dm"></div><div id="dp"></div></div>`;
    document.body.appendChild(el);
    const $ = s => el.querySelector(s), M = t => { $('#dm').textContent = t; };
    const bars = () => { $('#dh1').style.width = Math.max(0, hp) + '%'; $('#dh2').style.width = Math.max(0, eh / E[1] * 100) + '%'; };
    const shake = s => { const n = $(s); n.classList.remove('hit'); void n.offsetWidth; n.classList.add('hit'); };
    const end = win => { try { PPSfx.horrorStop(); } catch (x) { } $('#dp').innerHTML = ''; setTimeout(() => { clearTimeout(tm); el.remove(); o.done && o.done(win); }, 1500); };
    const friendly = !!o.peaceful;
    function menu() {
      if (friendly) { $('#dp').innerHTML = ''; return tanya({ ic: '🌿', n: 'Soal', lv: 2, d: 0 }); }
      busy = false; bars(); M('Pilih sihir, lalu jawab soalnya!');
      $('#dp').innerHTML = '<div class="row">' + SPELL.map((s, i) => `<button data-s="${i}">${s.ic} ${s.n}<br><small>${'★'.repeat(s.lv)} · ${s.d} dmg</small></button>`).join('') + '<button data-x="1" style="background:#a33">Kabur</button></div>';
    }
    const TAU = Math.PI * 2, wait = ms => new Promise(r => setTimeout(r, ms));
    const anim = (n, kf, op) => { try { return n.animate(kf, Object.assign({ easing: 'ease-out' }, op)).finished.catch(() => {}); } catch (e) { return wait((op && op.duration) || 300); } };
    const mid = n => { const r = n.getBoundingClientRect(); return r.left + r.width / 2; };
    const arenaShake = (k) => anim($('.ar'), [{ transform: 'translate(0,0)' }, { transform: `translate(${-8 * k}px,${3 * k}px)` }, { transform: `translate(${7 * k}px,${-3 * k}px)` }, { transform: `translate(${-4 * k}px,0)` }, { transform: 'translate(0,0)' }], { duration: 320 });
    function pop(side, txt, cls) {
      const ar = $('.ar'), a = ar.getBoundingClientRect(), t = $('.' + side + ' .fig').getBoundingClientRect(), d = document.createElement('div');
      d.className = cls; d.textContent = txt; d.style.left = (t.left + t.width / 2 - a.left) + 'px'; d.style.top = (t.top + t.height * .35 - a.top) + 'px'; ar.appendChild(d); setTimeout(() => d.remove(), 1100);
    }

    /* ---------- musuh: digambar langsung (PPAnimal), kaki menapak tanah ---------- */
    const ec = $('#ec'), eg = ec.getContext('2d'), SPc = PPAnimal.SPEC[E[2]], dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssH = Math.min(innerHeight * .30, 210) * (SZ[o.kind] || .9), eu = cssH / (SPc.H + 12), cssW = SPc.W * eu;
    ec.style.width = cssW + 'px'; ec.style.height = cssH + 'px'; ec.width = Math.round(cssW * dpr); ec.height = Math.round(cssH * dpr);
    const st = { m: 'idle', p: 0, k: 0 }, SPD = { idle: .45, walk: 1.2, run: 2.2, attack: 0, hurt: 0 };
    let last = performance.now();
    (function loop(t) {
      if (!el.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t; st.p = (st.p + dt * (SPD[st.m] || 0)) % 1;
      eg.setTransform(1, 0, 0, 1, 0, 0); eg.clearRect(0, 0, ec.width, ec.height); eg.translate(ec.width / 2, ec.height - 7 * dpr); eg.scale(-eu * dpr, eu * dpr);
      PPAnimal.draw(eg, E[2], st); requestAnimationFrame(loop);
    })(last);
    const tween = (m, dur) => new Promise(r => { st.m = m; const t0 = performance.now(), f = () => { st.k = Math.min(1, (performance.now() - t0) / dur); if (st.k < 1 && el.isConnected) requestAnimationFrame(f); else r(); }; f(); });

    /* ---------- efek visual (kanvas di atas arena): bola api, serpihan es, petir, cakar ---------- */
    const fc = document.createElement('canvas'); fc.className = 'fxc'; $('.ar').appendChild(fc);
    const fg = fc.getContext('2d'); let FW = 1, FH = 1;
    const fsize = () => { const r = $('.ar').getBoundingClientRect(); FW = r.width; FH = r.height; fc.width = FW * dpr; fc.height = FH * dpr; };
    fsize(); window.addEventListener('resize', fsize);
    const FX = []; let fl = performance.now();
    (function floop(t) {
      if (!el.isConnected) { window.removeEventListener('resize', fsize); return; } const dt = Math.min(.05, (t - fl) / 1000); fl = t;
      fg.setTransform(dpr, 0, 0, dpr, 0, 0); fg.clearRect(0, 0, FW, FH);
      for (let i = FX.length - 1; i >= 0; i--) { fg.save(); const alive = FX[i](fg, dt); fg.restore(); if (!alive) FX.splice(i, 1); }
      requestAnimationFrame(floop);
    })(fl);
    const run = (dur, fn) => new Promise(res => { let t = 0; FX.push((g, dt) => { t += dt; const k = Math.min(1, t / dur); fn(g, k, dt); if (k >= 1) { res(); return false; } return true; }); });
    const at = (side, fx, fy) => { const a = $('.ar').getBoundingClientRect(), r = $('.' + side + ' .fig').getBoundingClientRect(); return [r.left + r.width * fx - a.left, r.top + r.height * fy - a.top]; };
    function burst(x, y, n, cols, sp, life, sz, grav) {
      const ps = []; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (.3 + Math.random()); ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * .15, l: life * (.6 + Math.random() * .6), a: 0, c: cols[i % cols.length], r: sz * (.5 + Math.random()) }); }
      FX.push((g, dt) => { let alive = 0; g.globalCompositeOperation = 'lighter'; for (const p of ps) { p.a += dt; if (p.a > p.l) continue; alive = 1; p.vy += grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; const q = 1 - p.a / p.l; g.globalAlpha = q; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, Math.max(.5, p.r * (.4 + q * .6)), 0, TAU); g.fill(); } return !!alive; });
    }
    const ring = (x, y, R, col, dur) => run(dur, (g, k) => { g.globalAlpha = 1 - k; g.strokeStyle = col; g.lineWidth = 7 * (1 - k) + 1; g.beginPath(); g.arc(x, y, R * (.15 + k * .85), 0, TAU); g.stroke(); });
    const glow = (x, y, R, col, dur) => run(dur, (g, k) => { const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, col); gr.addColorStop(1, '#0000'); g.globalAlpha = 1 - k; g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); });
    const screen = (col, a, dur) => run(dur, (g, k) => { g.globalAlpha = a * (1 - k); g.fillStyle = col; g.fillRect(0, 0, FW, FH); });
    const circle = (x, y, col, dur) => run(dur, (g, k) => { g.globalAlpha = Math.sin(k * Math.PI) * .9; g.strokeStyle = col; g.lineWidth = 3; g.shadowColor = col; g.shadowBlur = 14;
      for (const R of [46, 32]) { g.beginPath(); g.ellipse(x, y, R, R * .3, 0, 0, TAU); g.stroke(); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + k * 5; g.beginPath(); g.moveTo(x + Math.cos(a) * 32, y + Math.sin(a) * 9.6); g.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 13.8); g.stroke(); } });
    const bez = (A, C, B, k) => [(1 - k) * (1 - k) * A[0] + 2 * k * (1 - k) * C[0] + k * k * B[0], (1 - k) * (1 - k) * A[1] + 2 * k * (1 - k) * C[1] + k * k * B[1]];

    function fireball(A, B, miss) {
      const C = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 70], dur = .5;
      return run(dur + .02, (g, k) => { const p = bez(A, C, B, Math.min(1, k)), rr = 16 + 3 * Math.sin(k * 40);
        if (miss && k > .85) return; burst(p[0], p[1], 3, ['#ffd23f', '#ff8a1a', '#ff3b1a', '#5a2a1a'], 70, .5, 7, -60);
        g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr * 2); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#ffe27a'); gr.addColorStop(.6, '#ff7a1a'); gr.addColorStop(1, '#ff3b1a00'); g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], rr * 2, 0, TAU); g.fill(); });
    }
    async function shards(A, B, miss) {
      const jobs = [0, 1, 2].map(async i => { await wait(i * 90); const off = (i - 1) * 24, S = [A[0], A[1] + off * .3], T = [B[0] + (miss ? 120 : 0), B[1] + off * .9];
        await run(.38, (g, k) => { const x = S[0] + (T[0] - S[0]) * k, y = S[1] + (T[1] - S[1]) * k - Math.sin(k * Math.PI) * 18, a = Math.atan2(T[1] - S[1], T[0] - S[0]);
          if (k < .98) burst(x, y, 1, ['#d8f8ff', '#7fd8ff'], 20, .35, 3, 0);
          g.translate(x, y); g.rotate(a); g.shadowColor = '#7fe1ff'; g.shadowBlur = 14; const gr = g.createLinearGradient(-16, 0, 20, 0); gr.addColorStop(0, '#5ec8ff'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr;
          g.beginPath(); g.moveTo(22, 0); g.lineTo(0, -7); g.lineTo(-18, 0); g.lineTo(0, 7); g.closePath(); g.fill(); });
        if (!miss) burst(T[0], T[1], 14, ['#ffffff', '#9be7ff', '#5ec8ff'], 160, .6, 4, 260); });
      await Promise.all(jobs);
    }
    function boltLine(x, y0, y1) { const pts = [[x + (Math.random() * 30 - 15), y0]], n = 9; for (let i = 1; i < n; i++) pts.push([x + (Math.random() * 44 - 22), y0 + (y1 - y0) * i / n]); pts.push([x, y1]); return pts; }
    async function lightning(B, miss) {
      const tx = B[0] + (miss ? 110 : 0), ty = B[1] + 40; screen('#0a0a30', .5, .5);
      for (let i = 0; i < 4; i++) { const main = boltLine(tx, -10, ty), br = [main[3], [main[3][0] + 60, main[3][1] + 50], [main[3][0] + 90, main[3][1] + 90]], br2 = [main[5], [main[5][0] - 50, main[5][1] + 40], [main[5][0] - 70, main[5][1] + 90]];
        await run(.07, (g) => { g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round'; for (const [pts, w] of [[main, 1], [br, .5], [br2, .5]]) { g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
            g.strokeStyle = '#8fc8ffaa'; g.lineWidth = 16 * w; g.shadowColor = '#69b7ff'; g.shadowBlur = 24; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4.5 * w; g.shadowBlur = 8; g.stroke(); } });
        if (i === 0) { screen('#ffffff', .85, .22); burst(tx, ty, 26, ['#fff6a0', '#ffffff', '#8fc8ff'], 260, .55, 3.5, 300); ring(tx, ty + 6, 70, '#fff6a0', .45); } }
    }
    function claws(P0) {
      const [x, y] = P0; for (let i = 0; i < 3; i++) setTimeout(() => run(.38, (g, k) => { const q = Math.min(1, k * 2.4), x0 = x - 34 + i * 20, y0 = y - 52, x1 = x0 + 46 * q, y1 = y0 + 96 * q;
        g.globalAlpha = k > .6 ? (1 - k) / .4 : 1; g.lineCap = 'round'; g.shadowColor = '#ff2a2a'; g.shadowBlur = 16; g.strokeStyle = '#ff5a4a'; g.lineWidth = 11 * (1 - k * .5); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }), i * 60);
      burst(x, y, 16, ['#fff', '#ff6a5a', '#ffb0a0'], 190, .5, 3.5, 320);
    }

    const TINT = { fire: 'brightness(1.9) sepia(1) saturate(4) hue-rotate(-25deg)', ice: 'brightness(1.5) saturate(.5) hue-rotate(165deg)', bolt: 'brightness(3) contrast(.7)' };
    const hurtEnemy = (kind) => {
      const FT = $('.en .fig'), dir = 1;
      anim(FT, [{ transform: 'translateX(0) rotate(0)', filter: 'none' }, { transform: `translateX(${dir * 34}px) rotate(${dir * 6}deg)`, filter: TINT[kind], offset: .28 }, { transform: `translateX(${dir * 12}px)`, filter: TINT[kind], offset: .6 }, { transform: 'translateX(0) rotate(0)', filter: 'none' }], { duration: 640 });
      tween('hurt', 560).then(() => { if (st.m === 'hurt') { st.m = 'idle'; st.k = 0; } });
    };
    /* pemain menyihir: mengangkat tangan, lingkaran sihir menyala, sihir melesat ke musuh */
    async function cast(s, onHit, miss) {
      const FA = $('.me .fig'), MV = $('.me .mv'), T = s.t;
      const feet = at('me', .5, 1), A = at('me', .86, .42), B = at('en', .5, .5);
      circle(feet[0], feet[1] - 4, T === 'fire' ? '#ff9a3a' : T === 'ice' ? '#7fe1ff' : '#ffe86a', .9);
      PPSfx.cast(T);
      anim(FA, [{ transform: 'rotate(0) translateX(0)' }, { transform: 'rotate(-8deg) translateX(-12px)', offset: .45 }, { transform: 'rotate(7deg) translateX(20px)', offset: .62 }, { transform: 'rotate(0) translateX(0)' }], { duration: 900, easing: 'ease-in-out' });
      anim(MV, [{ transform: 'translateX(0)' }, { transform: 'translateX(26px)', offset: .6 }, { transform: 'translateX(0)' }], { duration: 900, easing: 'ease-in-out' });
      /* pengisian energi di tangan */
      const ch = run(.5, (g, k) => { const a2 = at('me', .86, .42); g.globalCompositeOperation = 'lighter'; const col = T === 'fire' ? ['#fff', '#ffb43a', '#ff3b1a00'] : T === 'ice' ? ['#fff', '#7fe1ff', '#2a9cff00'] : ['#fff', '#fff27a', '#ffd02a00'];
        const gr = g.createRadialGradient(a2[0], a2[1], 0, a2[0], a2[1], 8 + 22 * k); gr.addColorStop(0, col[0]); gr.addColorStop(.45, col[1]); gr.addColorStop(1, col[2]); g.fillStyle = gr; g.beginPath(); g.arc(a2[0], a2[1], 8 + 22 * k, 0, TAU); g.fill();
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + k * 9, rr = 44 * (1 - k) + 6; g.fillStyle = col[1]; g.beginPath(); g.arc(a2[0] + Math.cos(a) * rr, a2[1] + Math.sin(a) * rr, 2.5, 0, TAU); g.fill(); } });
      await ch;
      if (T === 'fire') { await fireball(A, B, miss); }
      else if (T === 'ice') { await shards(A, B, miss); }
      else { await lightning(B, miss); }
      if (miss) {
        const T0 = at('en', .5, .9); burst(B[0] + 110, T0[1], 12, ['#ccc', '#999', '#fff'], 120, .7, 5, -30); PPSfx.swoosh();
        anim($('.en .mv'), [{ transform: 'translateX(0)' }, { transform: 'translateX(60px)', offset: .35 }, { transform: 'translateX(0)' }], { duration: 560 });
        anim($('.en .fig'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-34px)', offset: .35 }, { transform: 'translateY(0)' }], { duration: 560 });
        await wait(520); return;
      }
      glow(B[0], B[1], 150, T === 'fire' ? '#ffb43a' : T === 'ice' ? '#9be7ff' : '#fff6a0', .5);
      if (T === 'fire') { burst(B[0], B[1], 46, ['#ffd23f', '#ff8a1a', '#ff3b1a', '#ffffff'], 300, .8, 6, 220); ring(B[0], B[1], 95, '#ffb43a', .5); }
      else if (T === 'ice') { ring(B[0], B[1], 90, '#aef0ff', .5); burst(B[0], B[1], 22, ['#ffffff', '#9be7ff'], 220, .7, 5, 280); }
      PPSfx.hit(T); setTimeout(() => PPSfx.hurt(o.kind), 70); onHit && onHit(); arenaShake(1.3); hurtEnemy(T);
      await wait(650);
    }
    /* musuh menyerang: berlari menerjang pemain, rahang terbuka, cakar menebas */
    async function enemyAttack(onHit) {
      const A = $('.en .mv'), FA = $('.en .fig'), T = $('.me .mv'), FT = $('.me .fig'), dx = (mid(T) - mid(A)) * .86;
      st.m = 'idle'; await anim(A, [{ transform: 'translateX(0)' }, { transform: 'translateX(22px)' }], { duration: 220, fill: 'forwards' });
      PPSfx.swoosh(); st.m = 'run'; anim(FA, [{ transform: 'translateY(0)' }, { transform: 'translateY(-22px)', offset: .6 }, { transform: 'translateY(0)' }], { duration: 440 });
      await anim(A, [{ transform: 'translateX(22px)' }, { transform: `translateX(${dx}px)` }], { duration: 400, easing: 'cubic-bezier(.45,0,.9,.6)', fill: 'forwards' });
      const atk = tween('attack', 520); await wait(160);
      const P0 = at('me', .5, .5); claws(P0); PPSfx.claw(); if (o.kind === 'trex' || o.kind === 'lion') PPSfx.thud(); setTimeout(() => PPSfx.hurt('me'), 90);
      screen('#d01818', .45, .5); arenaShake(1.5); onHit && onHit();
      anim(FT, [{ transform: 'translateX(0) rotate(0)', filter: 'none' }, { transform: 'translateX(-36px) rotate(-9deg)', filter: 'brightness(2) sepia(1) saturate(5) hue-rotate(-30deg)', offset: .3 }, { transform: 'translateX(-14px)', offset: .6 }, { transform: 'translateX(0) rotate(0)', filter: 'none' }], { duration: 620 });
      await atk; st.m = 'run'; st.k = 0;
      await anim(A, [{ transform: `translateX(${dx}px)` }, { transform: 'translateX(0)' }], { duration: 420, easing: 'ease-in-out', fill: 'forwards' });
      A.getAnimations().forEach(x => x.cancel()); st.m = 'idle';
    }
    const fall = side => { const F = $('.' + side + ' .fig'); if (side === 'en') { st.m = 'hurt'; st.k = 1; } return anim(F, [{ transform: 'rotate(0) translateY(0)', opacity: 1 }, { transform: `rotate(${side === 'en' ? 84 : -84}deg) translateY(14px)`, opacity: 0 }], { duration: 1000, fill: 'forwards' }); };
    async function enemyTurn() {
      await wait(450); const d = 8 + Math.floor(Math.random() * 7);
      await enemyAttack(() => { hp -= d; M(E[0] + ' menyerang! −' + d + ' nyawamu'); pop('me', '−' + d, 'dn'); bars(); });
      if (hp <= 0) { M('Kamu kalah… belajar lagi, lalu coba lagi!'); await fall('me'); return end(false); } await wait(350); menu();
    }
    async function result(ok, s) {
      clearTimeout(tm); $('#dp').innerHTML = '';
      try { window.PPEvl && PPEvl.jawab(ok); } catch (x) { }
      if (friendly) { M(ok ? 'Benar! ' + E[0] + ' jadi temanmu 🌿 +' + (o.reward || 5) + ' koin' : 'Belum tepat. Coba lagi nanti ya.'); return end(ok); }
      if (!ok) { M('Jawaban salah — sihirmu meleset! 💨'); await cast(s, null, true); return enemyTurn(); }
      M('Benar! ' + s.ic + ' ' + s.n + ' melesat ke ' + E[0] + '!');
      await cast(s, () => { eh -= s.d; M(s.n + ' mengenai ' + E[0] + '! −' + s.d); pop('en', '−' + s.d, 'dn'); bars(); });
      if (eh <= 0) { M('Kamu menang! +' + (o.reward || 10) + ' koin 🎉'); PPSfx.hurt(o.kind); await fall('en'); return end(true); }
      await wait(250); enemyTurn();
    }
    async function intro() {
      const ar = $('.ar'), me = $('.me .mv'), en = $('.en .mv');
      st.m = 'run';
      if (friendly) { await Promise.all([anim(me, [{ transform: 'translateX(-60vw)' }, { transform: 'translateX(0)' }], { duration: 600 }), anim(en, [{ transform: 'translateX(60vw)' }, { transform: 'translateX(0)' }], { duration: 600 })]); st.m = 'idle'; return; }
      const fl = document.createElement('div'); fl.className = 'fl'; ar.appendChild(fl); setTimeout(() => fl.remove(), 600);
      const bn = document.createElement('div'); bn.className = 'bn'; bn.innerHTML = '<b>⚔️ PERTARUNGAN! ⚔️</b><small>' + E[0] + ' menghadang jalanmu</small>'; ar.appendChild(bn); setTimeout(() => bn.remove(), 1700);
      await Promise.all([anim(me, [{ transform: 'translateX(-70vw)' }, { transform: 'translateX(0)' }], { duration: 750, easing: 'cubic-bezier(.2,.9,.25,1)' }), anim(en, [{ transform: 'translateX(70vw)' }, { transform: 'translateX(0)' }], { duration: 750, easing: 'cubic-bezier(.2,.9,.25,1)' })]);
      st.m = 'attack'; st.k = 0; tween('attack', 700).then(() => { st.m = 'idle'; });
      try { PPSfx.horrorStart(); } catch (x) { } PPSfx.roar(o.kind); arenaShake(1.6); await wait(1100);
    }
    function tanya(s) {
      busy = true; const q = soal(s.lv); if (window.__PPTEST) window.__PPTEST.ans = q.ans;
      $('#dp').innerHTML = `<div class="qt">${q.t}</div><div class="op">${q.o.map(v => `<button data-a="${v}">${v}</button>`).join('')}</div>`;
      M(s.ic + ' ' + s.n + ': jawab dengan benar agar mengenai!');
      $('#dp').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || busy !== true) return; busy = 'x'; $('#dp').onclick = null; result(+b.dataset.a === q.ans, s); };
    }
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return;
      if (b.dataset.s != null) tanya(SPELL[b.dataset.s]); else if (b.dataset.x) { clearTimeout(tm); try { PPSfx.horrorStop(); } catch (x) { } el.remove(); o.done && o.done(null); } });
    if (friendly) el.querySelectorAll('.hp').forEach(h => h.style.display = 'none');
    M(friendly ? E[0] + ' ini jinak. Jawab soal untuk berteman!' : 'Seekor ' + E[0] + ' liar menyerang!'); bars(); intro().then(menu);
  } };
})();
