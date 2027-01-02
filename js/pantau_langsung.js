/* =========================================================
   PANTAUAN LANGSUNG (js/pantau_langsung.js)
   Guru melihat, diperbarui tiap 5 detik: siapa yang sedang online, fitur yang sedang dibuka,
   ceklis fitur yang sudah diakses, dan nilai di fitur penilaian.
   Sumber: rapor/{id} (kolom fx_*, fxa, lv) yang dikirim js/aktivitas.js.
   Tampil di: layar #pantau_live, tab Pantau Station Rotation, tab Ringkasan/Pantau Stasiun 1 dan 2,
   dan tombol di Rekap Nilai. Tidak mengubah berkas lain selain menambah panel.
   ========================================================= */
(function () {
  'use strict';
  if (window.PPLive || !window.PP || !window.PPCloud) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.PPCloud, A = () => window.PPAkt;
  const isGuru = () => { try { return !!PPGuru.isGuru(); } catch (e) { return false; } };
  const hm = t => { const x = new Date(t); return String(x.getHours()).padStart(2, '0') + '.' + String(x.getMinutes()).padStart(2, '0'); };
  const dur = ms => { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? s + ' dtk' : s < 3600 ? Math.round(s / 60) + ' mnt' : Math.floor(s / 3600) + ' j ' + Math.round(s % 3600 / 60) + ' mnt'; };
  const ON = 16000, IDLE = 60000;

  const st = document.createElement('style'); st.id = 'plCss';
  st.textContent = `
@keyframes plBlink{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(1.35)}}
@keyframes plIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pl{font-family:Nunito,system-ui,sans-serif;color:#3b2314}
.pl-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;padding:8px 12px;border:3px solid #3b2314;border-radius:16px;background:linear-gradient(110deg,#ff8a5b,#e8451a);color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.pl-top b{font:800 1.05rem 'Baloo 2',Nunito,sans-serif;text-shadow:0 2px 0 rgba(0,0,0,.3)}
.pl-top small{font-weight:700;opacity:.95}
.pl-top select{margin-left:auto;min-height:32px;border-radius:10px;border:2px solid #3b2314;background:#fff7e0;font-weight:800;padding:2px 8px}
.pl-dot{display:inline-block;width:11px;height:11px;border-radius:50%;background:#9aa;vertical-align:-1px;margin-right:6px}
.pl-dot.on{background:#1fd45a;box-shadow:0 0 0 3px rgba(31,212,90,.35);animation:plBlink 1.2s infinite}
.pl-dot.idle{background:#ffb700}
.pl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:8px}
.pl-c{border:3px solid #3b2314;border-radius:14px;background:#fff7e0;padding:7px 10px;box-shadow:0 3px 0 rgba(0,0,0,.18);animation:plIn .35s both}
.pl-c.off{opacity:.62;background:#efe6d2}
.pl-n{font:800 1rem 'Baloo 2',Nunito,sans-serif;line-height:1.1}
.pl-n em{font-style:normal;font-size:.68rem;font-weight:900;background:#3b2314;color:#ffe9a8;border-radius:99px;padding:1px 8px;margin-left:6px;vertical-align:2px}
.pl-now{margin:4px 0;padding:4px 8px;border-radius:10px;border:2px solid #3b2314;background:#ffe9a8;font-weight:800;font-size:.85rem}
.pl-now.on{background:#c9efc2;border-color:#2e8b3a;color:#14532d}
.pl-now.off{background:#eee;border-color:#aaa;color:#666;font-weight:700}
.pl-bar{height:9px;border-radius:9px;background:#e3d3ad;border:2px solid #3b2314;overflow:hidden;margin:4px 0}
.pl-bar i{display:block;height:100%;background:linear-gradient(90deg,#1fd45a,#ffd23f);transition:width .6s}
.pl-sc{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0}
.pl-sc span{font-size:.72rem;font-weight:800;background:#fff;border:2px solid #3b2314;border-radius:99px;padding:0 8px}
.pl-c details summary{cursor:pointer;font-weight:800;font-size:.78rem;color:#b3341f}
.pl-ck{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:2px 8px;margin-top:4px;font-size:.74rem;font-weight:700}
.pl-ck .y{color:#14532d}.pl-ck .x{color:#8a7a60}
.pl-ft{font-size:.72rem;font-weight:700;color:#6b5a45;margin-top:6px}
@media (prefers-reduced-motion:reduce){.pl-dot.on,.pl-c{animation:none}}`;
  document.head.appendChild(st);

  /* ---------- data bersama ---------- */
  let rows = [], upd = 0, err = '', timer = 0, busy = false;
  async function muat() {
    if (busy) return; busy = true;
    try {
      const rp = await C().get('rapor');
      if (rp === undefined) err = 'Belum bisa menghubungi server. Mencoba lagi…';
      else { err = ''; rows = Object.keys(rp || {}).map(id => Object.assign({ id }, rp[id])).filter(r => r && typeof r.n === 'string'); upd = Date.now(); }
    } catch (e) { err = 'Gagal memuat data.'; }
    busy = false; gambarSemua();
  }
  const hosts = () => Array.from(document.querySelectorAll('.pl-host'));
  function hidupkan() { if (timer) return; muat(); timer = setInterval(() => { if (!hosts().length) { clearInterval(timer); timer = 0; return; } if (!document.hidden) muat(); }, 5000); }

  function status(r) {
    const lv = r.lv || {}, age = Date.now() - (+lv.t || 0);
    if (!lv.t) return { s: 'off', txt: 'Belum ada data langsung' };
    if (age <= ON) return lv.bg ? { s: 'idle', txt: 'Aplikasi dibuka di latar belakang' } : { s: 'on', txt: '' };
    if (age <= IDLE) return { s: 'idle', txt: 'Tidak aktif ' + dur(age) };
    return { s: 'off', txt: 'Terakhir terlihat ' + hm(lv.t) + ' (' + dur(age) + ' lalu)' };
  }
  function kartu(r) {
    const P = A(), lv = r.lv || {}, sx = status(r), N = P ? P.NF : 0;
    const f = P && P.BY[lv.f];
    let now;
    if (sx.s === 'on') now = f ? `<div class="pl-now on">🔴 Sedang di: ${f[2]} <b>${esc(f[1])}</b>${lv.s ? ' · sejak ' + hm(lv.s) + ' (' + dur(Date.now() - lv.s) + ')' : ''}</div>` : '<div class="pl-now on">🟢 Online · di menu / halaman lain</div>';
    else now = `<div class="pl-now ${sx.s}">${sx.s === 'idle' ? '🟡' : '⚪'} ${esc(sx.txt)}</div>`;
    const akses = +r.fxa || 0, sc = [], ck = [];
    if (P) P.F.forEach(x => {
      const v = r['fx_' + x[0]], ada = v !== undefined && v !== '' && v !== null;
      if (x[3] === 'n' && ada && v !== '✓') sc.push(`<span>${x[2]} ${esc(x[1].replace(/ \(.*/, ''))}: ${esc(v)}</span>`);
      ck.push(`<div class="${ada ? 'y' : 'x'}">${ada ? '✓' : '○'} ${esc(x[1])}${x[3] === 'n' && ada && v !== '✓' ? ' · ' + esc(v) : ''}</div>`);
    });
    return `<div class="pl-c ${sx.s === 'off' ? 'off' : ''}"><div class="pl-n"><span class="pl-dot ${sx.s}"></span>${esc(r.n)}<em>${r.k === 'GURU' ? 'GURU' : esc(r.k ? r.k.slice(0, 1) + ' ' + r.k.slice(1) : '-')}</em></div>${now}
      <div class="small" style="font-size:.76rem;font-weight:800">Fitur diakses: ${akses} dari ${N}${r.fxm ? ' · ' + r.fxm + ' mnt di aplikasi' : ''}</div><div class="pl-bar"><i style="width:${N ? Math.round(akses / N * 100) : 0}%"></i></div>
      ${sc.length ? '<div class="pl-sc">' + sc.join('') + '</div>' : ''}<details><summary>Ceklis semua fitur</summary><div class="pl-ck">${ck.join('')}</div></details></div>`;
  }
  function html(kelas) {
    if (!isGuru()) return '<div class="pl"><p class="rt-note">Pantauan langsung khusus guru. Masuk sebagai guru dulu.</p></div>';
    let list = rows.filter(r => !kelas || r.k === kelas);
    const ord = { on: 0, idle: 1, off: 2 };
    list.sort((a, b) => ord[status(a).s] - ord[status(b).s] || String(a.k).localeCompare(String(b.k)) || a.n.localeCompare(b.n));
    const on = list.filter(r => status(r).s === 'on').length;
    const ks = Array.from(new Set(rows.map(r => r.k).filter(Boolean))).sort();
    return `<div class="pl"><div class="pl-top"><b>🔴 Pantauan langsung</b><small>${on} online dari ${list.length} · diperbarui ${upd ? hm(upd) : '…'} (tiap 5 dtk)</small>${kelas === undefined ? '' : ''}${'<select class="pl-k" aria-label="Pilih kelas"><option value="">Semua kelas</option>' + ks.map(k => `<option value="${esc(k)}" ${k === kelas ? 'selected' : ''}>Kelas ${esc(k.slice(0, 1) + ' ' + k.slice(1))}</option>`).join('') + '</select>'}</div>
      ${err ? `<p class="rt-note err">${esc(err)}</p>` : ''}${!C().online() ? '<p class="rt-note small">Mode lokal: hanya data di perangkat ini. Isi Firebase agar semua siswa terpantau.</p>' : ''}
      ${list.length ? '<div class="pl-grid">' + list.map(kartu).join('') + '</div>' : '<p class="rt-note">Belum ada siswa yang terdata untuk pilihan ini.</p>'}
      <p class="pl-ft">🟢 online (aktif ≤ 16 dtk) · 🟡 tidak aktif · ⚪ offline. Nilai dan ceklis yang sama juga ada di Rekap Nilai.</p></div>`;
  }
  const state = new WeakMap();
  function gambar(h) {
    try {
      if (!h.isConnected) return;
      const s = state.get(h) || { k: h.dataset.k || '' };
      const open = Array.from(h.querySelectorAll('details')).map(d => d.open);
      const sig = html(s.k);
      if (h.__sig === sig) return; h.__sig = sig;
      const sy = h.closest('.tv-body,.rk-scroll,.panel,#app'); const top = sy ? sy.scrollTop : 0;
      h.innerHTML = sig;
      Array.from(h.querySelectorAll('details')).forEach((d, i) => { if (open[i]) d.open = true; });
      if (sy) sy.scrollTop = top;
      const sel = h.querySelector('.pl-k'); if (sel) sel.onchange = () => { s.k = sel.value; state.set(h, s); h.dataset.k = sel.value; h.__sig = ''; gambar(h); };
      state.set(h, s);
    } catch (e) { }
  }
  const gambarSemua = () => hosts().forEach(gambar);

  function pasang(host, kelas) { host.classList.add('pl-host'); if (kelas) host.dataset.k = kelas; gambar(host); hidupkan(); }

  /* ---------- layar sendiri ---------- */
  PP.screens.pantau_live = function () {
    let un = null;
    return {
      html: '<div class="wrap"><div class="panel fill pad"><div class="gr-bar" id="plGr"></div><div id="plBody" style="overflow:auto;flex:1;min-height:0"></div></div></div>',
      mount(root) {
        try { un = PPGuru.bar(root.querySelector('#plGr')); } catch (e) { }
        const b = root.querySelector('#plBody'); pasang(b, '');
        try { const off = PPGuru.onChange(() => { b.__sig = ''; gambar(b); }); const p = un; un = () => { p && p(); off && off(); }; } catch (e) { }
      },
      unmount() { un && un(); }
    };
  };

  /* ---------- sisipan otomatis di layar guru yang ada ---------- */
  let raf = 0;
  const sisip = () => {
    raf = 0;
    try {
      if (!isGuru()) return;
      const rp = document.getElementById('rtPan');
      if (rp && rp.parentNode && !rp.parentNode.querySelector(':scope > .pl-embed')) {
        const d = document.createElement('div'); d.className = 'pl-embed pl-host'; d.style.marginTop = '10px'; rp.parentNode.appendChild(d);
        let k = ''; try { k = PPRotasi._t.pickKelas() || ''; } catch (e) { } pasang(d, k);
      }
      const on = document.querySelector('.tv-t.on[data-ms="ring"],.tv-t.on[data-pz="pan"]'), tb = document.querySelector('.tv-body');
      if (on && tb && !tb.querySelector('.pl-embed')) {
        const d = document.createElement('div'); d.className = 'pl-embed pl-host'; tb.appendChild(d);
        let k = ''; try { k = PPRotasi._t.pickKelas() || ''; } catch (e) { } pasang(d, k);
      }
      const rb = document.getElementById('rkBody');
      if (rb && rb.parentNode && !rb.parentNode.querySelector(':scope > .pl-btn') && PPGuru.isGuru()) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm red pl-btn'; b.textContent = '🔴 Pantauan langsung'; b.style.margin = '4px 0';
        b.onclick = () => PP.go('pantau_live'); rb.parentNode.insertBefore(b, rb);
      }
    } catch (e) { }
  };
  const root = document.getElementById('app') || document.body;
  new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(sisip); }).observe(root, { childList: true, subtree: true });

  window.PPLive = { muat, pasang, html };
})();
