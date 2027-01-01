/* Rekap ceklis semua fitur + kirim hasil ke aplikasi induk */
(function () {
  const FITUR = [['gambar', 'Susun Gambar'], ['huruf', 'Susun Huruf'], ['kartu', 'Puzzle Stasiun 2'],
    ['p1', 'Stasiun 2 · Bukti Bingkai I'], ['p2', 'Stasiun 2 · Bukti Bingkai II'], ['p3', 'Stasiun 2 · Persegi pada Sisi'],
    ['p4', 'Stasiun 2 · Kenali Sisi'], ['p5', 'Stasiun 2 · Rumus Mencari Sisi'], ['hubung', 'Hubungkan'], ['sikap', 'Setuju atau Tidak?'],
    ['cari', 'Cari Kata'], ['sisi', 'Pasang Sisi'], ['hitung', 'Bantu Hitung'], ['nilai', 'Nilai Saya']];
  const kunci = () => 'pz_akses_v1_' + ((PPRekap.pengguna() || {}).id || 'tamu');
  const baca = () => { try { return JSON.parse(localStorage.getItem(kunci()) || '{}'); } catch (e) { return mem; } };
  let mem = {};
  function tandai(id, nilai) {                       // 1 = diakses, 2 = selesai
    if (!FITUR.some(f => f[0] === id)) return;
    const d = baca(); if ((d[id] || 0) >= (nilai || 1)) return;
    d[id] = nilai || 1; mem = d; try { localStorage.setItem(kunci(), JSON.stringify(d)); } catch (e) { }
    gambarKartu();
  }
  function ringkasan() {
    const d = baca(), r = PPRekap.ringkas() || { fitur: {}, nilai: 0, benar: 0, salah: 0 };
    FITUR.forEach(([id]) => { const f = r.fitur[id]; if (f && f.selesai) d[id] = 2; });
    const ada = FITUR.filter(f => d[f[0]]);
    return { rinci: d, akses: ada.length, total: FITUR.length, selesai: FITUR.filter(f => d[f[0]] === 2).length,
      nilai: r.benar + r.salah ? Math.round(100 * r.benar / (r.benar + r.salah)) : -1, benar: r.benar, salah: r.salah,
      daftar: ada.map(f => f[1]).join(', ') };
  }
  const st = document.createElement('style');
  st.textContent = `#rc{position:fixed;inset:0;z-index:100002;background:#0009;display:flex;align-items:center;justify-content:center;font:700 clamp(13px,2.2vmin,18px) system-ui,sans-serif;color:#243b53}#rc[hidden]{display:none}
#rc>div{width:min(680px,94vw);max-height:92vh;overflow:auto;background:#fffaf0;border-radius:22px;padding:16px;animation:rcm .4s cubic-bezier(.2,1.4,.4,1)}#rc h2{margin:0 0 8px}
#rc .bar{height:16px;background:#e9ecef;border-radius:99px;overflow:hidden}#rc .bar i{display:block;height:100%;background:#2f9e44;animation:rcb 1s ease-out}
#rc li{display:flex;align-items:center;gap:10px;padding:7px 10px;margin-top:6px;background:#fff;border-radius:12px;list-style:none;animation:rcm .4s both}#rc ul{padding:0}#rc li span{flex:1}
#rc svg{width:30px;height:30px;flex:none}#rc svg path{stroke-dasharray:40;animation:rcg .7s .3s ease-out both}
#rc button,#rcT{border:0;border-radius:99px;padding:.5em 1.1em;background:#1c7ed6;color:#fff;font:800 1em system-ui,sans-serif;cursor:pointer}
.rcv{position:absolute;right:6px;top:6px;width:28px;height:28px;border-radius:50%;background:#2f9e44;color:#fff;display:grid;place-items:center;font:900 18px sans-serif;border:2px solid #fff;animation:rcm .5s}
@keyframes rcm{from{opacity:0;transform:scale(.7)}}@keyframes rcb{from{width:0}}@keyframes rcg{from{stroke-dashoffset:40}}`;
  document.head.appendChild(st);
  const cek = on => on ? '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#2f9e44"/><path d="M13 25l8 8 15-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="none" stroke="#adb5bd" stroke-width="4"/></svg>';
  const kotak = document.createElement('div'); kotak.id = 'rc'; kotak.hidden = true; document.body.appendChild(kotak);
  function buka() {
    const x = ringkasan();
    kotak.innerHTML = '<div><h2>✅ Rekap Fitur</h2><p>' + x.akses + ' dari ' + x.total + ' diakses · ' + x.selesai + ' selesai · Nilai ' + (x.nilai < 0 ? '-' : x.nilai) + ' (benar ' + x.benar + ', salah ' + x.salah + ')</p>' +
      '<div class="bar"><i style="width:' + 100 * x.akses / x.total + '%"></i></div><ul>' +
      FITUR.map(([id, n], i) => '<li style="animation-delay:' + i * 40 + 'ms">' + cek(x.rinci[id]) + '<span>' + n + '</span><small>' + ['Belum', 'Diakses', 'Selesai ⭐'][x.rinci[id] || 0] + '</small></li>').join('') +
      '</ul><button type="button">Tutup</button></div>';
    kotak.querySelector('button').onclick = () => { kotak.hidden = true; };
    kotak.hidden = false;
  }
  const root = document.getElementById('pzRoot'), mg = document.getElementById('pz_mg');
  const tombol = document.createElement('button'); tombol.type = 'button'; tombol.className = 'xb'; tombol.textContent = '✅ Rekap'; tombol.onclick = buka;
  document.querySelector('.stat').prepend(tombol);
  function gambarKartu() {                           // ceklis di kartu menu
    const d = baca();
    mg.querySelectorAll('.pc').forEach(k => {
      const judul = (k.querySelector('b') || {}).textContent, f = FITUR.find(x => x[1] === judul);
      if (f && d[f[0]] && !k.querySelector('.rcv')) { const s = document.createElement('span'); s.className = 'rcv'; s.textContent = '✓'; k.appendChild(s); }
      if (f && !d[f[0]]) { const s = k.querySelector('.rcv'); if (s) s.remove(); }
    });
  }
  new MutationObserver(() => tandai(root.getAttribute('data-pz'))).observe(root, { attributes: true, attributeFilter: ['data-pz'] });
  new MutationObserver(gambarKartu).observe(mg, { childList: true });
  addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('button'); if (!t) return;
    if (t.id === 'psK') tandai('sisi');
    if (t.id === 'hb') tandai('hitung');
    if (t.id === 'pz_bRapor') tandai('nilai');
  }, true);
  addEventListener('message', e => {
    const f = document.getElementById('s2f'), m = e.data; if (!f || e.source !== f.contentWindow || !m) return;
    if (m.s2 === 'buka') { tandai('kartu'); tandai('p' + m.n); }
    if (m.s2 === 'selesai') { tandai('p' + m.i); if (m.i) tandai('p' + m.i, 2); if (m.n >= 5) tandai('kartu', 2); }
  });
  const lama = window.onTuntas;
  window.onTuntas = function (g) { if (g === 'pasang') tandai('sisi', 2); return lama && lama.apply(this, arguments); };
  let terakhir = '';
  setInterval(() => {
    gambarKartu(); if (parent === window || !PPRekap.pengguna()) return;
    const x = ringkasan(), j = JSON.stringify(x);
    if (j !== terakhir) { terakhir = j; parent.postMessage({ pz: 'rekap', uid: PPRekap.pengguna().id, data: x }, location.origin); }
  }, 1000);
})();
