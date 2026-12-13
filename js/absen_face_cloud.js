/* Absen Face Scan: data wajah tersimpan di SERVER ruangan (bukan hanya di perangkat).
   Dimuat SETELAH absen_face.js dan absen_sync.js. Tidak mengubah file lain.
   - Setiap wajah yang didaftarkan/dihapus otomatis ikut disimpan/dihapus di server: absen/face/{kelas}/{id}
     (isi: 128 angka x maks 3 foto + gambar mini 72px; FOTO ASLI TIDAK DISIMPAN).
   - Saat layar Face Scan dibuka / kelas diganti, data wajah dari server dimuat ke perangkat. Akun/perangkat baru
     tidak perlu mendaftar ulang.
   - Wajah yang sudah ada di perangkat tetapi belum ada di server otomatis diunggah (migrasi sekali jalan).
   - Bila gagal kirim (internet putus), dicoba ulang otomatis dan disimpan antrean di perangkat. */
(function () {
  'use strict';
  if (!window.PPAbsenFace || window.PPAbsenFace.__cloud) return;
  const DB = 'pp_face_v1', STORE = 'faces', OUT = 'pp_face_outbox_v1';
  const C = () => window.PPCloud;
  const toast = m => { try { window.PP && PP.ui && PP.ui.toast(m); } catch (e) { } };
  const pth = (k, id) => 'absen/face/' + String(k).replace(/[.$#\[\]\/]/g, '_') + '/' + String(id).replace(/[.$#\[\]\/]/g, '_');
  const r5 = a => Array.from(a, x => Math.round(x * 1e5) / 1e5);
  let pulling = 0;

  /* ---------- antrean kirim (tahan putus internet) ---------- */
  let outbox = {}; try { outbox = JSON.parse(localStorage.getItem(OUT) || '{}') || {}; } catch (e) { outbox = {}; }
  const saveOut = () => { try { localStorage.setItem(OUT, JSON.stringify(outbox)); } catch (e) { } };
  let flushing = false, warned = false;
  async function flush() {
    if (flushing || !C()) return; flushing = true;
    try {
      for (const p of Object.keys(outbox)) {
        const v = outbox[p];
        const ok = v === null ? await C().del(p) : await C().put(p, v);
        if (ok) { delete outbox[p]; saveOut(); }
      }
    } catch (e) { }
    flushing = false;
    if (Object.keys(outbox).length) { if (!warned) { warned = true; toast('Data wajah belum terkirim ke server. Akan dicoba lagi otomatis.'); } setTimeout(flush, 6000); }
    else warned = false;
  }
  const queue = (p, v) => { outbox[p] = v; saveOut(); flush(); };
  const pack = r => ({ n: r.nama || '', d: (r.descs || []).map(r5), th: r.thumb || '', t: r.t || Date.now() });

  /* ---------- tangkap tulis/hapus IndexedDB milik face scan ---------- */
  try {
    const P = IDBObjectStore.prototype, oPut = P.put, oDel = P.delete;
    const mine = s => { try { return s.name === STORE && s.transaction.db.name === DB; } catch (e) { return false; } };
    P.put = function (v, k) {
      const r = oPut.apply(this, arguments);
      try { if (!pulling && mine(this) && v && v.key && v.id && v.kelas && v.descs) queue(pth(v.kelas, v.id), pack(v)); } catch (e) { }
      return r;
    };
    P.delete = function (k) {
      const r = oDel.apply(this, arguments);
      try { if (!pulling && mine(this) && typeof k === 'string') { const a = k.split('|'); if (a.length >= 3) queue(pth(a[a.length - 2], a[a.length - 1]), null); } } catch (e) { }
      return r;
    };
  } catch (e) { }

  /* ---------- IndexedDB langsung (untuk tarik data) ---------- */
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: 'key' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const allLocal = async () => { const d = await open(); return new Promise((res, rej) => { const q = d.transaction(STORE, 'readonly').objectStore(STORE).getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => rej(q.error); }); };
  const putLocal = async recs => { if (!recs.length) return; const d = await open(); return new Promise((res, rej) => { const t = d.transaction(STORE, 'readwrite'), s = t.objectStore(STORE); recs.forEach(x => s.put(x)); t.oncomplete = res; t.onerror = () => rej(t.error); }); };

  /* ---------- tarik dari server + migrasi ---------- */
  async function pull(api) {
    const kelas = api.kelas(), room = api.room(); if (!kelas || !C()) return { n: 0, ok: true };
    const cloud = await C().get(pth(kelas, '').replace(/\/$/, ''));
    if (cloud === undefined) return { n: 0, ok: false };               // jaringan gagal: pakai data perangkat saja
    pulling++;
    try {
      const loc = {}; (await allLocal()).forEach(r => { if (r.key.indexOf(room + '|' + kelas + '|') === 0) loc[r.id] = r; });
      const down = []; let n = 0;
      const cl = cloud || {};
      Object.keys(cl).forEach(id => {
        const c = cl[id]; if (!c || !c.d || !c.d.length) return; n++;
        const l = loc[id];
        if (!l || (c.t || 0) > (l.t || 0)) down.push({ key: room + '|' + kelas + '|' + id, id, kelas, nama: c.n || (l && l.nama) || '', descs: c.d.map(x => Array.from(x)), thumb: c.th || '', t: c.t || 0 });
      });
      await putLocal(down);
      Object.keys(loc).forEach(id => { if (!cl[id] && loc[id].descs && loc[id].descs.length) { queue(pth(kelas, id), pack(loc[id])); n++; } });
      return { n, ok: true, down: down.length };
    } catch (e) { return { n: 0, ok: false }; }
    finally { pulling--; }
  }

  const NOTE = '☁️ Data wajah (angka + foto mini, bukan foto asli) tersimpan di server ruangan sehingga bisa dipakai di akun/perangkat lain tanpa daftar ulang. Pastikan sekolah dan orang tua/wali siswa menyetujui pemindaian wajah.';
  const orig = window.PPAbsenFace.mount;
  window.PPAbsenFace.mount = function (host, api) {
    let inner = null, dead = false, key = '';
    const IC = { scan: ['📷', 'Pindai Wajah'], daftar: ['🧑‍🎓', 'Daftar Wajah'] };
    const fixNote = () => {
      host.querySelectorAll('.fc-st[data-sub]').forEach(b => { if (b.dataset.c !== '1' && IC[b.dataset.sub]) { b.dataset.c = '1'; b.innerHTML = '<i class="fc-ic">' + IC[b.dataset.sub][0] + '</i><b>' + IC[b.dataset.sub][1] + '</b>'; } }); host.querySelectorAll('.fc-priv').forEach(p => { if (p.dataset.c !== '1') { p.dataset.c = '1'; p.innerHTML = NOTE; } }); };
    new MutationObserver(fixNote).observe(host, { childList: true, subtree: true });
    const load = async () => {
      key = api.room() + '|' + api.kelas();
      host.innerHTML = '<p class="fc-load">☁️ Memuat data wajah dari server…</p>';
      const r = await pull(api);
      if (dead) return;
      const box = document.createElement('div'); host.innerHTML = ''; host.appendChild(box);   // wadah baru: pendengar klik lama tidak ikut
      inner = orig.call(window.PPAbsenFace, box, api);
      if (!r.ok) toast('Server tidak terjangkau. Memakai data wajah di perangkat ini.');
      else if (r.down) toast('☁️ ' + r.down + ' data wajah dimuat dari server.');
    };
    load();
    return {
      refresh() {
        if (!inner) return;
        const k = api.room() + '|' + api.kelas();
        if (k !== key && api.kelas()) { const old = inner; inner = null; try { old.destroy(); } catch (e) { } load(); return; }
        inner.refresh();
      },
      destroy() { dead = true; if (inner) { try { inner.destroy(); } catch (e) { } } }
    };
  };
  window.PPAbsenFace.__cloud = true;
  setTimeout(flush, 3000);
})();
