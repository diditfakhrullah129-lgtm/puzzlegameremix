/* =========================================================
   STASIUN RAPI   (js/stasiun_rapi.js)
   Pasang PALING AKHIR di index.html (setelah js/keamanan.js dan file tambahan lain).
   Tidak mengubah berkas lain; hanya menambah gaya, petunjuk, dan pengaman.

   1. Tampilan guru Stasiun 1/2/3 (kerangka .tv-*) dibuat RINGKAS supaya tidak perlu gulir:
      tab satu baris, banner tipis, kartu dan tabel dipadatkan, tugas/petunjuk jadi dua kolom di layar lebar.
   2. Tombol "PILIH KELAS" di pojok kanan atas dibuat lebar, berlabel, dan berdenyut bila belum memilih kelas.
   3. Bilah petunjuk di bawah tab: menjelaskan tombol/pilihan pada tab yang sedang dibuka.
   4. Animasi: banner mengalir, tab "pop", kartu muncul bertahap, ikon melayang, petunjuk meluncur.
   5. Huruf: judul pakai Baloo 2, isi Nunito (sudah dimuat aplikasi), ukuran dirapikan.
   6. "Memuat…" Stasiun 1 yang tidak selesai: penyebab umum adalah pilihan kelas tersembunyi yang masih
      memegang fokus sehingga layar mengira siswa sedang mengetik dan menunda menggambar. Fokus dilepas otomatis.
      Bila tetap macet > 7 detik, muncul pesan jelas + tombol Coba lagi (dan tombol fitur untuk siswa).
   ========================================================= */
