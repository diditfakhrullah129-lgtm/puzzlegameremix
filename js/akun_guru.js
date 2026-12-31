/* =========================================================
   DATA AKUN (khusus guru) — siapa saja yang pernah mencoba masuk, kapan (detik), dan pembersihan data
   agar database Firebase tidak penuh. Semua perubahan langsung ke Firebase.
   Butuh akun.js. Pasang SETELAH akun.js. Kartu "Data Akun" ada di Menu Utama (khusus guru).
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.akun) return;
  const A = PP.akun, S = PPStore, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const EV = { masuk: ['Masuk', '#1c9a45'], daftar: ['Daftar baru', '#2f7fd6'], ditolak: ['Ditolak: akun sudah ada', '#d8603a'], pin_salah: ['PIN salah', '#c0392b'], hapus_sendiri: ['Hapus akun (sendiri)', '#7a4a9a'], dihapus_guru: ['Dihapus guru', '#7a4a9a'] };
  const fmt = t => { try { return new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { return String(t); } };
  const fmtFull = t => { try { return new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { return String(t); } };
  /* ikon bergerak untuk tiap fitur */
  const IC = {
    ringkas: '<svg viewBox="0 0 64 64"><rect x="8" y="10" width="48" height="44" rx="8" fill="#fff" opacity=".22"/><rect class="agx-b1" x="16" y="34" width="8" height="16" rx="2" fill="#fff"/><rect class="agx-b2" x="28" y="22" width="8" height="28" rx="2" fill="#ffd34d"/><rect class="agx-b3" x="40" y="28" width="8" height="22" rx="2" fill="#fff"/></svg>',
    riwayat: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#fff" opacity=".95"/><circle cx="32" cy="32" r="22" fill="none" stroke="#1d6fd1" stroke-width="4"/><path d="M32 18v14" stroke="#1d6fd1" stroke-width="4" stroke-linecap="round"/><g class="agx-hand"><path d="M32 32l11 6" stroke="#ff9b21" stroke-width="4" stroke-linecap="round"/></g><circle cx="32" cy="32" r="3" fill="#1d6fd1"/></svg>',
    akun: '<svg viewBox="0 0 64 64"><g class="agx-bob"><circle cx="32" cy="22" r="10" fill="#fff"/><path d="M12 54c2-13 11-18 20-18s18 5 20 18z" fill="#fff"/></g><circle cx="50" cy="16" r="9" fill="#ffd34d"/><path d="M45.5 16l3.2 3.2 5-6" fill="none" stroke="#7a4b00" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bersih: '<svg viewBox="0 0 64 64"><g class="agx-lid"><rect x="14" y="14" width="36" height="6" rx="3" fill="#fff"/><rect x="26" y="9" width="12" height="6" rx="3" fill="#fff"/></g><path d="M17 24h30l-2.5 28a5 5 0 0 1-5 4.5H24.5a5 5 0 0 1-5-4.5z" fill="#fff"/><path d="M26 30v20M32 30v20M38 30v20" stroke="#d6453a" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  const css = document.createElement('style');
  css.textContent = `
.ag{display:flex;flex-direction:column;gap:8px;overflow:hidden;min-height:0}
.ag-top{display:flex;align-items:center;gap:8px;flex:none}
.ag-top h2{margin:0;flex:1;min-width:0;font-size:1.15rem;line-height:1.15}.ag-top h2 small{display:block;font-size:.72rem;opacity:.7;font-weight:700}
.ag-ib{flex:none;width:42px;height:42px;border-radius:12px;border:3px solid #3b2314;background:#ffe9a8;font-size:1.1rem;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.ag-ib:active{transform:translateY(2px);box-shadow:none}
.ag-body{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}
.ag-tiles{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:10px}
@media (max-aspect-ratio:1/1){.ag-tool input{flex:1 1 100%}}
@media (min-aspect-ratio:1/1){.ag-tiles{grid-template-columns:repeat(4,1fr);grid-template-rows:1fr}}
.ag-t{position:relative;min-height:0;border:4px solid #3b2314;border-radius:20px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px;box-shadow:0 6px 0 rgba(0,0,0,.28);animation:agxPop .45s both;animation-delay:calc(var(--i)*70ms);overflow:hidden;font-family:inherit}
.ag-t:active{transform:translateY(3px);box-shadow:0 3px 0 rgba(0,0,0,.28)}
.ag-t::after{content:'';position:absolute;left:-30%;top:-60%;width:70%;height:200%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent);transform:rotate(18deg);animation:agxShine 4.5s ease-in-out infinite;animation-delay:calc(var(--i)*600ms)}
.ag-t svg{width:min(46%,84px);max-height:48%;flex:none;filter:drop-shadow(0 3px 0 rgba(0,0,0,.25))}
.ag-t b{font-size:1.05rem;text-shadow:0 2px 0 rgba(0,0,0,.35);line-height:1.1;text-align:center}
.ag-t small{font-size:.74rem;font-weight:800;opacity:.95;text-align:center;line-height:1.15}
.ag-t0{background:linear-gradient(#37c97a,#128a4b)}.ag-t1{background:linear-gradient(#4aa8ff,#1d6fd1)}.ag-t2{background:linear-gradient(#a07bff,#5a3fcf)}.ag-t3{background:linear-gradient(#ff8a6b,#d6453a)}
.agx-b1,.agx-b2,.agx-b3{transform-box:fill-box;transform-origin:50% 100%;animation:agxGrow 2.2s ease-in-out infinite}.agx-b2{animation-delay:.25s}.agx-b3{animation-delay:.5s}
.agx-hand{transform-origin:32px 32px;animation:agxSpin 6s linear infinite}
.agx-bob{animation:agxBob 1.8s ease-in-out infinite}
.agx-lid{transform-box:fill-box;transform-origin:0 100%;animation:agxLid 2.4s ease-in-out infinite}
.ag-cards{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:8px}
.ag-c{min-height:0;background:#fff8e1;border:3px solid #e0a23a;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;text-align:center}
.ag-c b{font-size:clamp(1.3rem,5.5vmin,2.2rem);line-height:1;color:#7a4b00}.ag-c small{font-size:.74rem;font-weight:800;margin-top:3px}
.ag-bar{height:14px;border-radius:9px;background:#e9e2cf;border:2px solid #3b2314;overflow:hidden;flex:none}.ag-bar i{display:block;height:100%;background:linear-gradient(90deg,#37c97a,#ffd34d);border-radius:7px}
.ag-note{margin:0;font-size:.78rem;font-weight:700;flex:none}
.ag-tool{display:flex;gap:6px;flex:none;flex-wrap:wrap}
.ag-tool input,.ag-tool select{flex:1;min-width:110px;height:40px;border:3px solid #3b2314;border-radius:11px;padding:0 8px;font:inherit;font-weight:700;background:#fff}
.ag-tool .btn{height:40px;flex:none;padding:0 12px;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
.ag-list{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:5px}
.ag-r{flex:none;height:46px;display:flex;align-items:center;gap:8px;padding:0 8px;background:#fffdf4;border:2px solid #e3d3a8;border-radius:11px;font-size:.84rem;font-weight:700}
.ag-r .m{flex:1;min-width:0;line-height:1.15}.ag-r .m b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ag-r .m small{display:block;opacity:.75;font-size:.72rem}
.ag-b{display:inline-block;color:#fff;border-radius:8px;padding:2px 7px;font-size:.7rem;font-weight:900;white-space:nowrap}
.ag-del{flex:none;width:36px;height:36px;border-radius:10px;border:3px solid #3b2314;background:#ff8a6b;cursor:pointer;font-size:1rem}
.ag-pg{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none}.ag-pg .btn{height:40px;padding:0 14px}.ag-pg span{font-weight:900;font-size:.86rem}
.ag-empty{margin:auto;font-weight:800;opacity:.7;text-align:center}
.ag-warn{background:#fff0e0;border:3px solid #d8603a;border-radius:12px;padding:6px 10px;font-size:.8rem;font-weight:800;flex:none}
.ag-opts{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:10px}
@media (min-aspect-ratio:1/1){.ag-opts{grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr}}
.ag-o{border:4px solid #3b2314;border-radius:18px;color:#fff;font:inherit;font-weight:900;font-size:.95rem;text-shadow:0 2px 0 rgba(0,0,0,.35);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px;box-shadow:0 5px 0 rgba(0,0,0,.28);background:linear-gradient(#ffb36b,#e0732a);min-height:0}
.ag-o:active{transform:translateY(3px);box-shadow:none}.ag-o i{font-style:normal;font-size:1.9rem;line-height:1}.ag-o small{font-size:.72rem;font-weight:800;opacity:.95}.ag-o.red{background:linear-gradient(#ff6b5e,#c0281c)}.ag-o.blue{background:linear-gradient(#4aa8ff,#1d6fd1)}
.ag-md{display:grid;gap:8px;margin:10px 0}.ag-md .btn{width:100%}
@keyframes agxPop{from{opacity:0;transform:scale(.85) translateY(10px)}to{opacity:1;transform:none}}
@keyframes agxShine{0%,70%{left:-40%}100%{left:130%}}
@keyframes agxGrow{0%,100%{transform:scaleY(.55)}50%{transform:scaleY(1)}}
@keyframes agxSpin{to{transform:rotate(360deg)}}
@keyframes agxBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes agxLid{0%,55%,100%{transform:rotate(0)}70%,85%{transform:rotate(-22deg)}}
body[data-screen="menu"] .hub .menu-card[data-go="akunguru"]{background:linear-gradient(#2fd0c0,#0b7f86)!important}
body[data-screen="menu"] .hub .menu-card[data-go="akunguru"] .mc-plate{background-image:url(assets/ui/ikon/akunguru.svg)!important}
@media (prefers-reduced-motion:reduce){.ag-t,.ag-t::after,.agx-b1,.agx-b2,.agx-b3,.agx-hand,.agx-bob,.agx-lid{animation:none}}
@media (max-height:480px) and (min-aspect-ratio:1/1){.ag-t svg{max-height:42%}.ag-t small{display:none}.ag-top h2{font-size:1rem}.ag-r{height:40px}}
`;
  document.head.appendChild(css);

  PP.screens.akunguru = function () {
    const st = { v: 'home', logs: [], roster: {}, sa: '', school: '', err: '', loading: true, q: '', ev: '', pg: 0, ps: 5 };
    let timer = 0, alive = true;
    return {
      html: '<div class="wrap"><div class="panel fill pad ag" id="agRoot"><h2 class="h-title">Data Akun</h2><p class="small">Memuat…</p></div></div>',
      async mount(root) {
        const $ = s => root.querySelector(s);
        if (!PP.isTeacher()) { $('#agRoot').innerHTML = '<h2 class="h-title">Khusus Guru</h2><p>Halaman ini hanya untuk guru.</p><button class="btn" data-go="menu">Kembali</button>'; return; }
        st.school = S.data.sekolah || ''; st.sa = await A.schAll(st.school);
        const parseLogs = o => Object.keys(o || {}).sort().map(k => Object.assign({ id: k }, o[k]));
        async function load(more) {
          if (!A.online()) { st.err = 'Firebase belum aktif. Isi firebase-config.js.'; st.loading = false; draw(); return; }
          try {
            const ra = await A.roomKey(), lim = more ? st.logs.length + 200 : Math.max(200, st.logs.length), ids = ra && ra !== st.sa ? [st.sa, ra] : [st.sa];
            const got = await Promise.all(ids.map(async (id, i) => { try { return [await A.req('GET', 'log/' + id + '?orderBy=%22%24key%22&limitToLast=' + lim), await A.req('GET', 'daftar/' + id)]; } catch (e) { if (i === 0) throw e; return [null, null]; } }));
            const lg = {}, ro = {}, seen = {};
            got.forEach(g => { Object.keys(g[0] || {}).forEach(k => { const x = g[0][k], sg = x.t + '|' + x.n + '|' + x.e; if (!seen[sg]) { seen[sg] = 1; lg[k] = x; } }); Object.keys(g[1] || {}).forEach(k => { const x = g[1][k]; if (!ro[k] || (+x.u || 0) > (+ro[k].u || 0)) ro[k] = x; }); });
            const sig = JSON.stringify([lg, ro]);
            if (sig === st.sig && !st.loading && !st.err) return; st.sig = sig;
            st.logs = parseLogs(lg).sort((a, b) => (a.t || 0) - (b.t || 0)); st.roster = ro; st.err = '';
          } catch (e) { st.err = 'Gagal mengambil data: ' + (e.message || e); }
          st.loading = false; if (alive) draw();
        }
        const ON_MS = 150000, isOn = x => Date.now() - (+x.u || 0) < ON_MS;
        const list = () => Object.keys(st.roster).map(k => Object.assign({ key: k }, st.roster[k])).sort((a, b) => (b.l || 0) - (a.l || 0));
        const TTL = { home: 'Data Akun', ringkas: 'Ringkasan', riwayat: 'Riwayat Akses', akun: 'Daftar Akun', bersih: 'Pembersihan' };
        function pager(total) {
          const pages = Math.max(1, Math.ceil(total / st.ps)); if (st.pg >= pages) st.pg = pages - 1;
          return `<div class="ag-pg"><button class="btn sm" data-pg="-1" type="button" ${st.pg <= 0 ? 'disabled' : ''}>◀ Balik</button><span>${st.pg + 1} / ${pages} · ${total} data</span><button class="btn sm" data-pg="1" type="button" ${st.pg >= pages - 1 ? 'disabled' : ''}>Lanjut ▶</button></div>`;
        }
        function fitPage() { /* hitung jumlah baris yang muat tanpa scroll, lalu gambar ulang sekali bila berubah */
          const l = $('.ag-list'); if (!l) return;
          const ps = Math.max(2, Math.min(14, Math.floor((l.clientHeight + 5) / 51)));
          if (ps !== st.ps) { st.ps = ps; draw(true); }
        }
        function draw(noFit) {
          if (!alive) return;
          const R = list(), L = st.logs.slice().reverse(), today = new Date(); today.setHours(0, 0, 0, 0);
          const uniq = new Set(L.map(x => String(x.n || '').toLowerCase().replace(/\s+/g, '') + '|' + A.normKelas(x.k || '') + '|' + (x.r || ''))).size, hari = L.filter(x => x.t >= today.getTime()).length;
          const kb = R.reduce((n, x) => n + (x.z || 0), 0) / 1024 + L.length * 0.12, pct = Math.min(100, kb / (1024 * 1024) * 100);
          let body = '';
          if (st.loading) body = '<p class="ag-empty">Memuat data dari Firebase…</p>';
          else if (st.v === 'home') {
            const T = [['ringkas', 'Ringkasan', R.length + ' akun · ' + R.filter(isOn).length + ' online · ' + hari + ' masuk hari ini'], ['riwayat', 'Riwayat Akses', L.length + ' catatan'], ['akun', 'Daftar Akun', R.length + ' akun terdaftar'], ['bersih', 'Pembersihan', 'Hapus data lama']];
            body = '<div class="ag-tiles">' + T.map((t, i) => `<button type="button" class="ag-t ag-t${i}" data-v="${t[0]}" style="--i:${i}">${IC[t[0]]}<b>${t[1]}</b><small>${t[2]}</small></button>`).join('') + '</div>';
          } else if (st.v === 'ringkas') {
            const C = [[R.filter(isOn).length, '🟢 Online sekarang'], [R.length, 'Akun terdaftar'], [R.filter(x => x.r === 'siswa').length, 'Siswa'], [R.filter(x => x.r === 'guru').length, 'Guru'], [hari, 'Masuk hari ini'], [uniq, 'Pengguna unik'], ];
            body = `<div class="ag-cards">${C.map(c => `<div class="ag-c"><b>${c[0]}</b><small>${c[1]}</small></div>`).join('')}</div>
              <p class="ag-note"><b>Penyimpanan Firebase:</b> ${kb < 1024 ? kb.toFixed(1) + ' KB' : (kb / 1024).toFixed(2) + ' MB'} dari 1 GB (paket gratis)</p><div class="ag-bar"><i style="width:${Math.max(1, pct)}%"></i></div>`;
          } else if (st.v === 'riwayat') {
            const q = st.q.toLowerCase(), rows = L.filter(x => (!st.ev || x.e === st.ev) && (!q || (String(x.n) + ' ' + String(x.k)).toLowerCase().includes(q)));
            pager(rows.length);
            body = `<div class="ag-tool"><input id="agQ" placeholder="Cari nama / kelas" value="${esc(st.q)}"><select id="agE"><option value="">Semua kejadian</option>${Object.keys(EV).map(k => `<option value="${k}" ${st.ev === k ? 'selected' : ''}>${EV[k][0]}</option>`).join('')}</select><button class="btn sm" id="agCsv" type="button">⬇ CSV</button><button class="btn red sm" id="agHr" type="button">🗑 Hapus riwayat</button></div>
              <div class="ag-list">${rows.length ? rows.slice(st.pg * st.ps, st.pg * st.ps + st.ps).map(x => `<div class="ag-r"><div class="m"><b>${esc(x.n)}</b><small>${esc(fmt(x.t))} · ${esc(x.k || '-')} · ${esc(x.r)}</small></div><span class="ag-b" style="background:${(EV[x.e] || ['', '#666'])[1]}">${esc((EV[x.e] || [x.e])[0])}</span></div>`).join('') : '<p class="ag-empty">Belum ada riwayat.</p>'}</div>${pager(rows.length)}`;
          } else if (st.v === 'akun') {
            pager(R.length);
            body = `<div class="ag-list">${R.length ? R.slice(st.pg * st.ps, st.pg * st.ps + st.ps).map(x => `<div class="ag-r"><div class="m"><b>${isOn(x) ? '🟢' : '⚪'} ${esc(x.n)}</b><small>${isOn(x) ? 'online · ' : ''}${esc(x.k || '-')} · ${esc(x.r)} · XP ${x.xp | 0} · masuk ${x.l ? esc(fmt(x.l)) : '-'}</small></div><button class="ag-del" data-del="${esc(x.key)}" type="button" aria-label="Hapus akun">🗑</button></div>`).join('') : '<p class="ag-empty">Belum ada akun.</p>'}</div>${pager(R.length)}`;
          } else body = `<div class="ag-warn">⚠ Semua penghapusan langsung ke Firebase dan tidak bisa dibatalkan.</div>
            <div class="ag-opts"><button class="ag-o blue" id="agHr" type="button"><i>🕘</i>Hapus riwayat akses<small>7 hari / 30 hari / semua</small></button><button class="ag-o" data-ac="30" type="button"><i>💤</i>Akun tidak aktif<small>lebih dari 30 hari</small></button><button class="ag-o" data-ac="90" type="button"><i>🗂</i>Akun tidak aktif<small>lebih dari 90 hari</small></button><button class="ag-o red" id="agAllSis" type="button"><i>⚠</i>Hapus SEMUA siswa<small>zona bahaya</small></button></div>`;
          const home = st.v === 'home';
          $('#agRoot').innerHTML = `<div class="ag-top"><button class="ag-ib" type="button" ${home ? 'data-go="menu"' : 'data-v="home"'} aria-label="Kembali">◀</button><h2 class="h-title">${TTL[st.v]}<small>${esc(st.school)}</small></h2><button class="ag-ib" id="agRef" type="button" aria-label="Segarkan">⟳</button></div>${st.err ? '<p class="ag-warn">' + esc(st.err) + '</p>' : ''}<div class="ag-body">${body}</div>`;
          if (!noFit && (st.v === 'riwayat' || st.v === 'akun')) requestAnimationFrame(fitPage);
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
        async function purgeAllLogs() {
          const o = await A.req('GET', 'log/' + st.sa + '?shallow=true'), keys = Object.keys(o || {});
          for (let i = 0; i < keys.length; i += 400) { const patch = {}; keys.slice(i, i + 400).forEach(k => { patch[k] = null; }); await A.req('PATCH', 'log/' + st.sa, patch); }
        }
        function hapusRiwayat() {
          PP.ui.modal('<h3 class="h-title">🗑 Hapus riwayat akses</h3><p class="modal-text">Pilih riwayat yang mau dihapus dari Firebase.</p><div class="ag-md"><button class="btn sm" data-hr="7" type="button">Lebih lama dari 7 hari</button><button class="btn sm" data-hr="30" type="button">Lebih lama dari 30 hari</button><button class="btn red sm" data-hr="all" type="button">Hapus SEMUA riwayat</button></div><div class="row end"><button class="btn" data-close>Batal</button></div>');
          PP.$('#modal').querySelectorAll('[data-hr]').forEach(b => b.onclick = () => {
            const v = b.dataset.hr;
            if (v === 'all') confirmDo('Hapus <b>seluruh</b> riwayat akses sekolah ini?', purgeAllLogs);
            else confirmDo('Hapus semua riwayat akses yang lebih lama dari ' + v + ' hari?', async () => { await purgeLogsBefore(Date.now() - (+v) * 864e5); });
          });
        }
        root.addEventListener('click', e => {
          const t = e.target.closest('button'); if (!t) return;
          if (t.dataset.v) { st.v = t.dataset.v; st.pg = 0; st.q = ''; st.ev = ''; draw(); }
          else if (t.dataset.pg) { st.pg = Math.max(0, st.pg + (+t.dataset.pg)); draw(true); }
          else if (t.id === 'agRef') { st.loading = true; draw(); load(); }
          else if (t.id === 'agHr') hapusRiwayat();
          else if (t.id === 'agCsv') { const rows = [['Waktu', 'Nama', 'Kelas', 'Peran', 'Kejadian']].concat(st.logs.slice().reverse().map(x => [fmtFull(x.t), x.n, x.k || '', x.r, (EV[x.e] || [x.e])[0]])); const csv = '\ufeff' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'riwayat-akses.csv'; a.click(); }
          else if (t.dataset.del) { const x = st.roster[t.dataset.del] || {}; confirmDo('Hapus akun <b>' + esc(x.n) + '</b> (' + esc(x.k || x.r) + ')? Data akun ini dihapus dari Firebase.', async () => { await delAccount(t.dataset.del); }); }
          else if (t.dataset.ac) { const days = +t.dataset.ac, cut = Date.now() - days * 864e5, ks = Object.keys(st.roster).filter(k => (st.roster[k].l || st.roster[k].u || 0) < cut); confirmDo('Ada <b>' + ks.length + '</b> akun yang tidak masuk lebih dari ' + days + ' hari. Hapus semuanya dari Firebase?', async () => { for (const k of ks) await delAccount(k); }); }
          else if (t.id === 'agAllSis') { const ks = Object.keys(st.roster).filter(k => st.roster[k].r === 'siswa'); confirmDo('Hapus <b>semua ' + ks.length + ' akun siswa</b> sekolah ini dari Firebase?', async () => { for (const k of ks) await delAccount(k); }, true); }
        });
        root.addEventListener('input', e => { if (e.target.id === 'agQ') { st.q = e.target.value; st.pg = 0; const p = e.target.selectionStart; draw(true); const n = $('#agQ'); if (n) { n.focus(); n.setSelectionRange(p, p); } } });
        root.addEventListener('change', e => { if (e.target.id === 'agE') { st.ev = e.target.value; st.pg = 0; draw(true); } });
        window.addEventListener('resize', this._rs = () => { if (alive && (st.v === 'riwayat' || st.v === 'akun')) draw(); });
        draw(); await load(); timer = setInterval(() => { const md = document.getElementById('modal'); if (alive && (!md || md.hidden)) load(); }, 15000);
        this._stop = () => { alive = false; clearInterval(timer); window.removeEventListener('resize', this._rs); };
      },
      unmount() { if (this._stop) this._stop(); }
    };
  };
})();
