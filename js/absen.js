/* Absen Kehadiran: (1) absen manual ONLINE per kelas SMP (hanya guru yang mengubah, siswa membaca), (2) tautan ke absen milik guru.
   Data online: rooms/{KODE}/absen/roster/{kelas}/{id} = {n, o}; rooms/{KODE}/absen/rec/{tanggal}/{kelas}/{id} = 'H'|'I'|'S'|'A'.
   Cadangan lokal: localStorage 'pp_absen_v1'. */
(function () {
  'use strict';
  const KEY = 'pp_absen_v1', ST = { H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  /* Tautan absen BAWAAN (permanen, tertanam di kode): dipakai otomatis oleh semua perangkat.
     Guru lain cukup menempel tautannya sendiri lalu Simpan; tautan itu hanya berlaku di perangkatnya. */
  const DEFAULT_LINK = 'https://script.google.com/macros/s/AKfycbxr2wZCcCBtZi5X40w2yT5Q9Q9GCQ_sxIc7nNkSDUFvFWggqR-tCzSrdVUmCSq_kfpH/exec';
  let D = { tab: 'manual', link: '', kelas: '', siswa: [], rekam: {} };
  const KELAS = []; [7, 8, 9].forEach(g => 'ABCDEFGHIJ'.split('').forEach(r => KELAS.push(g + r)));
  const kelasLabel = k => k ? 'Kelas ' + k.slice(0, 1) + ' ' + k.slice(1) : 'Pilih kelas';
  try { Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { PP.ui.toast('Penyimpanan penuh atau diblokir.'); } };
  const eff = () => D.link || DEFAULT_LINK, isDef = () => !D.link || D.link === DEFAULT_LINK;
  const uid = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const okUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch (e) { return false; } };
  D.kelas = String(D.kelas || '').replace(/\s+/g, '').toUpperCase(); if (KELAS.indexOf(D.kelas) < 0) D.kelas = '';
  const A = window.PPAbsen = {
    KELAS, kelasLabel,
    data: () => D,
    summary(date) { const r = D.rekam[date || today()] || {}, c = { H: 0, I: 0, S: 0, A: 0, kosong: 0 }; D.siswa.forEach(s => { const v = r[s.id]; if (v && c[v] !== undefined) c[v]++; else c.kosong++; }); c.total = D.siswa.length; return c; },
    takenToday: () => { const s = A.summary(); return s.total > 0 && s.kosong === 0; }
  };

  const C = () => window.PPCloud, GR = () => !!(window.PPGuru && PPGuru.isGuru());
  const pRos = k => 'absen/roster/' + k, pRec = (d, k) => 'absen/rec/' + d + '/' + k;
  const rosterArr = o => Object.keys(o || {}).filter(id => o[id] && typeof o[id].n === 'string').map(id => ({ id, nama: o[id].n, o: +o[id].o || 0 })).sort((a, b) => a.o - b.o || a.nama.localeCompare(b.nama));
  /* ambil seluruh data kelas dari server (untuk CSV / rekap tanggal) */
  A.loadAll = async function (k) { const t = await C().get('absen/rec'); const out = {}; if (t) Object.keys(t).forEach(d => { if (t[d] && t[d][k]) out[d] = t[d][k]; }); return out; };

  PP.screens.absen = function () {
    let date = today(), stops = [], unG = null, unC = null, editing = false, view = 'hub', face = null, faceRefresh = null;
    return {
      html: '<div class="wrap narrowish"><div class="panel fill pad ab" id="abRoot"></div></div>',
      unmount() { stops.forEach(f => { try { f(); } catch (e) { } }); stops = []; unG && unG(); unC && unC(); if (face) { try { face.destroy(); } catch (e) { } face = null; } faceRefresh = null; },
      mount(root) {
        const box = PP.$('#abRoot', root);
        const T = { manual: 'Absen Manual', link: 'Absen Tautan', face: 'Absen Face Scan' };
        const IC = { manual: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="abgM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb02e"/></linearGradient></defs><rect x="11" y="9" width="42" height="50" rx="8" fill="url(#abgM)" stroke="#5a3513" stroke-width="3"/><rect x="21" y="4" width="22" height="11" rx="4" fill="#8a5a2b" stroke="#5a3513" stroke-width="3"/><rect x="17" y="19" width="30" height="35" rx="4" fill="#fffdf3"/><path d="M21 28l3 3 5-6M21 41l3 3 5-6" fill="none" stroke="#2f9e44" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 28h9M34 41h9" stroke="#8a6a3a" stroke-width="3.2" stroke-linecap="round"/></svg>`, link: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="abgL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#5aa9ff"/></linearGradient></defs><circle cx="32" cy="32" r="25" fill="url(#abgL)" stroke="#16397a" stroke-width="3"/><ellipse cx="32" cy="32" rx="11" ry="25" fill="none" stroke="#16397a" stroke-width="2.4" opacity=".55"/><path d="M8 32h48M12 19h40M12 45h40" stroke="#16397a" stroke-width="2.2" opacity=".45" fill="none"/><g transform="rotate(-40 32 32)" fill="none" stroke-linecap="round"><rect x="12" y="25" width="23" height="14" rx="7" stroke="#16397a" stroke-width="9"/><rect x="29" y="25" width="23" height="14" rx="7" stroke="#16397a" stroke-width="9"/><rect x="12" y="25" width="23" height="14" rx="7" stroke="#ffd23f" stroke-width="5"/><rect x="29" y="25" width="23" height="14" rx="7" stroke="#fff" stroke-width="5" opacity=".95"/></g></svg>`, face: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="abgF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9c9"/><stop offset="1" stop-color="#f7c28a"/></linearGradient></defs><path d="M6 20V10a4 4 0 0 1 4-4h10M44 6h10a4 4 0 0 1 4 4v10M58 44v10a4 4 0 0 1-4 4H44M20 58H10a4 4 0 0 1-4-4V44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><ellipse cx="32" cy="32" rx="14" ry="17" fill="url(#abgF)" stroke="#4a2a12" stroke-width="3"/><path d="M18 28c0-10 7-15 14-15s14 5 14 15c-5-2-9-6-12-9-3 4-9 8-16 9z" fill="#3b2314" stroke="#4a2a12" stroke-width="2"/><circle cx="26" cy="32" r="2.2" fill="#4a2a12"/><circle cx="38" cy="32" r="2.2" fill="#4a2a12"/><path d="M26 41q6 5 12 0" fill="none" stroke="#4a2a12" stroke-width="2.6" stroke-linecap="round"/><rect class="abx-line" x="8" y="31" width="48" height="3.6" rx="1.8" fill="#38f58a" opacity=".95"/></svg>` };
        const hub = () => `<p class="small abx-lead">Pilih cara mengabsen. Semua cara tersambung ke data kehadiran yang sama.</p>
          <div class="abx-hub">
            <button class="abx-card abx-man" data-view="manual"><span class="abx-ic">${IC.manual}</span><span class="abx-t">Absen Manual</span><span class="abx-d">Centang Hadir, Izin, Sakit, atau Alpa untuk tiap siswa.</span></button>
            <button class="abx-card abx-lnk" data-view="link"><span class="abx-ic">${IC.link}</span><span class="abx-t">Absen Tautan</span><span class="abx-d">Buka absen milik Anda (Google Form, Spreadsheet, Apps Script).</span></button>
            <button class="abx-card abx-face" data-view="face"><span class="abx-badge">${GR() ? 'BARU' : '🔒 Guru'}</span><span class="abx-ic">${IC.face}</span><span class="abx-t">Absen Face Scan</span><span class="abx-d">Pindai wajah lewat kamera, kehadiran terisi otomatis.</span></button>
          </div>`;
        const faceTab = () => `<div class="ab-bar"><label class="ab-f">Tanggal <input type="date" id="abDate" value="${date}"></label>${kelasSel()}</div><div id="fcRoot" class="fc-root"></div>`;
        const mountFace = () => {
          const host = PP.$('#fcRoot', box); if (!host) return;
          if (!window.PPAbsenFace) { host.innerHTML = '<p class="small">Modul Face Scan belum termuat. Muat ulang halaman.</p>'; return; }
          const saved = ok => { if (!ok) PP.ui.toast('Belum tersimpan di server. Coba lagi.'); };
          face = PPAbsenFace.mount(host, {
            guru: GR, kelas: () => D.kelas, room: () => C().room(), date: () => date, siswa: () => D.siswa, rec: () => D.rekam[date] || {},
            mark: (id, v) => { const r = D.rekam[date] = D.rekam[date] || {}; if (v) r[id] = v; else delete r[id]; save(); C().put(pRec(date, D.kelas) + '/' + id, v).then(saved); },
            markMany: obj => { const r = D.rekam[date] = D.rekam[date] || {}; Object.assign(r, obj); save(); C().patch(pRec(date, D.kelas), obj).then(saved); },
            toast: m => PP.ui.toast(m), confirm: (m, ok, cb) => PP.ui.confirm(m, ok, cb)
          });
          faceRefresh = face.refresh;
        };
        const draw = () => {
          const mode = view;
          if (face) { try { face.destroy(); } catch (e) { } face = null; } faceRefresh = null;
          box.innerHTML = `<div class="ab-head"><span class="ab-ic">${PP.ICONS.absen}</span><div><h2 class="h-title" style="margin:0">Absen Kehadiran</h2><p class="small" style="margin:0">Jenjang SMP · data online, bisa dibaca semua teman.</p></div></div>
            <div class="gr-bar" id="abGr"></div>` +
            (mode === 'hub' ? hub() : `<div class="abx-nav"><button class="btn sm" data-view="hub">‹ Menu Absen</button><b class="abx-cur"><span class="abx-mini">${IC[mode]}</span>${T[mode]}</b></div>
            <div class="ab-body">${mode === 'manual' ? manual() : mode === 'link' ? linkTab() : faceTab()}</div>`);
          unG && unG(); unG = PPGuru.bar(PP.$('#abGr', box));
          wire(); if (mode === 'manual' || mode === 'face') startWatch();
          if (mode === 'face') mountFace();
        };
        const kelasSel = () => `<label class="ab-f">Kelas SMP <select id="abKelas" aria-label="Pilih kelas SMP"><option value="">— pilih kelas —</option>${[7, 8, 9].map(g => `<optgroup label="Kelas ${g}">${KELAS.filter(k => k[0] == g).map(k => `<option value="${k}" ${k === D.kelas ? 'selected' : ''}>${kelasLabel(k)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
        const manual = () => `<div class="ab-bar"><label class="ab-f">Tanggal <input type="date" id="abDate" value="${date}"></label>${kelasSel()}<span id="abTools" class="ab-tools"></span></div>
            <div class="ab-sum" id="abSum"></div>
            <div class="ab-list scrollbox" id="abList"></div>
            <div id="abAddBox"></div>
            <p class="small ab-note" id="abMode"></p>
            <div class="row end"><button class="btn sm" id="abCsv">Unduh CSV</button><button class="btn sm" id="abHist">Rekap Tanggal</button></div>`;
        const me = () => String(PP.nm ? PP.nm() : '').trim().toLowerCase();
        const drawList = () => {
          if (faceRefresh) faceRefresh();
          const L = PP.$('#abList', box); if (!L) return; const guru = GR();
          const r = D.rekam[date] || {}, sm = A.summary(date), m = me();
          const S = PP.$('#abSum', box); if (S) S.innerHTML = `<span class="pill ok">Hadir ${sm.H}</span><span class="pill">Izin ${sm.I}</span><span class="pill">Sakit ${sm.S}</span><span class="pill no">Alpa ${sm.A}</span><span class="pill">Belum ${sm.kosong}</span>`;
          if (!D.kelas) { L.innerHTML = '<p class="small" style="text-align:center">Pilih kelas SMP dulu untuk melihat daftar hadir.</p>'; }
          else L.innerHTML = D.siswa.length ? D.siswa.map((s, i) => `<div class="ab-row ${m && s.nama.trim().toLowerCase() === m ? 'me' : ''}" data-id="${s.id}"><span class="ab-n">${i + 1}</span><span class="ab-name" ${guru ? `title="Ketuk untuk mengubah nama" data-edit="${s.id}"` : ''}>${esc(s.nama)}${m && s.nama.trim().toLowerCase() === m ? ' <em class="ab-you">kamu</em>' : ''}</span>
              ${guru ? `<span class="ab-st">${Object.keys(ST).map(k => `<button class="ab-b ab-${k} ${r[s.id] === k ? 'on' : ''}" data-set="${k}" aria-label="${ST[k]}" aria-pressed="${r[s.id] === k}">${k}</button>`).join('')}</span><button class="ab-x" data-del="${s.id}" aria-label="Hapus ${esc(s.nama)}">×</button>`
              : `<span class="ab-ro ab-${r[s.id] || 'N'}">${r[s.id] ? ST[r[s.id]] : 'Belum'}</span>`}</div>`).join('') : `<p class="small" style="text-align:center">${guru ? 'Belum ada siswa. Tambahkan nama di bawah.' : 'Guru belum mengisi daftar siswa kelas ini.'}</p>`;
          L.classList.toggle('ro', !guru);
        };
        const drawTools = () => {
          const t = PP.$('#abTools', box), a = PP.$('#abAddBox', box), md = PP.$('#abMode', box); if (!t) return; const guru = GR();
          t.innerHTML = guru && D.kelas ? '<button class="btn sm green" id="abAllH">Semua Hadir</button><button class="btn sm" id="abImp">Impor dari pemain</button>' : '';
          a.innerHTML = guru && D.kelas ? '<form class="ab-add" id="abAdd"><input id="abName" maxlength="40" placeholder="Nama siswa (boleh banyak, pisahkan baris/koma)" aria-label="Nama siswa"><button class="btn sm blue" type="submit">Tambah</button></form>' : '';
          md.textContent = (C().online() ? 'Terhubung ke server ruangan ' + C().room() + '. ' : 'Mode lokal: Firebase belum diisi, data hanya ada di perangkat ini. ') + (guru ? 'Kamu bisa mengubah absen.' : 'Mode siswa: hanya guru yang bisa mengubah absen.');
        };
        const startWatch = () => {
          stops.forEach(f => { try { f(); } catch (e) { } }); stops = []; drawList(); drawTools();
          if (!D.kelas) return; const k = D.kelas, d = date;
          stops.push(C().watch(pRos(k), v => { if (D.kelas !== k) return; D.siswa = rosterArr(v); save(); if (!editing) drawList(); }, 4000));
          stops.push(C().watch(pRec(d, k), v => { if (D.kelas !== k || date !== d) return; D.rekam[d] = v && typeof v === 'object' ? v : {}; save(); if (!editing) drawList(); }, 3000));
        };
        const linkTab = () => `<p class="small" style="margin:0">Absen online siap dipakai. Guru lain yang punya absen sendiri (Google Form, Spreadsheet, Apps Script) cukup <b>tempel tautannya</b> lalu simpan.</p>
          <p class="ab-src ${isDef() ? 'def' : 'own'}">${isDef() ? '✅ Memakai tautan absen bawaan aplikasi' : '🔗 Memakai tautan milik Anda (tersimpan di perangkat ini)'}</p>
          <label class="ab-f col">Tautan absen saya<input id="abLink" type="url" inputmode="url" placeholder="https://..." value="${esc(eff())}" autocomplete="off" spellcheck="false"></label>
          <div class="row"><button class="btn green" id="abSaveLink">Simpan Tautan</button>${isDef() ? '' : '<button class="btn" id="abDelLink">Kembali ke tautan bawaan</button>'}</div>
          <div class="row center"><a class="btn gold xl" id="abOpen" href="${esc(eff())}" target="_blank" rel="noopener noreferrer">Buka Absen Saya</a></div>
          <div class="row center"><button class="btn sm blue" id="abEmbed">Tampilkan di sini</button></div><div id="abFrame"></div>
          <p class="small ab-note">Tautan milik Anda tersimpan di perangkat ini saja. Jika halaman absen tidak tampil di dalam game, gunakan tombol Buka Absen Saya.</p>`;
        const guruOnly = f => (...a) => { if (!GR()) return PPGuru.login(ok => ok && f(...a), 'mengabsen atau mengubah data siswa'); f(...a); };
        const dl = (name, text) => { const blob = new Blob(['﻿' + text], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
        const wire = () => {
          PP.$$('[data-view]', box).forEach(b => b.onclick = () => { const v = b.dataset.view, go = () => { view = v; stops.forEach(f => f()); stops = []; draw(); }; if (v === 'face' && !GR()) return PPGuru.login(ok => ok && go(), 'memakai Absen Face Scan'); go(); });
          box.onclick = null; box.onsubmit = null;
          const g = id => PP.$(id, box);
          if (view === 'manual' || view === 'face') {
            g('#abDate').onchange = e => { date = e.target.value || today(); startWatch(); };
            g('#abKelas').onchange = e => { D.kelas = e.target.value; D.siswa = []; D.rekam = {}; save(); startWatch(); };
          }
          if (view === 'manual') {
            box.onclick = e => {
              const t = e.target.closest('button, [data-edit]'); if (!t || !box.contains(t)) return;
              if (t.dataset.set) { const id = t.closest('.ab-row').dataset.id; if (!GR()) return; const r = D.rekam[date] = D.rekam[date] || {}, v = r[id] === t.dataset.set ? null : t.dataset.set; if (v) r[id] = v; else delete r[id]; save(); drawList(); C().put(pRec(date, D.kelas) + '/' + id, v).then(ok => { if (!ok) PP.ui.toast('Belum tersimpan di server. Coba lagi.'); }); }
              else if (t.id === 'abAllH') { if (!D.siswa.length) return PP.ui.toast('Tambahkan siswa dulu.'); const r = D.rekam[date] = {}; D.siswa.forEach(s => { r[s.id] = 'H'; }); save(); drawList(); C().put(pRec(date, D.kelas), r); }
              else if (t.dataset.del) { const s = D.siswa.find(x => x.id === t.dataset.del); if (!s || !GR()) return; PP.ui.confirm('Hapus ' + esc(s.nama) + ' dari daftar kelas? Catatan kehadirannya ikut dihapus.', 'Ya, hapus', async () => { D.siswa = D.siswa.filter(x => x.id !== s.id); Object.keys(D.rekam).forEach(d => { if (D.rekam[d]) delete D.rekam[d][s.id]; }); save(); drawList(); await C().del(pRos(D.kelas) + '/' + s.id); const all = await A.loadAll(D.kelas); Object.keys(all).forEach(d => { if (all[d][s.id]) C().del(pRec(d, D.kelas) + '/' + s.id); }); }); }
              else if (t.dataset.edit) { const s = D.siswa.find(x => x.id === t.dataset.edit); if (!s || !GR()) return; editing = true; PP.ui.modal(`<h3>Ubah nama</h3><input id="abEd" class="ab-inp" maxlength="40" value="${esc(s.nama)}"><div class="row end"><button class="btn" data-close>Batal</button><button class="btn green" id="abEdOk">Simpan</button></div>`); PP.$('#abEd').focus(); const fin = () => { editing = false; drawList(); }; PP.$('#abEdOk').onclick = async () => { const v = PP.$('#abEd').value.trim().slice(0, 40); if (v) { s.nama = v; save(); await C().patch(pRos(D.kelas) + '/' + s.id, { n: v }); } PP.ui.close(); fin(); }; setTimeout(() => { const m = PP.$('#modal'); if (m) m.addEventListener('click', () => setTimeout(() => { editing = false; }, 50), { once: true }); }, 0); }
              else if (t.id === 'abImp') { if (!GR()) return; (async () => {
                const nk = v => String(v || '').toLowerCase().replace(/kelas/g, '').replace(/viii/g, '8').replace(/vii/g, '7').replace(/ix/g, '9').replace(/[^a-z0-9]/g, '').toUpperCase();
                const every = [], cnt = { p: 0, r: 0, d: 0, x: 0 }, jn = x => (/^[789]/.test(x.nk) ? x.nk[0] : '');
                let fail = 0, extra = '';
                const take = (n, k, s) => { n = String(n || '').trim(); if (!n) return; every.push({ n, k: String(k || '').trim() }); cnt[s]++; };
                const room = (window.PPNet && PPNet.room && PPNet.room()) || '-';
                try { const rows = await PPNet.board(); (rows || []).forEach(p => { if (!p.isMe) take(p.name, p.kelas, 'p'); }); } catch (e) { fail++; }
                try { const o = await C().get('rapor'); if (o && typeof o === 'object') Object.values(o).forEach(r => r && take(r.n, r.k, 'r')); } catch (e) { fail++; }
                let schoolTried = '';
                const readSchool = async name => { try { if (PP.akun && PP.akun.req && PP.akun.schAll && String(name || '').trim()) { const sa = await PP.akun.schAll(name), o = await PP.akun.req('GET', 'daftar/' + sa); schoolTried = name; if (o && typeof o === 'object') Object.values(o).forEach(r => r && r.r !== 'guru' && take(r.n, r.k, 'd')); } } catch (e) { fail++; } };
                await readSchool(PPStore.data.sekolah);
                const readRoom = async code => { try { const cfg = window.PP_FIREBASE || {}, base = String(cfg.databaseURL || '').trim().replace(/\/+$/, '') + '/' + encodeURIComponent(cfg.root || 'pythagoras') + '/rooms/' + code; for (const sub of ['players', 'rapor']) { const r = await fetch(base + '/' + sub + '.json'); if (!r.ok) throw new Error('HTTP ' + r.status); const o = await r.json(); if (o && typeof o === 'object') Object.values(o).forEach(x => x && (sub === 'players' ? take(x.name, x.kelas, 'x') : take(x.n, x.k, 'x'))); } } catch (e) { fail++; } };
                const show = () => {
                  const have = new Set(D.siswa.map(s => s.nama.trim().toLowerCase())), seen = new Set(), rest = [];
                  every.forEach(x => { const k = x.n.toLowerCase(); if (have.has(k) || seen.has(k)) return; seen.add(k); rest.push({ n: x.n, k: x.k, nk: nk(x.k) }); });
                  rest.sort((a, b) => (b.nk === D.kelas) - (a.nk === D.kelas) || String(a.nk).localeCompare(String(b.nk)) || a.n.localeCompare(b.n));
                  const match = rest.filter(x => x.nk === D.kelas).length;
                  PP.ui.modal(`<h3>Tarik siswa ke kelas ${esc(D.kelas)}</h3>
                    <p style="font-size:12.5px;margin:2px 0 8px;opacity:.85">Ruang Anda: <b>${esc(room)}</b> · pemain ${cnt.p} · rapor ${cnt.r} · akun sekolah${schoolTried ? ' “' + esc(schoolTried) + '”' : ''} ${cnt.d}${cnt.x ? ' · ruang lain ' + cnt.x : ''}${fail ? ' · ' + fail + ' sumber gagal dibuka' : ''}</p>
                    <div class="row" style="gap:6px;margin-bottom:8px"><input id="abRmQ" class="ab-inp" maxlength="60" placeholder="Cari di ruang lain (kode) atau nama sekolah siswa" style="flex:1;min-width:0"><button class="btn sm" id="abRmGo">Cari</button></div>
                    ${rest.length ? `<p style="font-size:13px;margin:4px 0 8px">${rest.length} siswa terbaca (${match} cocok kelas ${esc(D.kelas)}, sudah dicentang). Kelas boleh berbeda: centang siapa saja yang mau dimasukkan.</p><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:6px"><button class="btn sm abJf" data-j="">Semua</button><button class="btn sm abJf" data-j="7">Kelas 7</button><button class="btn sm abJf" data-j="8">Kelas 8</button><button class="btn sm abJf" data-j="9">Kelas 9</button></div><div class="scrollbox" style="max-height:34vh">${rest.slice(0, 200).map((x, i) => `<label class="abPl" data-j="${jn(x)}" style="display:flex;gap:8px;padding:5px 0"><input type="checkbox" class="abPk" value="${i}"${x.nk === D.kelas ? ' checked' : ''}> <span>${esc(x.n)} <small style="opacity:.6">· ${esc(x.k || 'tanpa kelas')}</small></span></label>`).join('')}</div>` : `<p style="font-size:13px;margin:6px 0">${every.length ? 'Semua siswa yang terbaca sudah ada di daftar.' : 'Belum ada siswa terbaca. Penyebab paling umum: kode ruang siswa berbeda dari ruang Anda (siswa yang mengosongkan kode masuk ke ruang UMUM), atau nama sekolah yang diisi siswa berbeda. Coba cari di ruang atau sekolah lain di atas.'}</p>`}
                    <div class="row end"><button class="btn" data-close>Tutup</button>${rest.length ? '<button class="btn green" id="abPkOk">Masukkan</button>' : ''}</div>`);
                  document.querySelectorAll('.abJf').forEach(b => b.onclick = () => { const j = b.dataset.j; document.querySelectorAll('.abPl').forEach(l => { l.style.display = !j || l.dataset.j === j ? 'flex' : 'none'; }); });
                  const go = PP.$('#abRmGo'); if (go) go.onclick = async () => {
                    const q = PP.$('#abRmQ').value.trim(); if (!q) return; go.disabled = true; go.textContent = '...';
                    const code = q.toUpperCase().replace(/[^A-Z0-9]/g, '');
                    if (/^[A-Z0-9]{3,10}$/.test(code) && !/\s/.test(q)) await readRoom(code); else await readSchool(q);
                    const cl = document.querySelector('[data-close]'); if (cl) cl.click(); setTimeout(show, 80);
                  };
                  const ok = PP.$('#abPkOk'); if (ok) ok.onclick = async () => {
                    let pick = [...document.querySelectorAll('.abPk:checked')].map(c => rest[+c.value].n); if (!pick.length) return PP.ui.toast('Centang minimal satu siswa.');
                    if (D.siswa.length + pick.length > 60) pick = pick.slice(0, Math.max(0, 60 - D.siswa.length));
                    const o2 = Date.now(), ob = {}; pick.forEach((n, j) => { const id = uid(); ob[id] = { n: n.slice(0, 40), o: o2 + j }; D.siswa.push({ id, nama: ob[id].n, o: o2 + j }); });
                    save(); drawList(); const cl = document.querySelector('[data-close]'); if (cl) cl.click(); await C().patch(pRos(D.kelas), ob); PP.ui.toast(pick.length + ' siswa dimasukkan.');
                  };
                };
                show();
              })(); }
              else if (t.id === 'abCsv') { if (!D.kelas) return PP.ui.toast('Pilih kelas dulu.'); A.loadAll(D.kelas).then(all => { const dates = Object.keys(all).sort(), q = v => '"' + String(v).replace(/"/g, '""') + '"'; const head = ['No', 'Nama'].concat(dates, ['Hadir', 'Izin', 'Sakit', 'Alpa']); const rows = D.siswa.map((s, i) => { const v = dates.map(d => all[d][s.id] || ''); return [i + 1, s.nama].concat(v, ['H', 'I', 'S', 'A'].map(c => v.filter(x => x === c).length)).map(q).join(','); }); dl('absen_' + D.kelas + '.csv', head.map(q).join(',') + '\n' + rows.join('\n')); }); }
              else if (t.id === 'abHist') { if (!D.kelas) return PP.ui.toast('Pilih kelas dulu.'); A.loadAll(D.kelas).then(all => { const ds = Object.keys(all).sort().reverse(); PP.ui.modal(`<h3>Rekap per tanggal · ${esc(kelasLabel(D.kelas))}</h3><div class="scrollbox" style="max-height:50vh">${ds.length ? ds.map(d => { const c = { H: 0, I: 0, S: 0, A: 0 }; Object.values(all[d]).forEach(v => { if (c[v] !== undefined) c[v]++; }); return `<button class="btn sm ab-hd" data-d="${d}">${d} · H${c.H} I${c.I} S${c.S} A${c.A}</button>`; }).join('') : '<p>Belum ada rekap.</p>'}</div><div class="row end"><button class="btn" data-close>Tutup</button></div>`); PP.$$('.ab-hd').forEach(b => b.onclick = () => { date = b.dataset.d; PP.ui.close(); draw(); }); }); }
            };
            box.onsubmit = e => { if (e.target.id !== 'abAdd') return; e.preventDefault(); if (!GR()) return; const names = g('#abName').value.split(/[\n,;]+/).map(x => x.trim().slice(0, 40)).filter(Boolean); if (!names.length) return; if (D.siswa.length + names.length > 60) return PP.ui.toast('Satu kelas maksimal 60 siswa.'); const o = Date.now(), obj = {}; names.forEach((n, i) => { const id = uid(); obj[id] = { n, o: o + i }; D.siswa.push({ id, nama: n, o: o + i }); }); save(); drawList(); g('#abName').value = ''; C().patch(pRos(D.kelas), obj).then(ok => { if (!ok) PP.ui.toast('Belum tersimpan di server.'); }); };
          } else if (view === 'link') {
            g('#abSaveLink').onclick = () => { const v = g('#abLink').value.trim(); if (!okUrl(v)) return PP.ui.toast('Tautan harus diawali https://'); D.link = v === DEFAULT_LINK ? '' : v; save(); PP.ui.toast(D.link ? 'Tautan Anda disimpan.' : 'Memakai tautan bawaan.'); draw(); };
            if (g('#abDelLink')) g('#abDelLink').onclick = () => PP.ui.confirm('Kembali memakai tautan absen bawaan aplikasi? Tautan milik Anda akan dihapus dari perangkat ini.', 'Ya, kembali', () => { D.link = ''; save(); PP.ui.toast('Memakai tautan bawaan.'); draw(); });
            if (g('#abEmbed')) g('#abEmbed').onclick = () => { const f = document.createElement('iframe'); f.className = 'ab-frame'; f.src = eff(); f.title = 'Absen saya'; f.referrerPolicy = 'no-referrer'; f.setAttribute('sandbox', 'allow-scripts allow-forms allow-same-origin allow-popups'); g('#abFrame').replaceChildren(f); }; if (g('#abEmbed')) { g('#abEmbed').parentNode.hidden = true; g('#abEmbed').onclick(); }
          }
        };
        unC = PPGuru.onChange(() => { if (view === 'manual') { drawList(); drawTools(); } else if (view === 'face' && !GR()) { view = 'hub'; stops.forEach(f => f()); stops = []; draw(); } else if (view === 'hub') draw(); });
        draw();
        try { window.PPPend && PPPend.absenBar(root); } catch (e) { }
      }
    };
  };
})();