(function () {
  'use strict';
  if (window.__stasiunRapi) return; window.__stasiunRapi = 1;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- 1-5. GAYA ---------------- */
  const CSS = `
@keyframes sr-flow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes sr-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
@keyframes sr-slide{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
@keyframes sr-pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,221,87,.95)}60%{box-shadow:0 0 0 9px rgba(255,221,87,0)}}
@keyframes sr-bob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-3px) rotate(4deg)}}
@keyframes sr-spin{to{transform:rotate(360deg)}}

.tv-ban{border-radius:18px!important;padding:6px 12px!important;gap:10px!important;
  background:linear-gradient(110deg,var(--a),var(--b),var(--a))!important;background-size:220% 100%!important;
  animation:sr-flow 9s ease-in-out infinite!important;box-shadow:0 5px 0 rgba(0,0,0,.28),0 10px 18px rgba(0,0,0,.22)!important}
.tv-ban b{font-family:'Baloo 2','Nunito',system-ui,sans-serif!important;font-size:1.18rem!important;font-weight:800;line-height:1.05!important;letter-spacing:.2px}
.tv-ban small{font-family:'Nunito',system-ui,sans-serif;font-weight:700;font-size:.78rem!important;opacity:.95}
.tv-ic{font-size:1.9rem!important;animation:sr-bob 2.6s ease-in-out infinite!important}

/* pilih kelas: lebar, berlabel, berdenyut */
.tv-k{flex:none;width:auto!important;min-width:188px;max-width:46%;margin-left:auto;position:relative;padding-top:12px}
.tv-k .tvk-lb{position:absolute;top:-1px;left:8px;font:800 .62rem/1 'Baloo 2',Nunito,sans-serif;letter-spacing:.8px;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.45);text-transform:uppercase}
.tv-k .pp-pick{width:100%!important;max-width:none!important;min-height:38px;display:flex!important;align-items:center;justify-content:space-between;gap:8px}
.tv-k .pp-pick .pp-t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:900;font-size:.85rem}
.tv-k .pp-pick i{flex:none;font-style:normal;font-weight:900;font-size:.72rem;background:#3b2314;color:#ffe9a8;border-radius:999px;padding:3px 9px}
.tv-k .pp-pick:not(.has){animation:sr-pulse 1.5s ease-out infinite}
.tv-k select:not(.pp-hide){width:100%!important;max-width:none!important;min-height:38px!important;font-size:.85rem!important}

/* tab: satu baris */
.tv-tabs{display:grid!important;grid-auto-flow:column!important;grid-auto-columns:1fr!important;grid-template-columns:none!important;gap:6px!important}
.tv-t{font-family:'Baloo 2','Nunito',system-ui,sans-serif!important;font-weight:800!important;font-size:.78rem!important;line-height:1.05!important;padding:5px 3px 4px!important;border-radius:14px!important;min-width:0}
.tv-t i{font-size:1.3rem!important}
.tv-t.on{animation:sr-in .35s both!important;box-shadow:0 4px 0 rgba(0,0,0,.3),0 0 0 3px rgba(255,255,255,.55) inset!important}

/* bilah petunjuk */
.tvh{flex:none;display:flex;gap:9px;align-items:flex-start;padding:5px 10px 6px;border-radius:13px;border:2.5px solid #3b2314;
  background:linear-gradient(90deg,#fff6cf,#ffe6a0);color:#3b2314;font:700 .78rem/1.28 'Nunito',system-ui,sans-serif;animation:sr-slide .4s both;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.tvh>i{flex:none;font-style:normal;font-size:1.2rem;line-height:1.1;animation:sr-bob 2.4s ease-in-out infinite}
.tvh b{color:#b3341f}

/* isi: dipadatkan */
.tv-body{gap:6px!important;padding:2px!important;scrollbar-width:thin}
.tv-body>*{animation:sr-in .38s both}
.tv-body>*:nth-child(2){animation-delay:.06s}.tv-body>*:nth-child(3){animation-delay:.12s}.tv-body>*:nth-child(4){animation-delay:.18s}
.tv-body .rt-card{padding:7px 11px 8px!important;border-radius:14px!important;border-width:2.5px!important;box-shadow:0 3px 0 rgba(0,0,0,.16)}
.tv-body .rt-card>b{display:block;font:800 1rem/1.1 'Baloo 2','Nunito',sans-serif;margin-bottom:2px}
.tv-body .rt-card label{font-size:.7rem!important;margin:4px 0 1px!important;letter-spacing:.2px}
.tv-body .rt-in,.tv-body .rt-card input,.tv-body .rt-card select{min-height:34px!important;height:auto!important;padding:3px 8px!important;font-size:.86rem!important;border-radius:9px!important}
.tv-body .rt-chips{gap:5px!important;margin-top:3px!important}
.tv-body .rt-chip{min-height:30px!important;padding:2px 11px!important;font-size:.78rem!important;transition:transform .12s,box-shadow .12s}
.tv-body .rt-chip:hover{transform:translateY(-1px);box-shadow:0 3px 0 rgba(0,0,0,.2)}
.tv-body .rt-chip:active{transform:translateY(1px) scale(.97)}
.tv-body .rt-note,.tv-body p.small,.tv-body .rt-card p{font-size:.76rem!important;line-height:1.3!important;margin:2px 0!important}
.tv-body .rt-row{gap:6px!important}.tv-body .rt-row .btn,.tv-body .btn{min-height:34px!important;height:auto!important;padding:3px 12px!important;font-size:.82rem!important}
.tv-body .rt-tb th,.tv-body .rt-tb td{padding:2px 7px!important;font-size:.78rem!important;line-height:1.15!important}
.tv-body .rt-tb .rt-chip{min-width:34px!important;min-height:26px!important;padding:0 6px!important;border-radius:8px!important}
.tv-body .bar{height:10px!important;margin:5px 0!important}
.tv-body .rt-card h4,.tv-body .rt-card h3{font:800 .95rem 'Baloo 2','Nunito',sans-serif}
.tv-body .rt-card ol,.tv-body .rt-card ul{margin:3px 0 0;padding-left:1.25em;font-size:.8rem;line-height:1.3}
.tv-body .rt-card li{margin:1px 0;font-size:.8rem!important}
.tv-body .rt-card:has(> div[style*="margin:6px 0"]){display:grid;grid-template-columns:1fr;gap:0 18px}
.tv-body .rt-card:has(> div[style*="margin:6px 0"])>div[style*="margin:6px 0"]{margin:3px 0!important;font-size:.8rem}
.tv-body .rt-card:has(> div[style*="margin:6px 0"])>b,.tv-body .rt-card:has(> div[style*="margin:6px 0"])>p,.tv-body .rt-card:has(> div[style*="margin:6px 0"])>.rt-row{grid-column:1/-1}
@media (min-width:860px){
  .tv-body .rt-card ol{columns:2;column-gap:28px}.tv-body .rt-card ol li{break-inside:avoid}
  .tv-body .rt-card:has(> div[style*="margin:6px 0"]){grid-template-columns:1fr 1fr}
}
@media (max-width:560px){
  .tv-ban b{font-size:1rem!important}.tv-ban small{display:none}.tv-k{min-width:150px}
  .tv-t{font-size:.6rem!important}.tv-t i{font-size:1.05rem!important}
  .tvh{font-size:.7rem}
}
@media (max-height:620px){.tvh{display:none}.tv-ban small{display:none}}
@media (prefers-reduced-motion:reduce){.tv-ban,.tv-ic,.tv-t.on,.tv-body>*,.tvh,.tvh>i,.tv-k .pp-pick:not(.has){animation:none!important}}

/* cadangan Stasiun 1 */
.s1fb{margin:8px 0;padding:10px 12px;border:3px solid #3b2314;border-radius:16px;background:linear-gradient(135deg,#fff3cf,#ffe2a0);color:#3b2314;animation:sr-in .4s both}
.s1fb b{display:block;font:800 1.05rem 'Baloo 2','Nunito',sans-serif}.s1fb p{margin:4px 0;font:700 .82rem/1.3 Nunito,sans-serif}
.s1fb .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.s1fb .sp{display:inline-block;width:16px;height:16px;border:3px solid #b3341f;border-top-color:transparent;border-radius:50%;vertical-align:-3px;margin-right:6px;animation:sr-spin .8s linear infinite}
`;
  const st = document.createElement('style'); st.id = 'stasiunRapi'; st.textContent = CSS; document.head.appendChild(st);

  /* ---------------- 3. PETUNJUK PER TAB ---------------- */
  const HINT = {
    'pdf dan petunjuk': ['📄', 'Tekan <b>Unduh PDF puzzle</b> untuk mencetak (pilih ukuran 100%), atau <b>Buka di tab baru</b>. Ikuti langkah menyusun di bawahnya.'],
    'kelompok': ['👥', '<b>Menu ▾ Pilih kelompok</b> mengganti kelompok. Ketuk nama anggota: <b>✓</b> hadir, <b>✗</b> tidak hadir. Ganti kelas lewat <b>PILIH KELAS</b> di kanan atas.'],
    'tugas': ['🧩', 'Ketuk nama di bawah tiap puzzle untuk menunjuk penyusunnya (<b>hijau</b> = mengerjakan). <b>↺ Bagi ulang otomatis</b> membagi tugas sendiri.'],
    'ceklis': ['✅', 'Ketuk <b>○</b> setelah susunan puzzle diperiksa teman dan benar; <b>✓ hijau</b> = selesai. Tombol di bawah menghapus semua ceklis kelompok.'],
    'foto siswa': ['📷', 'Ketuk foto untuk memperbesar. <b>⟳ Segarkan</b> memuat foto terbaru yang diunggah siswa.'],
    'pantau': ['📊', 'Ringkasan semua kelompok. <b>Buka Station Rotation</b> untuk mengatur jadwal rotasi.'],
    'ringkasan': ['📊', 'Menampilkan berapa siswa yang sudah membuka tiap fitur. Ganti kelas lewat <b>PILIH KELAS</b> di kanan atas.'],
    'per kelompok': ['👥', 'Tanda <b>✓</b> berarti kelompok itu sudah membuka fitur tersebut (tanpa nilai, hanya ceklis).'],
    'info': ['ℹ️', 'Penjelasan cara kerja stasiun ini untuk guru.']
  };
  const tabName = t => { let s = ''; t.childNodes.forEach(n => { if (n.nodeType === 3) s += n.textContent; }); return s.trim().toLowerCase(); };
  function decorate() {
    $$('.tv-ban .tv-k').forEach(k => { if (!k.querySelector('.tvk-lb')) { const l = document.createElement('span'); l.className = 'tvk-lb'; l.textContent = 'Pilih kelas ▾'; k.insertBefore(l, k.firstChild); } });
    $$('.tv-tabs').forEach(tabs => {
      const on = tabs.querySelector('.tv-t.on'); if (!on) return;
      const key = tabName(on), h = HINT[key]; let bar = tabs.nextElementSibling;
      if (!bar || !bar.classList.contains('tvh')) { if (!h) return; bar = document.createElement('div'); bar.className = 'tvh'; tabs.parentNode.insertBefore(bar, tabs.nextSibling); }
      if (!h) { bar.remove(); return; }
      if (bar.dataset.k !== key) { bar.dataset.k = key; bar.innerHTML = '<i>' + h[0] + '</i><span>' + h[1] + '</span>'; bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    });
  }

  /* ---------------- 6. STASIUN 1: "Memuat…" TIDAK SELESAI ---------------- */
  const hid = s => { s = String(s).trim().toLowerCase(); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'n' + (h >>> 0).toString(36); };
  const TILES = [['v', '🎬', 'Video animasi', 'Tonton animasinya', 'video', '#ff9a4a|#e8451a'], ['b', '📖', 'Materi', 'Baca dan pelajari', 'materi_hub', '#4aa8ff|#1b5fd1'], ['e', '🧪', 'Eksplorasi Pythagoras', 'Geser dan amati', 'eksplorasiSlider', '#3fdc8a|#0f9a55'], ['d', '🧊', '3D Assemblr Edu', 'Putar objek 3D', 'eksplorasi', '#b98aff|#6a3fe0'], ['a', '📷', 'Scan Kamera AR', 'Arahkan kameramu', 'scan_ar', '#ff6b7e|#c8223a'], ['k', '📚', 'E-Book', 'Buka bukunya', 'ebook', '#ffd23f|#e08e00']];
  const isGuru = () => { try { return !!(PP.isTeacher && PP.isTeacher()); } catch (e) { return false; } };
  const myName = () => { try { return String((PP.nm && PP.nm()) || '').trim(); } catch (e) { return ''; } };
  const kelasNow = () => { const s = $('#msK'); return s ? s.value : ''; };
  const lkey = () => 'pp_mis_' + kelasNow() + '_' + hid(myName());
  const lrec = () => { try { return JSON.parse(localStorage.getItem(lkey()) || '{}') || {}; } catch (e) { return {}; } };
  let s1t = 0, s1diag = '';
  function blurHidden() { const a = document.activeElement; if (a && a.tagName === 'SELECT' && ($('#msBox') || document).contains(a)) a.blur(); }
  async function diag() {
    s1diag = '…'; const k = kelasNow();
    try { const v = await PPCloud.get('rotasi/' + k); s1diag = v === undefined ? 'Server tidak merespons (periksa sinyal atau coba beberapa saat lagi).' : v === null ? 'Belum ada jadwal rotasi untuk kelas ini. Guru perlu mengaturnya di Station Rotation.' : 'Data kelas ada di server, namun layar belum tergambar. Tekan Coba lagi.'; }
    catch (e) { s1diag = 'Tidak dapat menghubungi server.'; }
    const el = $('.s1fb .dg'); if (el) el.textContent = s1diag;
  }
  function showFallback(A) {
    if (A.querySelector('.s1fb')) return;
    const guru = isGuru(), r = lrec();
    const tiles = guru ? '' : '<div class="msh-grid" style="margin-top:6px">' + TILES.map((t, i) => { const c = t[5].split('|'); return '<button type="button" class="msh-b' + (r[t[0]] ? ' on' : '') + '" style="--c:' + c[0] + ';--c2:' + c[1] + ';--i:' + i + '" data-s1go="' + t[4] + '|' + t[0] + '"><span class="msh-ic">' + t[1] + '</span><b>' + t[2] + '</b><small>' + (r[t[0]] ? 'Sudah dibuka' : t[3]) + '</small></button>'; }).join('') + '</div>';
    const box = document.createElement('div'); box.className = 's1fb';
    box.innerHTML = '<b><span class="sp"></span>Data kelompok belum termuat</b><p class="dg">Memeriksa server…</p><div class="row"><button type="button" class="btn green" data-s1="retry">↻ Coba lagi</button>' + (guru ? '<button type="button" class="btn" data-s1="rot">Buka Station Rotation</button>' : '') + '</div>' + (guru ? '' : '<p>Sambil menunggu, kamu tetap bisa membuka fiturnya. Yang kamu buka dicatat di HP ini dan ikut tersimpan saat data sudah termuat.</p>') + tiles;
    A.appendChild(box); diag();
  }
  function s1tick() {
    const A = $('#msA'); if (!A) { s1t = 0; return; }
    const stuck = /Memuat/.test(A.textContent) && !(($('#msB') || {}).children || []).length;
    if (!stuck) { s1t = 0; return; }
    const now = Date.now(); if (!s1t) s1t = now;
    if (now - s1t > 1800) blurHidden();
    if (now - s1t > 7000) showFallback(A);
  }
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-s1go]');
    if (g) { const p = g.dataset.s1go.split('|'), k = kelasNow(); try { const r = lrec(); r[p[1]] = 1; r.t = Date.now(); if (k && myName()) localStorage.setItem(lkey(), JSON.stringify(r)); } catch (x) { } try { PP.go(p[0]); } catch (x) { } return; }
    const b = e.target.closest && e.target.closest('[data-s1]');
    if (b) { if (b.dataset.s1 === 'retry') { try { PP.go('misi_mandiri'); } catch (x) { location.reload(); } } else if (b.dataset.s1 === 'rot') { try { PP.go('rotasi'); } catch (x) { } } }
  }, true);

  /* fokus yang tertahan pada pilihan kelas tersembunyi: lepas setelah memilih */
  document.addEventListener('change', e => { const s = e.target; if (s && s.tagName === 'SELECT' && s.classList.contains('pp-hide')) setTimeout(() => { try { s.blur(); } catch (x) { } }, 60); }, true);

  /* ---------------- pemantau ---------------- */
  let raf = 0; const run = () => { raf = 0; try { decorate(); } catch (e) { } };
  const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(run); });
  const root = document.getElementById('app') || document.body; mo.observe(root, { childList: true, subtree: true });
  setInterval(() => { try { s1tick(); } catch (e) { } }, 1000);
  run();
  window.PPStasiunRapi = { decorate, hid };
})();
