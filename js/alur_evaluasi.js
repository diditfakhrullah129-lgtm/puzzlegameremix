/* =========================================================
   ALUR EVALUASI — rotasi selesai → presentasi → evaluasi Jelajah Dunia (berwaktu)
   1) Semua rotasi selesai       : pengingat "Saatnya presentasi".
   2) Guru menekan "Kelompok sudah presentasi" (Station Rotation › Jadwal):
      pengingat ke SEMUA siswa, tombol Jelajah berdenyut + panah.
   3) Jelajah Dunia berjalan sebagai evaluasi dengan hitung mundur (5–20 menit, bawaan 10).
      Nilai = ketepatan jawaban (soal di dunia + soal duel), tampil di akhir dan masuk Rekap.
   Tidak mengubah explore.js. Memakai PP.rotasiLive (js/rotasi.js).
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.screens) return;
  const S = () => window.PPStore, LK = 'pp_evl_v2', MAXAGE = 6 * 3600 * 1000;
  const L = () => PP.rotasiLive;
  const load = () => { try { return JSON.parse(localStorage.getItem(LK)) || {}; } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(LK, JSON.stringify(o)); } catch (e) { } };
  const isGuru = () => { try { return !!(PP.isTeacher && PP.isTeacher()); } catch (e) { return false; } };
  const scr = () => document.body.dataset.screen || '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mmss = ms => { ms = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(ms / 60)).padStart(2, '0') + ':' + String(ms % 60).padStart(2, '0'); };

  /* ---------- gaya ---------- */
  const st = document.createElement('style');
  st.textContent = `
  #evlBn{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:9990;width:min(94vw,520px);display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:18px;background:linear-gradient(#fff8dd,#ffe8a6);border:4px solid #3b2314;box-shadow:0 6px 0 #3b2314,0 14px 28px #0006;font-family:Nunito,sans-serif;color:#3b2314;animation:evlIn .5s cubic-bezier(.2,1.4,.4,1)}
  #evlBn .ic{font-size:2.3rem;animation:evlWig 1.2s ease-in-out infinite}
  #evlBn .tx{flex:1;min-width:0;font-weight:800;line-height:1.3;font-size:.95rem}#evlBn .tx small{display:block;font-weight:700;opacity:.8;margin-top:2px}
  #evlBn .bt{display:flex;flex-direction:column;gap:6px}#evlBn button{font:800 .9rem Nunito,sans-serif;border:3px solid #3b2314;border-radius:12px;padding:7px 12px;cursor:pointer;background:#3fbf5a;color:#fff;box-shadow:0 3px 0 #3b2314}
  #evlBn button.x{background:#fff;color:#3b2314;padding:3px 10px}
  @keyframes evlIn{from{transform:translate(-50%,40px);opacity:0}}@keyframes evlWig{25%{transform:rotate(-12deg) scale(1.1)}75%{transform:rotate(12deg) scale(1.1)}}
  #evlChip{position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:10001;pointer-events:none;display:flex;gap:8px;align-items:center;padding:6px 16px;border-radius:999px;background:#3b2314ee;border:3px solid #ffd23f;color:#fff;font:900 1.05rem Nunito,sans-serif;box-shadow:0 4px 14px #0007}
  #evlChip.low{background:#a01818ee;animation:evlBlink .8s steps(2) infinite}@keyframes evlBlink{50%{border-color:#fff}}
  #evlChip small{font-weight:700;opacity:.85;font-size:.75rem}
  body.evl-on [data-go="jelajah"]{position:relative;animation:evlPulse 1.3s ease-in-out infinite;z-index:3}
  body.evl-on [data-go="jelajah"]::after{content:'EVALUASI';position:absolute;top:-9px;right:-6px;background:#e5484d;color:#fff;border-radius:9px;padding:2px 8px;font:900 .62rem Nunito,sans-serif;letter-spacing:.04em;box-shadow:0 2px 0 #0006;animation:evlBob 1s ease-in-out infinite;pointer-events:none;z-index:4}
  body.evl-on .evl-tile{animation:evlPulse 1.3s ease-in-out infinite}
  @keyframes evlPulse{0%,100%{box-shadow:0 0 0 0 #ffd23fcc,0 0 0 0 #ff7a2acc;transform:scale(1)}50%{box-shadow:0 0 0 10px #ffd23f00,0 0 22px 8px #ff7a2a99;transform:scale(1.045)}}@keyframes evlBob{50%{transform:translateY(-4px)}}
  .evl-arrow{position:fixed;z-index:9989;font-size:2.4rem;pointer-events:none;animation:evlArrow .9s ease-in-out infinite;filter:drop-shadow(0 3px 0 #0006)}@keyframes evlArrow{50%{transform:translateY(-12px)}}
  .evl-tile{--g1:#ff9d2f;--g2:#e5484d}.menu-card.evl-tile{background:linear-gradient(135deg,#1fb36b,#0f7d8a)}
  #evlRes{position:fixed;inset:0;z-index:10002;background:#000a;display:grid;place-items:center;font-family:Nunito,sans-serif}
  #evlRes .bx{width:min(92vw,420px);background:linear-gradient(#fffaf0,#ffe9b8);border:5px solid #3b2314;border-radius:24px;padding:20px;text-align:center;color:#3b2314;box-shadow:0 8px 0 #3b2314;animation:evlIn .5s}
  #evlRes h2{margin:0 0 6px;font-size:1.5rem}#evlRes .nl{font:900 4rem/1 Nunito,sans-serif;color:#1c9a45;margin:4px 0}
  #evlRes .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}#evlRes .gr div{background:#fff;border:3px solid #3b2314;border-radius:12px;padding:6px}#evlRes .gr b{display:block;font-size:1.3rem}#evlRes .gr span{font-size:.72rem;font-weight:800}
  #evlRes button{font:900 1rem Nunito,sans-serif;border:3px solid #3b2314;border-radius:14px;padding:10px 20px;background:#3fbf5a;color:#fff;box-shadow:0 4px 0 #3b2314;cursor:pointer}
  @media (prefers-reduced-motion:reduce){body.evl-on [data-go="jelajah"],body.evl-on .evl-tile,#evlBn .ic,.evl-arrow{animation:none!important}}`;
  document.head.appendChild(st);

  /* ---------- pengingat ---------- */
  let bn = null, lastBn = 0;
  const kill = () => { if (bn) { bn.remove(); bn = null; } };
  function banner(o) {
    kill(); lastBn = Date.now();
    bn = document.createElement('div'); bn.id = 'evlBn'; bn.setAttribute('role', 'alert');
    bn.innerHTML = `<span class="ic">${o.ic}</span><div class="tx">${o.t}<small>${o.s || ''}</small></div><div class="bt"><button data-a="go">${o.b}</button><button class="x" data-a="x">Nanti</button></div>`;
    bn.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'go') { kill(); PP.go(o.go); } else kill(); };
    document.body.appendChild(bn);
    try { PPAudio.sfx('point_now'); } catch (e) { } try { navigator.vibrate && navigator.vibrate([90, 60, 90]); } catch (e) { }
    setTimeout(() => { if (bn && bn.parentNode) kill(); }, 20000);
  }
  let arrow = null;
  function arrowOn(on) {
    if (!on) { if (arrow) { arrow.remove(); arrow = null; } return; }
    const el = document.querySelector('.menu-card.evl-tile') || document.querySelector('[data-go="jelajah"]'); if (!el || !el.offsetParent) { if (arrow) { arrow.remove(); arrow = null; } return; }
    const r = el.getBoundingClientRect(); if (!arrow) { arrow = document.createElement('div'); arrow.className = 'evl-arrow'; arrow.textContent = '👇'; document.body.appendChild(arrow); }
    arrow.style.left = (r.left + r.width / 2 - 18) + 'px'; arrow.style.top = Math.max(4, r.top - 46) + 'px';
  }

  /* ---------- evaluasi berjalan ---------- */
  const evl = () => { const s = L() && L().status(); return s && s.evl && (Date.now() - s.evl.t < MAXAGE) ? s.evl : null; };
  const doneFor = t => { const d = load(); return !!(d.done && d.done[t]); };
  const active = () => { const e = evl(); return e && !doneFor(e.t) && !isGuru() ? e : null; };
  let chip = null, run = null;
  const cnt = () => { const d = S().data.tally || { correct: 0, wrong: 0 }; return { c: d.correct | 0, w: d.wrong | 0 }; };
  function startRun(e) {
    const o = load(); if (o.run && o.run.t === e.t) { run = o.run; return; }
    const c = cnt(); run = { t: e.t, m: e.m, start: Date.now(), c0: c.c, w0: c.w, db: 0, ds: 0, mn: 0, kl: 0, k0: ((S().data.explore || {}).coins | 0) };
    o.run = run; save(o);
  }
  const keepRun = () => { const o = load(); o.run = run; save(o); };
  function finish() {
    if (!run) return; const r = run; run = null;
    const c = cnt(), benar = (c.c - r.c0) + r.db, salah = (c.w - r.w0) + r.ds, nilai = Math.round(100 * benar / Math.max(5, benar + salah));
    const koin = ((S().data.explore || {}).coins | 0) - r.k0;
    const o = load(); o.done = o.done || {}; o.done[r.t] = 1; delete o.run; save(o);
    S().data.evalJelajah = { t: r.t, nilai, benar, salah, menang: r.mn, ts: Date.now() }; try { S().save(); window.PPRapor && PPRapor.push(true); } catch (e) { }
    if (chip) { chip.remove(); chip = null; }
    const m = document.createElement('div'); m.id = 'evlRes';
    m.innerHTML = `<div class="bx" role="dialog" aria-label="Hasil evaluasi"><h2>⏰ Waktu evaluasi habis!</h2><div>Nilai evaluasi Jelajah Dunia</div><div class="nl">${nilai}</div><div class="gr"><div><b>${benar}</b><span>Jawaban benar</span></div><div><b>${salah}</b><span>Jawaban salah</span></div><div><b>${r.mn}</b><span>Musuh dikalahkan</span></div></div><p style="margin:4px 0 12px;font-weight:700">${koin > 0 ? '🪙 +' + koin + ' koin dikumpulkan. ' : ''}${nilai >= 75 ? 'Hebat sekali!' : 'Terus berlatih ya!'}</p><button id="evlOk">Selesai</button></div>`;
    document.body.appendChild(m); m.querySelector('#evlOk').onclick = () => { m.remove(); PP.go('menu'); };
    try { PPAudio.sfx('mission'); } catch (e) { }
  }
  function tickRun() {
    const a = active();
    if (!a) { if (chip) { chip.remove(); chip = null; } return; }
    if (scr() !== 'jelajah' || !document.getElementById('xCoin')) { if (chip && !run) { chip.remove(); chip = null; } return; }   // mulai hanya setelah dunia benar-benar terbuka
    if (!run) startRun(a); if (!run) return;
    const left = run.start + run.m * 60000 - Date.now();
    if (!chip) { chip = document.createElement('div'); chip.id = 'evlChip'; document.body.appendChild(chip); }
    chip.className = left < 60000 ? 'low' : ''; chip.innerHTML = '⏱ <span>' + mmss(left) + '</span><small>Evaluasi Jelajah</small>';
    if (left <= 0 && !document.getElementById('duel')) finish();
  }

  /* ---------- siklus pengingat ---------- */
  function cycle() {
    const s = L() && L().status(); document.body.classList.toggle('evl-on', !!active());
    if (!s || isGuru()) { arrowOn(false); return; }
    const o = load(); o.rot = o.rot || {};
    if (!s.done) { if (o.rot[s.runKey]) { delete o.rot[s.runKey]; save(o); } }
    else if (!o.rot[s.runKey] && !active()) { o.rot[s.runKey] = 1; save(o); banner({ ic: '🎤', t: 'Semua stasiun rotasi sudah selesai!', s: 'Saatnya presentasi kelompok.', b: 'Ke Presentasi', go: 'presentasi' }); }
    const a = active();
    if (a) {
      const first = !(o.seen && o.seen[a.t]);
      if (first || (Date.now() - lastBn > 240000 && scr() !== 'jelajah')) { o.seen = o.seen || {}; o.seen[a.t] = 1; save(o); if (scr() !== 'jelajah') banner({ ic: '🌍', t: 'Saatnya EVALUASI: Jelajah Dunia!', s: 'Waktu ' + a.m + ' menit. Jawab soal dan kalahkan musuh untuk nilai terbaik.', b: 'Mulai', go: 'jelajah' }); }
      arrowOn(scr() === 'menu');
    } else arrowOn(false);
  }

  /* ---------- kartu besar di Menu Utama ---------- */
  const baseMenu = PP.screens.menu;
  if (typeof baseMenu === 'function') {
    PP.screens.menu = function () {
      const r = baseMenu.apply(null, arguments);
      try {
        const t = document.createElement('template'); t.innerHTML = r.html; const g = t.content.querySelector('.menu-grid');
        if (g && !g.querySelector('.evl-tile')) g.insertAdjacentHTML('afterbegin', '<button class="menu-card evl-tile" data-go="jelajah" style="--i:0"><span class="mc-ic"><span class="mc-plate" style="font-size:2.2rem">'+((window.PP&&PP.ICONS&&PP.ICONS.jelajah_dunia)||'🌍')+'</span></span><b>Jelajah Dunia</b><span class="mc-d">Evaluasi berwaktu: jawab soal dan kalahkan musuh.</span></button>');
        r.html = t.innerHTML;
      } catch (e) { console.warn('[evaluasi]', e); }
      return r;
    };
  }

  /* ---------- kait: jawaban duel & hasil duel ---------- */
  window.PPEvl = {
    jawab(ok) { if (!run) return; if (ok) run.db++; else run.ds++; keepRun(); },
    menang(w) { if (!run) return; if (w === true) run.mn++; else if (w === false) run.kl++; keepRun(); }
  };
  function hookDuel() {
    if (!window.PPDuel || PPDuel.__evl) return; PPDuel.__evl = 1; const s0 = PPDuel.start;
    PPDuel.start = function (o) { const d0 = o && o.done; if (o) o.done = function (w) { try { PPEvl.menang(w); } catch (e) { } return d0 && d0.apply(this, arguments); }; return s0.call(this, o); };
  }
  /* nilai evaluasi masuk Rekap (kolom baru di rapor) */
  function hookRapor() {
    if (!window.PPRapor || PPRapor.__evl) return; PPRapor.__evl = 1; const m0 = PPRapor.mine;
    PPRapor.mine = function () { const o = m0.apply(this, arguments); const e = S().data.evalJelajah; o.ev = e ? Math.max(0, Math.min(100, e.nilai | 0)) : -1; return o; };
    if (Array.isArray(PPRapor.HEAD) && !PPRapor.HEAD.some(h => h[0] === 'ev')) PPRapor.HEAD.splice(Math.max(0, PPRapor.HEAD.length - 3), 0, ['ev', 'Evaluasi Jelajah']);
    const c0 = PPRapor.cell; PPRapor.cell = function (r, k) { return k === 'ev' ? (r.ev >= 0 && r.ev != null ? r.ev : '') : c0.apply(this, arguments); };
  }

  /* ---------- mulai ---------- */
  let un = null, unK = '';
  function follow() {
    try {
      if (!L() || !S() || !PP.registered || !PP.registered()) return;
      const k = L().kelas(); if (!k) return;
      if (k !== unK) { try { un && un(); } catch (e) { } unK = k; L().prime().then(cycle); un = L().watch(cycle); }
    } catch (e) { }
  }
  setInterval(() => { hookDuel(); hookRapor(); follow(); }, 4000);
  setInterval(() => { try { tickRun(); cycle(); } catch (e) { } }, 1000);
  setTimeout(() => { hookDuel(); hookRapor(); follow(); }, 1500);
})();
