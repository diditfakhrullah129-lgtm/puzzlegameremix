/* Kartu Jawab Pythagoras: dibuka dari Desa Pythagoras Bersuara (tokoh "Kartu Jawab"), nilai masuk Rekap Nilai */
(function () {
  'use strict';
  if (!window.PPStore) return;
  const R = window.PPRapor;
  if (R && Array.isArray(R.HEAD) && !R.HEAD.some(h => h[0] === 'kjs')) {
    const i = R.HEAD.findIndex(h => h[0] === 'fn');
    R.HEAD.splice(i < 0 ? R.HEAD.length : i, 0, ['kjs', 'Kartu Jawab: nilai terbaik'], ['kjb', 'Kartu Jawab: benar (terakhir)'], ['kjw', 'Kartu Jawab: salah (terakhir)'], ['kjm', 'Kartu Jawab: kali main']);
  }
  if (R && !R.__kj) {
    R.__kj = 1; const asli = R.mine;
    R.mine = function () {
      const o = asli.apply(this, arguments), k = PPStore.data.kartu;
      if (k && typeof k === 'object') Object.assign(o, { kjs: k.terbaik | 0, kjb: k.benar | 0, kjw: k.salah | 0, kjm: k.main | 0 });
      return o;
    };
  }
  let layar = null, bingkai = null;
  const tutup = () => { if (layar) layar.remove(); layar = bingkai = null; try { R && R.push(true); } catch (e) { } };
  function buka() {
    if (layar) return;
    layar = document.createElement('div'); layar.id = 'kjLayar';
    layar.style.cssText = 'position:fixed;inset:0;z-index:100001;display:flex;flex-direction:column;background:#1b1426';
    const t = document.createElement('button'); t.type = 'button'; t.textContent = '⬅ Kembali ke Desa';
    t.style.cssText = 'align-self:flex-start;margin:4px 8px;border:0;border-radius:99px;padding:6px 14px;background:#ffd43b;font-weight:900;cursor:pointer;color:#3b2314';
    t.onclick = tutup;
    bingkai = document.createElement('iframe'); bingkai.title = 'Kartu Jawab Pythagoras'; bingkai.setAttribute('allow', 'camera; fullscreen');
    bingkai.style.cssText = 'flex:1;min-height:0;width:100%;border:0';
    bingkai.src = 'kartu/index.html?' + new URLSearchParams({ nama: PPStore.data.name || 'Tamu' });
    layar.append(t, bingkai); document.body.appendChild(layar);
  }
  addEventListener('message', e => {
    const m = e.data;
    if (!bingkai || e.source !== bingkai.contentWindow || e.origin !== location.origin || !m) return;
    if (m.tipe === 'kartu-jawab-selesai' && m.hasil) {
      const h = m.hasil, n = Math.max(0, Math.min(100, +h.nilai || 0)), o = PPStore.data.kartu || {};
      PPStore.data.kartu = { terbaik: Math.max(o.terbaik | 0, Math.round(n)), nilai: Math.round(n), benar: (h.benar | 0) + (h.benarKedua | 0), salah: h.salah | 0, kosong: h.kosong | 0, jumlah: h.jumlah | 0, main: (o.main | 0) + 1 };
      try { PPStore.save(); } catch (er) { }
    }
  });
  window.PPKartu = { buka, tutup };
})();
