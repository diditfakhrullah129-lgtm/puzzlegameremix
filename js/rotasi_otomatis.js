/* =========================================================
   STATION ROTATION OTOMATIS
   - Siswa: kirim tanda "terhubung" ke server (nama + kelas) tiap 20 detik, supaya guru tahu siapa yang sudah masuk.
   - Saat guru menekan Mulai (dan tiap pindah rotasi): siswa otomatis diarahkan ke fitur stasiun kelompoknya.
   - Semua siswa dan guru melihat label kecil berisi stasiun + hitung mundur di setiap layar.
   Memakai PPRotasi._t (js/rotasi.js). Data: rotasi/{kelas}/hadir/{hashNama} = {n, t}
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !window.PPCloud || !window.PPRotasi || !PPRotasi._t) return;
  const T = PPRotasi._t, C = () => window.PPCloud, S = () => window.PPStore;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isGuru = () => { try { return !!PP.isTeacher(); } catch (e) { return false; } };
  const scr = () => document.body.dataset.screen || '';
  const HIDE = /^(splash|rotasi|rotasi-layar|stasiun|jelajah|profil|profil-guru|login)$/;
  const NONAV = /^(splash|profil|profil-guru|login)$/;
  const nm = () => String(PP.nm ? PP.nm() : '').trim();
  window.PPRotAuto = { ok: false, t: 0 };

  const st = document.createElement('style');
  st.textContent = `#rtHud{position:fixed;left:50%;top:calc(var(--hud-h,44px) + env(safe-area-inset-top,0px) + 4px);transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:8px;max-width:min(94vw,460px);padding:4px 12px;border:3px solid #3b2314;border-radius:999px;background:linear-gradient(#fff8dd,#ffe19a);color:#3b2314;font:800 .72rem/1.15 Nunito,sans-serif;box-shadow:0 3px 0 #3b2314;cursor:pointer}
  #rtHud .tx{min-width:0;display:flex;flex-direction:column}#rtHud .tx b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rtHud .tx small{font-weight:700;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #rtHud .t{font:900 1.05rem Nunito,sans-serif;font-variant-numeric:tabular-nums;color:#1b5e20}#rtHud.low{background:linear-gradient(#ffd9d4,#ff9d8d)}#rtHud.low .t{color:#b3261e}#rtHud.pz{opacity:.85}
  #rtGoBn{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:10003;width:min(92vw,420px);padding:16px;border:5px solid #3b2314;border-radius:22px;background:linear-gradient(#fffaf0,#ffe9b8);color:#3b2314;text-align:center;font-family:Nunito,sans-serif;box-shadow:0 8px 0 #3b2314;animation:rtGoIn .4s}
  #rtGoBn .ic{font-size:2.6rem}#rtGoBn h3{margin:4px 0;font-size:1.2rem}#rtGoBn p{margin:4px 0;font-weight:700;font-size:.9rem}#rtGoBn .go{font-weight:900;color:#1b5e20}
  @keyframes rtGoIn{from{transform:translate(-50%,-30px);opacity:0}}
  @media (max-height:480px) and (min-aspect-ratio:1/1){#rtHud{top:calc(var(--hud-h,40px) + 2px);padding:2px 10px;font-size:.62rem}#rtHud .t{font-size:.9rem}#rtGoBn{top:8%;padding:8px 12px}#rtGoBn .ic{font-size:1.6rem}}`;
  document.head.appendChild(st);

  let k = '', doc = null, stopW = null, hud = null, bn = null, tm = 0;
  const kelas = () => { try { return T.pickKelas() || ''; } catch (e) { return ''; } };
  const myGi = d => { const n = nm(); return n ? d.g.findIndex(g => g.m.some(x => T.sameN(x, n))) : -1; };

  /* ---- tanda terhubung ---- */
  async function beat() {
    if (isGuru()) return;
    const n = nm(), kk = kelas(); if (!n || !kk || !(PP.registered && PP.registered())) { PPRotAuto.ok = false; return; }
    let ok = false; try { ok = !!(await C().put('rotasi/' + kk + '/hadir/' + T.hid(n), { n, t: Date.now() })) && C().online(); } catch (e) { }
    PPRotAuto.ok = ok; PPRotAuto.t = Date.now();
  }
  setInterval(beat, 20000); setTimeout(beat, 3000); document.addEventListener('visibilitychange', () => { if (!document.hidden) beat(); });

  /* ---- pantau jadwal ---- */
  function watch() {
    const kk = kelas(); if (kk === k && stopW) return; stopW && stopW(); stopW = null; k = kk; doc = null; paint();
    if (!k) return;
    stopW = C().watch('rotasi/' + k, v => { doc = v ? T.norm(v) : null; paint(); }, 2000);
  }
  setInterval(watch, 5000); setTimeout(watch, 1500);

  const navKey = () => { try { return sessionStorage.getItem('pp_rt_nav_' + k) || ''; } catch (e) { return ''; } };
  const setNav = v => { try { sessionStorage.setItem('pp_rt_nav_' + k, v); } catch (e) { } };
  const kill = () => { if (bn) { bn.remove(); bn = null; } clearTimeout(tm); };
  function announce(g, s, rd, S, route) {
    kill(); T.beep(3); try { navigator.vibrate && navigator.vibrate([120, 70, 120]); } catch (e) { }
    bn = document.createElement('div'); bn.id = 'rtGoBn'; bn.setAttribute('role', 'alert');
    bn.innerHTML = `<div class="ic">${T.IKON[s.j] || '📌'}</div><h3>${rd === 0 ? 'Station Rotation dimulai!' : 'Waktunya pindah stasiun!'}</h3><p>${esc(g.n)} · Rotasi ${rd + 1} dari ${S}</p><p class="go">Stasiun ${esc(s.i)}: ${esc(s.n)}</p><p>${esc(s.t || '')}</p>`;
    document.body.appendChild(bn);
    tm = setTimeout(() => { kill(); if (route && !NONAV.test(scr()) && !(window.PPEval && PPEval.on())) { try { PP.go(route); } catch (e) { } } }, 3200);
  }

  function paint() {
    if (!doc || !T.state) { setHud(null); return; }
    const x = T.state(doc), guru = isGuru();
    if (!x.started || x.done) { setHud(null); if (!x.started || x.done) { if (navKey()) setNav(''); } return; }
    let label = '', sub = '', gi = -1, s = null;
    if (guru) { label = 'Station Rotation'; sub = 'Rotasi ' + (x.rd + 1) + ' dari ' + x.S + (doc.run.on ? ' · berjalan' : ' · dijeda'); }
    else {
      gi = myGi(doc); if (gi < 0) { setHud(null); return; }
      s = T.stOf(doc, gi, x.rd); label = 'Stasiun ' + s.i + ' · ' + s.n; sub = doc.g[gi].n + ' · Rotasi ' + (x.rd + 1) + '/' + x.S + (doc.run.on ? '' : ' · dijeda');
    }
    setHud({ label, sub, left: x.left, ic: s ? (T.IKON[s.j] || '📌') : '🔄', low: x.left <= 120000 });
    if (!guru && s && PP.registered && PP.registered()) {
      const key = k + ':' + x.rd;
      if (navKey() !== key) { setNav(key); announce(doc.g[gi], s, x.rd, x.S, s.r && PP.screens[s.r] ? s.r : 'stasiun'); }
    }
  }
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  let cur = null;
  function setHud(o) {
    cur = o;
    if (!o || HIDE.test(scr())) { if (hud) { hud.remove(); hud = null; } return; }
    if (!hud) { hud = document.createElement('button'); hud.id = 'rtHud'; hud.type = 'button'; hud.onclick = () => { try { PP.go(isGuru() ? 'rotasi' : 'stasiun'); } catch (e) { } }; document.body.appendChild(hud); }
    hud.className = o.low ? 'low' : '';
    hud.innerHTML = `<span style="font-size:1.3rem">${o.ic}</span><span class="tx"><b>${esc(o.label)}</b><small>${esc(o.sub)}</small></span><b class="t">${fmt(o.left)}</b>`;
  }
  setInterval(() => { if (doc) paint(); }, 1000);
  window.addEventListener('hashchange', () => setHud(cur));
  new MutationObserver(() => setHud(cur)).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
})();
