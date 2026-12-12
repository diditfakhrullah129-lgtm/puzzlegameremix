/* LKPD Detektif: fitur tersendiri "Panel Guru" (layar penuh, terbagi per fungsi).
   Elemen guru yang sudah ada dipindah ke sini (id tetap), jadi semua fungsi lama tetap jalan.
   Dimuat di lkpd-detektif.html SETELAH skrip utama dan lkpd_baru.js. */
(function () {
  'use strict';
  if (window.__pgGuru) return; window.__pgGuru = true;
  const $ = id => document.getElementById(id);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const TABS = [
    ['home', '🏠', 'Beranda', 'c1', 'Beranda'], ['rekap', '📊', 'Rekap & Nilai', 'c2', 'Rekap'], ['pres', '🎬', 'Presentasi & Cek Hasil', 'c3', 'Hasil'],
    ['cetak', '🖨️', 'Cetak', 'c4', 'Cetak'], ['aman', '🔐', 'Keamanan', 'c5', 'Aman']];
  const ICON = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pgg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#3e6fd8"/></linearGradient><linearGradient id="pgg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe36a"/><stop offset="1" stop-color="#f2a91c"/></linearGradient></defs>' +
    '<path class="pg-sh" d="M32 4 L56 12 V30 C56 45 46 55 32 60 C18 55 8 45 8 30 V12 Z" fill="url(#pgg1)" stroke="#3a2012" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M32 9 L51 15 V30 C51 42 43 50 32 54 Z" fill="#fff" fill-opacity=".18"/>' +
    '<circle cx="29" cy="28" r="10" fill="#e8f7ff" stroke="#3a2012" stroke-width="3"/><path d="M36 35 L46 46" stroke="#3a2012" stroke-width="5" stroke-linecap="round"/><path d="M36 35 L46 46" stroke="#f2a91c" stroke-width="2" stroke-linecap="round"/>' +
    '<path class="pg-st" d="M29 21 L31 26 L36 26.5 L32 30 L33.5 35 L29 32 L24.5 35 L26 30 L22 26.5 L27 26 Z" fill="url(#pgg2)" stroke="#3a2012" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  const ov = el('div'); ov.id = 'pg'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Panel Guru LKPD Detektif');
  ov.innerHTML =
    '<div class="pg-bar"><span class="pg-logo">' + ICON + '</span><div class="pg-tt"><h2>Panel Guru</h2><p>LKPD Detektif Pythagoras</p></div><button type="button" class="pg-x" id="pgX">✕ Tutup</button></div>' +
    '<div class="pg-main"><nav class="pg-nav" role="tablist">' + TABS.map(t => '<button type="button" role="tab" class="pg-tab ' + t[3] + '" data-t="' + t[0] + '"><span class="pg-ti">' + t[1] + '</span><span class="pg-tl"><span class="pg-lg">' + t[2] + '</span><span class="pg-sh2">' + t[4] + '</span></span></button>').join('') + '</nav>' +
    '<div class="pg-body" id="pgBody">' +
    '<section class="pg-sec" data-t="home"><div class="pg-card pg-gate"><h3>🔑 Buka Panel Guru</h3><p class="pg-d">Masukkan kode guru untuk membuka rekap dan fitur penilaian. Bila Anda sudah masuk sebagai guru di aplikasi, panel terbuka otomatis.</p><div class="pg-gr" id="pgGate"></div></div>' +
    '<div class="pg-cards">' +
    '<button type="button" class="pg-card pg-go c2" data-go="rekap"><b>📊 Rekap & Nilai</b><span>Lihat nilai semua kelompok, <u>edit nilai</u>, <u>hapus</u> data, unduh Excel.</span></button>' +
    '<button type="button" class="pg-card pg-go c3" data-go="pres"><b>🎬 Presentasi & Cek Hasil</b><span>Cek ulang hasil LKPD tiap kelompok, tayangkan presentasi, hapus.</span></button>' +
    '<button type="button" class="pg-card pg-go c4" data-go="cetak"><b>🖨️ Cetak</b><span>Cetak rekap nilai dan kartu detektif.</span></button>' +
    '<button type="button" class="pg-card pg-go c5" data-go="aman"><b>🔐 Keamanan</b><span>Ganti password guru.</span></button>' +
    '<button type="button" class="pg-card pg-go c6" id="pgBoard"><b>🏆 Papan Nilai Kelas</b><span>Grafik nilai dan riwayat.</span></button></div></section>' +
    '<section class="pg-sec" data-t="rekap"><div class="pg-tool" id="pgRT"></div><div class="pg-empty">Belum ada data. Buka kunci dulu di Beranda.</div><div id="pgRK"></div></section>' +
    '<section class="pg-sec" data-t="pres"><div id="pgPR"></div></section>' +
    '<section class="pg-sec" data-t="cetak"><div class="pg-card"><h3>🖨️ Cetak Rekap Nilai</h3><p class="pg-d">Mencetak tabel nilai kelompok yang sedang tampil di tab Rekap & Nilai.</p><div class="pg-tool"><button type="button" class="pg-b" id="pgPrint">🖨️ Cetak rekap</button><button type="button" class="pg-b alt" data-go="rekap">Lihat rekap</button></div><p class="sync" id="pgPM"></p></div>' +
    '<div class="pg-card"><h3>📥 Kartu Detektif</h3><p class="pg-d">Kartu fisik untuk dicetak siswa.</p><div class="pg-tool"><a class="pg-b" href="kartu-detektif-pythagoras.pdf" target="_blank" rel="noopener">Lihat PDF kartu</a><a class="pg-b alt" href="kartu-detektif-pythagoras.pdf" download="Kartu-Detektif-Pythagoras.pdf">Unduh PDF</a></div></div></section>' +
    '<section class="pg-sec" data-t="aman"><div class="pg-card"><h3>🔐 Ganti Password Guru</h3><p class="pg-note">Buka kunci dulu di Beranda, lalu bagian ganti password muncul di sini.</p><div id="pgPW"></div></div></section>' +
    '</div></div><button type="button" class="pg-hint" id="pgHint" hidden><i>▼</i> Masih ada di bawah</button>';
  document.body.appendChild(ov);

  /* ---------- tombol masuk ---------- */
  const btn = el('button', 'pg-open', '<span class="pg-oi">' + ICON + '</span><span class="pg-ot"><b>PANEL GURU</b><small>Nilai · Edit · Rekap · Cetak</small></span>');
  btn.type = 'button'; btn.id = 'pgOpen'; btn.setAttribute('aria-label', 'Buka Panel Guru');
  const hero = document.querySelector('.lk-hero');
  (hero || document.querySelector('.wrap') || document.body).appendChild(btn);
  if (!hero) btn.classList.add('solo');

  /* ---------- pindahkan elemen guru yang sudah ada ---------- */
  let moved = false;
  function pindah() {
    if (moved) return; const rkc = $('rkc'), rk = $('rk'), rkt = $('rkt'), rkd = $('rkd'), rkm = $('rkm'), gp = $('gp');
    if (!rkc || !rk || !rkt || !gp) return; moved = true;
    const gate = $('pgGate'); gate.append(rkc, rk); if (rkm) gate.after(rkm);
    const tool = $('pgRT'); if (rkd) tool.appendChild(rkd);
    const rl = el('button', 'pg-b alt', '🔄 Muat ulang'); rl.type = 'button'; rl.id = 'pgRl'; rl.onclick = () => rk.click(); tool.prepend(rl);
    $('pgRK').appendChild(rkt); $('pgPW').appendChild(gp);
    const d = document.querySelector('details.lk-guru'); if (d) d.style.display = 'none';
    else { const dd = [...document.querySelectorAll('#s1 > details')].find(x => !x.classList.contains('lk-det')); if (dd) dd.style.display = 'none'; }
  }
  /* daftar presentasi/hasil siswa dipinjam sementara saat panel terbuka (siswa tetap melihatnya di tempat asal) */
  let gprHome = null;
  function pinjamGpr() { const g = $('gpr'); if (!g || gprHome) return; gprHome = document.createComment('gpr'); g.parentNode.insertBefore(gprHome, g); $('pgPR').appendChild(g); }
  function kembaliGpr() { const g = $('gpr'); if (g && gprHome && gprHome.parentNode) { gprHome.parentNode.insertBefore(g, gprHome); gprHome.remove(); } gprHome = null; }

  let tab = 'home';
  function show(t) {
    tab = t;
    ov.querySelectorAll('.pg-tab').forEach(b => { const on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    ov.querySelectorAll('.pg-sec').forEach(s => { const on = s.dataset.t === t; s.hidden = !on; if (on) { s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); } });
    const b = $('pgBody'); if (b) b.scrollTop = 0; cek();
  }
  function open() {
    pindah(); pinjamGpr(); ov.hidden = false; document.documentElement.classList.add('pg-aktif'); show('home');
    const rk = $('rk'); try { if (window.parent && window.parent !== window && window.parent.PPGuru && window.parent.PPGuru.isGuru()) rk.click(); } catch (e) { }
    setTimeout(() => { const i = $('rkc'); if (i && !i.value && window.innerWidth > 700) try { i.focus({ preventScroll: true }); } catch (e) { } }, 250);
  }
  function close() { ov.hidden = true; document.documentElement.classList.remove('pg-aktif'); kembaliGpr(); }
  btn.onclick = open; $('pgX').onclick = close;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden && $('hv') && $('hv').hidden) close(); });
  ov.addEventListener('click', e => {
    const t = e.target.closest('.pg-tab'); if (t) return show(t.dataset.t);
    const g = e.target.closest('[data-go]'); if (g) return show(g.dataset.go);
  });
  $('pgBoard').onclick = () => { close(); const b = $('bn'); if (b) b.click(); };

  /* setelah kunci terbuka dan rekap termuat, lompat ke tab Rekap */
  const rkt = () => $('rkt');
  new MutationObserver(() => { const r = rkt(); if (!ov.hidden && tab === 'home' && r && r.textContent.trim()) show('rekap'); cek(); }).observe(document.body, { childList: true, subtree: true });
  /* presentasi: setelah kunci terbuka, daftar muncul di tab Presentasi */

  /* ---------- cetak rekap ---------- */
  $('pgPrint').onclick = () => {
    const m = $('pgPM'), t = rkt() && rkt().querySelector('table');
    if (!t) { m.className = 'sync no'; m.textContent = 'Belum ada rekap. Buka kunci di Beranda lebih dulu.'; return; }
    const rows = [...t.querySelectorAll('tr')].map((tr, i) => '<tr>' + [...tr.children].slice(0, i ? 5 : 5).map(c => { const inp = c.querySelector('input'); return '<' + (i ? 'td' : 'th') + '>' + (inp ? inp.value : c.textContent).replace(/</g, '&lt;') + '</' + (i ? 'td' : 'th') + '>'; }).join('') + '</tr>').join('');
    let pa = $('pgPrintArea'); if (!pa) { pa = el('div'); pa.id = 'pgPrintArea'; document.body.appendChild(pa); }
    pa.innerHTML = '<h1>Rekap Nilai LKPD Detektif Pythagoras</h1><p>Dicetak: ' + new Date().toLocaleString('id-ID') + '</p><table>' + rows + '</table>';
    m.textContent = ''; document.documentElement.classList.add('pg-printing');
    setTimeout(() => { try { window.print(); } catch (e) { m.className = 'sync no'; m.textContent = 'Cetak tidak tersedia di tampilan ini. Unduh rekap Excel lalu cetak dari sana.'; } document.documentElement.classList.remove('pg-printing'); }, 60);
  };

  /* ---------- petunjuk gulir di dalam panel ---------- */
  const hint = $('pgHint'), body = $('pgBody');
  function cek() { if (ov.hidden || !body) { hint.hidden = true; return; } hint.hidden = !(body.scrollHeight - body.clientHeight > 20 && body.scrollTop + body.clientHeight < body.scrollHeight - 14); }
  body.addEventListener('scroll', cek, { passive: true }); addEventListener('resize', cek);
  hint.onclick = () => body.scrollBy({ top: Math.max(120, body.clientHeight * .8), behavior: 'smooth' });
  /* ---------- Media Kartu Detektif: isi penuh, kartu per kelompok ---------- */
  function mediaCantik() {
    const m = $('media'); if (!m || m.dataset.pgm) return;
    const t = m.querySelector('table.kt'); if (!t) return; m.dataset.pgm = 1; m.classList.add('pgm');
    const rows = [...t.querySelectorAll('tr')].slice(1);
    const cards = rows.map((tr, i) => { const c = tr.children;
      return '<div class="pgm-g g' + (i % 3) + '"><div class="pgm-gh"><b>' + (c[0] ? c[0].textContent : i + 1) + '</b><span>Kelompok ' + (c[0] ? c[0].textContent : i + 1) + '</span></div>' +
        '<div class="pgm-k">🃏 ' + (c[1] ? c[1].textContent : '') + '</div><div class="pgm-p">🖨️ ' + (c[2] ? c[2].innerHTML : '') + '</div></div>'; }).join('');
        const g = el('div', 'pgm-groups', '<div class="pgm-gt">Cetak halaman sesuai kelompokmu</div>' + cards);
    m.append(g);
    const d = m.querySelector('details'); if (d) d.style.display = 'none'; else t.style.display = 'none';
    const row2 = m.parentNode; if (row2 && row2.classList.contains('lk-row2')) row2.classList.add('pgm-wide');
  }
  setInterval(() => { pindah(); cek(); mediaCantik(); }, 900); pindah(); mediaCantik();
})();
