/* Sinkron Absen Face Scan -> Absen Manual.
   Dimuat SETELAH absen.js dan absen_face.js. Tidak mengubah file lain, hanya membungkus PPAbsenFace.mount.
   Perilaku:
   - Wajah yang dikenali selalu dicatat HADIR pada tanggal HARI INI (bukan tanggal yang sedang dipilih di kotak tanggal).
   - Catatan langsung masuk ke data Absen Manual (memori + localStorage + server), jadi saat guru memilih tanggal itu
     di Absen Manual, siswa tersebut sudah terisi Hadir.
   - Bila server gagal menyimpan, dicoba ulang otomatis (6x, tiap 5 detik) supaya tidak tertimpa data kosong dari server. */
(function () {
  'use strict';
  if (!window.PPAbsenFace || !window.PPAbsen || window.PPAbsenFace.__sync) return;
  const KEY = 'pp_absen_v1';
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const label = () => { const d = new Date(); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear(); };
  const orig = window.PPAbsenFace.mount;

  window.PPAbsenFace.mount = function (host, api) {
    const D = PPAbsen.data();
    const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } };
    const send = (path, val, left) => {
      const C = window.PPCloud; if (!C) return;
      Promise.resolve(C.put(path, val)).then(ok => {
        if (ok) return;
        if (left > 0) setTimeout(() => send(path, val, left - 1), 5000);
        else api.toast('Absen belum tersimpan di server. Cek internet, lalu ulangi pindai.');
      }, () => { if (left > 0) setTimeout(() => send(path, val, left - 1), 5000); });
    };
    const write = (id, v) => {
      const d = today(), k = api.kelas(); if (!k) return;
      const r = D.rekam[d] = D.rekam[d] || {};
      if (v) r[id] = v; else delete r[id];
      send('absen/rec/' + d + '/' + k + '/' + id, v || null, 6);
    };
    const wrapped = Object.assign({}, api, {
      date: today,
      rec: () => D.rekam[today()] || {},
      mark: (id, v) => { write(id, v); persist(); },
      markMany: obj => { Object.keys(obj).forEach(id => write(id, obj[id])); persist(); }
    });
    try {
      const n = document.createElement('p'); n.className = 'small'; n.style.cssText = 'margin:0 0 6px;font-weight:700';
      n.textContent = '📅 Face Scan mengisi absen HARI INI (' + label() + '). Hasilnya langsung terisi di Absen Manual pada tanggal itu.';
      if (host.parentNode) host.parentNode.insertBefore(n, host);
    } catch (e) { }
    return orig.call(this, host, wrapped);
  };
  window.PPAbsenFace.__sync = true;
})();
