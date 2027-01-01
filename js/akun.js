/* =========================================================
   AKUN — daftar / masuk dengan NAMA + SEKOLAH, tersinkron ke Firebase.
   • Nama & sekolah tidak peka huruf besar/kecil, urutan kata nama bebas ("Budi Santoso" = "santoso budi").
     Nama yang hampir sama (salah ketik 1–2 huruf) ditawarkan sebagai akun lama.
   • Sudah pernah terdaftar → akun lama langsung dipakai (karakter & progres), tanpa memilih karakter lagi.
   • Setiap kali aplikasi dibuka lagi / ditutup / tombol Keluar ditekan → wajib masuk lagi.
   • Server (Firebase) adalah sumber kebenaran: data lokal yang diubah-ubah diganti data server saat masuk.
   • Pengaturan → "Hapus Akun Saya" menghapus data di perangkat dan di Firebase.
   Tidak mengubah file lain. Pasang SETELAH app.js (paling bawah).
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !window.PPStore) return;
  const S = PPStore, SESS = 'pp_sess_v1', MIR = 'pp_akun_v1', DELQ = 'pp_akun_del_v1', KEYS = ['pp_save_v1', 'pp_save_v1_guru', 'pp_save_v1_siswa'];
  const cfg = () => window.PP_FIREBASE || {};
  const base = () => String(cfg().databaseURL || '').trim().replace(/\/+$/, '');
  const online = () => /^https:\/\/[^\s/]+/.test(base()) || /^http:\/\/(localhost|127\.0\.0\.1)/.test(base());
  const url = p => { const i = p.indexOf('?'), path = i < 0 ? p : p.slice(0, i), qs = i < 0 ? '' : p.slice(i); return base() + '/' + encodeURIComponent(cfg().root || 'pythagoras') + '/' + path + '.json' + qs; };
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function req(method, p, body, keep) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = setTimeout(() => ctl && ctl.abort(), 10000);
    try {
      const r = await fetch(url(p), { method, headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined, body: body !== undefined ? JSON.stringify(body) : undefined, signal: ctl ? ctl.signal : undefined, keepalive: !!keep });
      if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json();
    } finally { clearTimeout(t); }
  }

  /* ---------- normalisasi & kunci akun ---------- */
  const strip = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const normName = n => strip(n).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean).sort().join(' ');
  const normSchool = s => strip(s).replace(/[^a-z0-9]/g, '').replace(/negeri/g, 'n').replace(/swasta/g, 's').replace(/sekolahmenengahpertama/g, 'smp');
  async function sha(s) {
    try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join(''); }
    catch (e) { let out = ''; for (let k = 0; k < 8; k++) { let h = 0x811c9dc5 ^ (k * 0x9e3779b1); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } out += (h >>> 0).toString(16).padStart(8, '0'); } return out; }
  }
  const normKelas = k => strip(k).replace(/kelas/g, '').replace(/[^a-z0-9]/g, '').replace(/viii/g, '8').replace(/vii/g, '7').replace(/ix/g, '9');
  const accKey = (role, name, school, kelas) => sha(role + '|' + normSchool(school) + '|' + (role === 'guru' ? '' : normKelas(kelas) + '|') + normName(name));
  const legacyKey = (role, name, school) => sha(role + '|' + normSchool(school) + '|' + normName(name));        // format lama (tanpa kelas)
  /* kunci ruang (Kode Guru): catatan juga disimpan per kode agar siswa yang menulis nama sekolah sedikit berbeda tetap terlihat guru */
  const roomKey = () => { try { const N = window.PPNet; if (!N || !N.configured()) return Promise.resolve(''); const r = String(N.room() || '').trim().toLowerCase(); if (!r || r === 'lokal' || r === String(N.defaultRoom() || '').toLowerCase()) return Promise.resolve(''); return sha('R|' + r); } catch (e) { return Promise.resolve(''); } };
  const schAll = school => sha('S|' + normSchool(school));                                                      // kunci sekolah untuk catatan akses & daftar akun
  const MODE = () => (window.PP_AKUN_MODE === 'masuk' ? 'masuk' : 'tolak');                                      // 'tolak' = pendaftaran ganda ditolak
  const schKey = (role, school) => sha('s|' + role + '|' + normSchool(school));
  function lev(a, b) {
    if (a === b) return 0; const m = a.length, n = b.length; if (!m || !n) return Math.max(m, n); let p = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n];
  }
  const roleOf = d => (PP.profileRole && PP.profileRole(d)) || ((d && d.kelas === 'Guru') ? 'guru' : 'siswa');
  const nameOf = d => (roleOf(d) === 'guru' ? (d.guruNama || d.name) : d.name) || '';
  const kelasOf = d => (roleOf(d) === 'guru' ? '' : d.kelas || '');

  /* ---------- PIN opsional: data akun dienkripsi AES-GCM dengan kunci dari PIN (PBKDF2) ---------- */
  let aes = null, lastRec = null;                                 // aes = { key, salt } hanya ada di memori selama sesi
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const validPin = p => /^\d{4,8}$/.test(p || '');
  async function derive(pin, key, salt) {
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin + '|' + key), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function newAes(pin, key) { const salt = crypto.getRandomValues(new Uint8Array(16)); return { key: await derive(pin, key, salt), salt }; }
  async function enc(obj) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes.key, new TextEncoder().encode(JSON.stringify(obj)))); return 'v1.' + b64(aes.salt) + '.' + b64(iv) + '.' + b64(ct); }
  async function decWith(e, k) { const p = String(e).split('.'); const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[2]) }, k, unb64(p[3])); return JSON.parse(new TextDecoder().decode(pt)); }
  async function openRec(rec, key, pin) {                         // -> { d, aes } ; melempar bila PIN salah / data dipalsukan
    if (!rec.e) return { d: JSON.parse(rec.d), aes: null };
    const p = String(rec.e).split('.'), salt = unb64(p[1]), k = await derive(pin, key, salt);
    return { d: await decWith(rec.e, k), aes: { key: k, salt } };
  }

  /* ---------- sesi & salinan lokal (cadangan bila offline) ---------- */
  const hasSess = () => { try { return !!sessionStorage.getItem(SESS); } catch (e) { return true; } };
  const setSess = k => { try { sessionStorage.setItem(SESS, k); } catch (e) {} };
  const clrSess = () => { try { sessionStorage.removeItem(SESS); } catch (e) {} };
  const mir = () => jget(MIR, {});
  function mirPut(key, sk, role, d, u, rec) { const m = mir(); m[key] = { n: d.name, s: d.sekolah, role, sk, nn: normKelas(kelasOf(d)) + '|' + normName(nameOf(d)), u, d: rec && rec.e ? '' : JSON.stringify(d), e: rec && rec.e || '' }; jset(MIR, m); }
  const mirDel = key => { const m = mir(); delete m[key]; jset(MIR, m); };
  const purgeLocal = () => KEYS.forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  function archiveAndPurge() {                                  // simpan profil lama ke salinan lokal, lalu kosongkan agar wajib masuk
    const raws = KEYS.map(k => { try { return localStorage.getItem(k); } catch (e) { return null; } }).filter(Boolean);
    (async () => {
      for (const raw of raws) { try { const d = JSON.parse(raw); if (d && d.registered && d.name && d.sekolah && !(d._akun && d._akun.pin)) { const role = roleOf(d), key = d._akun && d._akun.key || await accKey(role, nameOf(d), d.sekolah, kelasOf(d)), sk = d._akun && d._akun.sk || await schKey(role, d.sekolah); d._akun = Object.assign({}, d._akun, { key, sk }); if (!mir()[key] || (mir()[key].u || 0) <= (d._akun.u || 0)) mirPut(key, sk, role, d, d._akun.u || Date.now()); } } catch (e) {} }
      purgeLocal();
    })();
  }
  const oload = S.load, osave = S.save, oreset = S.reset;
  S.load = function () { if (!hasSess()) { archiveAndPurge(); S.data = S.fresh(); S.ok = true; return; } return oload.apply(this, arguments); };

  /* ---------- kirim / terima ke Firebase ---------- */
  let pushT = 0, pushing = false;
    const canSync = () => !!(S.data.registered && S.data._akun && S.data._akun.key && !S.data._akun.nosync);   // nosync = akun berPIN dibuka tanpa PIN: hanya di perangkat ini, TIDAK menimpa server
  async function build(d, a, u) {
    const role = roleOf(d), copy = Object.assign({}, d); copy._akun = { key: a.key, sk: a.sk, t: a.t, u, pin: aes ? 1 : 0 };
    const rec = { n: String(d.name || '').slice(0, 60), s: String(d.sekolah || '').slice(0, 60), k: String(d.kelas || '').slice(0, 20), role, av: String(d.avatar || '').slice(0, 40), xp: Math.max(0, Math.min(200000, d.xp | 0)), t: a.t || u, u, d: '' };
    if (aes) rec.e = await enc(copy); else rec.d = JSON.stringify(copy);
    return { role, copy, rec };
  }
  function schedule() { if (!canSync()) return; clearTimeout(pushT); pushT = setTimeout(() => push(), 2500); }
  async function push(keep) {
    if (!canSync() || pushing) return; const d = S.data, a = d._akun, u = Date.now(); pushing = true;
    try {
      const { role, copy, rec } = await build(d, a, u); lastRec = rec; mirPut(a.key, a.sk, role, copy, u, rec);
      if (!online() || (rec.d.length + (rec.e || '').length) > 170000) return;
      if (!keep) {
        const ru = await req('GET', 'akun/' + a.key + '/u');
        if (ru && ru > (a.base || 0)) { const rx = await req('GET', 'akun/' + a.key + '/xp'); if ((rx | 0) > rec.xp) { const full = await req('GET', 'akun/' + a.key); let pd = null; try { pd = full && (full.e ? (aes ? await decWith(full.e, aes.key) : null) : JSON.parse(full.d)); } catch (e) {} if (pd && applyData(pd, full, a.key, a.sk)) { PP.ui && PP.ui.toast('Data disinkronkan dari perangkat lain.'); return; } } }
      }
      await req('PUT', 'akun/' + a.key, rec, keep && (rec.d.length + (rec.e || '').length) < 60000);
      await req('PUT', 'sekolah/' + a.sk + '/' + a.key, normKelas(kelasOf(d)) + '|' + normName(nameOf(d)), keep);
      a.base = u; a.u = u; osave.call(S); rosterPut(false);
    } catch (e) { /* offline: salinan lokal sudah tersimpan, dicoba lagi saat simpan berikutnya */ }
    finally { pushing = false; }
  }
  function flushSync() {                                         // dipanggil saat tab ditutup / pindah
    if (!canSync()) return; const d = S.data, a = d._akun;
    if (aes) { const r = lastRec; if (r && online() && (r.e || '').length < 60000) { try { fetch(url('akun/' + a.key), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r), keepalive: true }).catch(() => {}); } catch (e) {} } return; }
    const u = Date.now(), copy = Object.assign({}, d); copy._akun = { key: a.key, sk: a.sk, t: a.t, u, pin: 0 };
    const rec = { n: String(d.name || '').slice(0, 60), s: String(d.sekolah || '').slice(0, 60), k: String(d.kelas || '').slice(0, 20), role: roleOf(d), av: String(d.avatar || '').slice(0, 40), xp: Math.max(0, Math.min(200000, d.xp | 0)), t: a.t || u, u, d: JSON.stringify(copy) };
    mirPut(a.key, a.sk, rec.role, copy, u, rec);
    if (online() && rec.d.length < 60000) { try { fetch(url('akun/' + a.key), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rec), keepalive: true }).catch(() => {}); } catch (e) {} }
  }
  S.save = function () { const r = osave.apply(this, arguments); try { if (S.data.registered && S.data.name && S.data.sekolah) { if (!S.data._akun) { if (!hasSess()) setSess('pending'); ensure(); } else schedule(); } } catch (e) {} return r; };

  function applyData(d, rec, key, sk) {                           // pakai data akun lama (d sudah berupa objek)
    if (!d || typeof d !== 'object') return false;
    d._akun = { key, sk, t: rec.t || Date.now(), u: rec.u || 0, base: rec.u || 0, pin: aes ? 1 : 0 }; d.registered = true;
    S.adopt(d); osave.call(S); setSess(key); lastRec = rec.e ? rec : null; mirPut(key, sk, roleOf(d), d, rec.u || 0, rec);
    try { window.PPServer && PPServer.join && PPServer.join(); } catch (e) {}
    return true;
  }
  async function adopt(rec, key, sk, pin) {                       // true = berhasil, 'pin' = PIN diperlukan, 'salah' = PIN salah / data rusak
    let o; const given = !!pin; if (rec.e && !pin) pin = '230297';   // PIN tidak wajib: kosong = coba PIN bawaan
    try { o = await openRec(rec, key, pin); } catch (e) { return rec.e ? (given && pin !== '230297' ? 'salah' : 'pin') : false; }
    aes = o.aes; return applyData(o.d, rec, key, sk);
  }
  let ensuring = false;
  async function ensure() {                                       // akun baru selesai mendaftar (sudah memilih karakter)
    if (ensuring) return; ensuring = true; let skipSync = false;
    try {
      const d = S.data, role = roleOf(d), key = await accKey(role, nameOf(d), d.sekolah, kelasOf(d)), sk = await schKey(role, d.sekolah); let remote = null;
      if (online() && !isPending(key)) { try { remote = await req('GET', 'akun/' + key); } catch (e) {} }
      if (remote && (remote.d || remote.e)) { const st0 = PP.ctx.akunStage, r = await adopt(remote, key, sk, st0 && st0.pin); if (r === true) { PP.ui.toast('Akun lamamu ditemukan, selamat datang kembali!'); logEvent('masuk', whoOf(S.data)); PP.go('menu'); return; } if (r === 'pin' && !(st0 && st0.pin)) { skipSync = true; PP.ui.toast('Masuk tanpa PIN. Datamu tersimpan di perangkat ini.'); } else if (r === 'pin' || r === 'salah') { PP.ui.toast('PIN salah. Coba lagi lewat layar Masuk.'); S.adopt(null); clrSess(); PP.go('splash'); return; } }
      const st = PP.ctx.akunStage; aes = null; if (st && validPin(st.pin)) { try { aes = await newAes(st.pin, key); } catch (e) { aes = null; } } PP.ctx.akunStage = null;
      if (!S.data._akun) { S.data._akun = { key, sk, t: Date.now(), u: 0, base: 0, pin: aes ? 1 : 0 }; setSess(key); osave.call(S); }
      if (skipSync && S.data._akun) { S.data._akun.nosync = 1; osave.call(S); }
      await push(); logEvent('daftar', whoOf(S.data)); rosterPut(true);
    } finally { ensuring = false; }
  }

  /* ---------- cari akun ---------- */
  const isPending = key => jget(DELQ, []).some(x => x.key === key);
  async function flushDel() {
    const q = jget(DELQ, []), left = [];
    for (const it of q) {
      if (!online()) { left.push(it); continue; }
      try { await req('DELETE', 'akun/' + it.key); await req('DELETE', 'sekolah/' + it.sk + '/' + it.key); if (it.sa) await req('DELETE', 'daftar/' + it.sa + '/' + it.key); if (it.room && it.pid) await req('DELETE', 'rooms/' + it.room + '/players/' + it.pid); } catch (e) { left.push(it); }
    }
    jset(DELQ, left);
  }
  async function find(role, name, school, kelas) {
    const key = await accKey(role, name, school, kelas), sk = await schKey(role, school), sa = await schAll(school);
    if (isPending(key)) { await flushDel(); if (isPending(key)) return { key, sk, sa, none: true }; }
    let remote, reach = false; if (online()) { try { remote = await req('GET', 'akun/' + key); reach = true; } catch (e) {} }
    const m = mir(); let loc = m[key], rec = remote && (remote.d || remote.e) ? remote : null, useKey = key;
    if (!rec && role === 'siswa') {                                  // akun lama (dibuat sebelum kelas ikut identitas) dengan kelas yang sama
      const lk = await legacyKey(role, name, school), lr = reach ? await req('GET', 'akun/' + lk).catch(() => null) : null, ll = m[lk];
      if (lr && (lr.d || lr.e) && normKelas(lr.k) === normKelas(kelas)) { rec = lr; useKey = lk; loc = m[lk]; }
      else if (ll && normKelas(((JSON.parse(ll.d || 'null') || {}).kelas) || '') === normKelas(kelas)) { rec = { n: ll.n, s: ll.s, d: ll.d, e: ll.e || '', u: ll.u || 0, t: Date.now() }; useKey = lk; loc = ll; }
    }
    if (!rec && loc && (!reach || remote === null)) rec = { n: loc.n, s: loc.s, d: loc.d, e: loc.e || '', u: loc.u || 0, t: Date.now() };   // server menang bila terjangkau
    if (rec) return { key: useKey, sk, sa, rec, exact: true, reach, local: !!(mir()[useKey]) };
    const names = {}; if (reach) { try { Object.assign(names, (await req('GET', 'sekolah/' + sk)) || {}); } catch (e) {} }
    Object.keys(m).forEach(k => { if (m[k].sk === sk && m[k].nn) names[k] = m[k].nn; });
    const target = normName(name), nk = normKelas(kelas), lim = target.length >= 12 ? 2 : target.length >= 6 ? 1 : 0; let best = null;
    for (const k of Object.keys(names)) {
      if (k === key || typeof names[k] !== 'string' || isPending(k)) continue;
      const v = names[k], i = v.indexOf('|'), kk = i >= 0 ? v.slice(0, i) : '', nn = i >= 0 ? v.slice(i + 1) : v;
      if (role === 'siswa' && kk && kk !== nk) continue;            // nama mirip hanya dalam kelas yang sama
      const dist = lev(target, nn); if (dist <= lim && (!best || dist < best.dist)) best = { k, dist };
    }
    if (best) { let r2 = null; try { if (reach) r2 = await req('GET', 'akun/' + best.k); } catch (e) {} if (!(r2 && (r2.d || r2.e)) && m[best.k]) r2 = { n: m[best.k].n, s: m[best.k].s, d: m[best.k].d, e: m[best.k].e || '', u: m[best.k].u || 0 }; if (r2 && (r2.d || r2.e)) return { key, sk, sa, fuzzy: { key: best.k, rec: r2, local: !!m[best.k] }, reach }; }
    return { key, sk, sa, none: true, reach };
  }

  /* ---------- catatan akses & daftar akun (untuk guru) ---------- */
  const LOGQ = 'pp_akun_logq_v1';
  async function logEvent(ev, who) {
    const sa = await schAll(who.school || ''), ent = { t: Date.now(), n: String(who.name || '').slice(0, 60), k: String(who.kelas || '').slice(0, 20), r: who.role || 'siswa', e: ev };
    const ra = await roomKey();
    for (const to of (ra && ra !== sa ? [sa, ra] : [sa])) { try { if (!online()) throw new Error('off'); await req('POST', 'log/' + to, ent); } catch (e) { const q = jget(LOGQ, []); q.push({ sa: to, ent }); jset(LOGQ, q.slice(-60)); } }
  }
  async function flushLogs() { const q = jget(LOGQ, []); if (!q.length || !online()) return; const left = []; for (const it of q) { try { await req('POST', 'log/' + it.sa, it.ent); } catch (e) { left.push(it); } } jset(LOGQ, left); }
  let rosterAt = 0;
  async function rosterPut(force) {
    if (!canSync() || !online()) return; const now = Date.now(); if (!force && now - rosterAt < 300000) return; rosterAt = now;
    const d = S.data, a = d._akun, sa = await schAll(d.sekolah), ra = await roomKey(), r = lastRec;
    const row = { n: String(d.name || '').slice(0, 60), k: String(kelasOf(d)).slice(0, 20), r: roleOf(d), xp: Math.max(0, Math.min(200000, d.xp | 0)), t: a.t || now, u: now, l: a.l || now, z: r ? (r.d || '').length + (r.e || '').length : JSON.stringify(d).length };
    for (const to of (ra && ra !== sa ? [sa, ra] : [sa])) { try { await req('PUT', 'daftar/' + to + '/' + a.key, row); } catch (e) {} }
  }
  /* tanda "online": tiap 45 detik, saat aplikasi terbuka, waktu terakhir terlihat (u) diperbarui */
  let beatInit = false;
  async function beat() {
    try {
      if (!canSync() || !online() || document.hidden) return; const d = S.data, a = d._akun;
      if (!beatInit) { beatInit = true; await rosterPut(true); return; }
      const now = Date.now(), sa = await schAll(d.sekolah), ra = await roomKey();
      for (const to of (ra && ra !== sa ? [sa, ra] : [sa])) { try { await req('PATCH', 'daftar/' + to + '/' + a.key, { u: now }); } catch (e) {} }
    } catch (e) {}
  }
  setInterval(beat, 45000); setTimeout(beat, 6000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(beat, 800); });
  const whoOf = d => ({ name: nameOf(d), kelas: kelasOf(d), role: roleOf(d), school: d.sekolah || '' });
  /* ---------- layar masuk ---------- */
  const css = document.createElement('style');
  css.textContent = '.akun .ak-ask{background:#fff3c4;border:3px solid #e0a23a;border-radius:14px;padding:10px;margin:8px 0;text-align:center}.akun .ak-net{margin-top:8px;font-size:.85rem;opacity:.85;text-align:center}.akun .ak-ok{color:#1c7a34;font-weight:800}.akun .ak-off{color:#9a5a10;font-weight:800}.pp-akdel{border:3px solid #d5442f !important}';
  document.head.appendChild(css);
  function loginScreen(role) {
    const guru = role === 'guru';
    return {
      html: `<div class="ak-latar" aria-hidden="true">${['△','a²','□','b²','◺','c²','★','√'].map((x, i) => `<i style="--i:${i}">${x}</i>`).join('')}</div><div class="wrap narrow"><div class="panel fill pad scrollbox reg akun">
        <h2 class="h-title">Masuk Akun ${guru ? 'Guru' : 'Penjelajah'}</h2>
        ${PP.guide('Isi nama dan sekolah. Huruf besar atau kecil bebas. Pilih karakter dulu, lalu isi nama dan sekolah. Kalau kamu sudah pernah terdaftar, akun lamamu langsung dipakai.')}
        <div class="ak-kunci"><span class="ak-kunci-ic" aria-hidden="true">🔑</span><div><b>Masukkan PIN <em>230297</em></b><b>Kode Guru <em>230297</em></b><small>Berlaku untuk masuk sebagai siswa dan guru</small></div><button type="button" id="akIsi">Isi otomatis</button></div>
        <form id="akForm" autocomplete="off" novalidate>
          <div class="fld ak-av" id="akAv"></div>
          <label class="fld"><span>${guru ? 'Nama guru' : 'Nama lengkap'} <b class="req">*</b></span><input id="akNama" maxlength="40" placeholder="Tulis namamu" required></label>
          ${guru ? '' : '<label class="fld"><span>Kelas <b class="req">*</b></span><input id="akKelas" maxlength="12" placeholder="Contoh: 8A atau VIII A" required></label>'}
          <label class="fld"><span>Nama sekolah <b class="req">*</b></span><input id="akSek" maxlength="60" placeholder="Contoh: SMP Negeri 1 Pekanbaru" required></label>
          <label class="fld"><span>PIN akun (4–8 angka) <small>— kosongkan kalau tidak pakai PIN</small></span><input id="akPin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="Opsional. Akun baru: buat PIN agar datamu terkunci"></label>
          ${window.PPNet && PPNet.configured() ? `<label class="fld"><span>Kode Guru / Ruang Kelas <small>— dari gurumu, kosongkan untuk server umum</small></span><input id="akRoom" maxlength="10" value="${esc(PPNet.room() !== PPNet.defaultRoom() && PPNet.room() || PPNet.fromUrl())}" placeholder="Contoh: 230297" autocapitalize="characters" spellcheck="false"></label>` : ''}
          <p class="err" id="akErr" hidden></p><div class="ak-ask" id="akAsk" hidden></div>
          <div class="row center"><button class="btn green" type="submit" id="akGo">Masuk</button><button class="btn" type="button" data-go="splash">Kembali</button></div>
          <p class="ak-net" id="akNet"></p>
        </form></div></div>`,
      mount(root) {
        const $ = s => root.querySelector(s), err = m => { const e = $('#akErr'); e.textContent = m; e.hidden = !m; };
        $('#akNet').innerHTML = online() ? '<span class="ak-ok">☁ Terhubung ke server. Akunmu tersimpan aman di sana.</span>' : '<span class="ak-off">📴 Server belum aktif. Akun disimpan di perangkat ini.</span>';
        /* pilihan karakter (tombol kartu + layar pilih) */
        let av = guru ? ((PP.AV_GURU && PP.AV_GURU[S.data.avatar]) ? S.data.avatar : PP.GURU_ORDER[0]) : ((PP.AV && PP.AV[S.data.avatar]) ? S.data.avatar : PP.AVORDER[0]);
        if (window.PPCharPick) PPCharPick.mount($('#akAv'), { kind: guru ? 'guru' : 'siswa', value: av, label: guru ? 'Pilih karakter guru' : 'Pilih karakter kamu', onChange: k => { av = k; } });
        else $('#akAv').hidden = true;
        const pasangAv = () => { if (av) { S.data.avatar = av; S.data.avPick = true; S.save(); try { PP.updateHud && PP.updateHud(); } catch (x) { } } };
        const rm0 = $('#akRoom'); $('#akIsi').onclick = () => { $('#akPin').value = '230297'; if (rm0) rm0.value = '230297'; err(''); };
        const rm = $('#akRoom'); if (rm) rm.addEventListener('input', e => { e.target.value = PPNet.normRoom(e.target.value); });
        const pakaiRuang = () => { if (rm) PPNet.setRoom(PPNet.normRoom(rm.value) || PPNet.defaultRoom()); try { window.PPServer && PPServer.join(); } catch (x) { } };   // dipakai setelah masuk / sebelum mendaftar
        const next = () => { const n = PP.ctx.afterProfile; PP.ctx.afterProfile = null; PP.go(n || 'menu'); };
        const enter = async (r, key, sk, who) => {
          const pin = $('#akPin').value.trim(), res = await adopt(r, key, sk, pin);
          if (res === true) { pasangAv(); PP.ui.toast('Selamat datang kembali, ' + PP.nm() + '!'); S.data._akun.l = Date.now(); pakaiRuang(); logEvent('masuk', whoOf(S.data)); rosterPut(true); next(); }
          else if (res === 'pin') {          // PIN kosong & akun berPIN khusus: tetap boleh masuk (data lokal, tidak menimpa server)
            PP.ctx.akunStage = { role, name: who.name, school: who.school, kelas: who.kelas || '', pin: '', av }; pakaiRuang(); PP.go(guru ? 'profil-guru' : 'profil'); setTimeout(() => { const r0 = document.querySelector('input[name=av][value="' + av + '"]'); if (r0) r0.click(); }, 150);
          }
          else if (res === 'salah') { logEvent('pin_salah', who || {}); err('PIN salah, atau data akun dipalsukan. Coba lagi.'); $('#akPin').select(); }
          else err('Data akun rusak. Daftar baru saja.');
        };
        $('#akForm').addEventListener('submit', async e => {
          e.preventDefault(); const nm = $('#akNama').value.trim(), sk0 = $('#akSek').value.trim(), kl = guru ? '' : ($('#akKelas').value.trim());
          if (!nm) { err('Nama belum diisi.'); $('#akNama').focus(); return; } if (!guru && !kl) { err('Kelas belum diisi.'); $('#akKelas').focus(); return; } if (!sk0) { err('Nama sekolah belum diisi.'); $('#akSek').focus(); return; }
          if (rm && rm.value && !PPNet.validRoom(PPNet.normRoom(rm.value))) { err('Kode ruangan harus 3–10 huruf atau angka.'); rm.focus(); return; }
          err(''); $('#akAsk').hidden = true; const go = $('#akGo'); go.disabled = true; go.textContent = 'Memeriksa…';
          let res; try { res = await find(role, nm, sk0, kl); } catch (x) { res = null; }
          go.disabled = false; go.textContent = 'Masuk'; if (!res) { err('Gagal memeriksa akun. Coba lagi.'); return; }
          const pin0 = $('#akPin').value.trim();
          const register = () => { if (pin0 && !validPin(pin0)) { err('PIN harus 4 sampai 8 angka.'); $('#akPin').focus(); return; } PP.ctx.akunStage = { role, name: nm, school: sk0, kelas: kl, pin: pin0, av }; pakaiRuang(); PP.go(guru ? 'profil-guru' : 'profil'); setTimeout(() => { const r0 = document.querySelector('input[name=av][value="' + av + '"]'); if (r0) r0.click(); }, 150); };
          if (res.exact) {
            if (MODE() === 'tolak' && !res.rec.e && !res.local) {        // akun sudah ada & bukan dari perangkat ini → pendaftaran ganda ditolak
              logEvent('ditolak', { name: nm, kelas: kl, role, school: sk0 }); err('Akun dengan nama' + (guru ? '' : ' dan kelas') + ' ini sudah ada, jadi pendaftaran ganda ditolak. Kalau itu akunmu, masuk dari perangkat yang dulu dipakai, atau minta guru menghapus akun lama.'); return;
            }
            return enter(res.rec, res.key, res.sk, { name: nm, kelas: kl, role, school: sk0 });
          }
          if (res.fuzzy) {
            const f = res.fuzzy, a = $('#akAsk'); a.hidden = false;
            a.innerHTML = `<p>Ada akun yang mirip: <b>${esc(f.rec.n)}</b> (${esc(f.rec.s)}). Apakah itu kamu?</p><div class="row center"><button type="button" class="btn green" id="akYes">Ya, itu aku</button><button type="button" class="btn" id="akNo">Bukan, daftar baru</button></div>`;
            $('#akYes').onclick = () => { if (MODE() === 'tolak' && !f.rec.e && !f.local) { logEvent('ditolak', { name: nm, kelas: kl, role, school: sk0 }); err('Akun yang mirip itu sudah ada dan hanya bisa dibuka dari perangkat yang dulu dipakai. Minta guru menghapusnya bila perlu.'); return; } enter(f.rec, f.key, f.sk || res.sk, { name: nm, kelas: kl, role, school: sk0 }); }; $('#akNo').onclick = register; return;
          }
          register();
        });
      }
    };
  }
  function wrapProfile(name, role) {
    const o = PP.screens[name]; if (!o) return;
    PP.screens[name] = function () {
      if (!PP.registered()) {
        const st = PP.ctx.akunStage;
        if (!st || st.role !== role) return loginScreen(role);
        S.data.name = st.name; S.data.sekolah = st.school; if (role === 'guru') S.data.guruNama = st.name; else if (st.kelas) S.data.kelas = st.kelas;       // isi otomatis di formulir pendaftaran
      }
      const r = o.apply(this, arguments), st2 = PP.ctx.akunStage;
      /* Nama, sekolah, (kelas) dan karakter sudah diisi di layar Masuk: jangan diminta lagi. Formulir profil terisi dan dikirim otomatis. */
      if (!PP.registered() && st2 && st2.role === role && st2.av && st2.name && st2.school && (role === 'guru' || st2.kelas) && r && typeof r.mount === 'function') {
        const m0 = r.mount;
        r.mount = function (root) {
          m0.apply(this, arguments);
          try {
            const rad = root.querySelector('input[name=' + (role === 'guru' ? 'avG' : 'av') + '][value="' + st2.av + '"]'), f = root.querySelector(role === 'guru' ? '#pfGForm' : '#pfForm');
            if (!rad || !f) return; rad.checked = true; rad.dispatchEvent(new Event('change', { bubbles: true }));
            f.style.visibility = 'hidden'; const scr = document.body.dataset.screen;
            setTimeout(() => { try { f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); } catch (e) { } }, 40);
            let n = 0; const iv = setInterval(() => { const e = root.querySelector('#pfGErr,#pfErr'); if (document.body.dataset.screen !== scr || ++n > 40) return clearInterval(iv); if (e && !e.hidden) { f.style.visibility = ''; clearInterval(iv); } }, 200);   // kalau ada pesan galat, tampilkan formulirnya
          } catch (e) { }
        };
      }
      return r;
    };
  }
  wrapProfile('profil', 'siswa'); wrapProfile('profil-guru', 'guru');
  { const o = PP.screens.splash; if (o) PP.screens.splash = function () {
    PP.ctx.akunStage = null;
    /* Siapa pun (siswa atau guru) yang sudah masuk lalu kembali ke tampilan awal, WAJIB masuk lagi.
       Bila nama, kelas, dan sekolah yang diisi sama, akun lama dipakai otomatis. */
    try { if (S.data.registered && hasSess()) { try { window.PPServer && PPServer.leave && PPServer.leave(true); } catch (e) {} try { window.PPGuru && PPGuru.setRole && PPGuru.setRole(''); window.PPGuru && PPGuru.logout && PPGuru.logout(); } catch (e) {} try { PP.ctx.isGuru = false; } catch (e) {} logout(); } } catch (e) {}
    return o.apply(this, arguments);
  }; }

  /* ---------- hapus akun ---------- */
  function queueDelete(a) {
    if (!a || !a.key) return; const q = jget(DELQ, []); let room = '', pid = '';
    try { room = window.PPNet && PPNet.room() || ''; pid = window.PPNet && PPNet.id() || ''; } catch (e) {}
    if (!q.some(x => x.key === a.key)) q.push({ key: a.key, sk: a.sk, room, pid, sa: a.sa || '' }); jset(DELQ, q); mirDel(a.key);
  }
  async function removeAccount() {
    const who = whoOf(S.data); try { const a0 = S.data._akun; if (a0) a0.sa = await schAll(S.data.sekolah || ''); } catch (e) {} logEvent('hapus_sendiri', who);
    const a = S.data._akun; if (a && a.key) queueDelete(a); else { try { const d = S.data, role = roleOf(d), key = await accKey(role, nameOf(d), d.sekolah, kelasOf(d)), sk = await schKey(role, d.sekolah); queueDelete({ key, sk }); } catch (e) {} }
    try { window.PPServer && PPServer.leave && PPServer.leave(true); } catch (e) {}
    clearTimeout(pushT); clrSess(); aes = null; lastRec = null; purgeLocal(); try { oreset.call(S); } catch (e) {} purgeLocal(); S.adopt(null);
    try { window.PPNet && PPNet.leave && PPNet.leave(); } catch (e) {}
    try { PP.ctx.isGuru = false; window.PPGuru && PPGuru.setRole && PPGuru.setRole(''); window.PPGuru && PPGuru.logout && PPGuru.logout(); } catch (e) {}
    await flushDel(); PP.go('splash'); PP.ui.toast(isPendingAny() ? 'Akun dihapus di perangkat. Penghapusan di server menunggu koneksi.' : 'Akunmu sudah dihapus dari perangkat dan server.');
  }
  const isPendingAny = () => jget(DELQ, []).length > 0;
  S.reset = function () { const a = S.data._akun; if (a && a.key) { queueDelete(a); clrSess(); setTimeout(flushDel, 0); } return oreset.apply(this, arguments); };
  function injectPin(root) {
    const wrap = root.querySelector('.pgt-wrap') || root.querySelector('.panel'); if (!wrap || !S.data.registered || !S.data._akun || root.querySelector('#akPinBox')) return;
    const has = !!aes, box = document.createElement('div'); box.className = 'pgt-box'; box.id = 'akPinBox';
    box.innerHTML = '<h3 class="pgt-sec">🔐 PIN Akun</h3><p class="small">' + (has ? 'Akunmu <b>terkunci PIN</b>: datanya terenkripsi di server, tidak bisa dibaca atau dipalsukan orang lain.' : 'Belum ada PIN. Dengan PIN, datamu dienkripsi dan tidak bisa dibuka atau dipalsukan orang yang hanya tahu nama dan sekolahmu.') + '</p><div class="row"><button class="btn green" id="akPinSet" type="button">' + (has ? 'Ganti PIN' : 'Buat PIN') + '</button>' + (has ? '<button class="btn" id="akPinOff" type="button">Hapus PIN</button>' : '') + '</div>';
    const first = wrap.querySelector('#akDelBox'); first ? wrap.insertBefore(box, first) : wrap.appendChild(box);
    box.querySelector('#akPinSet').onclick = () => {
      PP.ui.modal('<h3 class="h-title">' + (has ? 'Ganti PIN' : 'Buat PIN') + '</h3><p class="modal-text">PIN 4 sampai 8 angka. <b>Jangan sampai lupa</b>: PIN yang hilang tidak bisa dipulihkan.</p><label class="fld"><span>PIN baru</span><input id="akP1" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label><label class="fld"><span>Ulangi PIN</span><input id="akP2" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label><p class="err" id="akPe" hidden></p><div class="row end"><button class="btn" data-close>Batal</button><button class="btn green" id="akPok">Simpan PIN</button></div>');
      PP.$('#akPok').onclick = async () => { const p1 = PP.$('#akP1').value.trim(), p2 = PP.$('#akP2').value.trim(), e = PP.$('#akPe'); if (!validPin(p1)) { e.textContent = 'PIN harus 4 sampai 8 angka.'; e.hidden = false; return; } if (p1 !== p2) { e.textContent = 'Kedua PIN tidak sama.'; e.hidden = false; return; }
        try { aes = await newAes(p1, S.data._akun.key); S.data._akun.pin = 1; osave.call(S); await push(true); PP.ui.close(); PP.ui.toast('PIN tersimpan. Datamu sekarang terenkripsi.'); PP.go('pengaturan'); } catch (x) { e.textContent = 'Gagal membuat PIN di perangkat ini.'; e.hidden = false; } };
    };
    const off = box.querySelector('#akPinOff'); if (off) off.onclick = () => PP.ui.confirm('Hapus PIN? Data akunmu tidak lagi terenkripsi dan bisa dibuka oleh siapa pun yang tahu nama dan sekolahmu.', 'Ya, hapus PIN', async () => { aes = null; S.data._akun.pin = 0; osave.call(S); await push(true); PP.ui.toast('PIN dihapus.'); PP.go('pengaturan'); });
  }
  function injectDelete(root) {
    const wrap = root.querySelector('.pgt-wrap') || root.querySelector('.panel'); if (!wrap || !S.data.registered || root.querySelector('#akDelBox')) return;
    const box = document.createElement('div'); box.className = 'pgt-box pp-akdel'; box.id = 'akDelBox';
    box.innerHTML = '<h3 class="pgt-sec">🗑️ Hapus Akun Saya</h3><p class="small">Menghapus karakter, progres, nilai, dan koinmu dari perangkat ini <b>dan dari server</b>. Tidak bisa dikembalikan.</p><button class="btn red" id="akDel" type="button">Hapus Akun Saya</button>';
    wrap.appendChild(box);
    box.querySelector('#akDel').onclick = () => {
      PP.ui.modal('<h3 class="h-title">Hapus akun?</h3><p class="modal-text">Semua datamu akan dihapus permanen dari perangkat dan server. Ketik <b>HAPUS</b> untuk melanjutkan.</p><label class="fld"><span>Ketik HAPUS</span><input id="akTxt" autocomplete="off"></label><div class="row end"><button class="btn" data-close>Batal</button><button class="btn red" id="akOk" disabled>Hapus Akun</button></div>');
      const t = PP.$('#akTxt'), ok = PP.$('#akOk'); t.addEventListener('input', () => { ok.disabled = t.value.trim().toUpperCase() !== 'HAPUS'; });
      ok.onclick = () => { PP.ui.close(); removeAccount(); };
    };
  }
  { const o = PP.screens.pengaturan; if (o) PP.screens.pengaturan = function () { const r = o.apply(this, arguments); if (r && typeof r === 'object') { const om = r.mount; r.mount = function (root) { if (om) om.apply(this, arguments); try { injectDelete(root); injectPin(root); } catch (e) {} }; } return r; }; }

  /* ---------- keluar / tutup aplikasi → wajib masuk lagi ---------- */
  function logout() { flushSync(); clrSess(); purgeLocal(); S.adopt(null); aes = null; lastRec = null; }
  document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#exitYes')) logout(); }, true);
  window.addEventListener('pagehide', () => { flushSync(); clrSess(); purgeLocal(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(pushT); if (canSync()) push(true); } });
  PP.akun = { find, logout, removeAccount, normName, normSchool, normKelas, key: accKey, req, schAll, schKey, roomKey, online, url, logEvent };
  if (online()) setTimeout(() => { flushDel(); flushLogs(); }, 1500);
})();
