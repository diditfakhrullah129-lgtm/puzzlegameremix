/* Puzzle Pythagoras digital di dalam aplikasi (dibuka dari Stasiun 2) + kolom Rekap Nilai */
(function () {
  'use strict';
  if (!window.PPStore || !window.PPRapor) return;
  const R = PPRapor;
  const kolom = [['pza', 'Puzzle digital: fitur diakses'], ['pzs', 'Puzzle digital: fitur selesai'], ['pzn', 'Puzzle digital: nilai'], ['pzb', 'Puzzle digital: benar'], ['pzw', 'Puzzle digital: salah'], ['pzf', 'Puzzle digital: ceklis fitur']];
  if (Array.isArray(R.HEAD) && !R.HEAD.some(h => h[0] === 'pza')) {
    const i = R.HEAD.findIndex(h => h[0] === 'fn');
    R.HEAD.splice(i < 0 ? R.HEAD.length : i, 0, ...kolom);
  }
  if (!R.__pz) {
    R.__pz = 1;
    const asli = R.mine;
    R.mine = function () {
      const o = asli.apply(this, arguments), p = PPStore.data.puzzle;
      if (p && typeof p === 'object') Object.assign(o, { pza: (p.akses | 0) + '/' + (p.total | 0), pzs: p.selesai | 0, pzn: p.nilai < 0 ? '' : (p.nilai | 0), pzb: p.benar | 0, pzw: p.salah | 0, pzf: String(p.daftar || '').slice(0, 400) });
      return o;
    };
  }
  const uid = () => { try { if (window.PPNet && PPNet.id && PP.registered && PP.registered()) return String(PPNet.id()); } catch (e) { } return (String(PPStore.data.name || 'tamu') + '-' + String(PPStore.data.kelas || '')).toLowerCase().replace(/[^a-z0-9]+/g, '-'); };
  let layar = null, bingkai = null, id0 = '';
  function tutup() { if (layar) layar.remove(); layar = bingkai = null; try { R.push(true); } catch (e) { } }
  function buka() {
    if (layar) return;
    id0 = uid();
    layar = document.createElement('div');
    layar.id = 'ppzLayar';
    layar.style.cssText = 'position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:#1b1426;animation:ppzIn .35s ease-out';
    const t = document.createElement('button'); t.type = 'button'; t.textContent = '⬅ Kembali ke Stasiun 2';
    t.style.cssText = 'align-self:flex-start;margin:4px 8px;border:0;border-radius:99px;padding:6px 14px;background:#ffd43b;font-weight:900;cursor:pointer;color:#3b2314';
    t.onclick = tutup;
    bingkai = document.createElement('iframe'); bingkai.title = 'Puzzle Pythagoras'; bingkai.setAttribute('allow', 'fullscreen'); bingkai.style.cssText = 'flex:1;min-height:0;width:100%;border:0';
    bingkai.src = 'puzzle/index.html?' + new URLSearchParams({ id: id0, nama: PPStore.data.name || 'Tamu', kelas: PPStore.data.kelas || '' });
    layar.append(t, bingkai); document.body.appendChild(layar);
  }
  addEventListener('message', e => {
    const m = e.data;
    if (!bingkai || e.source !== bingkai.contentWindow || e.origin !== location.origin || !m || m.pz !== 'rekap' || m.uid !== id0 || !m.data) return;
    const x = m.data, p = { akses: x.akses | 0, total: x.total | 0, selesai: x.selesai | 0, nilai: +x.nilai, benar: x.benar | 0, salah: x.salah | 0, daftar: String(x.daftar || '').slice(0, 400) };
    if (!(p.nilai >= -1 && p.nilai <= 100)) p.nilai = -1;
    const o = PPStore.data.puzzle;
    if (o && o.akses === p.akses && o.selesai === p.selesai && o.nilai === p.nilai && o.benar === p.benar && o.salah === p.salah) return;
    PPStore.data.puzzle = p; try { PPStore.save(); } catch (er) { }      // memicu kirim rapor otomatis ke guru
  });
  const st = document.createElement('style');
  st.textContent = '@keyframes ppzIn{from{opacity:0;transform:scale(.92)}}';
  document.head.appendChild(st);
  window.PPPuzzle = { buka, tutup };
})();
