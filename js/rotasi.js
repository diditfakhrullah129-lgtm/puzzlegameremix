/* =========================================================
   STATION ROTATION — pembagian kelompok, jadwal rotasi, layar kelas (IFP),
   "Stasiun Saya" untuk siswa, nilai per stasiun, templat rencana pembelajaran,
   dan Stasiun 2 Puzzle Fisik (unduh PDF, pembagian tugas, ceklis, nilai ke Rekap Nilai).
   Dimuat SETELAH js/akses_siswa.js (paling akhir). Tidak mengubah berkas lain.
   Data: rooms/{KODE}/rotasi/{kelas}  (lewat PPCloud: Firebase bila diisi, lokal bila tidak)
   Made by Didit Fakhrullah
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.screens || !window.PPCloud || !window.PPAbsen) return;

  const C = () => window.PPCloud;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isGuru = () => { try { return !!PP.isTeacher(); } catch (e) { return false; } };
  const needGuru = (f, why) => { try { if (window.PPGuru && !PPGuru.isGuru()) return PPGuru.login(ok => ok && f(), why || 'mengatur Station Rotation'); } catch (e) { } f(); };
  const sameN = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  /* Nama siswa saat login kadang beda tulisan dengan daftar siswa (mis. "Didit" vs "Didit Fakhrullah"). canon() memetakan ke nama di daftar kelompok
     bila cocok persis (abaikan huruf besar/tanda baca) atau cocok sebagian dan hanya satu nama di daftar yang cocok. */
  const nk = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9\u00c0-\u024f ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const fz = (a, b) => { a = nk(a); b = nk(b); if (!a || !b) return false; if (a === b) return true; const ta = a.split(' '), tb = b.split(' '), sm = ta.length <= tb.length ? ta : tb, lg = ta.length <= tb.length ? tb : ta; return sm.every(t => lg.indexOf(t) >= 0); };
  let ROST = [];
  const rawNm = () => String(window.PP && PP.nm ? PP.nm() : '').trim();
  const canon = n => { n = String(n == null ? '' : n).trim(); if (!n || !ROST.length) return n; const e = ROST.filter(x => nk(x) === nk(n)); if (e.length) return e[0]; const f = ROST.filter(x => fz(x, n)); return f.length === 1 ? f[0] : n; };
  const me = () => canon(rawNm());
  const arr = x => Array.isArray(x) ? x.filter(v => v != null) : Object.keys(x || {}).sort((a, b) => a - b).map(k => x[k]);
  const normK = s => {                              // "VIII A", "8a", "8A" -> "8A"
    const raw = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const m = raw.match(/^(VIII|VII|IX|7|8|9)([A-J])$/);
    return m ? (({ VII: 7, VIII: 8, IX: 9 })[m[1]] || m[1]) + m[2] : raw;
  };
  const kLabel = k => k ? 'Kelas ' + k.slice(0, 1) + ' ' + k.slice(1) : '';
  const LSK = 'pp_rotasi_kelas';
  const pickKelas = () => {
    let k = ''; try { k = localStorage.getItem(LSK) || ''; } catch (e) { }
    if (isGuru()) { if (!k) { try { k = normK(PPAbsen.data().kelas); } catch (e) { } } }
    else { const p = normK(window.PPStore && PPStore.data && PPStore.data.kelas); if (PPAbsen.KELAS.indexOf(p) >= 0) k = p; }
    return PPAbsen.KELAS.indexOf(k) >= 0 ? k : '';
  };
  const setK = k => { try { localStorage.setItem(LSK, k); } catch (e) { } };
  /* PENTING: elemen #app dipakai ulang oleh semua layar. Pendengar event yang dipasang di sana
     harus dilepas saat layar ditutup, kalau tidak, klik di layar ini ikut memicu kode layar lain. */
  const listen = (bag, el, type, fn) => { el.addEventListener(type, fn); bag.push(() => el.removeEventListener(type, fn)); };
  const unlisten = bag => { while (bag.length) { try { bag.pop()(); } catch (e) { } } };
  const setTitle = t => { const h = document.getElementById('hudTitle'); if (h) h.textContent = t; };

  /* ---------- model data ---------- */
  const JENIS = { o: 'Online mandiri', g: 'Dipimpin guru', k: 'Kolaborasi', p: 'Praktik fisik' };
  const IKON = { o: '💻', g: '👩‍🏫', k: '🤝', p: '🧩' };
  const RUTE = [['', 'Tanpa tombol'], ['peta', 'Peta Petualangan'], ['materi_hub', 'Materi Pembelajaran'], ['buku', 'Buku Digital'], ['kuis', 'Kuis Interaktif'], ['games', 'Game dan Tantangan'], ['jelajah', 'Jelajah Dunia'], ['eksplorasiSlider', 'Eksplorasi Slider'], ['rangka3d', 'Rangka Atap 3D'], ['lkpd', 'LKPD Proyek'], ['misi_mandiri', 'Stasiun 1: Video, Materi, Eksplorasi, Scan AR, E-Book'],['scan_ar', 'Scan Kamera AR'], ['lkpd_detektif', 'LKPD Detektif (kartu)'], ['puzzle_stasiun', 'Puzzle Pythagoras (fisik)']];
  const rLabel = r => (RUTE.filter(x => x[0] === r)[0] || [0, r])[1];
  const DEF_ST = [
    { i: 'A', n: 'Video, Materi, Eksplorasi, Scan AR, E-Book', j: 'o', t: 'Pilih sendiri fitur belajar yang kamu mau: video animasi, materi, eksplorasi Pythagoras, 3D Assemblr Edu, scan kamera AR, atau e-book. Tidak harus semuanya dibuka.', r: 'misi_mandiri' },
    { i: 'B', n: 'Puzzle Pythagoras (fisik)', j: 'p', t: 'Susun puzzle fisik bersama kelompok di meja. Ceklis hasil dan nama anggota di aplikasi.', r: 'puzzle_stasiun' },
    { i: 'C', n: 'LKPD Detektif (kartu)', j: 'k', t: 'Cari jawaban di kartu detektif, lalu isi angkanya di LKPD Detektif. Nilai dihitung otomatis di halaman itu.', r: 'lkpd_detektif' }
  ];
  const DEF_D = { i: 'D', n: 'Dipimpin Guru', j: 'g', t: 'Bersama guru: diskusi, penguatan konsep, dan tanya jawab tentang Teorema Pythagoras.', r: '' };
  const KS0 = [{ a: 1, b: 5 }, { a: 6, b: 10 }, { a: 11, b: 14 }];     // set kartu LKPD Detektif (nomor kartu 1-14)
  const newDoc = () => ({ v: 1, dur: 15, st: DEF_ST.map(s => Object.assign({}, s)), g: [], run: { on: false, s: 0, a: 0 }, skor: {}, puz: {}, tj: '', tp: 'Teorema Pythagoras' });
  const norm0 = d => {                                // Firebase membuang array/objek kosong: pulihkan bentuknya
    d = d || {};
    const o = newDoc();
    o.dur = Math.max(5, Math.min(60, +d.dur || 15));
    const st = arr(d.st).map((s, i) => ({ i: String(s.i || 'ABCDE'[i] || i + 1), n: String(s.n || ''), j: JENIS[s.j] ? s.j : 'o', t: String(s.t || ''), r: String(s.r || '') }));
    st.forEach(x => { if (x.r === 'misi_mandiri' && (x.t === 'Kerjakan sendiri: baca materi, tonton video animasi, isi tabel eksplorasi, lalu kuis (target skor 70).' || !x.t) && (x.n === 'Misi Belajar Mandiri' || !x.n)) { x.n = 'Video, Materi, Eksplorasi, Scan AR, E-Book'; x.t = 'Pilih sendiri fitur belajar yang kamu mau: video animasi, materi, eksplorasi Pythagoras, 3D Assemblr Edu, scan kamera AR, atau e-book. Tidak harus semuanya dibuka.'; } });   // teks bawaan lama diganti yang baru; teks buatan guru tidak disentuh
    st.forEach(x => { if (x.r === 'misi_mandiri' && (x.n === 'Video, Scan AR, Materi') && (x.t === 'Tonton video animasi, scan AR puzzle yang sudah disediakan, lalu pelajari materi pembelajaran.' || !x.t)) { x.n = 'Video, Materi, Eksplorasi, Scan AR, E-Book'; x.t = 'Pilih sendiri fitur belajar yang kamu mau: video animasi, materi, eksplorasi Pythagoras, 3D Assemblr Edu, scan kamera AR, atau e-book. Tidak harus semuanya dibuka.'; } });
    st.forEach(x => { if (x.r === 'lkpd') { const c = DEF_ST[2]; x.r = c.r; x.n = c.n; x.j = c.j; x.t = c.t; } });   // LKPD Proyek tidak dipakai lagi: stasiun 3 = LKPD Detektif
    if (st.length) o.st = st;
    while (o.st.length < 3) o.st.push(Object.assign({}, o.st.length < 3 && DEF_ST[o.st.length] ? DEF_ST[o.st.length] : DEF_D));   // pilihan stasiun hanya 3 atau 4
    if (o.st.length > 4) o.st.length = 4;
    o.g = arr(d.g).map(g => { const q = { i: String(g.i), n: String(g.n || ''), m: arr(g.m).map(String) }; const sv = parseInt(g.s, 10); if (sv >= 0) q.s = sv; const ov = parseInt(g.o, 10); if (ov >= 0) q.o = ov; return q; });
    o.det = d.det && typeof d.det === 'object' ? d.det : {};
    o.mis = d.mis && typeof d.mis === 'object' ? d.mis : {};
    o.ks = arr(d.ks).map(x => ({ a: Math.max(1, Math.min(14, parseInt(x.a, 10) || 1)), b: Math.max(1, Math.min(14, parseInt(x.b, 10) || 1)) })).map(x => x.a <= x.b ? x : { a: x.b, b: x.a });
    if (!o.ks.length) o.ks = KS0.map(x => Object.assign({}, x));
    o.run = Object.assign({ on: false, s: 0, a: 0 }, d.run || {}); o.run.on = !!o.run.on; o.run.s = +o.run.s || 0; o.run.a = +o.run.a || 0;
    o.skor = d.skor && typeof d.skor === 'object' ? d.skor : {};
    o.puz = d.puz && typeof d.puz === 'object' ? d.puz : {};
    o.tj = String(d.tj || ''); o.tp = String(d.tp || o.tp);
    if (d.evl && typeof d.evl === 'object' && +d.evl.t > 0) o.evl = { t: +d.evl.t, m: Math.max(3, Math.min(30, +d.evl.m || 10)) };   // pemicu Evaluasi Jelajah Dunia
    return o;
  };
  const norm = d => { const r = norm0(d); try { const all = []; (r.g || []).forEach(g => (g.m || []).forEach(n => all.push(n))); if (all.length) ROST = all; } catch (e) { } return r; };
  const hid = s => { s = String(s).trim().toLowerCase(); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'n' + (h >>> 0).toString(36); };
  /* waktu & giliran */
  const durMs = d => d.dur * 60000;
  const elapsed = d => d.run.a + (d.run.on ? Math.max(0, Date.now() - d.run.s) : 0);
  const state = d => {
    const S = d.st.length, tot = S * durMs(d), e = elapsed(d), done = e >= tot;
    return { S, e, done, rd: done ? S - 1 : Math.floor(e / durMs(d)), left: done ? 0 : durMs(d) - (e % durMs(d)), started: d.run.on || d.run.a > 0 };
  };
  const offOf = (d, gi) => { const g = d.g[gi]; return g && Number.isInteger(g.o) && g.o >= 0 ? g.o : gi; };   // stasiun awal kelompok (bisa diatur guru)
  const stOf = (d, gi, rd) => d.st[(offOf(d, gi) + rd) % d.st.length];
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const act = {
    start: d => { d.run = { on: true, s: Date.now(), a: d.run.a }; },
    pause: d => { d.run = { on: false, s: 0, a: elapsed(d) }; },
    reset: d => { d.run = { on: false, s: 0, a: 0 }; Object.keys(warned2).forEach(q => delete warned2[q]); },
    next: d => { const x = state(d); d.run = { on: d.run.on, s: d.run.on ? Date.now() : 0, a: Math.min((x.rd + 1) * durMs(d), x.S * durMs(d)) }; },
    prev: d => { const x = state(d); d.run = { on: d.run.on, s: d.run.on ? Date.now() : 0, a: Math.max(0, (x.rd - 1) * durMs(d)) }; }
  };
  const pushRun = (k, d) => C().put('rotasi/' + k + '/run', d.run);
  /* nilai stasiun siswa = rata-rata nilai kelompoknya */
  const stnOf = (d, nama) => {
    if (!d) return '';
    const g = d.g.filter(x => x.m.some(n => sameN(n, nama)))[0]; if (!g) return '';
    const v = Object.values((d.skor && d.skor[g.i]) || {}).map(Number).filter(x => isFinite(x));
    return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : '';
  };
  const cache = {};
  const ensure = async k => { k = normK(k); if (!k) return null; try { const v = await C().get('rotasi/' + k); if (v !== undefined) cache[k] = v ? norm(v) : null; } catch (e) { } return cache[k] || null; };
  const roster = async k => {
    const ros = (await C().get('absen/roster/' + k)) || {};
    return Object.keys(ros).filter(id => ros[id] && typeof ros[id].n === 'string').map(id => ({ n: ros[id].n, o: +ros[id].o || 0 })).sort((a, b) => a.o - b.o || a.n.localeCompare(b.n)).map(x => x.n);
  };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  /* stasiun kembar (nama atau tujuan sama) membuat rotasi tampak mengulang di tempat yang sama */
  /* ---------- tampilan guru: banner + tombol tab (tanpa scroll halaman) ---------- */
  const tvCss = () => {
    if (document.getElementById('tvCss')) return; const c = document.createElement('style'); c.id = 'tvCss';
    c.textContent = '.tv-ban{flex:none;position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:16px;border:3px solid #3b2314;color:#fff;background:linear-gradient(120deg,var(--a),var(--b));box-shadow:0 4px 0 #0003}' +
      '.tv-ban::after{content:"";position:absolute;top:0;bottom:0;width:60px;left:-80px;background:linear-gradient(100deg,transparent,#fff5,transparent);transform:skewX(-20deg);animation:tvShine 4.5s ease-in-out infinite}' +
      '.tv-ic{font-size:2rem;line-height:1;animation:tvBob 2.6s ease-in-out infinite;filter:drop-shadow(0 3px 0 #0004)}.tv-ban b{display:block;font-size:1.02rem;line-height:1.15;text-shadow:0 2px 0 #0004}.tv-ban small{display:block;font-size:.78rem;opacity:.95;line-height:1.2}' +
      '.tv-k{flex:none;margin-left:auto;width:136px}.tv-k select{width:100%!important;max-width:136px;margin:0!important;padding:2px 4px!important;font-size:.72rem!important;min-height:0!important;height:auto!important}.tv-ban b{font-size:.9rem!important}@media (max-width:520px){.tv-ban small{display:none}}' +
      '.tv-tabs{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:6px}' +
      '.tv-t{border:3px solid #3b2314;border-radius:13px;padding:5px 2px 4px;background:#fff8e0;color:#3b2314;font:800 .72rem/1.15 Nunito,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px;box-shadow:0 3px 0 #0003;transition:transform .15s}' +
      '.tv-t i{font-style:normal;font-size:1.25rem;line-height:1.1}.tv-t:active{transform:translateY(2px)}.tv-t.on{background:linear-gradient(160deg,var(--a),var(--b));color:#fff;transform:translateY(-1px);animation:tvPop .35s}' +
      '.tv-body{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:8px;padding:2px}' +
      '@keyframes tvShine{0%,55%{left:-80px}100%{left:120%}}@keyframes tvBob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-4px) rotate(4deg)}}@keyframes tvPop{0%{transform:scale(.9)}70%{transform:scale(1.05)}100%{transform:scale(1)}}' +
      '@media (max-height:600px){.tv-ic{font-size:1.5rem}.tv-ban{padding:5px 10px}.tv-ban small{display:none}.tv-t{padding:3px 2px}.tv-t i{font-size:1.05rem}}' +
      '@media (prefers-reduced-motion:reduce){.tv-ban::after,.tv-ic,.tv-t.on{animation:none}}';
    document.head.appendChild(c);
  };
  const tvShell = (o) => {
    tvCss();
    return '<div class="tv-ban" style="--a:' + o.a + ';--b:' + o.b + '"><span class="tv-ic">' + o.ic + '</span><div style="min-width:0"><b>' + o.t + '</b><small>' + o.s + '</small></div>' + (o.k ? '<div class="tv-k">' + o.k + '</div>' : '') + '</div>' +
      '<div class="tv-tabs" style="--a:' + o.a + ';--b:' + o.b + '">' + o.tabs.map(t => '<button type="button" class="tv-t' + (t[0] === o.on ? ' on' : '') + '" data-' + o.at + '="tv|' + t[0] + '"><i>' + t[1] + '</i>' + t[2] + '</button>').join('') + '</div>' +
      '<div class="tv-body">' + o.body + '</div>';
  };
  const dupSt = d => { const o = []; d.st.forEach((a, i) => d.st.forEach((b, j) => { if (j > i && ((a.n || '').trim().toLowerCase() === (b.n || '').trim().toLowerCase() || (a.r && a.r === b.r && /puzzle_stasiun|misi_mandiri|lkpd_detektif/.test(a.r)))) o.push(a.i + ' dan ' + b.i); })); return o; };
  const dupNote = d => { const x = dupSt(d); return x.length ? `<p class="err" style="margin:6px 0">⚠ Stasiun ${x.join(', ')} memakai nama/tujuan yang sama, jadi di jadwal tampak mengulang tempat yang sama. Ubah nama atau tujuan salah satunya, lalu tekan Simpan.</p>` : ''; };
  /* peringatan sisa 2 menit: bunyi bel + suara, sekali per rotasi */
  const warned2 = {};
  const warn2 = (key, d, x, cb) => {
    if (!d || !x.started || x.done || !d.run.on || x.left > 120000 || x.left <= 0 || durMs(d) <= 150000) return;
    const id = key + '|' + x.rd; if (warned2[id]) return; warned2[id] = 1;
    beep(4);
    try { if (window.speechSynthesis && !(window.PPAudio && PPAudio.set && PPAudio.set.master === false)) { const u = new SpeechSynthesisUtterance('Perhatian. Waktu rotasi tersisa dua menit.'); u.lang = 'id-ID'; u.rate = 0.95; setTimeout(() => speechSynthesis.speak(u), 900); } } catch (e) { }
    try { cb && cb(); } catch (e) { }
  };

  /* bel sederhana (tanpa berkas audio) */
  let ac = null;
  const beep = n => {
    try {
      if (window.PPAudio && PPAudio.set && (PPAudio.set.master === false || PPAudio.set.sfxOn === false)) return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      let t = ac.currentTime;
      for (let i = 0; i < (n || 3); i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = i % 2 ? 880 : 660; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.4); t += 0.45; }
    } catch (e) { }
  };

  /* ---------- gaya ---------- */
  const st = document.createElement('style');
  st.textContent = `.rt{display:flex;flex-direction:column;gap:10px}.rt h3{margin:0;font-size:1.05rem}.rt-row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
  .rt-g{border:3px solid #3b2314;border-radius:14px;background:#fff8e0;padding:8px 10px;color:#3b2314}.rt-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .rt-chip{min-height:44px;padding:6px 12px;border:2px solid #3b2314;border-radius:999px;background:#fff;color:#3b2314;font:800 14px Nunito,sans-serif;cursor:pointer}
  .rt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
  .rt-card{border:3px solid #3b2314;border-radius:14px;background:#fff8e0;padding:10px;color:#3b2314}.rt-card label{display:block;font-weight:800;font-size:.8rem;margin:6px 0 2px}
  .rt-card input,.rt-card select,.rt-card textarea,.rt-in{width:100%;min-height:44px;padding:6px 8px;border:2px solid #3b2314;border-radius:10px;font:700 14px Nunito,sans-serif;background:#fff;color:#3b2314}
  .rt-card textarea{min-height:70px}.rt-tb{border-collapse:collapse;width:100%;font-size:.85rem;color:#3b2314}.rt-tb th,.rt-tb td{border:2px solid #3b2314;padding:6px;text-align:left;background:#fffdf3}.rt-tb th{background:#f3d994}
  .rt-tb input{width:70px;min-height:40px;border:2px solid #3b2314;border-radius:8px;padding:4px;font:800 14px Nunito,sans-serif}
  .rt-scroll{overflow-x:auto}.rt-pre{white-space:pre-wrap;background:#fffdf3;border:2px solid #3b2314;border-radius:10px;padding:10px;font:600 13px/1.5 Nunito,sans-serif;color:#3b2314;max-height:46vh;overflow:auto}
  .rt-time{font:900 clamp(3rem,13vw,8rem)/1 Nunito,sans-serif;text-align:center;color:#3b2314}.rt-sub{text-align:center;font-weight:800;font-size:clamp(1rem,2.6vw,1.6rem);color:#3b2314}
  .rt-big .rt-grid{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.rt-stn{display:flex;gap:10px;align-items:center;margin:6px 0}.rt-stn b{font-size:clamp(1rem,2.2vw,1.5rem)}.rt-ic{font-size:2rem}
  .rt-fl{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(20,10,0,.82);color:#ffd34d;font:900 clamp(2rem,9vw,6rem) Nunito,sans-serif;text-align:center;padding:20px}
  .rt-step{display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;font-weight:700;color:#3b2314}.rt-step.on{background:#ffd34d;font-weight:900}.rt-step.dn{opacity:.55}
  .rt-note{font-size:.82rem;color:#5a3a1b;margin:0}`;
  document.head.appendChild(st);

  /* ---------- gaya tambahan: tampilan HP dan IFP untuk layar Stasiun 1, 2, 3 ---------- */
  const st2 = document.createElement('style');
  st2.textContent = `.pp-st.wrap.narrow{max-width:780px}.pp-st .rt-card{padding:12px}.pp-st .rt-chips{gap:8px}
  .pp-st .rt-tb th:first-child,.pp-st .rt-tb td:first-child{position:sticky;left:0;z-index:1}
  .hub-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:14px 0}
  .hub-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:clamp(110px,24vh,230px);padding:12px 10px;border:3px solid #4a2a1d;border-radius:18px;background:linear-gradient(#ff9bb8,#e0507d);color:#fff;cursor:pointer;font-family:inherit;box-shadow:0 5px 0 #9c2f55;text-shadow:0 1px 2px rgba(0,0,0,.35);text-align:center}
  .hub-btn:active{transform:translateY(3px);box-shadow:0 2px 0 #9c2f55}
  .hub-ic{font-size:clamp(2rem,6.5vh,4.2rem);line-height:1}.hub-tx{display:flex;flex-direction:column;align-items:center;gap:4px}
  .hub-t{font-size:clamp(1.1rem,3vh,2.1rem);font-weight:800}.hub-d{font-size:clamp(.8rem,1.9vh,1.3rem);font-weight:600;line-height:1.3}
  .ks-sel{max-width:260px}
  @media (max-width:640px){
    .hub-grid{grid-template-columns:1fr;gap:10px;margin:10px 0}
    .hub-btn{flex-direction:row;justify-content:flex-start;gap:14px;min-height:84px;padding:10px 14px;text-align:left}.hub-tx{align-items:flex-start}
    .pp-st .rt-row{flex-direction:column;align-items:stretch}.pp-st .rt-row .btn{width:100%}
    .pp-st .rt-card{padding:9px}.pp-st .rt-tb{font-size:.8rem}.pp-st .rt-tb th,.pp-st .rt-tb td{padding:5px}.pp-st .rt-tb input{width:62px}
    .ks-sel{max-width:none}
  }
  @media (max-height:520px) and (min-aspect-ratio:3/2){.hub-btn{min-height:90px}.hub-d{display:none}}
  @media (min-width:1400px){
    .pp-st.wrap.narrow{max-width:min(1280px,94vw)}.pp-st .panel{font-size:1.3rem}.pp-st .h-title{font-size:2.1rem}
    .pp-st .btn{min-height:62px;font-size:1.25rem;padding:8px 22px}.pp-st .rt-chip{min-height:58px;font-size:1.1rem;padding:8px 18px}
    .pp-st .rt-card input,.pp-st .rt-card select,.pp-st .rt-in{min-height:58px;font-size:1.15rem}
    .pp-st .rt-tb{font-size:1.1rem}.pp-st .rt-tb th,.pp-st .rt-tb td{padding:10px}.pp-st .rt-tb input{width:100px;min-height:52px;font-size:1.1rem}
    .pp-st .rt-note,.pp-st .small{font-size:1rem}.rt-big .rt-card{padding:18px}.rt-big .rt-card .small{font-size:1.2rem}
  }
  .scan-ov{position:fixed;inset:0;z-index:100000;background:#0b0b0f;color:#fff;display:flex;flex-direction:column;font-family:inherit}
  .scan-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top))}.scan-top b{font-size:1.2rem}
  .scan-stage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#000}.scan-stage video{width:100%;height:100%;object-fit:cover}
  .scan-frame{position:absolute;width:min(72vw,56vh,440px);aspect-ratio:1;border:4px solid #7ed36b;border-radius:20px;box-shadow:0 0 0 9999px rgba(0,0,0,.5);pointer-events:none}
  .scan-msg{position:absolute;left:12px;right:12px;bottom:14px;text-align:center;padding:10px 14px;border-radius:14px;background:rgba(0,0,0,.6);font-weight:700;line-height:1.35}
  .scan-res{padding:12px 14px;background:#1b1a22;border-top:3px solid #ffd34d;max-height:46vh;overflow:auto}.scan-lab{margin:0 0 4px;color:#ffd34d;font-weight:800}
  .scan-txt{background:#0b0b0f;border-radius:12px;padding:10px 12px;word-break:break-all;font-size:1.05rem;line-height:1.4;user-select:text}
  .scan-warn{margin:8px 0 0;color:#ffb4a8;font-weight:700;font-size:.92rem}.scan-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
  .scan-bar{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:12px 14px;padding-bottom:max(12px,env(safe-area-inset-bottom))}
  .scan-btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 18px;border-radius:14px;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;font:inherit;font-weight:800;cursor:pointer}
  .scan-btn:active{transform:translateY(2px)}.scan-go{background:#2e8b3a;border-color:#7ed36b}
  @media (max-width:640px){.scan-row .scan-btn,.scan-bar .scan-btn{flex:1 1 44%}}
  @media (min-width:1400px){.scan-btn{min-height:68px;font-size:1.3rem;padding:0 28px}.scan-top b{font-size:1.8rem}.scan-msg{font-size:1.3rem}.scan-txt{font-size:1.4rem}}
  `;
  document.head.appendChild(st2);


  /* ---------- koneksi siswa (hadir di server) & pemeriksaan sebelum mulai ---------- */
  const PRES_MS = 50000;
  /* cari catatan siswa (hadir/aktivitas) untuk anggota n: kunci nama persis, lalu nama sama, lalu cocok sebagian yang tidak ambigu */
  const byName = (map, n) => {
    if (!map || typeof map !== 'object') return null; const r = map[hid(n)]; if (r) return r; const ks = Object.keys(map);
    for (const k of ks) { const x = map[k]; if (x && x.n && nk(x.n) === nk(n)) return x; }
    for (const k of ks) { const x = map[k]; if (!x || !x.n || ROST.some(m => nk(m) === nk(x.n))) continue; if (fz(x.n, n) && ROST.filter(m => fz(m, x.n)).length === 1) return x; }
    return null;
  };
  const presOn = (pres, n) => { const r = byName(pres, n); return !!(r && Date.now() - (+r.t || 0) < PRES_MS); };
  const presSum = (d, pres) => { const all = [], off = []; d.g.forEach(g => g.m.forEach(n => { all.push(n); if (!presOn(pres, n)) off.push(n); })); return { all, off, on: all.length - off.length }; };
  /* ---- Pantauan guru: apa yang sedang dan sudah dikerjakan tiap siswa (data dari rotasi_otomatis.js) ---- */
  const FLAB = { v: ['🎬', 'Video animasi'], a: ['📷', 'Scan Kamera AR'], b: ['📖', 'Materi Pembelajaran'], e: ['🧪', 'Eksplorasi Pythagoras (materi)'], d: ['🧊', '3D Assemblr Edu'], k: ['📚', 'E-Book'], q: ['📝', 'Kuis'], dl: ['📄', 'Unduh PDF puzzle'], pz: ['🧩', 'Mengerjakan puzzle'], dt: ['🕵️', 'LKPD Detektif'] };
  const FEATS = { misi_mandiri: ['v', 'b', 'e', 'd', 'a', 'k'], puzzle_stasiun: ['dl', 'pz'], lkpd_detektif: ['dt'] };
  const NOW = { v: 'sedang menonton video animasi', a: 'sedang membuka Scan Kamera AR', b: 'sedang membaca materi', e: 'sedang membuka eksplorasi Pythagoras', d: 'sedang membuka 3D Assemblr Edu', k: 'sedang membuka e-book', q: 'sedang mengerjakan kuis', pz: 'sedang di halaman puzzle', dt: 'sedang mengerjakan LKPD Detektif', m: 'sedang di halaman Misi Mandiri' };
  const hm = t => { const x = new Date(t); return String(x.getHours()).padStart(2, '0') + '.' + String(x.getMinutes()).padStart(2, '0'); };
  const dur = ms => { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? s + ' dtk' : Math.round(s / 60) + ' mnt'; };
  const OPEN = { v: 1, b: 1, e: 1, d: 1, a: 1, k: 1 };   // fitur Stasiun 1: cukup dibuka (siswa bebas memilih)
  const featChip = (e, f, nowF) => {
    const L = FLAB[f] || ['•', f], o = e && e.o, dn = e && e.d, live = nowF === f && !dn;
    let st = '○ belum dibuka', bg = '#fff7e0', bd = '#a89a80', col = '#6b5a45';
    if (OPEN[f]) { if (o || dn) { bg = '#c9efc2'; bd = '#2e8b3a'; col = '#14532d'; st = (live || (nowF === f) ? '🔴 sedang dibuka sekarang · ' : '✅ ') + 'sudah dibuka ' + hm(o || dn); } return `<div style="display:flex;gap:6px;align-items:flex-start;margin:3px 0;padding:4px 8px;border:2px solid ${bd};border-radius:10px;background:${bg};color:${col};font-size:.82rem;font-weight:700"><span>${L[0]}</span><span><b>${esc(L[1])}</b><br><small style="font-weight:700">${esc(st)}</small></span></div>`; }
    if (dn) { bg = '#c9efc2'; bd = '#2e8b3a'; col = '#14532d'; st = '✅ selesai ' + hm(e.d) + (o ? ' · dibuka ' + hm(o) + ' (' + dur(e.d - o) + ')' : '') + (e.p || !o ? ' · ⚠ tercatat tanpa dibuka di rotasi ini' : ''); }
    else if (o) { bg = '#fff0b3'; bd = '#d9a300'; col = '#7a5300'; st = (live ? '🔴 sedang dikerjakan' : '⏳ dibuka') + ' · mulai ' + hm(o); }
    return `<div style="display:flex;gap:6px;align-items:flex-start;margin:3px 0;padding:4px 8px;border:2px solid ${bd};border-radius:10px;background:${bg};color:${col};font-size:.82rem;font-weight:700"><span>${L[0]}</span><span><b>${esc(L[1])}</b><br><small style="font-weight:700">${esc(st)}</small></span></div>`;
  };
  const panHtml = (d, akt, pres) => {
    if (!d.g.length) return '<p class="rt-note">Belum ada kelompok. Bagi kelompok dulu di tab Kelompok.</p>';
    const x = state(d); akt = akt && typeof akt === 'object' ? akt : {};
    if (!x.started) return '<p class="rt-note">Station Rotation belum dimulai. Begitu guru menekan Mulai, tampilan ini otomatis menampilkan semua siswa, kelompok, stasiun, dan fitur yang mereka buka.</p>';
    const sm = presSum(d, pres);
    let h = `<div class="rt-g" style="margin-bottom:8px"><b>🔎 Pantauan · Rotasi ${Math.min(x.rd + 1, x.S)} dari ${x.S}</b> <span class="small">· ${x.done ? 'selesai' : (d.run.on ? 'berjalan' : 'dijeda')} · sisa ${fmt(x.left)} · terhubung ${sm.on} dari ${sm.all.length}</span><p class="small" style="margin:4px 0 0">Daftar ini mengikuti rotasi sekarang. Catatan rotasi sebelumnya tetap tersimpan di bawah nama siswa.</p></div>`;
    h += '<div class="rt-grid">' + d.g.map((g, gi) => {
      const s = stOf(d, gi, Math.min(x.rd, x.S - 1)), fs = FEATS[s.r] || [];
      return `<div class="rt-g"><b>${esc(g.n)}</b> <span class="small">· 📍 Stasiun ${esc(s.i)}: ${esc(s.n)}</span>` + (g.m.map(n => {
        const a = byName(akt, n) || {}, ev = a.ev || {}, on = presOn(pres, n), live = a.cur && Date.now() - (+a.cur.t || 0) < 60000 && on;
        const nowF = live && a.rd === x.rd ? a.cur.f : '';
        let now = !on ? '⚪ tidak terhubung' : !live ? '🟢 terhubung · belum aktif' : (NOW[nowF] ? '🔴 ' + NOW[nowF] : '🔴 sedang membuka fitur lain (' + esc(a.cur.s || '-') + ')');
        if (live && a.rd !== x.rd) now = '🟢 terhubung · belum pindah ke stasiun rotasi ini';
        let nd = 0; fs.forEach(f => { if ((ev['r' + x.rd + '_' + f] || {}).d) nd++; });
        const hist = []; for (let r = 0; r < x.rd; r++) { const s0 = stOf(d, gi, r), f0 = FEATS[s0.r] || []; const dn = f0.filter(f => (ev['r' + r + '_' + f] || {}).d).length; hist.push(`Rotasi ${r + 1} · ${esc(s0.n)}: ${dn}/${f0.length || 1} selesai`); }
        return `<details style="margin:6px 0;border-top:1px dashed #c9b58a;padding-top:4px" ${on ? 'open' : ''}><summary style="cursor:pointer;font-weight:800">${esc(n)} <small style="font-weight:700;color:#6b5a45">${fs.length ? nd + '/' + fs.length + (s.r === 'misi_mandiri' ? ' dibuka' : ' selesai') : ''}</small><br><small style="font-weight:700;color:#6b5a45">${now}</small></summary>` +
          (fs.length ? fs.map(f => featChip(ev['r' + x.rd + '_' + f], f, nowF)).join('') : '<p class="small" style="margin:4px 0">Stasiun ini dipimpin guru, tidak ada fitur yang dicatat otomatis.</p>') +
          (hist.length ? `<p class="small" style="margin:4px 0 0;color:#6b5a45">Sebelumnya: ${hist.join(' · ')}</p>` : '') + '</details>';
      }).join('') || '<p class="small">Kosong</p>') + '</div>';
    }).join('') + '</div>';
    return h;
  };
  const presHtml = (d, pres) => d.g.length ? d.g.map(g => `<div class="rt-g" style="margin:4px 0"><b>${esc(g.n)}</b><div class="rt-chips">${g.m.map(n => { const on = presOn(pres, n); return `<span class="rt-chip" style="min-height:0;padding:3px 10px;cursor:default;${on ? 'background:#d6f5dc' : 'background:#eee;opacity:.75'}">${on ? '🟢' : '⚪'} ${esc(n)}</span>`; }).join('') || '<span class="small">belum ada anggota</span>'}</div></div>`).join('') : '<p class="small">Belum ada kelompok.</p>';
  const planHtml = d => `<div class="rt-scroll"><table class="rt-tb"><thead><tr><th>Kelompok</th><th>Anggota</th><th>Mulai di (Rotasi 1)</th></tr></thead><tbody>${d.g.map((g, gi) => { const t = stOf(d, gi, 0); return `<tr><th>${esc(g.n)}</th><td class="small">${g.m.length}</td><td>${IKON[t.j] || ''} <b>Stasiun ${esc(t.i)}</b> · ${esc(t.n)}</td></tr>`; }).join('')}</tbody></table></div>`;
  const preStart = async (d, k, go) => {
    if (!d.g.length) return PP.ui.toast('Bagi kelompok dulu.');
    if (!d.g.some(g => g.m.length)) return PP.ui.toast('Semua kelompok masih kosong. Isi anggota kelompok dulu.');
    let pres = await C().get('rotasi/' + k + '/hadir'); if (!pres || typeof pres !== 'object') pres = {};
    const sm = presSum(d, pres), empty = d.g.filter(g => !g.m.length), nOn = C().online();
    const warn = [];
    if (empty.length) warn.push('Kelompok kosong: ' + empty.map(g => esc(g.n)).join(', ') + '.');
    if (d.g.length !== d.st.length) warn.push('Ada ' + d.g.length + ' kelompok untuk ' + d.st.length + ' stasiun. Idealnya sama.');
    const used = {}; d.g.forEach((g, gi) => { const i = stOf(d, gi, 0).i; used[i] = (used[i] || 0) + 1; });
    const dbl = Object.keys(used).filter(i => used[i] > 1); if (dbl.length && d.g.length <= d.st.length) warn.push('Dua kelompok mulai di stasiun yang sama: ' + dbl.join(', ') + '. Atur lagi di tab Jadwal › Pembagian awal.');
    PP.ui.modal(`<div class="rt"><h3>Mulai Station Rotation?</h3>
      <div class="rt-row"><button class="btn green" id="rtPsGo">▶ ${sm.off.length ? 'Mulai sekarang' : 'Mulai'}</button><button class="btn" id="rtPsNo">Batal</button></div>
      <div class="rt-g"><b>📋 Pembagian awal (Rotasi 1)</b>${planHtml(d)}</div>
      <div class="rt-g"><b>📶 Siswa terhubung: ${sm.on} dari ${sm.all.length}</b>${!nOn ? '<p class="small err">Aplikasi belum terhubung ke server (mode lokal), jadi status siswa tidak bisa dipantau.</p>' : ''}
        ${sm.off.length ? `<p class="small" style="margin:4px 0">Belum terhubung: ${sm.off.map(esc).join(', ')}</p>` : '<p class="small" style="margin:4px 0">Semua siswa sudah terhubung.</p>'}</div>
      ${warn.map(w => `<p class="small err" style="margin:4px 0">⚠ ${w}</p>`).join('')}
      <p class="small">Waktu <b>${d.dur} menit</b> per rotasi langsung berjalan, dan semua siswa otomatis diarahkan ke stasiun kelompoknya.</p>
      </div>`);
    const g = PP.$('#rtPsGo'), n = PP.$('#rtPsNo'); if (g) g.onclick = () => { PP.ui.close(); go(); }; if (n) n.onclick = () => PP.ui.close();
  };

  /* =====================================================
     GURU: pengatur Station Rotation
     ===================================================== */
  PP.screens.rotasi = function () {
    let k = pickKelas(), d = null, names = [], tab = 'kel', tmr = 0, tk = 0, unG = null, pres = {}, akt = {}, unA = null, unP = null, root = null, fail = false, man = false, pool = [], poolSrc = { a: 0, l: 0 }, poolOn = false; const bag = [];
    const $ = s => root && root.querySelector(s);
    const saveDoc = () => { const o = Object.assign({}, d); delete o.puz; delete o.det; delete o.mis; return C().patch('rotasi/' + k, o); };   // PATCH: data puzzle siswa (puz) tidak ikut tertimpa
    const saveSoon = () => { clearTimeout(tmr); tmr = setTimeout(async () => { const ok = await saveDoc(); const s = $('#rtSv'); if (s) s.textContent = ok ? 'Tersimpan ✓' : 'Belum tersimpan, coba lagi'; }, 500); };
    const unassigned = () => names.filter(n => !d.g.some(g => g.m.some(m => sameN(m, n))));

    const ksPanel = () => `<div class="rt-card" style="margin-top:12px"><b>🕵️ Set kartu LKPD Detektif</b>
      <p class="rt-note" style="margin:4px 0 8px">Tiap kelompok mengerjakan satu set kartu (nomor kartu 1 sampai 14). Kelompok yang lebih banyak dari set akan memakai set secara bergiliran. Pengaturan ini langsung dipakai halaman LKPD Detektif.</p>
      ${d.ks.map((x, i) => `<div class="rt-row" style="margin:4px 0">Set ${i + 1}: kartu # <input class="rt-in" type="number" min="1" max="14" data-ks="${i}|a" value="${x.a}" style="width:72px"> sampai # <input class="rt-in" type="number" min="1" max="14" data-ks="${i}|b" value="${x.b}" style="width:72px">${d.ks.length > 1 ? `<button class="btn sm" data-rt="ksdel" data-i="${i}">Hapus</button>` : ''}</div>`).join('')}
      <div class="rt-row" style="margin:6px 0"><button class="btn" data-rt="ksadd">＋ Tambah set kartu</button></div>
      ${d.g.length ? `<b style="display:block;margin-top:8px">Set untuk tiap kelompok</b>${d.g.map((g, gi) => `<div class="rt-row" style="margin:4px 0"><span style="min-width:110px">${esc(g.n)}</span><select class="rt-in ks-sel" data-gs="${gi}">${d.ks.map((x, i) => `<option value="${i}" ${detSetOf(d, gi) === i ? 'selected' : ''}>Set ${i + 1} (#${x.a} sampai #${x.b})</option>`).join('')}</select></div>`).join('')}` : '<p class="rt-note">Bagi kelompok dulu untuk mengatur set tiap kelompok.</p>'}</div>`;
    const tabKelBase = () => {
      const un = unassigned(), gn = d.g.length || d.st.length;
      return `<div class="rt-row"><label class="ab-f">Jumlah kelompok<input class="rt-in" type="number" id="rtGn" min="2" max="12" value="${gn}" style="width:90px"></label><button class="btn green" data-rt="auto">Bagi otomatis (acak)</button><button class="btn gold" data-rt="man">✍️ Bagi manual</button></div>
        <p class="rt-note">${names.length} siswa dari daftar absen ${esc(kLabel(k))}. Ketuk nama untuk memindahkannya ke kelompok berikutnya. Membagi ulang otomatis menghapus nilai stasiun yang sudah diisi.</p>
        ${names.length ? '' : '<p class="err">Daftar siswa kelas ini kosong. Isi dulu di Absen Kehadiran, tab Absen Manual.</p>'}
        <div class="rt-grid">${d.g.map((g, gi) => `<div class="rt-g"><b>${esc(g.n)}</b> (${g.m.length})<div class="rt-chips">${g.m.map((n, i) => `<button class="rt-chip" data-mv="${gi}|${i}">${esc(n)}</button>`).join('') || '<span class="small">Kosong</span>'}</div></div>`).join('')}
        ${un.length ? `<div class="rt-g"><b>Belum dapat kelompok (${un.length})</b><div class="rt-chips">${un.map((n, i) => `<button class="rt-chip" data-un="${i}">${esc(n)}</button>`).join('')}</div></div>` : ''}</div>`;
    };
    const tabSta = () => `<div class="rt-row"><label class="ab-f">Jumlah stasiun<select class="rt-in" id="rtSc" style="width:100px">${[3, 4].map(n => `<option ${n === d.st.length ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${dupNote(d)}<p class="rt-note">Idealnya jumlah kelompok sama dengan jumlah stasiun${d.g.length && d.g.length !== d.st.length ? ' (sekarang ' + d.g.length + ' kelompok, ' + d.st.length + ' stasiun)' : ''}. Satu stasiun online, satu dipimpin guru, satu kolaborasi.</p>
      <div class="rt-grid">${d.st.map((s, i) => `<div class="rt-card"><b>Stasiun ${esc(s.i)}</b>
        <label>Nama</label><input data-f="st|${i}|n" maxlength="40" value="${esc(s.n)}">
        <label>Jenis</label><select data-f="st|${i}|j">${Object.keys(JENIS).map(j => `<option value="${j}" ${j === s.j ? 'selected' : ''}>${IKON[j]} ${JENIS[j]}</option>`).join('')}</select>
        <label>Tugas siswa</label><textarea data-f="st|${i}|t" maxlength="200">${esc(s.t)}</textarea>
        <label>Tombol langsung ke</label><select data-f="st|${i}|r">${RUTE.map(r => `<option value="${r[0]}" ${r[0] === s.r ? 'selected' : ''}>${r[1]}</option>`).join('')}</select>${s.j === 'o' && s.r !== 'misi_mandiri' ? `<button class="btn gold sm" style="margin:8px 8px 0 0" data-rt="msset" data-i="${i}">📖 Jadikan stasiun 1 (video, scan AR, materi)</button>` : ''}${s.r !== 'puzzle_stasiun' ? `<button class="btn gold sm" style="margin-top:8px" data-rt="pzset" data-i="${i}">🧩 Jadikan stasiun puzzle fisik</button>` : ''}</div>`).join('')}</div>
      <div class="rt-row" style="margin-top:12px;position:sticky;bottom:0;padding:8px 0;background:linear-gradient(transparent,#e8f7e4 40%)"><button class="btn green" data-rt="svst" style="font-size:1.05rem;padding:10px 22px">💾 Simpan &amp; terapkan ke Jadwal</button><span class="small" id="rtSvMsg"></span></div>`;
    const tabJad = () => {
      const rounds = d.st.map((_, i) => i);
      const xs = state(d), lock = xs.started && !xs.done;
      return dupNote(d) + `<div class="rt-g"><b>⏱ Waktu tiap stasiun</b><div class="rt-chips">${[10, 15, 20, 25, 30].map(m => `<button class="rt-chip" data-rt="dur" data-m="${m}" style="${m === d.dur ? 'background:#ffd34d;border-width:3px' : ''}">${m} menit</button>`).join('')}</div>
        <label class="ab-f" style="margin-top:6px">Atau ketik sendiri (menit)<input class="rt-in" type="number" id="rtDur" min="5" max="60" value="${d.dur}" style="width:110px"></label>${lock ? '<p class="small err">Rotasi sedang berjalan. Ubah waktu setelah Ulang.</p>' : ''}</div>
        <div class="rt-g"><b>📋 Pembagian awal kelompok (Rotasi 1)</b><p class="small" style="margin:2px 0 6px">Pilih kelompok mana yang mulai di stasiun mana. Setelah itu mereka berputar sesuai urutan.</p>${d.g.length ? d.g.map((g, gi) => `<div class="rt-row" style="margin:4px 0"><b style="min-width:110px">${esc(g.n)}</b><select class="rt-in" data-go0="${gi}" style="width:auto">${d.st.map((t, ti) => `<option value="${ti}" ${offOf(d, gi) % d.st.length === ti ? 'selected' : ''}>Stasiun ${esc(t.i)} · ${esc(t.n)}</option>`).join('')}</select></div>`).join('') : '<p class="err">Bagi kelompok dulu di tab Kelompok.</p>'}</div>
        <div class="rt-g"><div id="rtPres"></div></div>
        <div class="rt-row">
        <button class="btn green" data-rt="start">▶ Mulai</button><button class="btn" data-rt="pause">⏸ Jeda</button><button class="btn blue" data-rt="next">⏭ Rotasi berikutnya</button><button class="btn" data-rt="reset">↺ Ulang</button></div>
        <div class="rt-g"><b id="rtJs"></b> · <b id="rtJt" style="font-size:1.4rem"></b></div>
        <div class="rt-row"><button class="btn gold" data-rt="layar">🖥️ Buka layar kelas (IFP)</button></div>
        <div class="rt-g" style="margin:8px 0"><b>🎤 Presentasi lalu 🌍 Evaluasi Jelajah Dunia</b>
          <p class="small" style="margin:4px 0 6px">Setelah <b>satu kelompok selesai presentasi</b>, ketuk tombol di bawah. Seluruh siswa mendapat pengingat berdenyut menuju Jelajah Dunia, dan evaluasinya berjalan sesuai waktu yang dipilih.${d.evl ? ' <b style="color:#1c7a3a">Evaluasi sedang dibuka (' + d.evl.m + ' menit).</b>' : ''}</p>
          <div class="rt-row"><label class="ab-f">Waktu evaluasi (menit)<select class="rt-in" id="rtEvm" style="width:110px">${[5, 8, 10, 12, 15, 20].map(m => `<option value="${m}" ${(d.evl ? d.evl.m : 10) === m ? 'selected' : ''}>${m} menit</option>`).join('')}</select></label>
          <button class="btn green" data-rt="evl">✅ Kelompok sudah presentasi, buka Evaluasi</button>${d.evl ? '<button class="btn" data-rt="evx">⏹ Tutup evaluasi</button>' : ''}</div></div>
        ${d.g.length ? `<div class="rt-scroll"><table class="rt-tb"><thead><tr><th>Kelompok</th>${rounds.map(r => `<th>Rotasi ${r + 1}</th>`).join('')}</tr></thead><tbody>${d.g.map((g, gi) => `<tr><th>${esc(g.n)}</th>${rounds.map(r => { const s = stOf(d, gi, r); return `<td>${IKON[s.j] || ''} <b>${esc(s.i)}</b> · ${esc(s.n)}<br><span class="small">${esc(JENIS[s.j] || '')}${s.t ? ' · ' + esc(String(s.t).slice(0, 48)) + (String(s.t).length > 48 ? '…' : '') : ''}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="err">Bagi kelompok dulu di tab Kelompok.</p>'}`;
    };
    const avg = gid => { const v = d.st.map(s => (d.skor[gid] || {})[s.i]).filter(x => x !== undefined && x !== '' && isFinite(x)).map(Number); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : '-'; };
    const tabNil = () => d.g.length ? `<p class="rt-note">Isi nilai 0 sampai 100 untuk tiap kelompok di tiap stasiun (hasil LKPD, pengamatan di stasiun guru, dan seterusnya). Rata-ratanya muncul di Rekap Nilai, kolom Nilai Stasiun.${d.st.some(s => s.r === 'puzzle_stasiun') ? ' Nilai stasiun Puzzle terisi otomatis dari ceklis siswa (boleh diubah di sini).' : ''}${d.st.some(s => s.r === 'lkpd_detektif') ? ' Nilai stasiun LKPD Detektif terisi otomatis dari halaman LKPD Detektif.' : ''}${d.st.some(s => s.r === 'misi_mandiri') ? ' Nilai stasiun Misi Mandiri terisi otomatis dari video, scan AR, materi, dan bonus siswa.' : ''}</p>
      <div class="rt-scroll"><table class="rt-tb"><thead><tr><th>Kelompok</th>${d.st.map(s => `<th>${esc(s.i)} · ${esc(s.n)}</th>`).join('')}<th>Rata-rata</th></tr></thead><tbody>${d.g.map(g => `<tr><th>${esc(g.n)}</th>${d.st.map(s => `<td><input type="number" min="0" max="100" data-sk="${esc(g.i)}|${esc(s.i)}" value="${esc((d.skor[g.i] || {})[s.i] == null ? '' : d.skor[g.i][s.i])}" aria-label="Nilai ${esc(g.n)} stasiun ${esc(s.i)}"></td>`).join('')}<td data-avg="${esc(g.i)}"><b>${avg(g.i)}</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="err">Bagi kelompok dulu di tab Kelompok.</p>';
    const tplText = () => {
      const S = d.st.length, tot = S * d.dur, lines = [];
      lines.push('RENCANA PEMBELAJARAN: STATION ROTATION', '', 'Mata pelajaran : Matematika', 'Kelas          : ' + kLabel(k), 'Topik          : ' + (d.tp || '-'), 'Model          : Station Rotation (' + S + ' stasiun x ' + d.dur + ' menit)', 'Alokasi waktu  : ' + (tot + 20) + ' menit (pembukaan 10, rotasi ' + tot + ', penutup 10)', '', 'TUJUAN PEMBELAJARAN', d.tj || '(isi tujuan pembelajaran)', '', 'LANGKAH PEMBELAJARAN', '1. Pembukaan (10 menit): salam, apersepsi, pembagian kelompok, penjelasan aturan rotasi dan tanda bel.', '2. Kegiatan inti, rotasi stasiun (' + tot + ' menit):');
      d.st.forEach((_, r) => { lines.push('   Rotasi ' + (r + 1) + ' (' + d.dur + ' menit)'); d.g.forEach((g, gi) => { const s = stOf(d, gi, r); lines.push('     ' + g.n + ' -> Stasiun ' + s.i + ' ' + s.n + ' (' + JENIS[s.j] + '). ' + s.t); }); });
      lines.push('3. Penutup (10 menit): refleksi (menu Refleksi), tiket keluar berupa kuis singkat, penyimpulan bersama.', '', 'PENILAIAN');
      d.st.forEach(s => lines.push('- Stasiun ' + s.i + ' ' + s.n + ': ' + (s.j === 'p' ? 'ceklis puzzle fisik di aplikasi (otomatis ke Rekap Nilai)' : s.j === 'o' ? (s.r === 'misi_mandiri' ? 'nilai otomatis (materi 20, video 20, scan AR 20, bonus eksplorasi dan kuis)' : 'nilai kuis dan game tercatat di aplikasi; guru mengisi nilai stasiun') : s.j === 'g' ? 'pengamatan dan tanya jawab oleh guru' : 'rubrik hasil kerja kelompok (LKPD)')));
      lines.push('Nilai stasiun dicatat guru di Station Rotation, tab Nilai, dan muncul di Rekap Nilai (kolom Nilai Stasiun).');
      return lines.join('\n');
    };
    const DOKS = [['LKPD_Station_Rotation_Kelompok_1', '📄 LKPD Kelompok 1'], ['LKPD_Station_Rotation_Kelompok_2', '📄 LKPD Kelompok 2'], ['LKPD_Station_Rotation_Kelompok_3', '📄 LKPD Kelompok 3'], ['LKPD_Station_Rotation_Semua_Kelompok', '📚 LKPD semua kelompok'], ['Perangkat_Asesmen_Pembelajaran_Mendalam', '📝 Perangkat asesmen (awal, rubrik, akhir)']];
    const dokCard = () => `<div class="rt-card" style="margin-bottom:10px"><b>📂 Dokumen guru siap unduh</b><p class="rt-note" style="margin:4px 0 8px">LKPD siswa tiap kelompok (rute stasiun sudah diatur) dan perangkat asesmen pembelajaran mendalam. Ketuk untuk mengunduh, lalu cetak atau bagikan.</p><div class="rt-row">${DOKS.map(x => `<a class="btn gold sm" download href="assets/dokumen/${x[0]}.pdf">${x[1]}</a>`).join('')}</div></div>`;
    const tabTpl = () => dokCard() + `<label class="ab-f">Topik<input class="rt-in" data-f="tp" maxlength="80" value="${esc(d.tp)}"></label>
      <label class="ab-f">Tujuan pembelajaran<textarea class="rt-in" data-f="tj" rows="4" maxlength="600" placeholder="Tulis tujuan pembelajaran, satu per baris">${esc(d.tj)}</textarea></label>
      <div class="rt-row"><button class="btn green" data-rt="copy">Salin teks</button><button class="btn blue" data-rt="doc">Unduh Word (.doc)</button></div>
      <pre class="rt-pre" id="rtOut">${esc(tplText())}</pre>`;
    const uniq = a => { const o = [], sn = {}; a.forEach(n => { const t = String(n || '').trim(), h = t.toLowerCase(); if (t && !sn[h]) { sn[h] = 1; o.push(t); } }); return o; };
    const loadPool = async () => {
      poolOn = true; draw(); let lg = [];
      try { const r = (await C().get('rapor')) || {}; Object.keys(r).forEach(id => { const x = r[id]; if (x && typeof x.n === 'string' && normK(x.k) === k) lg.push(x.n); }); } catch (e) { }
      poolSrc = { a: names.length, l: lg.length }; pool = uniq(names.concat(lg)).sort((a, b) => a.localeCompare(b)); poolOn = false; draw();
    };
    const freeNames = () => pool.filter(n => !d.g.some(g => g.m.some(m => sameN(m, n))));
    const tabMan = () => {
      const fr = freeNames(), q = ((root && root.querySelector('#rtMq')) || {}).value || '';
      const fl = fr.filter(n => n.toLowerCase().indexOf(q.trim().toLowerCase()) >= 0);
      return `<div class="rt-row" style="justify-content:space-between;align-items:center"><button class="btn" data-rt="manback">← Kembali ke Kelompok</button><button class="btn" data-rt="manreload">↻ Muat ulang nama siswa</button></div>
        <p class="rt-note"><b>Bagi manual.</b> Nama siswa diambil dari daftar absen (${poolSrc.a}) dan siswa yang sudah masuk atau login (${poolSrc.l}) di ${esc(kLabel(k))}. Pilih nama di kotak "Tambah anggota" pada tiap kelompok. Ketuk nama anggota untuk mengeluarkannya. Perubahan tersimpan otomatis dan nilai yang sudah ada tidak dihapus.</p>
        ${poolOn ? '<p class="small">Memuat nama siswa…</p>' : ''}
        <div class="rt-row"><button class="btn green" data-rt="mgadd">＋ Tambah kelompok</button><button class="btn" data-rt="mgclr">Kosongkan semua kelompok</button></div>
        <div class="rt-g" style="margin:8px 0"><b>Belum dapat kelompok (${fr.length})</b><input class="rt-in" id="rtMq" placeholder="Cari nama…" value="${esc(q)}" style="margin:6px 0"><div class="rt-chips">${fl.map(n => `<span class="rt-chip rt-pool">${esc(n)}</span>`).join('') || '<span class="small">' + (fr.length ? 'Tidak ada yang cocok' : 'Semua siswa sudah masuk kelompok') + '</span>'}</div></div>
        <div class="rt-grid">${d.g.map((g, gi) => `<div class="rt-g"><input class="rt-in" data-gn="${gi}" value="${esc(g.n)}" maxlength="30" aria-label="Nama kelompok" style="font-weight:900"> <span class="small">(${g.m.length})</span>
          <div class="rt-chips">${g.m.map((n, i) => `<button class="rt-chip" data-mx="${gi}|${i}" title="Keluarkan dari kelompok">${esc(n)} ✕</button>`).join('') || '<span class="small">Kosong</span>'}</div>
          <select class="rt-in" data-ma="${gi}" style="margin-top:6px"><option value="">＋ Tambah anggota…</option>${fr.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('')}</select>
          <button class="btn sm" data-rt="mgdel" data-i="${gi}" style="margin-top:6px">Hapus kelompok</button></div>`).join('') || '<p class="err">Belum ada kelompok. Ketuk "Tambah kelompok".</p>'}</div>`;
    };
    const tabKel = () => man ? tabMan() : tabKelBase() + ksPanel();
    const body = () => tab === 'pan' ? '<div id="rtPan">' + panHtml(d, akt, pres) + '</div>' : tab === 'kel' ? tabKel() : tab === 'sta' ? tabSta() : tab === 'jad' ? tabJad() : tab === 'nil' ? tabNil() : tabTpl();
    const tickUI = () => {
      const js = $('#rtJs'), jt = $('#rtJt'); if (!js || !d) return; const x = state(d);
      const pe = $('#rtPres'); if (pe) { const sm = presSum(d, pres); const hp = `<b>📶 Siswa terhubung: ${sm.on} dari ${sm.all.length}</b>` + (C().online() ? '' : '<p class="small err">Belum terhubung ke server (mode lokal).</p>') + presHtml(d, pres); if (pe._sg !== hp) { pe._sg = hp; pe.innerHTML = hp; } }
      js.textContent = !x.started ? 'Belum dimulai' : x.done ? 'Selesai' : (d.run.on ? 'Berjalan' : 'Dijeda') + ' · Rotasi ' + (x.rd + 1) + ' dari ' + x.S; jt.textContent = fmt(x.left); warn2('g' + k, d, x, () => PP.ui.toast('⏰ Sisa waktu rotasi 2 menit'));
    };
    const draw = () => {
      clearInterval(tk);
      const el = $('#rtHub'); if (!el) return;
      if (window.PPGuru && !PPGuru.isGuru()) { el.innerHTML = '<div class="rk-lock" style="text-align:center"><h3>Khusus Guru</h3><p class="small">Station Rotation diatur oleh guru.</p><button class="btn green" data-rt="login">Masuk Guru</button></div>'; return; }
      el.innerHTML = `<div class="ab-head"><div><h2 class="h-title" style="margin:0">Station Rotation</h2><p class="small" style="margin:0">Kelompok, jadwal, dan waktu rotasi. <span id="rtSv"></span></p></div></div>
        <label class="ab-f">Kelas<select class="rt-in" id="rtK"><option value="">— pilih kelas —</option>${PPAbsen.KELAS.map(c => `<option value="${c}" ${c === k ? 'selected' : ''}>${esc(kLabel(c))}</option>`).join('')}</select></label>
        ${!k ? '<p class="small">Pilih kelas untuk mulai.</p>' : fail ? '<p class="err">Data belum bisa dimuat. Periksa koneksi.</p><button class="btn" data-rt="reload">Coba lagi</button>' : !d ? '<p class="small">Memuat…</p>' : `
        <div class="ab-tabs">${[['kel', 'Kelompok'], ['sta', 'Stasiun'], ['jad', 'Jadwal'], ['pan', 'Pantau'], ['nil', 'Nilai'], ['tpl', 'Templat']].map(t => `<button class="ab-tab ${t[0] === tab ? 'on' : ''}" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>
        <div class="rt scrollbox" id="rtBody">${body()}</div>`}`;
      if (d && tab === 'jad') { tickUI(); tk = setInterval(tickUI, 500); }
      if (d && tab === 'pan') { let sg = ''; tk = setInterval(() => { const e = $('#rtPan'); if (!e || !d) return; const hh = panHtml(d, akt, pres), sig = hh.replace(/sisa \d\d:\d\d/, ''); if (sig !== sg) { sg = sig; e.innerHTML = hh; } }, 2000); }
    };
    const load = async () => {
      fail = false; d = null; draw(); if (!k) return;
      const v = await C().get('rotasi/' + k);
      if (v === undefined) { fail = true; draw(); return; }
      d = norm(v); if (!d.g.length) names = []; names = await roster(k); unP && unP(); unP = C().watch('rotasi/' + k + '/hadir', hv => { pres = hv && typeof hv === 'object' ? hv : {}; }, 2000); unA && unA(); unA = C().watch('rotasi/' + k + '/akt', av => { akt = av && typeof av === 'object' ? av : {}; }, 3000); { const x0 = state(d); if (x0.started && !x0.done && tab === 'kel') tab = 'pan'; } draw();
    };
    const auto = n => {
      n = Math.max(2, Math.min(12, +n || 3)); const sh = shuffle(names);
      d.g = Array.from({ length: n }, (_, i) => ({ i: 'g' + (i + 1), n: 'Kelompok ' + (i + 1), m: [] }));
      sh.forEach((nm, i) => d.g[i % n].m.push(nm)); d.skor = {}; d.puz = {}; d.det = {}; d.mis = {}; C().del('rotasi/' + k + '/mis'); C().del('rotasi/' + k + '/skor'); C().del('rotasi/' + k + '/puz'); C().del('rotasi/' + k + '/det'); saveDoc(); draw();
    };
    return {
      html: '<div class="wrap narrowish"><div class="panel fill pad ab scrollbox" id="rtHub"></div></div>',
      unmount() { clearInterval(tk); clearTimeout(tmr); unG && unG(); unP && unP(); unA && unA(); unlisten(bag); root = null; },
      mount(r) {
        root = r; setTitle('Station Rotation');
        try { unG = PPGuru.onChange(() => { if (!d) load(); else draw(); }); } catch (e) { }
        listen(bag, r, 'click', e => {
          const b = e.target.closest('[data-tab],[data-mv],[data-un],[data-rt],[data-mx]'); if (!b) return;
          if (b.dataset.tab) { tab = b.dataset.tab; draw(); return; }
          if (b.dataset.mx && d) { const [gi, i] = b.dataset.mx.split('|').map(Number); if (d.g[gi]) { d.g[gi].m.splice(i, 1); saveSoon(); draw(); } return; }
          if (!d && (b.dataset.mv || b.dataset.un)) return;
          if (b.dataset.mv) { const [gi, i] = b.dataset.mv.split('|').map(Number), nm = d.g[gi].m.splice(i, 1)[0]; d.g[(gi + 1) % d.g.length].m.push(nm); saveSoon(); draw(); return; }
          if (b.dataset.un) { const nm = unassigned()[+b.dataset.un]; if (nm && d.g.length) { d.g[0].m.push(nm); saveSoon(); draw(); } else PP.ui.toast('Bagi kelompok dulu.'); return; }
          const a = b.dataset.rt;
          if (!d && a !== 'login' && a !== 'reload') return;
          if (a === 'login') needGuru(draw);
          else if (a === 'reload') load();
          else if (a === 'man') { if (!d.g.length) { const n = Math.max(2, Math.min(12, +(($('#rtGn') || {}).value) || d.st.length)); d.g = Array.from({ length: n }, (_, i) => ({ i: 'g' + (i + 1), n: 'Kelompok ' + (i + 1), m: [] })); saveSoon(); } man = true; loadPool(); }
          else if (a === 'evl') { const m = Math.max(3, Math.min(30, +(($('#rtEvm') || {}).value) || 10)); d.evl = { t: Date.now(), m }; C().put('rotasi/' + k + '/evl', d.evl); PP.ui.toast('Evaluasi dibuka. Siswa akan diingatkan ke Jelajah Dunia.'); draw(); }
          else if (a === 'evx') { delete d.evl; C().put('rotasi/' + k + '/evl', null); PP.ui.toast('Evaluasi ditutup.'); draw(); }
          else if (a === 'manback') { man = false; draw(); }
          else if (a === 'manreload') loadPool();
          else if (a === 'mgadd') { if (d.g.length >= 12) return PP.ui.toast('Maksimal 12 kelompok.'); let n = d.g.length + 1; while (d.g.some(g => g.i === 'g' + n)) n++; d.g.push({ i: 'g' + n, n: 'Kelompok ' + (d.g.length + 1), m: [] }); saveSoon(); draw(); }
          else if (a === 'mgdel') { const g = d.g[+b.dataset.i]; if (g && (!g.m.length || confirm('Hapus ' + g.n + '? Anggotanya kembali ke daftar belum dapat kelompok.'))) { d.g.splice(+b.dataset.i, 1); saveSoon(); draw(); } }
          else if (a === 'mgclr') { if (confirm('Kosongkan semua kelompok?')) { d.g.forEach(g => { g.m = []; }); saveSoon(); draw(); } }
          else if (a === 'svst') { clearTimeout(tmr); const m = $('#rtSvMsg'); if (m) m.textContent = 'Menyimpan…'; saveDoc().then(ok => { PP.ui.toast(ok ? 'Tersimpan. Jadwal sudah mengikuti pengaturan stasiun.' : 'Belum tersimpan, coba lagi.'); if (ok) { tab = 'jad'; draw(); } else if (m) m.textContent = 'Belum tersimpan'; }); }
          else if (a === 'auto') { if (!names.length) return PP.ui.toast('Daftar siswa kosong.'); auto($('#rtGn').value); }
          else if (a === 'dur') { const x = state(d); if (x.started && !x.done) return PP.ui.toast('Rotasi sedang berjalan. Tekan Ulang dulu untuk mengubah waktu.'); d.dur = +b.dataset.m; saveSoon(); draw(); }
          else if (a === 'start' && !state(d).started) preStart(d, k, () => { beep(1); act.start(d); pushRun(k, d); tab = 'pan'; draw(); });
          else if (act[a]) { if (!d.g.length && a === 'start') return PP.ui.toast('Bagi kelompok dulu.'); beep(1); act[a](d); pushRun(k, d); tickUI(); }
          else if (a === 'msset') { const i = +b.dataset.i; if (d.st[i]) { Object.assign(d.st[i], { n: 'Video, Materi, Eksplorasi, Scan AR, E-Book', j: 'o', t: 'Pilih sendiri fitur belajar yang kamu mau: video animasi, materi, eksplorasi Pythagoras, 3D Assemblr Edu, scan kamera AR, atau e-book. Tidak harus semuanya dibuka.', r: 'misi_mandiri' }); saveSoon(); draw(); PP.ui.toast('Stasiun ' + d.st[i].i + ' sekarang video, scan AR, dan materi.'); } }
          else if (a === 'ksadd') { d.ks.push({ a: 1, b: 5 }); saveSoon(); draw(); }
          else if (a === 'ksdel') { const i = +b.dataset.i; if (d.ks.length > 1) { d.ks.splice(i, 1); d.g.forEach(g => { if (g.s >= d.ks.length) delete g.s; else if (g.s > i) g.s--; }); saveSoon(); draw(); } }
          else if (a === 'pzset') { const i = +b.dataset.i; if (d.st[i]) { Object.assign(d.st[i], { n: 'Puzzle Pythagoras (fisik)', j: 'p', t: 'Susun puzzle fisik bersama kelompok di meja. Ceklis hasil dan nama anggota di aplikasi.', r: 'puzzle_stasiun' }); saveSoon(); draw(); PP.ui.toast('Stasiun ' + d.st[i].i + ' sekarang puzzle fisik.'); } }
          else if (a === 'layar') { setK(k); PP.go('rotasi-layar'); }
          else if (a === 'copy') { const t = tplText(); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => PP.ui.toast('Teks disalin.'), () => PP.ui.modal('<h3>Salin teks</h3><textarea class="csvbox" readonly rows="10">' + esc(t) + '</textarea><div class="row end"><button class="btn" data-close>Tutup</button></div>')); }
          else if (a === 'doc') { const h = '<html><head><meta charset="utf-8"></head><body><div style="white-space:pre-wrap;font-family:Arial;font-size:11pt">' + esc(tplText()) + '</div></body></html>'; const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob(['\ufeff' + h], { type: 'application/msword' })); l.download = 'rencana_station_rotation_' + k + '.doc'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 3000); }
        });
        listen(bag, r, 'change', e => {
          const t = e.target;
          if (t.id === 'rtK') { k = t.value; if (k) setK(k); man = false; pool = []; load(); }
          else if (t.dataset.ma !== undefined) { const g = d.g[+t.dataset.ma], nm = freeNames()[+t.value]; if (g && nm) { g.m.push(nm); saveSoon(); draw(); } }
          else if (t.id === 'rtSc') { const n = +t.value; while (d.st.length < n) { const i = d.st.length; d.st.push(i === 3 ? Object.assign({}, DEF_D) : { i: 'ABCDE'[i], n: 'Stasiun ' + 'ABCDE'[i], j: 'o', t: '', r: '' }); } d.st.length = n; saveSoon(); draw(); }
          else if (t.dataset.ks) { const p = t.dataset.ks.split('|'), x = d.ks[+p[0]]; if (x) { x[p[1]] = Math.max(1, Math.min(14, parseInt(t.value, 10) || 1)); if (x.a > x.b) { if (p[1] === 'a') x.b = x.a; else x.a = x.b; } saveSoon(); draw(); } }
          else if (t.dataset.gs) { const g = d.g[+t.dataset.gs]; if (g) { g.s = +t.value; saveSoon(); draw(); } }
          else if (t.id === 'rtDur') { const x = state(d); if (x.started && !x.done) { t.value = d.dur; return PP.ui.toast('Rotasi sedang berjalan. Tekan Ulang dulu untuk mengubah waktu.'); } d.dur = Math.max(5, Math.min(60, +t.value || 15)); t.value = d.dur; saveSoon(); draw(); }
          else if (t.dataset.go0 !== undefined) { const g = d.g[+t.dataset.go0]; if (g) { g.o = +t.value; saveSoon(); draw(); } }
        });
        listen(bag, r, 'input', e => {
          const t = e.target;
          if (t.id === 'rtMq') { const pos = t.selectionStart; draw(); const q = $('#rtMq'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) { } } }
          else if (t.dataset.gn !== undefined) { const g = d.g[+t.dataset.gn]; if (g) { g.n = t.value.slice(0, 30); saveSoon(); } }
          else if (t.dataset.f) { const p = t.dataset.f.split('|'); if (p[0] === 'st') d.st[+p[1]][p[2]] = t.value; else d[p[0]] = t.value; saveSoon(); if (tab === 'tpl') { const o = $('#rtOut'); if (o) o.textContent = tplText(); } }
          else if (t.dataset.sk) {
            const [gid, sid] = t.dataset.sk.split('|'); let v = t.value === '' ? null : Math.max(0, Math.min(100, Math.round(+t.value)));
            d.skor[gid] = d.skor[gid] || {}; if (v === null) delete d.skor[gid][sid]; else d.skor[gid][sid] = v;
            C().put('rotasi/' + k + '/skor/' + gid + '/' + sid, v); const c = $('[data-avg="' + gid + '"]'); if (c) c.innerHTML = '<b>' + avg(gid) + '</b>';
          }
        });
        load();
      }
    };
  };

  /* =====================================================
     LAYAR KELAS (IFP): hitung mundur + tabel kelompok ke stasiun
     ===================================================== */
  PP.screens['rotasi-layar'] = function () {
    let k = pickKelas(), d = null, stop = null, iv = 0, last = -2, root = null; const bag = [];
    const $ = s => root && root.querySelector(s);
    const flash = txt => { const f = document.createElement('div'); f.className = 'rt-fl'; f.textContent = txt; f.onclick = () => f.remove(); document.body.appendChild(f); setTimeout(() => f.remove(), 7000); };
    const ctl = () => isGuru() ? `<button class="btn green sm" data-rt="start">▶ Mulai</button><button class="btn sm" data-rt="pause">⏸ Jeda</button><button class="btn blue sm" data-rt="next">⏭ Berikutnya</button><button class="btn sm" data-rt="reset">↺ Ulang</button><button class="btn gold sm" data-rt="full">⛶ Layar penuh</button>` : '';
    const grid = () => {
      const x = state(d), g = $('#rtGrid'); if (!g) return;
      g.innerHTML = d.g.map((gr, gi) => { const s = stOf(d, gi, x.rd), nx = x.rd < x.S - 1 ? stOf(d, gi, x.rd + 1) : null;
        return `<div class="rt-card"><b style="font-size:1.2rem">${esc(gr.n)}</b><div class="rt-stn"><span class="rt-ic">${IKON[s.j]}</span><b>Stasiun ${esc(s.i)}: ${esc(s.n)}</b></div><div class="small">${esc(gr.m.slice(0, 8).join(', '))}${gr.m.length > 8 ? '…' : ''}</div>${nx && x.started && !x.done ? `<div class="small" style="margin-top:6px"><b>Berikutnya:</b> Stasiun ${esc(nx.i)} ${esc(nx.n)}</div>` : ''}</div>`; }).join('');
    };
    const tick = () => {
      if (!d || !root) return; const x = state(d);
      const tT = $('#rtT'), tS = $('#rtSub'), tB = $('#rtBar'); if (!tT || !tS || !tB) return;
      tT.textContent = fmt(x.left);
      tS.textContent = !x.started ? 'Menunggu guru menekan Mulai' : x.done ? 'Selesai. Terima kasih!' : (d.run.on ? '' : 'Dijeda · ') + 'Rotasi ' + (x.rd + 1) + ' dari ' + x.S;
      tB.style.width = (x.started ? Math.min(100, x.e / (x.S * durMs(d)) * 100) : 0) + '%';
      const key = x.started ? (x.done ? 'done' : x.rd) : -1;
      if (key !== last) { if (last !== -2 && x.started) { beep(3); flash(x.done ? 'SELESAI!' : 'PINDAH STASIUN!'); } last = key; grid(); }
      warn2('l' + k, d, x, () => flash('⏰ SISA WAKTU 2 MENIT'));
    };
    const watch = () => { stop && stop(); stop = null; if (!k) return; stop = C().watch('rotasi/' + k, v => { d = norm(v); cache[k] = d; const t = $('#rtLk'); if (t) t.textContent = kLabel(k); if (!d.g.length) { const g = $('#rtGrid'); if (g) g.innerHTML = '<p class="err">Guru belum membagi kelompok.</p>'; } else { last = last === -2 ? -2 : last; grid(); } tick(); }, 2000); };
    return {
      html: '<div class="wrap wide"><div class="panel fill pad rt rt-big scrollbox" id="rtL"></div></div>',
      unmount() { stop && stop(); clearInterval(iv); unlisten(bag); root = null; },
      mount(r) {
        root = r; setTitle('Layar Station Rotation');
        const sel = isGuru() ? `<select class="rt-in" id="rtK" style="width:auto"><option value="">— kelas —</option>${PPAbsen.KELAS.map(c => `<option value="${c}" ${c === k ? 'selected' : ''}>${esc(kLabel(c))}</option>`).join('')}</select>` : '';
        $('#rtL').innerHTML = `<div class="rt-row" style="justify-content:space-between"><div><h2 class="h-title" style="margin:0">Station Rotation</h2><p class="small" style="margin:0" id="rtLk">${esc(kLabel(k))}</p></div><div class="rt-row">${sel}${ctl()}<button class="btn sm" data-go="${isGuru() ? 'rotasi' : 'menu'}">Kembali</button></div></div>
          <div class="rt-time" id="rtT">00:00</div><div class="rt-sub" id="rtSub">Memuat…</div><div class="bar"><i id="rtBar"></i></div><div class="rt-grid" id="rtGrid"></div>`;
        listen(bag, r, 'click', e => {
          const b = e.target.closest('[data-rt]'); if (!b || !d) return; const a = b.dataset.rt;
          if (a === 'full') { try { (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement); } catch (x) { } return; }
          if (a === 'start' && !state(d).started) needGuru(() => preStart(d, k, () => { beep(1); act.start(d); pushRun(k, d); tick(); }));
          else if (act[a]) needGuru(() => { beep(1); act[a](d); pushRun(k, d); tick(); });
        });
        listen(bag, r, 'change', e => { if (e.target.id === 'rtK') { k = e.target.value; if (k) setK(k); d = null; last = -2; watch(); } });
        watch(); iv = setInterval(tick, 500);
      }
    };
  };

  /* =====================================================
     SISWA: Stasiun Saya
     ===================================================== */
  PP.screens.stasiun = function () {
    let k = pickKelas(), d = null, stop = null, iv = 0, sig = '', root = null, lastRd = -2; const bag = [];
    const $ = s => root && root.querySelector(s);
    const nm = () => me();
    const draw = () => {
      const el = $('#stBox'); if (!el) return;
      const head = '<div class="ab-head"><div><h2 class="h-title" style="margin:0">Stasiun Saya</h2><p class="small" style="margin:0">Ke mana kelompokmu sekarang dan apa tugasnya.</p></div></div>';
      if (!k) { el.innerHTML = head + '<label class="ab-f">Pilih kelasmu<select class="rt-in" id="stK"><option value="">— pilih kelas —</option>' + PPAbsen.KELAS.map(c => '<option value="' + c + '">' + esc(kLabel(c)) + '</option>').join('') + '</select></label>'; return; }
      if (!d || !d.g.length) { el.innerHTML = head + '<p class="small">Guru belum mengatur Station Rotation untuk ' + esc(kLabel(k)) + '.</p>'; return; }
      const gi = d.g.findIndex(g => g.m.some(n => sameN(n, nm())));
      if (gi < 0) { el.innerHTML = head + '<p class="small">Namamu belum masuk kelompok. Beri tahu gurumu.</p>'; return; }
      const g = d.g[gi], x = state(d), s = x.started && !x.done ? stOf(d, gi, x.rd) : null;
      const ok = s && s.r && PP.screens[s.r];
      el.innerHTML = head + '<p class="small" id="stConn" style="margin:4px 0"></p><p class="small" style="margin:6px 0"><b>' + esc(g.n) + '</b>: ' + esc(g.m.join(', ')) + '</p>' +
        (!x.started ? '<div class="rt-card"><b>Menunggu guru memulai rotasi.</b></div>' : x.done ? '<div class="rt-card"><b>Rotasi selesai. Terima kasih!</b></div>' :
          '<div class="rt-card"><div class="rt-stn"><span class="rt-ic">' + IKON[s.j] + '</span><b>Stasiun ' + esc(s.i) + ': ' + esc(s.n) + '</b></div><span class="pill">' + JENIS[s.j] + '</span><p style="margin:8px 0">' + esc(s.t) + '</p><div class="rt-time" id="stT" style="font-size:clamp(2.4rem,9vw,4rem)"></div>' +
          (ok ? '<button class="btn green" data-go="' + esc(s.r) + '">Buka: ' + esc(rLabel(s.r)) + '</button>' : '') + '</div>') +
        '<h3 style="margin:10px 0 4px">Jadwal kelompokmu</h3>' + d.st.map((_, r) => { const t = stOf(d, gi, r), cls = x.started && !x.done && r === x.rd ? 'on' : (x.done || (x.started && r < x.rd)) ? 'dn' : ''; return '<div class="rt-step ' + cls + '"><span>' + (cls === 'on' ? '▶' : cls === 'dn' ? '✓' : '•') + '</span><span>Rotasi ' + (r + 1) + ': Stasiun ' + esc(t.i) + ' ' + esc(t.n) + '</span></div>'; }).join('');
    };
    const tick = () => {
      if (!d || !d.g.length) return; const x = state(d), t = $('#stT'); if (t) t.textContent = fmt(x.left); warn2('s' + k, d, x, () => PP.ui.toast('⏰ Sisa waktu rotasi 2 menit')); const cn = $('#stConn'); if (cn) { const A = window.PPRotAuto || {}; cn.innerHTML = A.ok ? '🟢 <b>Terhubung ke guru</b> sebagai ' + esc(nm()) : '⚪ Belum terhubung ke server. Periksa internet, lalu tunggu beberapa detik.'; }
      const gi = d.g.findIndex(g => g.m.some(n => sameN(n, nm()))), key = [k, gi, x.started, x.done, x.rd, JSON.stringify(d.st), JSON.stringify(d.g)].join('|');
      if (key !== sig) { const moved = sig && x.started && lastRd !== -2 && (x.rd !== lastRd || x.done); sig = key; lastRd = x.started ? x.rd : -2; draw(); const t2 = $('#stT'); if (t2) t2.textContent = fmt(x.left); if (moved) { beep(2); if (!x.done && gi >= 0) PP.ui.toast('Waktunya pindah ke Stasiun ' + stOf(d, gi, x.rd).i); } }
    };
    const watch = () => { stop && stop(); stop = null; if (!k) { draw(); return; } stop = C().watch('rotasi/' + k, v => { d = v ? norm(v) : null; if (d) cache[k] = d; else { sig = ''; draw(); } tick(); }, 2500); };
    return {
      html: '<div class="wrap narrow"><div class="panel fill pad rt scrollbox" id="stBox"></div></div>',
      unmount() { stop && stop(); clearInterval(iv); unlisten(bag); root = null; },
      mount(r) {
        root = r; setTitle('Stasiun Saya');
        if (isGuru()) { r.querySelector('#stBox').innerHTML = '<h2 class="h-title">Stasiun Saya</h2><p class="small">Halaman ini untuk siswa. Guru mengatur dan memantau rotasi lewat Station Rotation.</p><div class="row"><button class="btn green" data-go="rotasi">Buka Station Rotation</button><button class="btn gold" data-go="rotasi-layar">Layar kelas</button></div>'; return; }
        listen(bag, r, 'change', e => { if (e.target.id === 'stK' && e.target.value) { k = e.target.value; setK(k); watch(); } });
        draw(); watch(); iv = setInterval(tick, 500);
      }
    };
  };

  /* =====================================================
     STASIUN 2: PUZZLE FISIK (disusun di meja, aplikasi untuk petunjuk dan ceklis)
     Data: rotasi/{kelas}/puz/{idKelompok} = { n, ex:{hash:nama}, ab:{hash:1}, as:{p0:{hash:1}}, ok:{p0:{hash:1}} }
     Kunci memakai hash nama (bukan nama) karena nama boleh memuat titik. Nilai kelompok ikut ke skor stasiun.
     ===================================================== */
  const PDF_PUZZLE = 'puzzle-pythagoras-stasiun2.pdf';
  const MISS_TXT = 'File PDF belum ada di situs. Unggah file bernama ' + PDF_PUZZLE + ' ke repo GitHub, di folder yang sama dengan index.html.';
  const PZ = [
    { n: 'Puzzle 1', t: 'Bukti Bingkai I', g: 'Isi bingkai (a + b) × (a + b) dengan 4 segitiga siku-siku dan 1 persegi miring.', q: 'Berapa sisi persegi miring di tengah? Mengapa luasnya disebut c²?' },
    { n: 'Puzzle 2', t: 'Bukti Bingkai II', g: 'Isi bingkai yang sama dengan persegi a², persegi b², dan 4 segitiga yang sama.', q: 'Bingkai dan 4 segitiganya sama. Apa kesimpulan tentang c², a², dan b²?' },
    { n: 'Puzzle 3', t: 'Persegi pada Sisi', g: 'Persegi a² utuh dan 4 puing persegi b² disusun menutup persegi c².', q: 'Mengapa a² + b² sama dengan c²? Tunjukkan dengan pecahanmu.' },
    { n: 'Puzzle 4', t: 'Kenali Sisi dan Teorema', g: 'Pasang nama sisi alas, tegak, miring, lalu susun c² = a² + b².', q: 'Sisi mana yang berhadapan dengan sudut siku-siku? Mengapa selalu paling panjang?' },
    { n: 'Puzzle 5', t: 'Rumus Mencari Sisi', g: 'Susun rumus untuk mencari sisi miring, sisi tegak, dan sisi alas.', q: 'Mengapa mencari sisi miring dijumlah, sedangkan mencari sisi tegak atau alas dikurangi?' }
  ];
  const STEPS = [
    'Ambil lembar WADAH dan amplop PECAHAN sesuai nomor puzzle tugasmu (lihat tabel Pembagian tugas).',
    'Jika pecahan belum digunting, gunting mengikuti tanda ✂. Garis hitam putus-putus untuk tepi pecahan, garis merah putus-putus untuk memisahkan pecahan.',
    'Letakkan wadah di meja dengan gambar menghadap ke atas. Susun pecahan ke dalam wadah. Jangan membalik pecahan.',
    'Pecahan benar bila semuanya terpakai, tidak ada celah, dan tidak ada yang bertumpuk.',
    'Isi jawaban di lembar wadah, lalu jelaskan hasilnya kepada anggota kelompok.',
    'Minta satu anggota memeriksa susunanmu. Bila sudah benar, ketuk kotak ceklis namamu di bawah.'
  ];
  /* penjelasan otomatis setelah siswa mengunggah foto susunan: manfaat dan hubungan dengan Teorema Pythagoras (tiap puzzle berbeda) */
  const PZ_INFO = [
    { ic: '🖼️', c: '#ff8a4a', m: 'Melatih menghitung luas dan melihat bahwa bentuk besar bisa disusun dari bagian-bagian kecil.', h: 'Bingkai (a+b)² diisi 4 segitiga siku-siku dan 1 persegi miring. Luas persegi miring = luas bingkai dikurangi 4 segitiga = a² + b². Jadi c² = a² + b².' },
    { ic: '🔄', c: '#3aa6ff', m: 'Melatih membandingkan dua susunan berbeda yang membuktikan hal yang sama.', h: 'Bingkai yang sama diisi persegi a², persegi b², dan 4 segitiga yang sama. Karena sisanya sama luas, maka c² = a² + b².' },
    { ic: '🟥', c: '#e8504a', m: 'Melatih membuktikan dengan memindahkan bagian, bukan sekadar menghafal rumus.', h: 'Persegi a² dan potongan persegi b² menutup persegi c² dengan pas. Luas persegi di sisi miring sama dengan jumlah luas persegi di dua sisi lainnya.' },
    { ic: '📐', c: '#2fbf71', m: 'Melatih mengenali sisi alas, sisi tegak, dan sisi miring agar angka tidak salah masuk rumus.', h: 'Sisi miring berhadapan dengan sudut siku-siku dan paling panjang. Dalam rumus c² = a² + b², huruf c selalu untuk sisi miring.' },
    { ic: '🧮', c: '#a266ff', m: 'Melatih memilih rumus yang tepat untuk soal nyata: tangga, layang-layang, dan jarak diagonal.', h: 'Mencari sisi miring: c = √(a² + b²), dijumlah. Mencari sisi tegak atau alas: a = √(c² − b²), dikurang.' }
  ];
  const oo = o => (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  const pzRec = (d, gid) => { const r = oo(oo(d && d.puz)[gid]); return { n: String(r.n || ''), ex: oo(r.ex), ab: oo(r.ab), as: oo(r.as), ok: oo(r.ok), has: !!(d && d.puz && d.puz[gid]) }; };
  const pzMembers = (d, gid, rec) => {
    const out = [], seen = {}, g = d.g.filter(x => x.i === gid)[0];
    const add = (n, ex) => { n = String(n || '').trim(); if (!n) return; const h = hid(n); if (seen[h]) return; seen[h] = 1; out.push({ n, h, ex, off: !!rec.ab[h] }); };
    if (g) g.m.forEach(n => add(n, false));
    Object.keys(rec.ex).forEach(h => add(rec.ex[h], true));
    return out;
  };
  const autoAs = act => {                              // bagi 5 puzzle sesuai jumlah anggota hadir
    const as = {}; PZ.forEach((_, p) => { as['p' + p] = {}; });
    if (!act.length) return as;
    if (act.length <= PZ.length) PZ.forEach((_, p) => { as['p' + p][act[p % act.length]] = 1; });
    else act.forEach((h, j) => { as['p' + (j % PZ.length)][h] = 1; });
    return as;
  };
  const pzStat = (d, gid) => {
    const rec = pzRec(d, gid), mem = pzMembers(d, gid, rec), act = mem.filter(m => !m.off).map(m => m.h);
    const base = Object.keys(rec.as).length ? rec.as : autoAs(act);
    const as = PZ.map((_, p) => Object.keys(oo(base['p' + p])).filter(h => act.indexOf(h) >= 0));
    const okOf = (p, h) => !!oo(rec.ok['p' + p])[h];
    const done = p => as[p].length > 0 && as[p].every(h => okOf(p, h));
    const per = {};
    mem.forEach(m => { if (m.off) return; const mine = as.map((a, p) => a.indexOf(m.h) >= 0 ? p : -1).filter(p => p >= 0); per[m.h] = { n: mine.length, d: mine.filter(p => okOf(p, m.h)).length, mine }; });
    const nDone = PZ.filter((_, p) => done(p)).length;
    return { rec, mem, act, as, okOf, done, per, nDone, score: Math.round(100 * nDone / PZ.length) };
  };
  /* nilai puzzle satu siswa (untuk Rekap Nilai): selesai/tugas dan persen */
  const pzOf = (doc, nama) => {
    try {
      if (!doc) return null;
      const g = doc.g.filter(x => x.m.some(n => sameN(n, nama)))[0]; if (!g || !doc.puz || !doc.puz[g.i]) return null;
      const s = pzStat(doc, g.i), p = s.per[hid(nama)]; if (!p || !p.n) return null;
      return { t: p.d + '/' + p.n, n: Math.round(100 * p.d / p.n) };
    } catch (e) { return null; }
  };
  const pzStation = d => d.st.filter(s => s.r === 'puzzle_stasiun')[0] || null;

  /* =====================================================
     STASIUN 1: MISI BELAJAR MANDIRI (baca, video animasi, eksplorasi, kuis) — dikerjakan sendiri di perangkat
     Data: rotasi/{kelas}/mis/{idKelompok}/{hashNama} = { b:1, v:1, e:1, q:skorKuisTerbaik, t:waktu }
     Nilai siswa = Baca 10 + Video 10 + Eksplorasi 20 + Kuis 60% dari skor. Nilai kelompok = rata-rata anggota.
     Pemutar video berada di kartu tersendiri yang tidak ikut digambar ulang, supaya video tidak terputus.
     ===================================================== */
  const MIS_KKM = 70;
  const MIS_TAB = [{ a: 3, b: 4 }, { a: 5, b: 12 }];
  const misRec = (d, gid, h) => oo(oo(oo(d && d.mis)[gid])[h]);
  const MIS_F = ['v', 'b', 'e', 'd', 'a', 'k'];
  const misN = r => MIS_F.filter(f => r[f]).length;                                   // jumlah fitur yang dibuka (siswa bebas memilih)
  const misNilai = r => Math.min(100, misN(r) * 25);                                   // tiap fitur dibuka 25 poin, membuka 4 fitur sudah nilai penuh
  const misStat = (d, gid) => {
    const g = d.g.filter(x => x.i === gid)[0], mem = g ? g.m : [];
    const rows = mem.map(n => { const r = misRec(d, gid, hid(n)); return { n, h: hid(n), b: !!r.b, v: !!r.v, a: !!r.a, e: !!r.e, d: !!r.d, k: !!r.k, q: +r.q || 0, nilai: misNilai(r), done: misN(r) > 0 }; });
    return { rows, avg: rows.length ? Math.round(rows.reduce((s, x) => s + x.nilai, 0) / rows.length) : 0, nDone: rows.filter(x => x.done).length };
  };
  const misOf = (doc, nama) => {
    try {
      const g = doc.g.filter(x => x.m.some(n => sameN(n, nama)))[0]; if (!g || !doc.mis || !doc.mis[g.i]) return '';
      const r = misRec(doc, g.i, hid(nama)); return '';   // Stasiun 1 hanya dicatat (ceklis), tanpa nilai
    } catch (e) { return ''; }
  };

  (function () {
    const c = document.createElement('style');
    c.textContent = '.msh{position:relative;height:100%;min-height:0;display:flex;flex-direction:column;gap:9px;overflow:hidden;border-radius:18px;padding:8px;background:radial-gradient(circle at 15% 0%,#6a4dff 0,transparent 55%),radial-gradient(circle at 100% 100%,#00b7c9 0,transparent 55%),linear-gradient(160deg,#2b1a6e,#1b2f7a)}'
      + '.msh-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}.msh-fx i{position:absolute;bottom:-24px;font-style:normal;font-weight:900;color:rgba(255,255,255,.16);font-size:1.5rem;animation:mshFloat linear infinite;left:calc(var(--x)*1%);animation-duration:calc(8s + var(--x)*.12s);animation-delay:calc(var(--x)*-.18s)}'
      + '.msh-top{position:relative;display:flex;align-items:center;gap:10px;flex:none;background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.55);backdrop-filter:blur(4px);border-radius:20px;padding:6px 12px;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.25)}'
      + '.msh-bot{width:clamp(46px,11vmin,70px);height:clamp(46px,11vmin,70px);flex:none;animation:mshBob 2.2s ease-in-out infinite}.msh-top b{display:block;font-size:clamp(.95rem,3.4vmin,1.25rem);line-height:1.15;text-shadow:0 2px 0 rgba(0,0,0,.3)}.msh-top small{display:block;font-weight:800;font-size:clamp(.7rem,2.3vmin,.86rem);opacity:.95;line-height:1.25}'
      + '.msh-dots{display:flex;gap:5px;margin-top:5px}.msh-dots span{flex:1;height:10px;border-radius:6px;background:rgba(255,255,255,.28);border:2px solid rgba(255,255,255,.5);transition:background .4s}.msh-dots span.on{background:linear-gradient(90deg,#ffe36b,#7dffa8);border-color:#fff;box-shadow:0 0 8px rgba(255,235,120,.9)}'
      + '.msh-grid{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,minmax(0,1fr));gap:9px}@media (min-aspect-ratio:4/3){.msh-grid{grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,minmax(0,1fr))}}'
      + '.msh-b{position:relative;min-height:0;min-width:0;border:3px solid rgba(255,255,255,.75);border-radius:20px;color:#fff;cursor:pointer;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 6px;box-shadow:0 6px 0 rgba(0,0,0,.28),0 10px 20px rgba(0,0,0,.25);overflow:hidden;animation:mshPop .5s both;animation-delay:calc(var(--i)*80ms);background:linear-gradient(155deg,var(--c),var(--c2));transition:transform .15s}'
      + '.msh-b::before{content:"";position:absolute;left:-40%;top:-60%;width:60%;height:220%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);transform:rotate(18deg);animation:mshShine 4.5s ease-in-out infinite;animation-delay:calc(var(--i)*600ms)}'
      + '.msh-cp{flex:none;position:relative;display:flex;align-items:center;gap:10px;border:3px solid rgba(255,255,255,.75);border-radius:18px;padding:6px 12px;color:#fff;cursor:pointer;font:inherit;text-align:left;background:linear-gradient(135deg,#ff6ec7,#8f5cf0);box-shadow:0 5px 0 rgba(0,0,0,.28)}.msh-cp>span{font-size:1.6rem}.msh-cp b{display:block;font-size:clamp(.85rem,3vmin,1.05rem);text-shadow:0 2px 0 rgba(0,0,0,.35)}.msh-cp b i{font-style:normal;font-size:.62rem;background:#ffd23f;color:#3b2314;border-radius:99px;padding:1px 7px;margin-left:4px;vertical-align:2px}.msh-cp small{display:block;font-size:clamp(.6rem,2vmin,.74rem);opacity:.95;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.msh-cp:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.28)}@media (max-height:520px){.msh-cp small{display:none}}'
      + '.msh-b:hover{transform:translateY(-2px)}.msh-b:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.28)}'
      + '.msh-ic{width:clamp(38px,10vmin,62px);height:clamp(38px,10vmin,62px);border-radius:50%;background:rgba(255,255,255,.3);border:2px solid rgba(255,255,255,.75);display:flex;align-items:center;justify-content:center;font-size:clamp(1.3rem,5.2vmin,2.1rem);line-height:1;flex:none;animation:mshWig 2.8s ease-in-out infinite;animation-delay:calc(var(--i)*260ms);box-shadow:inset 0 -4px 8px rgba(0,0,0,.15)}'
      + '.msh-b b{font-size:clamp(.8rem,2.9vmin,1.05rem);text-shadow:0 2px 0 rgba(0,0,0,.35);line-height:1.1;text-align:center;position:relative}.msh-b small{font-size:clamp(.62rem,2vmin,.78rem);font-weight:800;opacity:.96;text-align:center;line-height:1.1;position:relative}'
      + '.msh-b.on{border-color:#9dffb8;box-shadow:0 6px 0 rgba(0,0,0,.28),0 0 16px rgba(125,255,168,.7)}.msh-ck{position:absolute;top:4px;right:6px;font-size:1.1rem;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4));animation:mshPop .4s both}'
      + '@media (max-height:520px){.msh-b small{display:none}.msh-top small:nth-of-type(2){display:none}}'
      + '@keyframes mshPop{from{opacity:0;transform:scale(.8) translateY(12px)}to{opacity:1;transform:none}}@keyframes mshWig{0%,100%{transform:rotate(-7deg) translateY(0)}50%{transform:rotate(7deg) translateY(-2px) scale(1.08)}}@keyframes mshBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes mshShine{0%,65%{left:-40%}100%{left:140%}}@keyframes mshFloat{from{transform:translateY(0) rotate(0);opacity:0}15%{opacity:1}to{transform:translateY(-110vh) rotate(40deg);opacity:0}}@keyframes mshBlink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}.msh-eye{transform-box:fill-box;transform-origin:center;animation:mshBlink 4s infinite}@media (prefers-reduced-motion:reduce){.msh *{animation:none!important}}';
    document.head.appendChild(c);
  })();
  PP.screens.misi_mandiri = function () {
    let k = pickKelas(), d = null, stop = null, root = null, busy = 0, iv = 0, sigKey = '', pend = false, lastQ = -1, vi = 0, vidBuilt = false; const bag = [];
    const $ = s => root && root.querySelector(s);
    const nm = () => me();
    const quizBest = () => { try { const q = PPStore.data.quiz; return q && q.best ? Math.max(0, Math.min(100, Math.round(+q.best.score || 0))) : 0; } catch (e) { return 0; } };
    const quizTry = () => { try { return +PPStore.data.quiz.attempts || 0; } catch (e) { return 0; } };
    const myGroup = () => d && d.g.filter(x => x.m.some(n => sameN(n, nm())))[0];
    const typing = () => { const a = document.activeElement; return !!(a && root && root.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
    const wr = async fn => { busy++; try { await fn(); } catch (e) { } setTimeout(() => { busy--; }, 1600); };
    const LK = () => 'pp_mis_' + k + '_' + hid(nm());
    const localRec = () => { try { return JSON.parse(localStorage.getItem(LK()) || '{}') || {}; } catch (e) { return {}; } };
    const rec = () => { const g = myGroup(); const c = g ? misRec(d, g.i, hid(nm())) : {}; const l = localRec(); return { b: c.b || l.b || 0, v: c.v || l.v || 0, a: c.a || l.a || 0, e: c.e || l.e || 0, d: c.d || l.d || 0, k: c.k || l.k || 0, q: Math.max(+c.q || 0, +l.q || 0) }; };
    const save = patch => {
      const r = Object.assign(rec(), patch, { t: Date.now() });
      try { localStorage.setItem(LK(), JSON.stringify(r)); } catch (e) { }
      const g = myGroup(); if (!g || !d) return;
      d.mis = d.mis || {}; d.mis[g.i] = d.mis[g.i] || {}; d.mis[g.i][hid(nm())] = r;
      wr(() => C().put('rotasi/' + k + '/mis/' + g.i + '/' + hid(nm()), r));
      const st = d.st.filter(s => s.r === 'misi_mandiri')[0];
    };
    /* ---- video animasi (diambil dari daftar video yang sama dengan menu Video Animasi) ---- */
    const vids = () => (PP.VIDEOS || []);
    const vSrc = v => v.src || ((PPStore.data && PPStore.data.videoUrls) || {})[v.id] || '';
    const vYt = v => v.yt || ((String(vSrc(v)).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/) || [])[1] || '');
    const pauseVid = () => { try { const x = $('#msVideo'); if (x) x.pause(); } catch (e) { } };
    const stage = () => {
      const v = vids()[vi], box = $('#msVStage'); if (!box) return;
      if (!v) { box.innerHTML = '<p class="rt-note">Video belum tersedia. Guru dapat memasukkannya lewat menu Video Animasi.</p>'; return; }
      const yt = vYt(v), src = vSrc(v);
      if (yt) {
        box.innerHTML = '<button type="button" class="btn red" data-ms="yt" style="width:100%;min-height:96px;font-size:1.05rem">▶ Putar video YouTube<br><span class="small" style="font-weight:600">Butuh koneksi internet</span></button><p class="small" style="margin:6px 0 0">' + esc(v.title) + '</p>';
      } else if (src) {
        box.innerHTML = '<video id="msVideo" controls playsinline preload="metadata" ' + (v.poster ? 'poster="' + esc(v.poster) + '" ' : '') + 'src="' + esc(src) + '" style="width:100%;max-height:52vh;border-radius:12px;background:#000"></video><p class="small" style="margin:6px 0 0">' + esc(v.title) + '</p>';
        const x = $('#msVideo');
        if (x) {
          x.addEventListener('timeupdate', () => { if (x.duration > 0 && x.currentTime / x.duration >= 0.8 && !rec().v) { save({ v: 1 }); updVid(); draw(); PP.ui.toast('Video selesai ditonton.'); } });
          x.addEventListener('ended', () => { if (!rec().v) { save({ v: 1 }); updVid(); draw(); } });
          x.addEventListener('error', () => { const p = box.querySelector('p'); if (p) p.insertAdjacentHTML('afterend', '<p class="err" style="margin:6px 0 0">Video tidak bisa diputar. Cek koneksi, atau pilih video lain.</p>'); });
        }
      } else box.innerHTML = '<p class="rt-note">Video belum tersedia. Guru dapat memasukkannya lewat menu Video Animasi.</p>';
    };
    const updVid = () => {
      const r = rec(), s = $('#msVSt'), b = $('[data-ms="v"]');
      if (s) s.innerHTML = r.v ? '<b>✅ Video sudah ditonton.</b>' : 'Tonton video pertama sampai hampir selesai, nilainya tercatat otomatis.';
      if (b) b.textContent = r.v ? '✅ Sudah ditonton' : 'Tandai sudah menonton';
    };
    const buildVid = () => {
      const slot = $('#msV'); if (!slot) return;
      const L = vids();
      slot.innerHTML = '<div class="rt-card"><b>① Tonton video animasi</b><p class="small" style="margin:4px 0 8px">Video penjelasan yang sama dengan menu Video Animasi.</p>' +
        (L.length > 1 ? '<div class="rt-chips" id="msVTabs" style="margin:0 0 8px">' + L.map((v, i) => '<button type="button" class="rt-chip" style="' + (i === vi ? 'background:#ffd34d' : '') + '" data-ms="vt|' + i + '">' + (i + 1) + '. ' + (vYt(v) ? 'YouTube' : 'Petualangan') + '</button>').join('') + '</div>' : '') +
        '<div id="msVStage"></div><p id="msVSt" style="margin:8px 0 0"></p><div class="rt-row" style="margin-top:8px"><button type="button" class="btn" data-ms="v"></button></div></div>';
      vidBuilt = true; stage(); updVid();
    };
    const classPick = () => '<label class="ab-f">Kelas<select class="rt-in" id="msK"><option value="">— pilih kelas —</option>' + PPAbsen.KELAS.map(c => '<option value="' + c + '" ' + (c === k ? 'selected' : '') + '>' + esc(kLabel(c)) + '</option>').join('') + '</select></label>';
    const head = '<div class="ab-head"><div><h2 class="h-title" style="margin:0">Stasiun 1: Video, Materi, Eksplorasi, Scan AR, E-Book</h2><p class="small" style="margin:0">Pilih sendiri fitur belajar yang kamu mau. Tidak harus semuanya dibuka.</p></div></div>';
    const chip = (ok, t) => '<span style="display:inline-block;margin:2px 4px 2px 0;padding:1px 9px;border-radius:999px;border:1.5px solid ' + (ok ? '#2e8b3a' : '#a89a80') + ';background:' + (ok ? '#c9efc2' : '#fff7e0') + ';font-size:.85rem;font-weight:700;line-height:1.5;white-space:nowrap">' + (ok ? '✓ ' : '○ ') + t + '</span>';
    const tabel = r => '<div class="rt-scroll"><table class="rt-tb"><thead><tr><th>a</th><th>b</th><th>a²</th><th>b²</th><th>c²</th></tr></thead><tbody>' + MIS_TAB.map((x, i) => '<tr><td>' + x.a + '</td><td>' + x.b + '</td>' + ['a2', 'b2', 'c2'].map(f => '<td><input class="rt-in" type="number" inputmode="numeric" data-mt="' + i + '|' + f + '" style="width:76px"' + (r.e ? ' disabled value="' + (f === 'a2' ? x.a * x.a : f === 'b2' ? x.b * x.b : x.a * x.a + x.b * x.b) + '"' : '') + '></td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    const draw = () => {
      const A = $('#msA'), B = $('#msB'), V = $('#msV'); if (!A || !B || !V) return;
      const hideVid = () => { V.hidden = true; };
      if (!k) { A.innerHTML = head + classPick(); B.innerHTML = ''; hideVid(); return; }
      if (!d) { A.innerHTML = head + classPick() + '<p class="small">Memuat…</p>'; B.innerHTML = ''; hideVid(); return; }
      const g = myGroup(), r = rec(), qb = Math.max(r.q, quizBest()), mine = misNilai(r);
      let a = head, b = '';
      if (isGuru()) {
        hideVid(); { const bx0 = $('#msBox'); if (bx0) { bx0.style.overflow = ''; bx0.style.display = ''; } A.style.flex = ''; }
        const all = d.g.reduce((q, g2) => q.concat(misStat(d, g2.i).rows), []);
        const FT = [['v', '🎬', 'Video'], ['b', '📖', 'Materi'], ['e', '🧪', 'Eksplorasi'], ['d', '🧊', '3D Assemblr'], ['a', '📷', 'Scan AR'], ['k', '📚', 'E-Book']];
        const kSel = '<select class="rt-in" id="msK"><option value="">Kelas</option>' + PPAbsen.KELAS.map(c => '<option value="' + c + '" ' + (c === k ? 'selected' : '') + '>' + esc(kLabel(c)) + '</option>').join('') + '</select>';
        let body;
        if (tvm === 'kel') body = '<div class="rt-card"><b>👥 Per kelompok</b><div class="rt-scroll"><table class="rt-tb"><thead><tr><th>Kelompok</th><th>Fitur yang sudah dibuka (dari 6)</th></tr></thead><tbody>' + d.g.map(g2 => { const S = misStat(d, g2.i); return '<tr><th>' + esc(g2.n) + '</th><td>' + S.rows.map(x => chip(x.done, esc(x.n) + ' · ' + misN(x) + '/6')).join(' ') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
        else if (tvm === 'pet') body = '<div class="rt-card"><b>ℹ️ Cara kerja</b><p class="small" style="margin:6px 0">Siswa bebas memilih fitur yang mau dibuka. Begitu fitur dibuka, otomatis tercatat di sini (tanpa nilai, hanya ceklis).</p>' + (!d.st.some(s2 => s2.r === 'misi_mandiri') ? '<p class="rt-note">Stasiun belum dihubungkan. Di tab Stasiun, pilih tombol langsung ke "Misi Belajar Mandiri".</p>' : '<p class="rt-note">Stasiun sudah terhubung. ✅</p>') + '</div>';
        else body = '<div class="rt-card"><b>📊 Siswa yang membuka tiap fitur</b><p class="small" style="margin:2px 0 8px">Dari ' + all.length + ' siswa di ' + esc(kLabel(k)) + '.</p>' + FT.map(f => { const n = all.filter(x => x[f[0]]).length, pc = all.length ? Math.round(n * 100 / all.length) : 0; return '<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-weight:800"><span>' + f[1] + ' ' + f[2] + '</span><span>' + n + '/' + all.length + '</span></div><div class="bar" style="margin:3px 0"><i style="width:' + pc + '%"></i></div></div>'; }).join('') + '</div>';
        A.innerHTML = ''; A.style.flex = '0'; const bx1 = $('#msBox'); if (bx1) { bx1.style.overflow = 'hidden'; bx1.style.display = 'flex'; bx1.style.flexDirection = 'column'; bx1.style.gap = '8px'; }
        B.style.flex = '1'; B.style.minHeight = '0'; B.style.display = 'flex'; B.style.flexDirection = 'column'; B.style.gap = '8px';
        B.innerHTML = tvShell({ a: '#3fb0ff', b: '#6a3fe0', ic: '🚀', t: 'Stasiun 1: Misi Mandiri (Guru)', s: 'Fitur apa saja yang sudah dibuka siswa.', k: kSel, at: 'ms', on: tvm, tabs: [['ring', '📊', 'Ringkasan'], ['kel', '👥', 'Per kelompok'], ['pet', 'ℹ️', 'Info']], body });
        return;
      } else {
        V.hidden = true; a = '';
        if (!nm()) a += '<p class="err">Namamu belum terbaca. Masuk dulu dari beranda.</p>';
        if (!g) a += classPick() + '<p class="rt-note">Namamu belum ada di kelompok kelas ini, jadi nilai belum masuk ke kelompok. Tetap pilih fiturnya, lalu beri tahu gurumu.</p>';
        const T = [['v', '🎬', 'Video animasi', 'Tonton animasinya', 'video', '#ff9a4a|#e8451a'], ['b', '📖', 'Materi', 'Baca dan pelajari', 'materi_hub', '#4aa8ff|#1b5fd1'], ['e', '🧪', 'Eksplorasi Pythagoras', 'Geser dan amati', 'eksplorasiSlider', '#3fdc8a|#0f9a55'], ['d', '🧊', '3D Assemblr Edu', 'Putar objek 3D', 'eksplorasi', '#b98aff|#6a3fe0'], ['a', '📷', 'Scan Kamera AR', 'Arahkan kameramu', 'scan_ar', '#ff6b7e|#c8223a'], ['k', '📚', 'E-Book', 'Buka bukunya', 'ebook', '#ffd23f|#e08e00']];
        const n = misN(r), SY = ['a²', 'b²', 'c²', '△', '√', '+', '=', '²'];
        const bot = '<svg class="msh-bot" viewBox="0 0 120 120" aria-hidden="true"><line x1="60" y1="12" x2="60" y2="28" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="11" r="6" fill="#ffd34d" stroke="#fff" stroke-width="3"/><rect x="24" y="28" width="72" height="58" rx="24" fill="#8f5cf0" stroke="#fff" stroke-width="4"/><rect x="33" y="38" width="54" height="36" rx="15" fill="#fff"/><g class="msh-eye"><ellipse cx="48" cy="56" rx="6" ry="8" fill="#2a1a55"/><ellipse cx="72" cy="56" rx="6" ry="8" fill="#2a1a55"/></g><path d="M50 67q10 9 20 0" fill="none" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="66" r="4" fill="#ff9bb0" opacity=".85"/><circle cx="82" cy="66" r="4" fill="#ff9bb0" opacity=".85"/><rect x="40" y="90" width="40" height="20" rx="10" fill="#6c3fd0" stroke="#fff" stroke-width="3"/><path d="M54 95l12 0 0 9z" fill="#ffd34d"/></svg>';
        a += '<div class="msh"><div class="msh-fx" aria-hidden="true">' + SY.map((t, i) => '<i style="--x:' + (6 + i * 12) + '">' + t + '</i>').join('') + '</div><div class="msh-top">' + bot + '<div style="flex:1;min-width:0"><b>Pilih yang mau kamu buka!</b><small>Bebas pilih, tidak harus semuanya. Yang kamu buka tercatat otomatis.</small><div class="msh-dots">' + T.map(t => '<span class="' + (r[t[0]] ? 'on' : '') + '"></span>').join('') + '</div></div></div><div class="msh-grid">' +
          T.map((t, i) => { const c = t[5].split('|'); return '<button type="button" class="msh-b' + (r[t[0]] ? ' on' : '') + '" style="--c:' + c[0] + ';--c2:' + c[1] + ';--i:' + i + '" data-ms="go|' + t[4] + '|' + t[0] + '">' + (r[t[0]] ? '<span class="msh-ck">✅</span>' : '') + '<span class="msh-ic">' + t[1] + '</span><b>' + t[2] + '</b><small>' + (r[t[0]] ? 'Sudah dibuka' : t[3]) + '</small></button>'; }).join('') + '</div>' + '<button type="button" class="msh-cp" data-ms="cerita"><span>📖</span><div style="flex:1;min-width:0"><b>Cerita Pilihan Pythagoras <i>BARU</i></b><small>Pilihan tambahan: pilih jalan cerita, hitung dengan Pythagoras</small></div></button></div>';
        const bx = $('#msBox'); if (bx) { bx.style.overflow = 'hidden'; bx.style.display = 'flex'; bx.style.flexDirection = 'column'; } A.style.flex = '1'; A.style.minHeight = '0';
      }
      A.innerHTML = a; B.innerHTML = b;
    };
    let tvm = 'ring';
    const act = a => {
      if (!d) return;
      const p = a.split('|'); a = p[0];
      if (a === 'tv') { tvm = p[1]; return draw(); }
      if (a === 'cerita') { try { if (window.PPCerita) PPCerita.buka(); else PP.ui.toast('Cerita belum siap. Muat ulang aplikasi.'); } catch (e) { } return; }
      if (a === 'go') { const f = p[2]; if (MIS_F.indexOf(f) >= 0 && !rec()[f]) save({ [f]: 1 }); try { PP.go(p[1]); } catch (e) { } return; }
      if (a === 'b') { save({ b: rec().b ? 0 : 1 }); return draw(); }
      if (a === 'a') { save({ a: rec().a ? 0 : 1 }); return draw(); }
      if (a === 'v') { save({ v: rec().v ? 0 : 1 }); updVid(); return draw(); }
      if (a === 'vt') { vi = +p[1] || 0; pauseVid(); buildVid(); return; }
      if (a === 'yt') {
        const v = vids()[vi], yt = v && vYt(v), box = $('#msVStage'); if (!yt || !box) return;
        box.innerHTML = '<div style="position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000"><iframe title="' + esc(v.title) + '" src="https://www.youtube-nocookie.com/embed/' + esc(yt) + '?rel=0&playsinline=1" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div><p class="small" style="margin:6px 0 0">' + esc(v.title) + '</p>';
        return;
      }
      if (a === 'chk') {
        let all = true, bad = 0;
        MIS_TAB.forEach((x, i) => { const exp = { a2: x.a * x.a, b2: x.b * x.b, c2: x.a * x.a + x.b * x.b }; ['a2', 'b2', 'c2'].forEach(f => { const inp = $('[data-mt="' + i + '|' + f + '"]'); const ok = inp && inp.value !== '' && +inp.value === exp[f]; if (inp) inp.style.outline = ok ? '3px solid #3ba55c' : '3px solid #d2402f'; if (!ok) { all = false; bad++; } }); });
        if (all) { save({ e: 1 }); PP.ui.toast('Tabel benar. Eksplorasi selesai.'); return draw(); }
        const m = $('#msMsg'); if (m) m.textContent = bad + ' kotak masih salah (garis merah). Hitung ulang: a² = a × a, b² = b × b, c² = a² + b².';
      }
    };
    const watch = () => {
      stop && stop(); stop = null; if (!k) { draw(); return; }
      stop = C().watch('rotasi/' + k, v => { d = norm(v || {}); cache[k] = d; const key = JSON.stringify([d.g, d.st, d.mis]); if (key === sigKey) return; if (busy > 0 || typing()) { pend = true; return; } sigKey = key; pend = false; draw(); }, 3000);
    };
    return {
      html: '<div class="wrap narrow pp-st"><div class="panel fill pad rt scrollbox" id="msBox"><div id="msA"></div><div id="msV" hidden></div><div id="msB"></div></div></div>',
      unmount() { pauseVid(); stop && stop(); clearInterval(iv); unlisten(bag); root = null; },
      mount(r) {
        root = r; setTitle('Stasiun 1: Misi Mandiri');
        listen(bag, r, 'click', e => { const b = e.target.closest('[data-ms]'); if (b) act(b.dataset.ms); });
        listen(bag, r, 'change', e => { if (e.target.id === 'msK') { k = e.target.value; if (k) setK(k); d = null; draw(); watch(); } });
        draw(); watch();
        iv = setInterval(() => {                                   // skor kuis baru dari halaman kuis ikut tercatat otomatis
          if (d && !isGuru() && nm()) { const qb = quizBest(); if (qb !== lastQ) { lastQ = qb; if (qb > rec().q) { save({ q: qb }); if (!typing()) draw(); } } }
          if (pend && !busy && !typing()) { pend = false; draw(); }
        }, 1500);
      }
    };
  };

  /* ===== Jembatan ke halaman LKPD Detektif (iframe): kelompok, set kartu, dan nilai per kelompok rotasi ===== */
  const detSetOf = (d, gi) => { const sv = d.g[gi] && d.g[gi].s; return (sv >= 0 && sv < d.ks.length) ? sv : gi % d.ks.length; };
  const detOf = (doc, nama) => {
    try { if (!doc || !doc.det) return ''; const g = doc.g.filter(x => x.m.some(n => sameN(n, nama)))[0]; const r = g && doc.det[g.i]; return r && r.nilai !== undefined ? Number(r.nilai) : ''; } catch (e) { return ''; }
  };
  let detD = null, detK = '';
  window.PPDet = {
    load: async () => {
      const k = pickKelas(); if (!k) return null;
      const v = await C().get('rotasi/' + k); detD = norm(v || {}); detK = k; cache[k] = detD;
      const nm = me(), gi = detD.g.findIndex(g => g.m.some(n => sameN(n, nm)));
      return { kelas: k, sets: detD.ks.map(x => [x.a, x.b]), groups: detD.g.map((g, i) => ({ n: i + 1, gid: g.i, name: g.n, members: g.m.slice(), set: detSetOf(detD, i) })), mine: gi >= 0 ? gi + 1 : 0 };
    },
    save: async (n, rec) => {
      if (!detD || !detK || !detD.g[n - 1]) return false;
      const g = detD.g[n - 1], o = { n: String(rec.team || ''), a: String(rec.anggota || ''), nilai: Number(rec.nilai) || 0, benar: Number(rec.benar) || 0, total: Number(rec.total) || 0, w: String(rec.waktu || ''), st: String(rec.status || ''), kartu: String(rec.kartu || ''), t: Date.now() };
      detD.det = detD.det || {}; detD.det[g.i] = o;
      await C().put('rotasi/' + detK + '/det/' + g.i, o);
      const st = detD.st.filter(s => s.r === 'lkpd_detektif')[0];
      if (st) await C().put('rotasi/' + detK + '/skor/' + g.i + '/' + st.i, o.nilai);
      return true;
    }
  };

  PP.screens.puzzle_stasiun = function () {
    let k = pickKelas(), d = null, gid = '', stop = null, root = null, busy = 0, pend = false, iv = 0, miss = false, sigKey = ''; const bag = [];
    const $ = s => root && root.querySelector(s);
    const nm = () => me();
    const LSG = 'pp_puz_g_';
    const getSel = () => { try { return localStorage.getItem(LSG + k) || ''; } catch (e) { return ''; } };
    const setSel = v => { try { localStorage.setItem(LSG + k, v); } catch (e) { } };
    const typing = () => { const a = document.activeElement; return !!(a && root && root.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
    const manualIds = () => Object.keys(oo(d && d.puz)).filter(x => x.charAt(0) === 'm');
    const groupName = id => { const g = d.g.filter(x => x.i === id)[0]; const r = pzRec(d, id); return r.n || (g ? g.n : '') || 'Kelompok'; };
    const resolve = () => {
      if (!d) return '';
      if (isGuru()) { const s = getSel(); return (d.g.some(g => g.i === s) || manualIds().indexOf(s) >= 0) ? s : (d.g[0] ? d.g[0].i : ''); }
      const g = d.g.filter(x => x.m.some(n => sameN(n, nm())))[0]; if (g) return g.i;
      const s = getSel(); return (d.g.some(x => x.i === s) || manualIds().indexOf(s) >= 0 || s.charAt(0) === 'm') ? s : '';
    };
    const base = () => 'rotasi/' + k + '/puz/' + gid;
    const loc = () => { d.puz = d.puz || {}; d.puz[gid] = d.puz[gid] || {}; return d.puz[gid]; };
    const wr = async fn => { busy++; try { await fn(); } catch (e) { } setTimeout(() => { busy--; }, 1600); };
    const syncScore = () => {
      const st = pzStation(d); if (!st || !d.g.some(g => g.i === gid)) return;
      const sc = pzStat(d, gid).score; d.skor = d.skor || {}; d.skor[gid] = d.skor[gid] || {}; d.skor[gid][st.i] = sc;
      wr(() => C().put('rotasi/' + k + '/skor/' + gid + '/' + st.i, sc));
    };
    const noPdf = () => {
      miss = true; const n = $('#pzPdfNote'); if (n) { n.textContent = MISS_TXT; n.style.display = 'block'; }
      PP.ui.toast('PDF belum diunggah ke situs.');
    };
    const pdfAda = async () => { try { const r = await fetch(PDF_PUZZLE, { method: 'HEAD', cache: 'no-cache' }); return r.ok; } catch (e) { return false; } };
    const download = async () => {
      try {
        const r = await fetch(PDF_PUZZLE, { cache: 'no-cache' }); if (!r.ok) return noPdf();
        const b = await r.blob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = PDF_PUZZLE; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        PP.ui.toast('PDF puzzle diunduh.');
      } catch (e) { if (await pdfAda()) { try { window.open(PDF_PUZZLE, '_blank'); } catch (x) { } } else noPdf(); }
    };
    const bukaTab = async () => { if (await pdfAda()) { try { window.open(PDF_PUZZLE, '_blank'); } catch (e) { } } else noPdf(); };
    const head = '<div class="ab-head"><div><h2 class="h-title" style="margin:0">Stasiun 2: Puzzle Pythagoras</h2><p class="small" style="margin:0">Puzzle disusun langsung di meja. Aplikasi ini untuk petunjuk dan ceklis.</p></div></div>';
    const dlCard = () => '<div class="rt-card"><b>📄 Puzzle fisik (PDF)</b><p class="small" style="margin:4px 0 8px">12 halaman: 5 puzzle, tiap puzzle punya wadah dan pecahan bertanda gunting. Cetak ukuran 100% (Actual size).</p><div class="rt-row"><button class="btn green" data-pz="dl">⬇ Unduh PDF puzzle</button><button class="btn" data-pz="open">↗ Buka di tab baru</button></div><p class="err" id="pzPdfNote" style="display:' + (miss ? 'block' : 'none') + ';margin:8px 0 0">' + (miss ? esc(MISS_TXT) : '') + '</p></div>';
    const classPick = () => '<label class="ab-f">Kelas<select class="rt-in" id="pzK"><option value="">— pilih kelas —</option>' + PPAbsen.KELAS.map(c => '<option value="' + c + '" ' + (c === k ? 'selected' : '') + '>' + esc(kLabel(c)) + '</option>').join('') + '</select></label>';
    const steps = () => '<div class="rt-card"><b>Petunjuk menyusun puzzle</b><ol style="margin:6px 0 0 18px;padding:0">' + STEPS.map(s => '<li style="margin:4px 0">' + esc(s) + '</li>').join('') + '</ol>' +
      '<div style="margin-top:8px">' + PZ.map(p => '<details style="margin:4px 0"><summary><b>' + esc(p.n) + ' · ' + esc(p.t) + '</b></summary><p class="small" style="margin:4px 0">' + esc(p.g) + '</p><p class="small" style="margin:4px 0"><b>Jelaskan:</b> ' + esc(p.q) + '</p></details>').join('') + '</div></div>';
    const drawGroup = () => {
      const S = pzStat(d, gid), me = hid(nm()), gs = d.g.filter(x => x.i === gid)[0], stn = pzStation(d), manual = !gs;
      const act = S.mem.filter(m => !m.off).length;
      const info = act ? (act <= PZ.length ? (PZ.length % act === 0 ? 'Tiap siswa mengerjakan ' + (PZ.length / act) + ' puzzle.' : 'Ada siswa yang mengerjakan lebih dari 1 puzzle.') : 'Ada puzzle yang dikerjakan berpasangan.') : 'Belum ada anggota hadir.';
      let h = '';
      /* kelompok */
      h += '<div class="rt-card"><b>👥 Kelompok</b>';
      if (isGuru()) h += '<label>Pilih kelompok</label><select class="rt-in" id="pzG">' + d.g.map(g => '<option value="' + esc(g.i) + '" ' + (g.i === gid ? 'selected' : '') + '>' + esc(groupName(g.i)) + '</option>').join('') + manualIds().map(m => '<option value="' + esc(m) + '" ' + (m === gid ? 'selected' : '') + '>' + esc(groupName(m)) + ' (manual)</option>').join('') + '</select>';
      else if (manual || !d.g.some(x => x.m.some(n => sameN(n, nm())))) h += '<label>Kelompok</label><select class="rt-in" id="pzG"><option value="">— pilih kelompok —</option>' + d.g.map(g => '<option value="' + esc(g.i) + '" ' + (g.i === gid ? 'selected' : '') + '>' + esc(groupName(g.i)) + '</option>').join('') + manualIds().map(m => '<option value="' + esc(m) + '" ' + (m === gid ? 'selected' : '') + '>' + esc(groupName(m)) + '</option>').join('') + '<option value="__baru">Kelompok lain (tulis sendiri)…</option></select>';
      h += '<label>Nama kelompok</label><input class="rt-in" id="pzN" maxlength="30" value="' + esc(S.rec.n || (gs ? gs.n : '')) + '" placeholder="Tulis nama kelompok"' + (manual ? ' readonly' : '') + '>';
      h += '<label>Anggota (ketuk nama untuk hadir atau tidak hadir)</label><div class="rt-chips">' + S.mem.map(m => '<button class="rt-chip" style="' + (m.off ? 'opacity:.45;text-decoration:line-through' : (m.h === me ? 'background:#ffd34d' : '')) + '" data-pz="off|' + m.h + '">' + (m.off ? '✗ ' : '✓ ') + esc(m.n) + (m.ex ? ' ＋' : '') + '</button>' + (m.ex ? '<button class="rt-chip" aria-label="Hapus ' + esc(m.n) + '" data-pz="rm|' + m.h + '">🗑</button>' : '')).join('') + '</div>';
      h += '<div class="rt-row" style="margin-top:8px"><input class="rt-in" id="pzAdd" maxlength="40" placeholder="Tambah nama anggota" style="flex:1;min-width:140px"><button class="btn green" data-pz="add">＋ Tambah</button></div></div>';
      /* pembagian tugas */
      h += '<div class="rt-card"><b>🧩 Pembagian tugas</b><p class="rt-note" style="margin:4px 0 8px">' + act + ' anggota hadir. ' + esc(info) + ' Ketuk nama untuk mengubah siapa yang mengerjakan.</p>' +
        PZ.map((p, i) => '<div style="margin:6px 0"><b>' + esc(p.n) + '</b> · ' + esc(p.t) + '<div class="rt-chips">' + S.mem.filter(m => !m.off).map(m => '<button class="rt-chip" style="' + (S.as[i].indexOf(m.h) >= 0 ? 'background:#7ed36b' : '') + '" data-pz="as|' + i + '|' + m.h + '">' + esc(m.n) + '</button>').join('') + (S.as[i].length ? '' : '<span class="small">Belum ada penyusun</span>') + '</div></div>').join('') +
        '<div class="rt-row" style="margin-top:6px"><button class="btn" data-pz="auto">↺ Bagi ulang otomatis</button></div></div>';
      /* ceklis */
      h += '<div class="rt-card"><b>✅ Ceklis puzzle dan nama siswa</b><p class="rt-note" style="margin:4px 0 8px">Ketuk kotak setelah susunan puzzle diperiksa anggota lain dan sudah benar. </p><div class="rt-scroll"><table class="rt-tb"><thead><tr><th>Nama</th>' + PZ.map((p, i) => '<th title="' + esc(p.t) + '">P' + (i + 1) + '</th>').join('') + '<th>Selesai</th></tr></thead><tbody>' +
        S.mem.filter(m => !m.off).map(m => { const pr = S.per[m.h] || { n: 0, d: 0 }; return '<tr><th' + (m.h === me ? ' style="background:#ffd34d"' : '') + '>' + esc(m.n) + '</th>' + PZ.map((_, i) => S.as[i].indexOf(m.h) >= 0 ? '<td style="text-align:center"><button class="rt-chip" style="min-width:44px;' + (S.okOf(i, m.h) ? 'background:#7ed36b' : '') + '" data-pz="ok|' + i + '|' + m.h + '" aria-label="' + esc(m.n) + ' ' + esc(PZ[i].n) + '">' + (S.okOf(i, m.h) ? '✓' : '○') + '</button></td>' : '<td style="text-align:center">·</td>').join('') + '<td><b>' + pr.d + '/' + pr.n + '</b>' + (pr.n && pr.d === pr.n ? ' ✅' : '') + '</td></tr>'; }).join('') +
        '<tr><th>Puzzle tuntas</th>' + PZ.map((_, i) => '<td style="text-align:center">' + (S.done(i) ? '✅' : '') + '</td>').join('') + '<td><b>' + S.nDone + '/' + PZ.length + '</b></td></tr></tbody></table></div>' +
        '<div class="bar" style="margin:8px 0"><i style="width:' + S.score + '%"></i></div><p style="margin:0"><b>Nilai kelompok: ' + S.score + '</b> (' + S.nDone + ' dari ' + PZ.length + ' puzzle tuntas)</p>' +
        (S.nDone === PZ.length ? '<p style="margin:6px 0 0"><b>🎉 Semua puzzle selesai. Hebat!</b></p>' : '') +
        '<p class="rt-note" style="margin:6px 0 0">' + (manual ? 'Kelompok tulis sendiri: nilai belum masuk Rekap Nilai karena kelompok ini tidak ada di daftar guru.' : stn ? 'Nilai kelompok masuk Rekap Nilai (Nilai Stasiun ' + esc(stn.i) + ', Nilai Stasiun, dan Nilai Puzzle tiap siswa).' : (isGuru() ? 'Stasiun puzzle belum dihubungkan. Di Station Rotation, tab Stasiun, pilih tombol langsung ke "Puzzle Pythagoras (fisik)".' : 'Nilai individu tetap masuk Rekap Nilai.')) + '</p>' +
        (isGuru() ? '<div class="rt-row" style="margin-top:8px"><button class="btn" data-pz="clear">Hapus semua ceklis kelompok ini</button></div>' : '') + '</div>';
      return h;
    };
    /* ---------- tampilan siswa: tombol pilihan, tanpa scroll ---------- */
    let sv = 'home', si = 0, tv = 'pdf';
    const FK = 'pp_pzf_';
    const fKey = i => FK + k + '_' + gid + '_' + i + '_' + hid(nm());
    const fGet = i => { try { return localStorage.getItem(fKey(i)) || ''; } catch (e) { return ''; } };
    const fSet = (i, v) => { try { localStorage.setItem(fKey(i), v); } catch (e) { } };
    const foOf = (i, h) => !!oo(oo(oo(pzRec(d, gid).has && d.puz[gid]).fo)['p' + i])[h];
    const mascot = (mood) => '<svg class="pzu-mas" viewBox="0 0 120 120" aria-hidden="true"><g class="pzu-bob"><line x1="60" y1="14" x2="60" y2="28" stroke="#6b3fa0" stroke-width="4" stroke-linecap="round"/><circle class="pzu-ant" cx="60" cy="12" r="6" fill="#ffd34d" stroke="#6b3fa0" stroke-width="3"/><rect x="26" y="28" width="68" height="56" rx="22" fill="#8f5cf0" stroke="#4b2a85" stroke-width="4"/><rect x="34" y="38" width="52" height="34" rx="14" fill="#fff"/><g class="pzu-eye"><ellipse cx="49" cy="55" rx="6" ry="8" fill="#2a1a55"/><ellipse cx="71" cy="55" rx="6" ry="8" fill="#2a1a55"/></g>' + (mood === 'happy' ? '<path d="M50 66q10 9 20 0" fill="none" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/>' : '<path d="M52 66q8 5 16 0" fill="none" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/>') + '<circle cx="40" cy="64" r="4" fill="#ff9bb0" opacity=".8"/><circle cx="80" cy="64" r="4" fill="#ff9bb0" opacity=".8"/><rect x="40" y="86" width="40" height="22" rx="10" fill="#6c3fd0" stroke="#4b2a85" stroke-width="4"/><path class="pzu-tri" d="M54 92l12 0 0 10z" fill="#ffd34d"/><g class="pzu-arm"><circle cx="22" cy="74" r="8" fill="#8f5cf0" stroke="#4b2a85" stroke-width="3"/></g><circle cx="98" cy="74" r="8" fill="#8f5cf0" stroke="#4b2a85" stroke-width="3"/></g></svg>';
    const stuCss = () => {
      if (document.getElementById('pzuCss')) return; const c = document.createElement('style'); c.id = 'pzuCss';
      c.textContent = '.pzu{height:100%;display:flex;flex-direction:column;gap:8px;min-height:0;overflow:hidden}.pzu-top{display:flex;align-items:center;gap:8px;flex:none;background:linear-gradient(135deg,#7c4dff,#3aa6ff);border:3px solid #3b2a75;border-radius:18px;padding:4px 10px;color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.25)}.pzu-mas{width:52px;height:52px;flex:none}.pzu-top b{display:block;font-size:1.05rem;line-height:1.15;text-shadow:0 2px 0 rgba(0,0,0,.3)}.pzu-top small{display:block;font-weight:800;opacity:.95;font-size:.78rem;line-height:1.2}.pzu-bar{height:12px;border-radius:8px;background:rgba(255,255,255,.35);overflow:hidden;margin-top:5px;border:2px solid #3b2a75}.pzu-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd34d,#7ed36b);transition:width .5s}'
        + '.pzu-grid{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:9px}.pzu-b{position:relative;min-height:0;border:4px solid #3b2a75;border-radius:18px;color:#fff;cursor:pointer;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;box-shadow:0 5px 0 rgba(0,0,0,.28);overflow:hidden;animation:pzuPop .45s both;animation-delay:calc(var(--i)*70ms);background:linear-gradient(var(--c),var(--c2))}.pzu-b:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.28)}.pzu-b i{font-style:normal;font-size:1.9rem;line-height:1;animation:pzuWig 2.6s ease-in-out infinite;animation-delay:calc(var(--i)*250ms)}.pzu-b b{font-size:.98rem;text-shadow:0 2px 0 rgba(0,0,0,.35);line-height:1.1}.pzu-b small{font-size:.7rem;font-weight:800;line-height:1.1;text-align:center;opacity:.97}.pzu-b:nth-child(5){grid-column:1/-1}.pzu-st{position:absolute;top:3px;right:5px;font-size:1.15rem}.pzu-me{position:absolute;top:4px;left:5px;background:#ffd34d;color:#4b2a00;font-size:.62rem;font-weight:900;border-radius:7px;padding:1px 6px}.pzu-b.on{border-color:#1f8a47}.pzu-b.off{filter:saturate(.55)}'
        + '.pzu-row{display:flex;gap:8px;flex:none}.pzu-row .btn{flex:1;height:38px;padding:0 6px;font-size:.85rem}.pzu-det{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}.pzu-hd{display:flex;align-items:center;gap:8px;flex:none;border:3px solid #3b2a75;border-radius:16px;color:#fff;padding:4px 8px;background:linear-gradient(var(--c),var(--c2))}.pzu-hd i{font-style:normal;font-size:1.8rem}.pzu-hd b{display:block;font-size:1rem;line-height:1.15}.pzu-hd small{font-size:.74rem;font-weight:800}.pzu-bk{flex:none;width:38px;height:38px;border-radius:11px;border:3px solid #3b2314;background:#ffe9a8;font-weight:900;cursor:pointer}'
        + '.pzu-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:none}.pzu-act .full{grid-column:1/-1}.pzu-a{border:4px solid #3b2a75;border-radius:16px;font:inherit;font-weight:900;color:#fff;min-height:44px;font-size:.85rem;line-height:1.15;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;gap:6px;padding:4px 8px;background:linear-gradient(#4aa8ff,#1d6fd1)}.pzu-a:active{transform:translateY(3px);box-shadow:none}.pzu-a.g{background:linear-gradient(#5fd98a,#1d9a4a)}.pzu-a.y{background:linear-gradient(#ffd34d,#e0a000);color:#4b2a00}.pzu-a.x{background:#e7dfc8;color:#6a5a3a;box-shadow:none;cursor:default}'
        + '.pzu-res{flex:1;min-height:0;overflow:auto;background:#fff9e6;border:3px solid #e0a23a;border-radius:16px;padding:6px 9px;font-size:.78rem;line-height:1.28;animation:pzuPop .4s both}.pzu-res h4{margin:5px 0 1px;font-size:.82rem;color:#7a4b00}.pzu-res h4:first-child{margin-top:0}.pzu-res p{margin:0}.pzu-ph{display:flex;gap:8px;align-items:center;margin-bottom:3px}.pzu-ph img{width:46px;height:46px;object-fit:cover;border-radius:10px;border:3px solid #3b2a75;flex:none}.pzu-ph span{font-weight:900;color:#1d7a3a}.pzu-hint{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;opacity:.75;padding:8px}'
        + '@keyframes pzuPop{from{opacity:0;transform:scale(.85) translateY(10px)}to{opacity:1;transform:none}}@keyframes pzuWig{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) scale(1.08)}}@keyframes pzuBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes pzuBlink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}@keyframes pzuAnt{0%,100%{opacity:1}50%{opacity:.35}}@keyframes pzuWave{0%,100%{transform:rotate(0)}50%{transform:rotate(-24deg)}}.pzu-bob{animation:pzuBob 2s ease-in-out infinite}.pzu-eye{transform-box:fill-box;transform-origin:center;animation:pzuBlink 4s infinite}.pzu-ant{animation:pzuAnt 1.4s infinite}.pzu-arm{transform-box:fill-box;transform-origin:100% 100%;animation:pzuWave 1.8s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.pzu *{animation:none!important}}';
      document.head.appendChild(c);
    };
    const PCOL = ['#ff9a4a|#e8651a', '#4aa8ff|#1d6fd1', '#ff6b5e|#c0281c', '#46d48a|#12904a', '#b389ff|#6b3fd0'];
    const stuHome = () => {
      const S = pzStat(d, gid), me = hid(nm()), gname = groupName(gid), mine = S.per[me] ? S.per[me].mine : [];
      const msg = S.nDone === PZ.length ? 'Hebat! Semua puzzle kelompokmu selesai! 🎉' : (mine.length ? 'Ketuk puzzle milikmu, lalu ceklis dan unggah fotonya.' : 'Pilih puzzle untuk melihat tugas dan penjelasannya.');
      let h = '<div class="pzu"><div class="pzu-top">' + mascot(S.nDone ? 'happy' : '') + '<div style="flex:1;min-width:0"><b>Halo, ' + esc(nm()) + '!</b><small>' + esc(gname) + ' · ' + S.nDone + ' dari ' + PZ.length + ' puzzle tuntas</small><small>' + esc(msg) + '</small><div class="pzu-bar"><i style="width:' + S.score + '%"></i></div></div></div><div class="pzu-grid">';
      PZ.forEach((p, i) => {
        const cc = PCOL[i].split('|'), isMine = mine.indexOf(i) >= 0, ok = S.okOf(i, me), dn = S.done(i), ph = !!fGet(i);
        h += '<button class="pzu-b' + (dn ? ' on' : '') + (!isMine && mine.length ? ' off' : '') + '" style="--c:' + cc[0] + ';--c2:' + cc[1] + ';--i:' + i + '" data-pz="v|pz|' + i + '">' + (isMine ? '<span class="pzu-me">PUNYAMU</span>' : '') + '<span class="pzu-st">' + (dn ? '✅' : ok ? '☑️' : '') + (ph ? '📷' : '') + '</span><i>' + PZ_INFO[i].ic + '</i><b>' + esc(p.n) + '</b><small>' + esc(p.t) + '</small></button>';
      });
      h += '</div><div class="pzu-row"><button class="btn" data-pz="v|pdf">📄 PDF dan petunjuk</button><button class="btn" data-pz="v|set">👥 Atur kelompok</button><button class="btn green" data-pz="dig">🎮 Puzzle digital</button></div></div>';
      return h;
    };
    const stuPz = () => {
      const i = si, p = PZ[i], inf = PZ_INFO[i], S = pzStat(d, gid), me = hid(nm()), mine = S.as[i].indexOf(me) >= 0, ok = S.okOf(i, me), cc = PCOL[i].split('|'), img = fGet(i), seen = ok && (img || foOf(i, me));
      const own = S.mem.filter(m => S.as[i].indexOf(m.h) >= 0).map(m => m.n);
      let h = '<div class="pzu"><div class="pzu-det"><div class="pzu-hd" style="--c:' + cc[0] + ';--c2:' + cc[1] + '"><button class="pzu-bk" data-pz="v|home" aria-label="Kembali">◀</button><i>' + inf.ic + '</i><div style="flex:1;min-width:0"><b>' + esc(p.n) + ' · ' + esc(p.t) + '</b><small>' + (own.length ? 'Penyusun: ' + esc(own.join(', ')) : 'Belum ada penyusun') + '</small></div></div>';
      if (mine) {
        h += '<div class="pzu-act"><button class="pzu-a ' + (ok ? 'g' : 'y') + ' full" data-pz="tk|' + i + '">' + (ok ? '✅ Puzzle sudah selesai kususun' : '☐ Tandai: puzzle sudah selesai kususun') + '</button>';
        if (ok) h += '<button class="pzu-a" data-pz="fo|cam">📷 Foto sekarang</button><button class="pzu-a" data-pz="fo|gal">🖼️ Pilih dari galeri</button>';
        h += '</div>';
        if (!ok) h += '<div class="pzu-hint">Susun puzzle di meja, minta teman memeriksa, lalu ketuk tombol di atas. Setelah itu kamu bisa mengunggah foto susunanmu.</div>';
        else if (!img && !seen) h += '<div class="pzu-hint">📷 Unggah foto hasil susunan puzzlemu. Setelah itu penjelasan manfaat dan hubungannya dengan Teorema Pythagoras muncul otomatis.</div>';
        else h += stuRes(i, img);
      } else {
        h += '<div class="pzu-hint">Puzzle ini dikerjakan teman kelompokmu. Kamu boleh membaca penjelasannya di bawah ini.</div>' + stuRes(i, '');
      }
      h += '</div><input type="file" id="pzuCam" accept="image/*" capture="environment" hidden><input type="file" id="pzuGal" accept="image/*" hidden></div>';
      return h;
    };
    const stuRes = (i, img) => { const inf = PZ_INFO[i]; return '<div class="pzu-res">' + (img ? '<div class="pzu-ph"><img src="' + img + '" alt="Foto susunan puzzle"><span>📷 Foto terunggah. Terima kasih!</span></div>' : '') + '<button class="btn green pzu-dig" data-pz="dig" style="width:100%;margin:2px 0 4px">🎮 Main Puzzle Digital</button><h4>🎯 Manfaat menyusun ' + esc(PZ[i].n) + '</h4><p>' + esc(inf.m) + '</p><h4>🔗 Hubungan dengan Teorema Pythagoras</h4><p>' + esc(inf.h) + '</p><div class="pzu-row" style="margin-top:5px"><button class="btn sm" data-pz="say|' + i + '">🔊 Dengarkan</button><button class="btn sm" data-pz="mute">⏹ Berhenti</button></div></div>'; };
    const sayTxt = i => PZ[i].n + '. Manfaat: ' + PZ_INFO[i].m + ' Hubungan dengan teorema Pythagoras: ' + PZ_INFO[i].h.replace(/²/g, ' kuadrat').replace(/√/g, 'akar dari ').replace(/\+/g, ' tambah ').replace(/−/g, ' kurang ').replace(/=/g, ' sama dengan ');
    const shrink = (file, maxSide) => new Promise((res, rej) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { try { const sc = Math.min(1, maxSide / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc)), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .7)); } catch (e) { rej(e); } };
      im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); }; im.src = u;
    });
    const onFoto = async file => {
      if (!file || !d || !gid) return; const i = si, h = hid(nm()), g0 = gid;
      if (!/^image\//.test(file.type || 'image/jpeg')) return PP.ui.toast('Pilih file foto.');
      let url = ''; try { url = await shrink(file, 480); } catch (e) { return PP.ui.toast('Foto tidak bisa dibaca. Coba foto lain.'); }
      fSet(i, url);
      d.puz = d.puz || {}; const r0 = d.puz[g0] = d.puz[g0] || {}; r0.fo = oo(r0.fo); r0.fo['p' + i] = oo(r0.fo['p' + i]); r0.fo['p' + i][h] = Date.now();
      wr(() => C().put('rotasi/' + k + '/puz/' + g0 + '/fo/p' + i + '/' + h, Date.now()));
      wr(() => C().put('rotasi_foto/' + k + '/' + g0 + '/p' + i + '/' + h, { s: url, t: Date.now(), n: String(nm()).slice(0, 60) }));   // foto untuk guru, di luar dokumen rotasi agar tidak ikut ditarik tiap 3 detik
      try { beep(1); } catch (e) { } PP.ui.toast('Foto terunggah. Ini penjelasannya!');
      sayNow(i); if (root) draw();
    };
    const sayNow = i => { try { speak(sayTxt(i)); } catch (e) { } };
    const stuBar = t => '<div class="pzu-top" style="padding:4px 10px"><button class="pzu-bk" data-pz="v|home" aria-label="Kembali">◀</button><b style="flex:1">' + t + '</b></div>';
    let fotos = null, fotoT = 0;
    const fotoRows = () => {
      const out = [], o = oo(fotos);
      Object.keys(o).forEach(g => Object.keys(oo(o[g])).forEach(pk => Object.keys(oo(o[g][pk])).forEach(h => { const r = o[g][pk][h]; if (r && r.s) out.push({ g, i: +String(pk).slice(1), h, s: r.s, t: +r.t || 0, n: r.n || '' }); })));
      return out.sort((a, b) => a.i - b.i || b.t - a.t);
    };
    const drawFoto = () => {
      const el = $('#pzFoto'); if (!el) return; const rows = fotoRows();
      el.innerHTML = '<div class="rt-row" style="justify-content:space-between"><b>📷 Foto susunan puzzle siswa (' + rows.length + ')</b><button class="btn sm" data-pz="fref">⟳ Segarkan</button></div>' + (fotos === null ? '<p class="small">Memuat…</p>' : rows.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:8px">' + rows.map((r, j) => '<button class="rt-chip" style="padding:3px;height:auto;display:block;text-align:center" data-pz="fz|' + j + '"><img src="' + r.s + '" alt="" style="width:100%;height:80px;object-fit:cover;border-radius:8px;display:block"><small style="display:block;font-weight:800;line-height:1.15">' + esc(PZ[r.i] ? PZ[r.i].n : 'Puzzle') + '<br>' + esc(r.n || groupName(r.g)) + '</small></button>').join('') + '</div>' : '<p class="small">Belum ada foto yang diunggah siswa.</p>');
    };
    const loadFoto = async force => {
      if (!isGuru() || !k) return; if (!force && Date.now() - fotoT < 12000) return; fotoT = Date.now();
      try { const v = await C().get('rotasi_foto/' + k); if (v !== undefined) fotos = v || {}; } catch (e) { }
      if (root && !typing()) drawFoto();
    };
    const fotoBig = j => {
      const r = fotoRows()[j]; if (!r) return;
      PP.ui.modal('<h3 class="h-title">' + esc(PZ[r.i] ? PZ[r.i].n + ' · ' + PZ[r.i].t : 'Puzzle') + '</h3><p class="small" style="margin:0 0 6px">' + esc(r.n || '') + ' · ' + esc(groupName(r.g)) + '</p><img src="' + r.s + '" alt="Foto susunan puzzle" style="width:100%;max-height:60vh;object-fit:contain;border-radius:12px;border:3px solid #3b2a75"><div class="row end" style="margin-top:8px"><a class="btn" href="' + r.s + '" download="puzzle' + (r.i + 1) + '-' + esc((r.n || 'siswa').replace(/[^A-Za-z0-9]+/g, '-')) + '.jpg">⬇ Unduh</a><button class="btn" data-close>Tutup</button></div>');
    };
    const drawAll = () => {
      let h = '<div class="rt-card"><b>📊 Pantau semua kelompok</b><div class="rt-scroll"><table class="rt-tb"><thead><tr><th>Kelompok</th>' + PZ.map((_, i) => '<th>P' + (i + 1) + '</th>').join('') + '<th>Nilai</th></tr></thead><tbody>' +
        d.g.concat(manualIds().map(m => ({ i: m, n: groupName(m) }))).map(g => { const s = pzStat(d, g.i); return '<tr><th><button class="rt-chip" data-pz="pick|' + esc(g.i) + '">' + esc(groupName(g.i)) + '</button></th>' + PZ.map((_, i) => '<td style="text-align:center">' + (s.done(i) ? '✅' : '') + '</td>').join('') + '<td><b>' + s.score + '</b></td></tr>'; }).join('') + '</tbody></table></div></div>';
      return h;
    };
    const draw = () => {
      const el = $('#pzBox'); if (!el) return;
      if (isGuru() && window.PPGuru && !PPGuru.isGuru()) { el.innerHTML = head + dlCard() + '<div class="rk-lock" style="text-align:center"><h3>Khusus Guru</h3><button class="btn green" data-pz="login">Masuk Guru</button></div>'; return; }
      let h = head + dlCard();
      if (!k) { el.innerHTML = h + classPick() + '<p class="small">Pilih kelas untuk mengisi ceklis.</p>'; return; }
      if (!d) { el.innerHTML = h + classPick() + '<p class="small">Memuat…</p>'; return; }
      gid = resolve();
      if (!isGuru() && gid && d.g.some(x => x.i === gid || true)) {
        stuCss();
        if (sv === 'pz') { el.innerHTML = stuPz(); return; }
        if (sv === 'pdf') { el.innerHTML = '<div class="pzu" style="overflow:auto">' + stuBar('📄 PDF dan petunjuk') + dlCard() + steps() + '</div>'; return; }
        if (sv === 'set') { el.innerHTML = '<div class="pzu" style="overflow:auto">' + stuBar('👥 Atur kelompok') + drawGroup() + '</div>'; return; }
        el.innerHTML = stuHome(); return;
      }
      const pickCard = () => '<div class="rt-card"><b>Pilih kelompokmu</b><label>Kelompok</label><select class="rt-in" id="pzG"><option value="">— pilih kelompok —</option>' + d.g.map(g => '<option value="' + esc(g.i) + '">' + esc(groupName(g.i)) + '</option>').join('') + manualIds().map(m => '<option value="' + esc(m) + '">' + esc(groupName(m)) + '</option>').join('') + '<option value="__baru">Kelompok lain (tulis sendiri)…</option></select></div>';
      const kSel = '<select class="rt-in" id="pzK">' + '<option value="">Kelas</option>' + PPAbsen.KELAS.map(c => '<option value="' + c + '" ' + (c === k ? 'selected' : '') + '>' + esc(kLabel(c)) + '</option>').join('') + '</select>';
      const bx = $('#pzBox'); if (bx) { bx.style.overflow = 'hidden'; bx.style.display = 'flex'; bx.style.flexDirection = 'column'; bx.style.gap = '8px'; }
      if (!isGuru()) {
        /* siswa yang belum masuk kelompok: tampilan ringkas */
        const nog = !d.g.length && !gid ? '<p class="small">Guru belum membagi kelompok untuk ' + esc(kLabel(k)) + '. Kamu tetap bisa menulis kelompok sendiri.</p>' : '';
        el.innerHTML = tvShell({ a: '#ff9a4a', b: '#e8451a', ic: '🧩', t: 'Stasiun 2: Puzzle Pythagoras', s: 'Pilih kelompok dulu, lalu mulai menyusun.', k: kSel, at: 'pz', on: 'pdf', tabs: [['pdf', '📄', 'PDF dan petunjuk']], body: dlCard() + steps() + nog + (gid ? drawGroup() : pickCard()) });
        return;
      }
      const sp = drawGroup ? (gid ? drawGroup().split(/(?=<div class="rt-card"><b>)/) : []) : [];
      const pane = {
        pdf: dlCard() + steps(),
        kel: gid ? (sp[0] || '') : pickCard(),
        tgs: gid ? (sp[1] || '') : pickCard(),
        cek: gid ? (sp[2] || '') : pickCard(),
        foto: '<div class="rt-card" id="pzFoto"><b>📷 Foto susunan puzzle siswa</b><p class="small">Memuat…</p></div>',
        pan: drawAll() + '<div class="row"><button class="btn green" data-go="rotasi">Buka Station Rotation</button></div>'
      };
      if (!pane[tv]) tv = 'pdf';
      const pre = (tv === 'kel' || tv === 'tgs' || tv === 'cek') && gid ? '' : '';
      el.innerHTML = tvShell({ a: '#ff9a4a', b: '#e8451a', ic: '🧩', t: 'Stasiun 2: Puzzle (Guru)', s: 'Pantau kelompok, ceklis, dan foto susunan.', k: kSel, at: 'pz', on: tv, tabs: [['pdf', '📄', 'PDF dan petunjuk'], ['kel', '👥', 'Kelompok'], ['tgs', '🧩', 'Tugas'], ['cek', '✅', 'Ceklis'], ['foto', '📷', 'Foto siswa'], ['pan', '📊', 'Pantau']], body: pre + pane[tv] });
      if (tv === 'foto') { drawFoto(); loadFoto(); }
    };
    const setLocalAs = as => { loc().as = as; };
    const curAs = () => { const S = pzStat(d, gid), as = {}; S.as.forEach((a, p) => { if (a.length) { as['p' + p] = {}; a.forEach(h => { as['p' + p][h] = 1; }); } }); return as; };
    const pick = v => {
      if (v === '__baru') { const n = (window.prompt ? window.prompt('Tulis nama kelompokmu:') : '') || ''; const t = n.trim().slice(0, 30); if (!t) { draw(); return; } v = 'm' + hid(t).slice(1); gid = v; setSel(v); loc().n = t; wr(() => C().put('rotasi/' + k + '/puz/' + v + '/n', t)); draw(); return; }
      gid = v; setSel(v); draw();
    };
    const act2 = async s => {
      const p = s.split('|'), a = p[0];
      if (a === 'v') { sv = p[1]; if (p[1] === 'pz') si = +p[2] || 0; try { stopSpeak(); } catch (e) { } return draw(); }
      if (a === 'tv') { tv = p[1]; return draw(); }
      if (a === 'fref') { loadFoto(true); return; }
      if (a === 'fz') return fotoBig(+p[1]);
      if (a === 'say') return sayNow(+p[1]);
      if (a === 'dig') { try { stopSpeak(); } catch (e) { } if (window.PPPuzzle) PPPuzzle.buka(); else PP.ui.toast('Puzzle digital belum siap. Muat ulang aplikasi.'); return; }
      if (a === 'mute') { try { stopSpeak(); } catch (e) { } return; }
      if (a === 'fo') { const f = $(p[1] === 'cam' ? '#pzuCam' : '#pzuGal'); if (f) f.click(); return; }
      if (a === 'tk') { if (!d || !gid) return; const i = +p[1], h = hid(nm()), key = 'p' + i, rec0 = loc(); rec0.ok = oo(rec0.ok); rec0.ok[key] = oo(rec0.ok[key]); if (rec0.ok[key][h]) { delete rec0.ok[key][h]; wr(() => C().del(base() + '/ok/' + key + '/' + h)); } else { rec0.ok[key][h] = 1; wr(() => C().put(base() + '/ok/' + key + '/' + h, 1)); try { beep(1); } catch (e) { } } syncScore(); return draw(); }
      if (a === 'dl') return download();
      if (a === 'open') return bukaTab();
      if (a === 'login') return needGuru(draw);
      if (!d) return;
      if (a === 'pick') { gid = p[1]; setSel(gid); return draw(); }
      if (!gid) return;
      const rec = loc();
      if (false) {
        /* ada foto acuan: ceklis terisi hanya jika hasil pindai puzzle cocok */
        const i = +p[1], key = 'p' + i, h = p[2], g0 = gid, sudah = !!oo(oo(rec.ok)[key])[h], mm = pzStat(d, g0).mem.filter(m => m.h === h)[0];
        PPPzScan.scan({ i, judul: PZ[i].n + ' · ' + PZ[i].t, nama: mm ? mm.n : '', sudah, onPass: sc => {
          if (!d) return; d.puz = d.puz || {}; const r0 = d.puz[g0] = d.puz[g0] || {}; r0.ok = oo(r0.ok); r0.ok[key] = oo(r0.ok[key]);
          if (!r0.ok[key][h]) { r0.ok[key][h] = 1; wr(() => C().put('rotasi/' + k + '/puz/' + g0 + '/ok/' + key + '/' + h, 1)); }
          wr(() => C().put('rotasi/' + k + '/puz/' + g0 + '/scn/' + key + '/' + h, { s: Math.round(sc * 100), t: Date.now() }));
          if (gid === g0) syncScore(); try { beep(1); } catch (e) { } if (root) draw();
        } });
        return;
      }
      if (a === 'ok') {
        const key = 'p' + p[1], h = p[2]; rec.ok = oo(rec.ok); rec.ok[key] = oo(rec.ok[key]);
        if (rec.ok[key][h]) { delete rec.ok[key][h]; wr(() => C().del(base() + '/ok/' + key + '/' + h)); } else { rec.ok[key][h] = 1; wr(() => C().put(base() + '/ok/' + key + '/' + h, 1)); try { beep(1); } catch (e) { } }
        syncScore(); return draw();
      }
      if (a === 'off') { const h = p[1]; rec.ab = oo(rec.ab); if (rec.ab[h]) { delete rec.ab[h]; wr(() => C().del(base() + '/ab/' + h)); } else { rec.ab[h] = 1; wr(() => C().put(base() + '/ab/' + h, 1)); } syncScore(); return draw(); }
      if (a === 'rm') { const h = p[1]; rec.ex = oo(rec.ex); delete rec.ex[h]; rec.ab = oo(rec.ab); delete rec.ab[h]; wr(() => Promise.all([C().del(base() + '/ex/' + h), C().del(base() + '/ab/' + h)])); syncScore(); return draw(); }
      if (a === 'add') {
        const inp = $('#pzAdd'), n = inp ? inp.value.trim().slice(0, 40) : ''; if (!n) return PP.ui.toast('Tulis nama anggota dulu.');
        const h = hid(n); if (pzMembers(d, gid, pzRec(d, gid)).some(m => m.h === h)) return PP.ui.toast('Nama itu sudah ada.');
        rec.ex = oo(rec.ex); rec.ex[h] = n; wr(() => C().put(base() + '/ex/' + h, n)); syncScore(); return draw();
      }
      if (a === 'as') {
        const key = 'p' + p[1], h = p[2], as = curAs(); as[key] = oo(as[key]);
        if (as[key][h]) delete as[key][h]; else as[key][h] = 1;
        Object.keys(as).forEach(x => { if (!Object.keys(as[x]).length) delete as[x]; });
        if (!Object.keys(as).length) { delete rec.as; wr(() => C().del(base() + '/as')); } else { setLocalAs(as); wr(() => C().put(base() + '/as', as)); }
        syncScore(); return draw();
      }
      if (a === 'auto') { delete rec.as; wr(() => C().del(base() + '/as')); syncScore(); PP.ui.toast('Tugas dibagi ulang otomatis.'); return draw(); }
      if (a === 'clear') { if (!window.confirm || window.confirm('Hapus semua ceklis kelompok ini?')) { delete rec.ok; wr(() => C().del(base() + '/ok')); syncScore(); draw(); } }
    };
    const watch = () => {
      stop && stop(); stop = null; if (!k) { draw(); return; }
      
      stop = C().watch('rotasi/' + k, v => { d = norm(v || {}); cache[k] = d; const key = JSON.stringify([d.g, d.st, d.puz, d.skor]); if (key === sigKey) return; if (busy > 0 || typing()) { pend = true; return; } sigKey = key; pend = false; draw(); }, 3000);
    };
    return {
      html: '<div class="wrap narrow pp-st"><div class="panel fill pad rt scrollbox" id="pzBox"></div></div>',
      unmount() { stop && stop(); clearInterval(iv); unlisten(bag); root = null; },
      mount(r) {
        root = r; setTitle('Stasiun 2: Puzzle Fisik');
        listen(bag, r, 'click', e => { const b = e.target.closest('[data-pz]'); if (b) act2(b.dataset.pz); });
        listen(bag, r, 'change', e => {
          const t = e.target;
          if (t.id === 'pzuCam' || t.id === 'pzuGal') { const f = t.files && t.files[0]; t.value = ''; onFoto(f); return; }
          if (t.id === 'pzK') { k = t.value; if (k) setK(k); d = null; gid = ''; draw(); watch(); }
          else if (t.id === 'pzG') { if (t.value) pick(t.value); }
          else if (t.id === 'pzN' && d && gid && !t.readOnly) { const v = t.value.trim().slice(0, 30); loc().n = v; wr(() => v ? C().put(base() + '/n', v) : C().del(base() + '/n')); }
        });
        listen(bag, r, 'keydown', e => { if (e.key === 'Enter' && e.target.id === 'pzAdd') { e.preventDefault(); act2('add'); } });
        draw(); watch();
        iv = setInterval(() => { if (pend && !busy && !typing()) { pend = false; draw(); } }, 1500);
      }
    };
  };

  /* =====================================================
     SCAN QR (kamera): tombol 📷 di bilah atas, membuka pemindai layar penuh.
     Memakai BarcodeDetector bawaan browser bila ada; bila tidak, memuat js/jsqr.js (hanya saat pertama kali dibutuhkan).
     Cadangan bila kamera tidak bisa dipakai: pilih/ambil foto kode QR.
     ===================================================== */
  const SCAN_JSQR = 'js/jsqr.js';
  let scanJsP = null, scanCv = null;
  const scanRaf = f => (window.requestAnimationFrame ? window.requestAnimationFrame(f) : setTimeout(f, 60));
  const scanCaf = h => (window.cancelAnimationFrame ? window.cancelAnimationFrame(h) : clearTimeout(h));
  const scanLoadJs = () => window.jsQR ? Promise.resolve(window.jsQR) : (scanJsP = scanJsP || new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = SCAN_JSQR;
    s.onload = () => window.jsQR ? res(window.jsQR) : rej(new Error('nodecoder'));
    s.onerror = () => { scanJsP = null; rej(new Error('nodecoder')); };
    document.head.appendChild(s);
  }));
  const scanDetector = (() => { try { return ('BarcodeDetector' in window) ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null; } catch (e) { return null; } })();
  let scanDet = scanDetector;
  const scanBytes = b => { const u = Uint8Array.from(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { try { return new TextDecoder('windows-1252').decode(u); } catch (e2) { return String.fromCharCode.apply(null, u); } } };
  const scanDecode = async (src, maxSide) => {
    if (scanDet) { try { const r = await scanDet.detect(src); if (r && r.length) return String(r[0].rawValue || ''); return ''; } catch (e) { scanDet = null; } }
    const J = await scanLoadJs();
    const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height; if (!sw || !sh) return '';
    const k = Math.min(1, (maxSide || 640) / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
    scanCv = scanCv || document.createElement('canvas'); scanCv.width = w; scanCv.height = h;
    const cx = scanCv.getContext('2d', { willReadFrequently: true }); cx.drawImage(src, 0, 0, w, h);
    const im = cx.getImageData(0, 0, w, h), r = J(im.data, im.width || w, im.height || h, { inversionAttempts: 'dontInvert' });
    return r ? (scanBytes(r.binaryData || []) || r.data || '') : '';
  };
  const scanUrl = t => { try { const u = new URL(String(t).trim()); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } };

  const Scan = { el: null, stream: null, raf: 0, facing: 'environment', busy: false, last: 0, found: false, key: null };
  const scanQ = s => Scan.el && Scan.el.querySelector(s);
  const scanMsg = (t, err) => { const m = scanQ('#scMsg'); if (m) { m.textContent = t; m.style.background = err ? 'rgba(160,30,30,.9)' : 'rgba(0,0,0,.6)'; } };
  const scanStopStream = () => { try { if (Scan.stream) Scan.stream.getTracks().forEach(t => t.stop()); } catch (e) { } Scan.stream = null; const v = scanQ('#scVideo'); if (v) { try { v.pause(); } catch (e) { } v.srcObject = null; } };
  const scanClose = () => {
    scanCaf(Scan.raf); scanStopStream(); try { window.PPAR && PPAR.hide(); } catch (e) { }
    if (Scan.key) { document.removeEventListener('keydown', Scan.key, true); Scan.key = null; }
    if (Scan.el) { Scan.el.remove(); Scan.el = null; }
    Scan.found = false; Scan.busy = false;
  };
  const scanFoundAR = id => {
    Scan.found = true; scanCaf(Scan.raf);
    const res = scanQ('#scRes'); if (res) res.hidden = true;
    PPAR.show(id, { stage: scanQ('.scan-stage'), onAgain: () => scanAct('again') });
  };
  const scanFound = txt => {
    Scan.found = true; scanCaf(Scan.raf); try { navigator.vibrate && navigator.vibrate(80); } catch (e) { }
    try { window.dispatchEvent(new CustomEvent('pp-scan-found', { detail: { text: String(txt) } })); } catch (e) { }
    const arId = window.PPAR && PPAR.parse(txt); if (arId) return scanFoundAR(arId);
    const u = scanUrl(txt), same = u && u.origin === location.origin, f = scanQ('#scFrame'); if (f) f.style.borderColor = '#ffd34d';
    const res = scanQ('#scRes'); if (!res) return;
    res.hidden = false;
    res.innerHTML = '<p class="scan-lab">Hasil scan</p><div class="scan-txt" id="scTxt">' + esc(String(txt).slice(0, 600)) + '</div>' +
      (u && !same ? '<p class="scan-warn">Tautan ke situs lain. Buka hanya bila kamu percaya sumbernya.</p>' : '') +
      '<div class="scan-row">' + (u ? '<button type="button" class="scan-btn scan-go" data-sc="go">' + (same ? '➜ Buka di aplikasi' : '↗ Buka tautan') + '</button>' : '') +
      '<button type="button" class="scan-btn" data-sc="copy">📋 Salin</button><button type="button" class="scan-btn" data-sc="again">🔁 Scan lagi</button></div>';
    Scan.text = String(txt); const b = res.querySelector('button'); if (b) b.focus();
  };
  const scanLoop = async () => {
    const v = scanQ('#scVideo'); if (!Scan.el || !v || Scan.found) return;
    if (v.readyState >= 2 && !Scan.busy && Date.now() - Scan.last > 140) {
      Scan.busy = true; Scan.last = Date.now();
      try { const t = await scanDecode(v, 640); if (t) { Scan.busy = false; return scanFound(t); } }
      catch (e) { if (String(e && e.message) === 'nodecoder') { Scan.busy = false; scanMsg('Pemindai belum lengkap: file js/jsqr.js belum ada di situs. Coba Chrome terbaru, atau unggah file itu ke repo.', true); return; } }
      Scan.busy = false;
    }
    Scan.raf = scanRaf(scanLoop);
  };
  const scanStart = async () => {
    try { window.PPAR && PPAR.hide(); } catch (e) { }
    scanStopStream(); Scan.found = false; const res = scanQ('#scRes'); if (res) res.hidden = true; const f = scanQ('#scFrame'); if (f) f.style.borderColor = '#7ed36b';
    const md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) { scanMsg('Kamera tidak tersedia di tampilan ini (butuh https). Pakai tombol Pilih foto.', true); return; }
    scanMsg('Membuka kamera…');
    try {
      const st = await md.getUserMedia({ audio: false, video: { facingMode: { ideal: Scan.facing }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (!Scan.el) { st.getTracks().forEach(t => t.stop()); return; }
      Scan.stream = st; const v = scanQ('#scVideo'); v.srcObject = st; v.setAttribute('playsinline', ''); v.muted = true;
      try { await v.play(); } catch (e) { }
      const tr = st.getVideoTracks()[0], cap = tr && tr.getCapabilities ? tr.getCapabilities() : null, tb = scanQ('[data-sc="torch"]'); if (tb) tb.hidden = !(cap && cap.torch);
      scanMsg('Arahkan kamera ke kode QR'); Scan.raf = scanRaf(scanLoop);
    } catch (e) {
      const n = e && e.name;
      scanMsg(n === 'NotAllowedError' || n === 'SecurityError' ? 'Izin kamera ditolak. Ketuk ikon gembok di kolom alamat, izinkan Kamera, lalu tekan Coba lagi.' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'Kamera tidak ditemukan. Pakai tombol Pilih foto.' : n === 'NotReadableError' ? 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu tekan Coba lagi.' : 'Kamera tidak bisa dibuka. Pakai tombol Pilih foto.', true);
      const rb = scanQ('[data-sc="retry"]'); if (rb) rb.hidden = false;
    }
  };
  const scanPhoto = async file => {
    if (!file) return; scanCaf(Scan.raf); scanMsg('Membaca foto…'); const f = scanQ('#scFrame');
    try {
      let src; try { src = await createImageBitmap(file); } catch (e) { src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = URL.createObjectURL(file); }); }
      const t = await scanDecode(src, 1400);
      if (t) { scanFound(t); } else { scanMsg('Kode QR tidak terbaca di foto itu. Coba foto yang lebih dekat dan terang.', true); if (f) f.style.borderColor = '#d2402f'; Scan.raf = scanRaf(scanLoop); }
    } catch (e) { scanMsg(String(e && e.message) === 'nodecoder' ? 'Pemindai belum lengkap: file js/jsqr.js belum ada di situs.' : 'Foto tidak bisa dibaca.', true); }
  };
  const scanAct = async a => {
    if (a === 'close') return scanClose();
    if (a === 'retry' || a === 'again') { const rb = scanQ('[data-sc="retry"]'); if (rb) rb.hidden = true; return scanStart(); }
    if (a === 'flip') { Scan.facing = Scan.facing === 'environment' ? 'user' : 'environment'; return scanStart(); }
    if (a === 'torch') { try { const tr = Scan.stream && Scan.stream.getVideoTracks()[0]; Scan.torch = !Scan.torch; await tr.applyConstraints({ advanced: [{ torch: Scan.torch }] }); } catch (e) { scanMsg('Senter tidak didukung di perangkat ini.', true); } return; }
    if (a === 'copy') { try { await navigator.clipboard.writeText(Scan.text || ''); PP.ui.toast('Teks disalin.'); } catch (e) { const t = scanQ('#scTxt'); if (t) { const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } PP.ui.toast('Tekan lama teks untuk menyalin.'); } return; }
    if (a === 'go') {
      const u = scanUrl(Scan.text || ''); if (!u) return;
      if (u.origin === location.origin) { scanClose(); location.href = u.href; } else { try { window.open(u.href, '_blank', 'noopener'); } catch (e) { } }
    }
  };
  const scanOpen = opt => {
    if (Scan.el) return;
    const el = document.createElement('div'); el.id = 'ppScan'; el.className = 'scan-ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Pemindai QR');
    el.innerHTML = '<div class="scan-top"><b>📷 Scan QR</b><button type="button" class="scan-btn" data-sc="close">✕ Tutup</button></div>' +
      '<div class="scan-stage"><video id="scVideo" playsinline muted autoplay></video><div id="scFrame" class="scan-frame"></div><div id="scMsg" class="scan-msg" aria-live="polite">Membuka kamera…</div></div>' +
      '<div id="scRes" class="scan-res" hidden></div>' +
      '<div class="scan-bar"><button type="button" class="scan-btn" data-sc="retry" hidden>↻ Coba lagi</button><button type="button" class="scan-btn" data-sc="flip">🔄 Ganti kamera</button><button type="button" class="scan-btn" data-sc="torch" hidden>🔦 Senter</button>' +
      '<label class="scan-btn" for="scFile">🖼 Pilih foto</label><input type="file" id="scFile" accept="image/*" capture="environment" hidden></div>';
    document.body.appendChild(el); Scan.el = el; Scan.torch = false;
    el.addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (b) scanAct(b.dataset.sc); });
    el.querySelector('#scFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; scanPhoto(f); });
    Scan.key = e => { if (e.key === 'Escape') { e.stopPropagation(); scanClose(); } }; document.addEventListener('keydown', Scan.key, true);
    const c = el.querySelector('[data-sc="close"]'); if (c) c.focus();
    const p = scanStart();
    if (opt && opt.ar && window.PPAR) p.then(() => { if (Scan.el && !Scan.found) scanFoundAR(opt.ar); });
  };
  window.PPScan = { open: () => scanOpen(), openAR: id => { if (Scan.el) scanClose(); scanOpen({ ar: id }); }, close: scanClose, decode: scanDecode };
  const scanHud = () => {
    const h = document.getElementById('hud'); if (!h) return false; if (document.getElementById('hudScan')) return true;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'hudScan'; b.className = 'hud-btn nosfx'; b.setAttribute('aria-label', 'Scan QR'); b.title = 'Scan QR';
    b.style.cssText = 'display:flex;align-items:center;justify-content:center;font-size:1.25rem;line-height:1;padding:0'; b.textContent = '📷';
    b.addEventListener('click', () => scanOpen()); h.insertBefore(b, h.querySelector('.hud-exit') || null); return true;
  };
  if (!scanHud()) document.addEventListener('DOMContentLoaded', scanHud);
  setTimeout(scanHud, 1500); setTimeout(scanHud, 4000);

  /* =====================================================
     LAYAR PILIHAN STASIUN: satu kartu di menu utama, tiga stasiun di dalamnya
     (tombol memakai ukuran sendiri, tidak bergantung pada gaya baris menu utama)
     ===================================================== */
  /* dipakai layar Stasiun Pembelajaran: daftar stasiun terbaru dari guru + pantau perubahan */
  let liveDoc = null, liveK = '';
  const keep = (k, d) => { liveK = k; liveDoc = d; return d; };
  PP.rotasiLive = {
    kelas: () => pickKelas(),
    /* status ringkas untuk pengingat: rotasi selesai? evaluasi dibuka? */
    status: () => { const d = liveDoc; if (!d) return null; const x = state(d); return { k: liveK, started: x.started, done: !!(x.started && x.done), runKey: liveK + ':' + (d.run.a || 0), evl: d.evl || null }; },
    prime: async () => { const k = pickKelas(); if (!k) return null; const d = await ensure(k); keep(k, d || null); return PP.rotasiLive.status(); },
    meta: s => ({ ic: IKON[s.j] || '📌', jenis: JENIS[s.j] || '', rute: (s.r && PP.screens[s.r]) ? s.r : '', ruteNama: s.r ? rLabel(s.r) : '' }),
    get: async () => { const k = pickKelas(); if (!k) return null; const d = await ensure(k); return d ? { k, st: d.st.map(x => Object.assign({}, x)) } : { k, st: DEF_ST.map(x => Object.assign({}, x)) }; },
    watch: cb => { const k = pickKelas(); if (!k) return () => { }; return C().watch('rotasi/' + k, v => { const d = v ? norm(v) : null; keep(k, d); cb({ k, st: (d ? d.st : DEF_ST).map(x => Object.assign({}, x)) }); }, 3000); }
  };

  PP.screens.stasiun_hub = function () {
    const card = (go, ic, t, d) => '<button type="button" class="hub-btn" data-go="' + go + '"><span class="hub-ic">' + ic + '</span><span class="hub-tx"><b class="hub-t">' + t + '</b><span class="hub-d">' + d + '</span></span></button>';
    return {
      html: '<div class="wrap narrow pp-st"><div class="panel fill pad rt scrollbox"><div class="ab-head"><div><h2 class="h-title" style="margin:0">Stasiun Pembelajaran</h2><p class="small" style="margin:0">Pilih stasiun yang sedang kamu kerjakan.</p></div></div>' +
        '<div class="hub-grid">' +
        card('misi_mandiri', '📖', 'Stasiun 1', 'Belajar mandiri: video, materi, eksplorasi, 3D, scan AR, e-book') +
        card('puzzle_stasiun', '🧩', 'Stasiun 2', 'Puzzle fisik: unduh PDF, ceklis, nama kelompok') +
        card('lkpd_detektif', '🕵️', 'Stasiun 3', 'LKPD Detektif: kartu dan nilai kelompok') + '</div>' +
        '<div class="row"><button class="btn green" data-go="' + (isGuru() ? 'rotasi' : 'stasiun') + '">' + (isGuru() ? 'Buka Station Rotation' : 'Stasiun Saya') + '</button></div></div></div>',
      mount() { setTitle('Stasiun 1, 2, 3'); },
      unmount() { }
    };
  };

  /* =====================================================
     Menu utama: kartu Station Rotation (guru) / Stasiun Saya (siswa)
     ===================================================== */
  const baseMenu = PP.screens.menu;
  if (typeof baseMenu === 'function') {
    PP.screens.menu = function () {
      const r = baseMenu.apply(null, arguments);
      try {
        const t = document.createElement('template'); t.innerHTML = r.html;
        const g = t.content.querySelector('.menu-grid');
        if (g && !t.content.querySelector('[data-go="rotasi"],[data-go="stasiun"]')) {
          const go = isGuru() ? 'rotasi' : 'stasiun', ttl = isGuru() ? 'Station Rotation' : 'Stasiun Saya', dsc = isGuru() ? 'Kelompok, jadwal, dan timer.' : 'Lihat stasiun dan tugas kelompokmu.';
          g.insertAdjacentHTML('beforeend', '<button class="menu-card c8" data-go="' + go + '" style="--i:20"><span class="mc-ic"><span class="mc-plate" style="font-size:2.2rem">🔄</span></span><b>' + ttl + '</b><span class="mc-d">' + dsc + '</span></button>');
        }
        if (g && !t.content.querySelector('[data-go="stasiun_hub"]')) g.insertAdjacentHTML('beforeend', '<button class="menu-card c8" data-go="stasiun_hub" style="--i:21"><span class="mc-ic"><span class="mc-plate" style="font-size:2.2rem">🧭</span></span><b>Stasiun 1 · 2 · 3</b><span class="mc-d">Misi mandiri, puzzle, dan LKPD Detektif.</span></button>');
        r.html = t.innerHTML;
      } catch (e) { console.warn('[rotasi]', e); }
      return r;
    };
  }

  /* =====================================================
     Rekap Nilai: kolom "Nilai Stasiun" (rata-rata nilai kelompok)
     ===================================================== */
  if (window.PPRapor) {
    const R = PPRapor, i = R.HEAD.findIndex(h => h[0] === 'fn');
    if (!R.HEAD.some(h => h[0] === 'stn')) R.HEAD.splice(i < 0 ? R.HEAD.length : i, 0, ['stn', 'Nilai Stasiun']);
    if (!R.HEAD.some(h => h[0] === 'pzt')) { const j = R.HEAD.findIndex(h => h[0] === 'fn'); R.HEAD.splice(j < 0 ? R.HEAD.length : j, 0, ['pzt', 'Puzzle Stasiun 2 (selesai)'], ['pzn', 'Nilai Puzzle Stasiun 2'], ['dkt', 'Nilai LKPD Detektif'], ['mis', 'Nilai Misi Stasiun 1']); }
    const oAll = R.all, oCell = R.cell, oMine = R.mine;
    R.all = async function () {
      const res = await oAll.apply(this, arguments);
      try { const all = (await C().get('rotasi')) || {}; (res.rows || []).forEach(r => { const doc = all[normK(r.k)], nd = doc ? norm(doc) : null; r.stn = nd ? stnOf(nd, r.n) : ''; const z = nd ? pzOf(nd, r.n) : null; r.pzt = z ? z.t : ''; r.pzn = z ? z.n : ''; r.dkt = nd ? detOf(nd, r.n) : ''; r.mis = nd ? misOf(nd, r.n) : ''; }); } catch (e) { }
      return res;
    };
    R.mine = function () { const o = oMine.apply(this, arguments); try { ensure(o.k); } catch (e) { } return o; };
    R.cell = function (r, key) { if (key === 'mis') { return r.mis !== undefined ? r.mis : misOf(cache[normK(r.k)], r.n); } if (key === 'dkt') { return r.dkt !== undefined ? r.dkt : detOf(cache[normK(r.k)], r.n); } if (key === 'pzt' || key === 'pzn') { if (r[key] !== undefined) return r[key]; const z = pzOf(cache[normK(r.k)], r.n); return z ? (key === 'pzt' ? z.t : z.n) : ''; } if (key === 'stn') return r.stn !== undefined ? r.stn : stnOf(cache[normK(r.k)], r.n); return oCell.apply(this, arguments); };
  }
  try { const p = pickKelas(); if (p) ensure(p); } catch (e) { }

  window.PPRotasi = { ready: ensure, _t: { me, canon, pzOf, detOf, misOf, norm, state, stOf, stnOf, act, normK, fmt, arr, hid, sameN, pickKelas, JENIS, IKON, rLabel, beep, durMs } };
})();
