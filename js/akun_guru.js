/* =========================================================
   DATA AKUN (khusus guru) — siapa saja yang pernah mencoba masuk, kapan (detik), dan pembersihan data
   agar database Firebase tidak penuh. Semua perubahan langsung ke Firebase.
   Butuh akun.js. Pasang SETELAH akun.js. Kartu "Data Akun" muncul di Menu Utama untuk guru.
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.akun) return;
  const A = PP.akun, S = PPStore, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const EV = { masuk: ['Masuk', '#1c9a45'], daftar: ['Daftar baru', '#2f7fd6'], ditolak: ['Ditolak: akun sudah ada', '#d8603a'], pin_salah: ['PIN salah', '#c0392b'], hapus_sendiri: ['Hapus akun (sendiri)', '#7a4a9a'], dihapus_guru: ['Dihapus guru', '#7a4a9a'] };
  const fmt = t => { try { return new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { return String(t); } };
  const css = document.createElement('style');
  css.textContent = '.ag{font-size:.92rem}.ag-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.ag-tabs button{flex:1;min-width:92px}.ag-tabs .on{outline:3px solid #ffd34d}.ag-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:8px 0}.ag-c{background:#fff8e1;border:3px solid #e0a23a;border-radius:12px;padding:8px;text-align:center}.ag-c b{display:block;font-size:1.5rem}.ag-c small{opacity:.8}.ag-tw{overflow:auto;max-height:46vh;border:2px solid #e0a23a;border-radius:10px;background:#fff}.ag table{width:100%;border-collapse:collapse}.ag th,.ag td{padding:5px 8px;text-align:left;border-bottom:1px solid #eadfc0;white-space:nowrap}.ag th{position:sticky;top:0;background:#f3d58a}.ag-b{display:inline-block;color:#fff;border-radius:999px;padding:1px 9px;font-size:.78rem;font-weight:800}.ag-bar{height:12px;background:#e8dcc0;border-radius:8px;overflow:hidden}.ag-bar i{display:block;height:100%;background:linear-gradient(#8ef07a,#34a62f)}.ag-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.ag-row input,.ag-row select{padding:6px;border:2px solid #3b2314;border-radius:8px}.ag-warn{background:#ffe7e0;border:2px solid #d5442f;border-radius:10px;padding:8px;margin:6px 0}';
  document.head.appendChild(css);

  PP.screens.akunguru = function () {
    const st = { tab: 'ringkas', logs: [], roster: {}, sa: '', school: '', err: '', loading: true, q: '', ev: '', more: true };
    let timer = 0, alive = true;
    return {
      html: '<div class="wrap"><div class="panel fill pad scrollbox ag" id="agRoot"><h2 class="h-title">Data Akun</h2><p class="small">Memuat…</p></div></div>',
      async mount(root) {
        const $ = s => root.querySelector(s);
        if (!PP.isTeacher()) { $('#agRoot').innerHTML = '<h2 class="h-title">Khusus Guru</h2><p>Halaman ini hanya untuk guru.</p><button class="btn" data-go="menu">Kembali</button>'; return; }
        st.school = S.data.sekolah || ''; st.sa = await A.schAll(st.school);
        const parseLogs = o => Object.keys(o || {}).sort().map(k => Object.assign({ id: k }, o[k]));
        async function load(more) {
          if (!A.online()) { st.err = 'Firebase belum aktif. Isi firebase-config.js.'; st.loading = false; draw(); return; }
          try {
            const [lg, ro] = await Promise.all([A.req('GET', 'log/' + st.sa + '?orderBy=%22%24key%22&limitToLast=' + (more ? st.logs.length + 200 : Math.max(200, st.logs.length))), A.req('GET', 'daftar/' + st.sa)]);
            st.logs = parseLogs(lg); st.roster = ro || {}; st.err = ''; st.more = st.logs.length >= 200;
          } catch (e) { st.err = 'Gagal mengambil data: ' + (e.message || e); }
          st.loading = false; if (alive) draw();
        }
        const list = () => Object.keys(st.roster).map(k => Object.assign({ key: k }, st.roster[k])).sort((a, b) => (b.l || 0) - (a.l || 0));
        function draw() {
          const R = list(), L = st.logs.slice().reverse(), today = new Date(); today.setHours(0, 0, 0, 0);
          const uniq = new Set(L.map(x => String(x.n || '').toLowerCase().replace(/\s+/g, '') + '|' + A.normKelas(x.k || '') + '|' + (x.r || ''))).size, hari = L.filter(x => x.t >= today.getTime()).length;
          const kb = R.reduce((n, x) => n + (x.z || 0), 0) / 1024 + L.length * 0.12, pct = Math.min(100, kb / (1024 * 1024) * 100);
          const tabs = [['ringkas', 'Ringkasan'], ['riwayat', 'Riwayat Akses'], ['akun', 'Daftar Akun'], ['bersih', 'Pembersihan']].map(t => `<button type="button" class="btn sm ${st.tab === t[0] ? 'on green' : ''}" data-t="${t[0]}">${t[1]}</button>`).join('');
          let body = '';
          if (st.loading) body = '<p>Memuat data dari Firebase…</p>';
          else if (st.tab === 'ringkas') body = `<div class="ag-cards"><div class="ag-c"><b>${R.length}</b><small>Akun terdaftar</small></div><div class="ag-c"><b>${R.filter(x => x.r === 'siswa').length}</b><small>Siswa</small></div><div class="ag-c"><b>${R.filter(x => x.r === 'guru').length}</b><small>Guru</small></div><div class="ag-c"><b>${uniq}</b><small>Akun yang pernah mencoba masuk</small></div><div class="ag-c"><b>${L.length}</b><small>Percobaan tercatat${st.more ? ' (terbaru)' : ''}</small></div><div class="ag-c"><b>${hari}</b><small>Percobaan hari ini</small></div></div>
            <p><b>Perkiraan penyimpanan Firebase:</b> ${kb < 1024 ? kb.toFixed(1) + ' KB' : (kb / 1024).toFixed(2) + ' MB'} dari 1 GB (paket gratis)</p><div class="ag-bar"><i style="width:${Math.max(1, pct)}%"></i></div><p class="small">Hapus riwayat lama dan akun tidak aktif di tab Pembersihan agar kuota tidak penuh.</p>`;
          else if (st.tab === 'riwayat') {
            const q = st.q.toLowerCase(), rows = L.filter(x => (!st.ev || x.e === st.ev) && (!q || (String(x.n) + ' ' + String(x.k)).toLowerCase().includes(q)));
            body = `<div class="ag-row"><input id="agQ" placeholder="Cari nama / kelas" value="${esc(st.q)}"><select id="agE"><option value="">Semua kejadian</option>${Object.keys(EV).map(k => `<option value="${k}" ${st.ev === k ? 'selected' : ''}>${EV[k][0]}</option>`).join('')}</select><button class="btn sm" id="agCsv" type="button">Unduh CSV</button></div>
              <div class="ag-tw"><table><thead><tr><th>Waktu</th><th>Nama</th><th>Kelas</th><th>Peran</th><th>Kejadian</th></tr></thead><tbody>${rows.map(x => `<tr><td>${esc(fmt(x.t))}</td><td>${esc(x.n)}</td><td>${esc(x.k || '-')}</td><td>${esc(x.r)}</td><td><span class="ag-b" style="background:${(EV[x.e] || ['', '#666'])[1]}">${esc((EV[x.e] || [x.e])[0])}</span></td></tr>`).join('') || '<tr><td colspan="5">Belum ada catatan.</td></tr>'}</tbody></table></div>${st.more ? '<div class="row center"><button class="btn sm" id="agMore" type="button">Muat 200 lagi</button></div>' : ''}`;
          } else if (st.tab === 'akun') body = `<div class="ag-tw"><table><thead><tr><th>Nama</th><th>Kelas</th><th>Peran</th><th>XP</th><th>Dibuat</th><th>Terakhir masuk</th><th>Ukuran</th><th></th></tr></thead><tbody>${R.map(x => `<tr><td>${esc(x.n)}</td><td>${esc(x.k || '-')}</td><td>${esc(x.r)}</td><td>${x.xp | 0}</td><td>${esc(fmt(x.t))}</td><td>${esc(fmt(x.l))}</td><td>${((x.z || 0) / 1024).toFixed(1)} KB</td><td><button class="btn red sm" type="button" data-del="${esc(x.key)}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="8">Belum ada akun.</td></tr>'}</tbody></table></div>`;
          else body = `<div class="ag-warn"><b>Perhatian:</b> semua penghapusan langsung dikirim ke Firebase dan tidak bisa dibatalkan.</div>
            <h3>Riwayat akses</h3><div class="ag-row"><button class="btn sm" data-cl="7" type="button">Hapus yang lebih lama dari 7 hari</button><button class="btn sm" data-cl="30" type="button">Hapus yang lebih lama dari 30 hari</button><button class="btn red sm" id="agAllLog" type="button">Hapus SEMUA riwayat</button></div>
            <h3>Akun tidak aktif</h3><div class="ag-row"><button class="btn sm" data-ac="30" type="button">Hapus akun tidak masuk > 30 hari</button><button class="btn sm" data-ac="90" type="button">Hapus akun tidak masuk > 90 hari</button></div>
            <h3>Zona bahaya</h3><div class="ag-row"><button class="btn red sm" id="agAllSis" type="button">Hapus SEMUA akun siswa</button></div>`;
          $('#agRoot').innerHTML = `<h2 class="h-title">Data Akun <small>· ${esc(st.school)}</small></h2>${st.err ? '<p class="ag-warn">' + esc(st.err) + '</p>' : ''}<div class="ag-tabs">${tabs}</div>${body}<div class="row"><button class="btn sm" id="agRef" type="button">Segarkan</button><button class="btn" data-go="menu" type="button">Kembali</button></div>`;
        }
        async function delAccount(key) {
          const x = st.roster[key] || {}, role = x.r || 'siswa';
          const sk = await A.schKey(role, st.school);
          await A.req('DELETE', 'akun/' + key); await A.req('DELETE', 'sekolah/' + sk + '/' + key); await A.req('DELETE', 'daftar/' + st.sa + '/' + key);
          A.logEvent('dihapus_guru', { name: x.n, kelas: x.k, role, school: st.school });
        }
        const confirmDo = (msg, fn, word) => {
          PP.ui.modal(`<h3 class="h-title">Yakin?</h3><p class="modal-text">${msg}</p>${word ? '<label class="fld"><span>Ketik <b>HAPUS</b> untuk melanjutkan</span><input id="agTxt" autocomplete="off"></label>' : ''}<div class="row end"><button class="btn" data-close>Batal</button><button class="btn red" id="agOk" ${word ? 'disabled' : ''}>Ya, hapus</button></div>`);
          const ok = PP.$('#agOk'); if (word) { const t = PP.$('#agTxt'); t.addEventListener('input', () => { ok.disabled = t.value.trim().toUpperCase() !== 'HAPUS'; }); }
          ok.onclick = async () => { ok.disabled = true; ok.textContent = 'Menghapus…'; try { await fn(); PP.ui.close(); PP.ui.toast('Selesai, data di Firebase sudah dihapus.'); } catch (e) { PP.ui.close(); st.err = 'Gagal menghapus: ' + (e.message || e); } await load(); };
        };
        async function purgeLogsBefore(ms) {
          const o = await A.req('GET', 'log/' + st.sa + '?orderBy=%22t%22&endAt=' + ms); const keys = Object.keys(o || {});
          for (let i = 0; i < keys.length; i += 400) { const patch = {}; keys.slice(i, i + 400).forEach(k => { patch[k] = null; }); await A.req('PATCH', 'log/' + st.sa, patch); }
          return keys.length;
        }
        root.addEventListener('click', e => {
          const t = e.target.closest('button'); if (!t) return;
          if (t.dataset.t) { st.tab = t.dataset.t; draw(); }
          else if (t.id === 'agRef') { st.loading = true; draw(); load(); }
          else if (t.id === 'agMore') { load(true); }
          else if (t.id === 'agCsv') { const rows = [['Waktu', 'Nama', 'Kelas', 'Peran', 'Kejadian']].concat(st.logs.slice().reverse().map(x => [fmt(x.t), x.n, x.k || '', x.r, (EV[x.e] || [x.e])[0]])); const csv = '\ufeff' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'riwayat-akses.csv'; a.click(); }
          else if (t.dataset.del) { const x = st.roster[t.dataset.del] || {}; confirmDo('Hapus akun <b>' + esc(x.n) + '</b> (' + esc(x.k || x.r) + ')? Data akun ini dihapus dari Firebase.', async () => { await delAccount(t.dataset.del); }); }
          else if (t.dataset.cl) { const days = +t.dataset.cl; confirmDo('Hapus semua riwayat akses yang lebih lama dari ' + days + ' hari?', async () => { await purgeLogsBefore(Date.now() - days * 864e5); }); }
          else if (t.id === 'agAllLog') confirmDo('Hapus <b>seluruh</b> riwayat akses sekolah ini?', async () => { const o = await A.req('GET', 'log/' + st.sa + '?shallow=true'), keys = Object.keys(o || {}); for (let i = 0; i < keys.length; i += 400) { const patch = {}; keys.slice(i, i + 400).forEach(k => { patch[k] = null; }); await A.req('PATCH', 'log/' + st.sa, patch); } });
          else if (t.dataset.ac) { const days = +t.dataset.ac, cut = Date.now() - days * 864e5, ks = Object.keys(st.roster).filter(k => (st.roster[k].l || st.roster[k].u || 0) < cut); confirmDo('Ada <b>' + ks.length + '</b> akun yang tidak masuk lebih dari ' + days + ' hari. Hapus semuanya dari Firebase?', async () => { for (const k of ks) await delAccount(k); }); }
          else if (t.id === 'agAllSis') { const ks = Object.keys(st.roster).filter(k => st.roster[k].r === 'siswa'); confirmDo('Hapus <b>semua ' + ks.length + ' akun siswa</b> sekolah ini dari Firebase?', async () => { for (const k of ks) await delAccount(k); }, true); }
        });
        root.addEventListener('input', e => { if (e.target.id === 'agQ') { st.q = e.target.value; const p = e.target.selectionStart; draw(); const n = $('#agQ'); if (n) { n.focus(); n.setSelectionRange(p, p); } } });
        root.addEventListener('change', e => { if (e.target.id === 'agE') { st.ev = e.target.value; draw(); } });
        draw(); await load(); timer = setInterval(() => { const md = document.getElementById('modal'); if (alive && (!md || md.hidden)) load(); }, 15000);
        this._stop = () => { alive = false; clearInterval(timer); };
      },
      unmount() { if (this._stop) this._stop(); }
    };
  };

  /* tombol kecil "Data Akun" di bar atas (samping judul Menu Utama), khusus guru */
  const IC = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><ellipse cx="16" cy="8" rx="9" ry="3.6" fill="#ffd34d" stroke="#3b2314" stroke-width="1.8"/><path d="M7 8v7c0 2 4 3.6 9 3.6s9-1.6 9-3.6V8" fill="#f0b030" stroke="#3b2314" stroke-width="1.8"/><path d="M7 15v7c0 2 4 3.6 9 3.6s9-1.6 9-3.6v-7" fill="#e09a20" stroke="#3b2314" stroke-width="1.8"/><circle cx="24.5" cy="24.5" r="5.2" fill="#3da5ff" stroke="#3b2314" stroke-width="1.8"/><circle cx="24.5" cy="23" r="1.6" fill="#fff"/><path d="M21.6 27.4c.7-1.8 4.9-1.8 5.8 0" fill="#fff"/></svg>';
  function sync() {
    const hud = document.getElementById('hud'), back = document.getElementById('hudBack'); if (!hud || !back) return;
    let b = document.getElementById('agHud');
    if (!b) { b = document.createElement('button'); b.id = 'agHud'; b.type = 'button'; b.className = 'hud-btn nosfx'; b.dataset.go = 'akunguru'; b.title = 'Data Akun'; b.setAttribute('aria-label', 'Data Akun'); b.innerHTML = IC; b.style.cssText = 'width:34px;height:34px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;flex:none'; back.insertAdjacentElement('afterend', b); }
    let ok = false; try { ok = document.body.dataset.screen === 'menu' && PP.isTeacher(); } catch (e) {}
    b.hidden = !ok;
  }
  new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-screen'] }); sync();
})();
