/* =========================================================
   STASIUN PEMBELAJARAN — tampilan baru (tiga kartu berwarna, jalur rotasi, maskot penyemangat, bilah kayu).
   Rute dan fungsi sama dengan layar lama: tombol tetap memakai data-go. Pasang SETELAH rotasi.js.
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.screens || !PP.screens.stasiun_hub) return;
  const orig = PP.screens.stasiun_hub, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CORNER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 38 38'%3E%3Cpath d='M19 2 36 19 19 36 2 19Z' fill='%23f7b87c' stroke='%23b8662f' stroke-width='2.4'/%3E%3Cpath d='M19 9 29 19 19 29 9 19Z' fill='%23fff0d2' stroke='%23e39a58' stroke-width='1.6'/%3E%3Ccircle cx='19' cy='19' r='3.4' fill='%23d9763a'/%3E%3C/svg%3E";
  const css = document.createElement('style');
  css.textContent = `
  body[data-screen=stasiun_hub] { --bg: url(../assets/img/bg/lagoon.webp); --th: #1fb5b8; --thd: #11727a; --thg: 100,230,230; }
  .stx { max-width: 1120px; width: 100%; margin: 0 auto; padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 12px; overflow: auto; max-height: 100%; box-sizing: border-box; color: #3b2314; }
  .stx-ban { position: relative; display: flex; align-items: center; gap: 14px; padding: 12px 18px; color: #fff; border-radius: 16px; overflow: hidden; background: linear-gradient(#b8594c, #8a3a33); border: 4px solid #5b2420; box-shadow: inset 0 2px 0 rgba(255,255,255,.3), 0 6px 0 rgba(60,20,15,.55), 0 0 28px rgba(255,130,100,.5); animation: stxIn .5s both; }
  .stx-ban:after { content: ''; position: absolute; top: 0; bottom: 0; width: 70px; left: -90px; background: linear-gradient(100deg, transparent, rgba(255,255,255,.35), transparent); transform: skewX(-18deg); animation: stxSweep 5.5s ease-in-out infinite; }
  .stx-ban .ic { font-size: 2.2rem; animation: stxBob 2.6s ease-in-out infinite; filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)); }
  .stx-ban h2 { margin: 0; font-size: clamp(1.15rem, 3.4vw, 1.9rem); text-shadow: 0 3px 0 rgba(0,0,0,.4); letter-spacing: .3px; }
  .stx-ban p { margin: 2px 0 0; font-size: clamp(.8rem, 2.2vw, 1rem); opacity: .96; }
  .stx-path { display: flex; align-items: center; justify-content: center; margin: 0 auto; width: min(100%, 520px); animation: stxIn .5s .1s both; }
  .stx-n { flex: none; width: 46px; height: 46px; display: grid; place-items: center; font: 900 1.2rem/1 inherit; color: #fff; border-radius: 50%; border: 3px solid #fff; background: radial-gradient(circle at 35% 30%, #34b2cc, #0c4a62); box-shadow: 0 0 0 3px #0c4a62, 0 0 18px rgba(120,230,255,.9); animation: stxPulse 2.4s ease-in-out infinite; }
  .stx-n:nth-child(3) { animation-delay: .8s; } .stx-n:nth-child(5) { animation-delay: 1.6s; }
  .stx-l { flex: 1; height: 8px; margin: 0 4px; border-radius: 8px; position: relative; background: repeating-linear-gradient(90deg, rgba(255,255,255,.9) 0 10px, transparent 10px 18px); filter: drop-shadow(0 2px 0 rgba(0,0,0,.3)); }
  .stx-l i { position: absolute; top: 50%; left: 0; width: 16px; height: 16px; margin-top: -8px; border-radius: 50%; background: #ffe27a; box-shadow: 0 0 14px 5px rgba(255,210,70,.95); animation: stxRun 2.4s linear infinite; }
  .stx-l:nth-of-type(2) i { animation-delay: 1.2s; }
  .stx-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; padding-top: 14px; }
  .stx-card { --c1: #3f8fe0; --c2: #1f5fa8; --cg: 110,190,255; position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 30px 14px 14px; font: inherit; color: #3b2314; cursor: pointer; border-radius: 18px; overflow: hidden;
    background: url("${CORNER}") -10px -10px / 34px no-repeat, url("${CORNER}") right -10px top -10px / 34px no-repeat, linear-gradient(#fffdf6, #fff1d2); border: 5px solid var(--c1);
    box-shadow: inset 0 0 0 3px #fff, 0 6px 0 var(--c2), 0 0 26px rgba(var(--cg), .7); transition: transform .15s, box-shadow .2s; animation: stxIn .55s both; }
  .stx-card:nth-child(1) { animation-delay: .15s; } .stx-card:nth-child(2) { --c1: #3fb760; --c2: #1d7a3a; --cg: 120,235,140; animation-delay: .3s; } .stx-card:nth-child(4) { --c1: #a45be0; --c2: #6a2fa8; --cg: 200,150,255; animation-delay: .6s; } .stx-card:nth-child(5) { --c1: #e0507d; --c2: #9c2f55; --cg: 255,150,180; animation-delay: .75s; }
  .stx-card:nth-child(3) { --c1: #f08a2c; --c2: #a8501a; --cg: 255,170,80; animation-delay: .45s; }
  .stx-card:hover, .stx-card:focus-visible { transform: translateY(-5px) scale(1.015); outline: 0; box-shadow: inset 0 0 0 3px #fff, 0 9px 0 var(--c2), 0 0 38px rgba(var(--cg), 1); }
  .stx-card:active { transform: translateY(1px); }
  .stx-card:after { content: ''; position: absolute; top: 0; bottom: 0; width: 60px; left: -100px; background: linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent); transform: skewX(-18deg); animation: stxSweep 6s ease-in-out infinite; }
  .stx-card:nth-child(2):after { animation-delay: 2s; } .stx-card:nth-child(3):after { animation-delay: 4s; } .stx-card:nth-child(4) .stx-ico { animation-delay: 1.5s; } .stx-tag { overflow-wrap: anywhere; }
  .stx-no { z-index: 1; position: absolute; top: 0; left: 50%; transform: translateX(-50%); min-width: 150px; padding: 4px 18px 5px; color: #fff; font-weight: 900; letter-spacing: .5px; background: linear-gradient(var(--c1), var(--c2)); border-radius: 0 0 14px 14px; border: 3px solid rgba(0,0,0,.35); border-top: 0; text-shadow: 0 2px 0 rgba(0,0,0,.35); }
  .stx-ico { position: relative; width: 84px; height: 84px; display: grid; place-items: center; font-size: 3rem; border-radius: 50%; margin-top: 12px; background: radial-gradient(circle at 35% 30%, #fff, rgba(var(--cg), .45)); border: 4px solid var(--c1); box-shadow: 0 0 0 3px #fff, 0 0 22px rgba(var(--cg), .95); animation: stxBob 2.8s ease-in-out infinite; }
  .stx-card:nth-child(2) .stx-ico { animation-delay: .5s; } .stx-card:nth-child(3) .stx-ico { animation-delay: 1s; }
  .stx-ico:after { content: ''; position: absolute; inset: -9px; border-radius: 50%; border: 3px dashed rgba(var(--cg), .95); animation: stxSpin 12s linear infinite; }
  .stx-t { margin: 2px 0 0; font-size: 1.28rem; font-weight: 900; color: var(--c2); text-shadow: 0 1px 0 #fff; }
  .stx-tag { font-size: .88rem; font-weight: 800; color: #6a4a2a; margin-top: -4px; }
  .stx-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin: 2px 0 4px; }
  .stx-chip { padding: 3px 10px; font-size: .78rem; font-weight: 800; border-radius: 999px; background: rgba(var(--cg), .28); border: 2px solid var(--c1); color: #3b2314; white-space: nowrap; }
  .stx-go { margin-top: auto; width: 100%; padding: 10px 12px; font-weight: 900; font-size: 1rem; color: #fff; border-radius: 12px; border: 3px solid rgba(0,0,0,.4); background: linear-gradient(var(--c1), var(--c2)); text-shadow: 0 2px 0 rgba(0,0,0,.4); box-shadow: 0 4px 0 rgba(0,0,0,.35), 0 0 16px rgba(var(--cg), .85); }
  .stx-go b { display: inline-block; animation: stxNudge 1.3s ease-in-out infinite; }
  .stx-bot { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 10px 14px; border-radius: 16px; background: linear-gradient(#b87a40, #8c5628); border: 4px solid #5a3414; box-shadow: inset 0 2px 0 rgba(255,225,170,.45), 0 5px 0 rgba(40,20,5,.55), 0 0 22px rgba(255,190,100,.35); animation: stxIn .5s .6s both; }
  .stx-mas { display: flex; align-items: flex-end; gap: 8px; flex: 1 1 280px; min-width: 0; }
  .stx-mas img { height: 78px; image-rendering: pixelated; animation: stxBob 2.2s ease-in-out infinite; filter: drop-shadow(0 4px 0 rgba(0,0,0,.35)); }
  .stx-say { position: relative; flex: 1; min-width: 0; padding: 9px 13px; font-weight: 800; font-size: .93rem; color: #3b2314; background: #fffaf0; border: 3px solid #5a3414; border-radius: 14px; }
  .stx-say:before { content: ''; position: absolute; left: -11px; bottom: 14px; border: 8px solid transparent; border-right-color: #5a3414; }
  .stx-say span { display: inline-block; animation: stxFade .6s both; }
  .stx-cta { padding: 11px 20px; font: inherit; font-weight: 900; font-size: 1rem; color: #fff; border-radius: 12px; border: 3px solid #0e3a78; background: linear-gradient(#4aa0ff, #1f63d1); text-shadow: 0 2px 0 rgba(0,0,0,.4); box-shadow: 0 4px 0 #0b2a5c, 0 0 18px rgba(80,170,255,.9); animation: stxPulseB 2.2s ease-in-out infinite; cursor: pointer; }
  .stx-cta b { display: inline-block; animation: stxNudge 1.3s ease-in-out infinite; }
  @keyframes stxIn { from { opacity: 0; transform: translateY(22px) scale(.96); } }
  @keyframes stxBob { 50% { transform: translateY(-7px); } }
  @keyframes stxSpin { to { transform: rotate(360deg); } }
  @keyframes stxSweep { 0%, 55% { left: -100px; } 100% { left: 120%; } }
  @keyframes stxNudge { 50% { transform: translateX(5px); } }
  @keyframes stxPulse { 50% { transform: scale(1.12); box-shadow: 0 0 0 3px #0c4a62, 0 0 28px rgba(160,240,255,1); } }
  @keyframes stxPulseB { 50% { transform: scale(1.05); } }
  @keyframes stxRun { 0% { left: 0; opacity: 0; } 15%, 85% { opacity: 1; } 100% { left: calc(100% - 16px); opacity: 0; } }
  @keyframes stxFade { from { opacity: 0; transform: translateY(6px); } }
  .stx > * { flex-shrink: 0; }
  @media (max-height: 780px) { .stx { gap: 8px; padding-top: 6px; } .stx-ban { padding: 8px 14px; } .stx-ban .ic { font-size: 1.7rem; } .stx-n { width: 38px; height: 38px; font-size: 1rem; } .stx-grid { padding-top: 8px; gap: 12px; } .stx-card { padding: 26px 12px 10px; gap: 5px; } .stx-ico { width: 64px; height: 64px; font-size: 2.2rem; } .stx-t { font-size: 1.12rem; } .stx-chip { padding: 2px 8px; font-size: .72rem; } .stx-go { padding: 7px 10px; font-size: .92rem; } .stx-mas img { height: 62px; } .stx-bot { padding: 8px 12px; } }
  @media (max-width: 560px) { .stx-ban .ic { font-size: 1.7rem; } .stx-grid { grid-template-columns: 1fr; gap: 12px; } .stx-card { display: grid; grid-template-columns: 70px 1fr; text-align: left; align-items: center; gap: 3px 10px; padding: 40px 12px 10px; } .stx-chip { padding: 1px 7px; font-size: .68rem; } .stx-ico { grid-row: 1 / span 3; width: 62px; height: 62px; font-size: 2.1rem; margin: 0; } .stx-t, .stx-tag, .stx-chips { grid-column: 2; } .stx-chips { justify-content: flex-start; } .stx-go { grid-column: 1 / -1; margin-top: 4px; } .stx-mas img { height: 62px; } }
  @media (prefers-reduced-motion: reduce) { .stx *, .stx *:after { animation: none !important; } }`;
  document.head.appendChild(css);

  const ST = [
    { go: 'misi_mandiri', ic: '📖', n: 1, t: 'Belajar Mandiri', tag: 'Pilih sendiri fitur yang kamu mau', chips: ['🎬 Video', '📖 Materi', '🧪 Eksplorasi', '🧊 3D', '📷 Scan AR', '📚 E-Book'], go2: 'Mulai Stasiun 1' },
    { go: 'puzzle_stasiun', ic: '🧩', n: 2, t: 'Puzzle Fisik', tag: 'Susun bersama teman satu kelompok', chips: ['📄 Unduh PDF', '✅ Ceklis', '👥 Nama kelompok'], go2: 'Mulai Stasiun 2' },
    { go: 'lkpd_detektif', ic: '🕵️', n: 3, t: 'LKPD Detektif', tag: 'Pecahkan kasus lewat kartu', chips: ['🃏 Kartu detektif', '✍️ Isi LKPD', '⭐ Nilai kelompok'], go2: 'Mulai Stasiun 3' }
  ];
  PP.screens.stasiun_hub = function () {
    const base = orig.apply(this, arguments), guru = PP.isTeacher(), nm = esc(PP.nm()), me = PP.me();
    const MSG = guru ? ['Selamat mengajar, ' + nm + '! Pantau tiap kelompok di Station Rotation.', 'Atur kelompok, jadwal, dan timer lewat tombol biru di bawah.', 'Setiap kelompok berpindah stasiun saat bel berbunyi. Semangat! 🌟']
      : ['Semangat, ' + nm + '! Satu stasiun, satu langkah ke depan. 🌟', 'Kerjakan stasiun yang sedang menyala untuk kelompokmu.', 'Urutan tiap kelompok bisa berbeda. Cek di Stasiun Saya, ya!', 'Kamu pasti bisa! Pythagoras itu seru kalau dikerjakan bersama. 💪', 'Pindah stasiun hanya saat waktu habis. Tetap fokus!'];
    const card = s => `<button type="button" class="stx-card" data-go="${s.go}"><span class="stx-no">STASIUN ${s.n}</span><span class="stx-ico">${s.ic}</span><span class="stx-t">${s.t}</span><span class="stx-tag">${s.tag}</span><span class="stx-chips">${s.chips.map(c => `<span class="stx-chip">${c}</span>`).join('')}</span><span class="stx-go">${s.go2} <b>➜</b></span></button>`;
    const html = `<div class="wrap"><div class="stx">
      <div class="stx-ban"><span class="ic">🧭</span><div><h2>Stasiun Pembelajaran</h2><p>Pilih stasiun yang sedang kamu kerjakan. Ikuti urutan yang menyala untuk kelompokmu.</p></div></div>
      <div class="stx-path"><span class="stx-n">1</span><span class="stx-l"><i></i></span><span class="stx-n">2</span><span class="stx-l"><i></i></span><span class="stx-n">3</span></div>
      <div class="stx-grid">${ST.map(card).join('')}</div>
      <div class="stx-bot"><div class="stx-mas"><img src="assets/img/${esc(me.idle)}.png" alt=""><div class="stx-say" id="stxSay" aria-live="polite"><span>${MSG[0]}</span></div></div>
        <button type="button" class="stx-cta" data-go="${guru ? 'rotasi' : 'stasiun'}">${guru ? 'Buka Station Rotation' : 'Stasiun Saya'} <b>➜</b></button></div>
    </div></div>`;
    let t = 0, i = 0, un = null, alive = true;
    const trim = (x, n) => { x = String(x || ''); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
    const dynCard = (s, idx) => {
      const L = window.PP && PP.rotasiLive, m = L ? L.meta(s) : { ic: '📌', jenis: '', rute: '', ruteNama: '' };
      const go = m.rute || (guru ? 'rotasi' : 'stasiun'), txt = m.rute ? 'Buka stasiun ' + (idx + 1) : (guru ? 'Atur di Station Rotation' : 'Lihat tugas');
      const chips = [m.ic + ' ' + m.jenis].concat(m.ruteNama ? ['➜ ' + m.ruteNama] : []).filter(c => c.trim().length > 1);
      return `<button type="button" class="stx-card" data-go="${esc(go)}"><span class="stx-no">STASIUN ${idx + 1}</span><span class="stx-ico">${m.ic}</span><span class="stx-t">${esc(s.n || 'Stasiun ' + (idx + 1))}</span><span class="stx-tag">${esc(trim(s.t, 120))}</span><span class="stx-chips">${chips.map(c => `<span class="stx-chip">${esc(c)}</span>`).join('')}</span><span class="stx-go">${txt} <b>➜</b></span></button>`;
    };
    const paint = root => {
      return data => {
        if (!alive || !data || !data.st || !data.st.length) return;
        const g = root.querySelector('.stx-grid'), p = root.querySelector('.stx-path'); if (!g) return;
        const sig = JSON.stringify(data.st); if (g.dataset.sig === sig) return; g.dataset.sig = sig;
        g.innerHTML = data.st.map(dynCard).join('');
        if (p) p.innerHTML = data.st.map((_, n) => (n ? '<span class="stx-l"><i></i></span>' : '') + '<span class="stx-n">' + (n + 1) + '</span>').join('');
      };
    };
    return {
      html,
      mount(root) {
        if (base && base.mount) base.mount.apply(this, arguments);
        try { const L = PP.rotasiLive, pt = paint(root); if (L) { L.get().then(pt).catch(() => { }); un = L.watch(pt); } } catch (e) { }
        const say = root.querySelector('#stxSay'); if (!say) return;
        t = setInterval(() => { i = (i + 1) % MSG.length; say.innerHTML = '<span>' + MSG[i] + '</span>'; }, 4200);
      },
      unmount() { alive = false; try { un && un(); } catch (e) { } clearInterval(t); if (base && base.unmount) base.unmount.apply(this, arguments); }
    };
  };
})();
