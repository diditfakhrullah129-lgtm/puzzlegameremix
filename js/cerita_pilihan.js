/* Cerita Pilihan Pythagoras: dibuka dari Materi Pembelajaran dan Stasiun 1. Bintang masuk Rekap Nilai. */
(function () {
  'use strict';
  if (!window.PPStore) return;
  const R = window.PPRapor, KUNCI = 'cp_bintang_pythagoras', TOTAL = 6;
  if (R && Array.isArray(R.HEAD) && !R.HEAD.some(h => h[0] === 'cps')) {
    const i = R.HEAD.findIndex(h => h[0] === 'fn');
    R.HEAD.splice(i < 0 ? R.HEAD.length : i, 0, ['cps', 'Cerita Pilihan: total bintang'], ['cpc', 'Cerita Pilihan: cerita selesai (dari ' + TOTAL + ')']);
  }
  const baca = () => { let b = {}; try { b = JSON.parse(localStorage.getItem(KUNCI) || '{}') || {}; } catch (e) { } const o = {}; Object.keys(b).forEach(k => { const n = Math.max(0, Math.min(3, +b[k] | 0)); if (n > 0) o[String(k).slice(0, 20)] = n; }); return o; };
  const ringkas = b => ({ b, total: Object.keys(b).reduce((s, k) => s + b[k], 0), selesai: Object.keys(b).length });
  const simpanData = () => {
    const c = ringkas(baca()), o = PPStore.data.cerita || {};
    if (o.total === c.total && o.selesai === c.selesai) return;
    PPStore.data.cerita = c; try { PPStore.save(); } catch (e) { }
  };
  if (R && !R.__cp) {
    R.__cp = 1; const asli = R.mine;
    R.mine = function () {
      const o = asli.apply(this, arguments), c = PPStore.data.cerita;
      if (c && c.selesai) Object.assign(o, { cps: c.total | 0, cpc: c.selesai | 0 });
      return o;
    };
  }
  let layar = null, bingkai = null;
  const tutup = () => { simpanData(); if (layar) layar.remove(); layar = bingkai = null; try { R && R.push(true); } catch (e) { } };
  function buka() {
    if (layar) return;
    layar = document.createElement('div'); layar.id = 'cpLayar';
    layar.style.cssText = 'position:fixed;inset:0;z-index:100001;display:flex;flex-direction:column;background:#1b1426';
    const t = document.createElement('button'); t.type = 'button'; t.textContent = '⬅ Kembali';
    t.style.cssText = 'align-self:flex-start;margin:4px 8px;border:0;border-radius:99px;padding:6px 14px;background:#ffd43b;font-weight:900;cursor:pointer;color:#3b2314';
    t.onclick = tutup;
    bingkai = document.createElement('iframe'); bingkai.title = 'Cerita Pilihan Pythagoras'; bingkai.setAttribute('allow', 'autoplay; fullscreen');
    bingkai.style.cssText = 'flex:1;min-height:0;width:100%;border:0';
    bingkai.src = 'cerita/index.html';
    layar.append(t, bingkai); document.body.appendChild(layar);
  }
  const RUTE = { menu: 'menu', materi_hub: 'materi_hub', games: 'games' };
  addEventListener('message', e => {
    const m = e.data;
    if (!bingkai || e.source !== bingkai.contentWindow || e.origin !== location.origin || !m || m.src !== 'ekstra') return;
    if (m.type === 'selesai') { simpanData(); try { R && R.push(false); } catch (er) { } return; }
    if (m.type === 'go') {
      const r = String(m.route || '');
      tutup();
      if (r === 'kartu_adegan') { if (window.PPKartu) PPKartu.buka(); return; }
      try { PP.go(RUTE[r] || 'menu'); } catch (er) { }
    }
  });
  { const st = document.createElement('style'); st.textContent = 'body:has(#cpLayar) #pfFab,body:has(#cpLayar) #pfSheet{display:none!important}'; document.head.appendChild(st); }
  setTimeout(simpanData, 2500);
  window.PPCerita = { buka, tutup };
})();
