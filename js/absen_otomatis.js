/* =========================================================
   ABSEN OTOMATIS + PERBAIKAN MENU   (js/absen_otomatis.js)
   Pasang PALING AKHIR di index.html, tepat setelah <script src="js/keamanan.js"></script>.
   Tidak mengubah berkas lain (hanya membungkus layar yang sudah ada).

   1. MENU UTAMA
      - Kartu Scan tidak diubah di sini (posisinya diatur js/perbaikan_menu.js).
      - Kartu "Jelajah Dunia" yang ikonnya kosong diberi ikon bola dunia (PP.ICONS.jelajah_dunia dari js/ikon_jelajah.js).
   2. ABSEN GURU (Absen Manual dan Face Scan)
      - Daftar siswa kelas yang dipilih DITARIK OTOMATIS dari: akun sekolah (daftar/), pemain dan rapor di ruang guru,
        dan ruang UMUM (tempat siswa yang mengosongkan kode ruang). Siswa yang sudah ada tidak digandakan.
      - Pilihan baru "Kelas 7 / 8 / 9 · SEMUA siswa": satu daftar berisi semua siswa satu tingkat, tanpa memilih 8A, 8B, dst.
      - Variasi ejaan nama sekolah dicoba otomatis; nama sekolah lain bisa ditambahkan lewat kotak "Tambah sekolah".
   3. ABSEN SISWA ("Riwayat Absen Saya")
      - Dicari di ruang sendiri, ruang UMUM, dan kode ruang guru (bisa diketik siswa), pada daftar kelas DAN daftar tingkat.
      - Nama dicocokkan tanpa peduli huruf besar/kecil dan urutan kata ("Zipen Zidan" = "zidan zipen").
      - Bila tidak ketemu, ditampilkan nama, kelas, dan ruang yang dicek supaya mudah dilacak.
   Debug dari konsol peramban:  PPAbsenAuto.gather().then(console.log)
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.screens) return;

  /* ---------- util ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const strip = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const normName = n => strip(n).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean).sort().join(' ');
  const normKelas = k => String(k || '').toLowerCase().replace(/kelas/g, '').replace(/viii/g, '8').replace(/vii/g, '7').replace(/ix/g, '9').replace(/[^a-z0-9]/g, '').toUpperCase();
  const normRoom = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  const validRoom = c => /^[A-Z0-9]{3,10}$/.test(c);
  const kLabel = k => !k ? 'Pilih kelas' : (k.length === 1 ? 'Kelas ' + k + ' (semua)' : 'Kelas ' + k[0] + ' ' + k.slice(1));
  const cfg = () => window.PP_FIREBASE || {};
  const online = () => !!(window.PPNet && PPNet.configured && PPNet.configured());
  const dbBase = () => String(cfg().databaseURL || '').trim().replace(/\/+$/, '') + '/' + encodeURIComponent(cfg().root || 'pythagoras');
  const roomUrl = (rm, p) => dbBase() + '/rooms/' + rm + '/' + p + '.json';
  const cloud = () => window.PPCloud;
  const myRoom = () => { try { return cloud().room(); } catch (e) { return ''; } };
  const defRoom = () => { try { return PPNet.defaultRoom(); } catch (e) { return 'UMUM'; } };
  const isGuruPin = () => { try { return !!(window.PPGuru && PPGuru.isGuru && PPGuru.isGuru()); } catch (e) { return false; } };
  const isTeacher = () => { try { return !!(PP.isTeacher && PP.isTeacher()); } catch (e) { return false; } };
  const LSEK = 'pp_absen_sekolah_extra_v1', LROOM = 'pp_absen_room_extra_v1';
  const uid = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  async function fj(u) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = setTimeout(() => ctl && ctl.abort(), 10000);
    try { const r = await fetch(u, { signal: ctl ? ctl.signal : undefined }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    finally { clearTimeout(t); }
  }

  /* =====================================================
     1. MENU UTAMA: hapus kartu Scan, beri ikon Jelajah Dunia
     ===================================================== */
  function fixMenu(root) {
    (root || document).querySelectorAll('.menu-card').forEach(c => {
      const go = c.getAttribute('data-go') || '', b = c.querySelector('b'), title = b ? b.textContent : '';
      if (go === 'jelajah' || /jelajah\s*dunia/i.test(title)) {
        const plate = c.querySelector('.mc-plate') || c.querySelector('.mc-ic');
        if (plate && !plate.querySelector('svg,img') && PP.ICONS && PP.ICONS.jelajah_dunia) plate.innerHTML = PP.ICONS.jelajah_dunia;
      }
    });
  }
  const baseMenu = PP.screens.menu;
  if (typeof baseMenu === 'function') {
    PP.screens.menu = function () {
      const r = baseMenu.apply(this, arguments);
      try { const t = document.createElement('template'); t.innerHTML = r.html; fixMenu(t.content); r.html = t.innerHTML; } catch (e) { }
      return r;
    };
  }
  (function watchMenu() {
    const app = document.getElementById('app'); if (!app || typeof MutationObserver === 'undefined') return;
    new MutationObserver(() => { if (document.body.dataset.screen === 'menu') fixMenu(app); }).observe(app, { childList: true, subtree: true });
  })();

  /* =====================================================
     2. ABSEN GURU: tarik siswa otomatis + pilihan "Kelas 7/8/9 semua"
     ===================================================== */
  function schoolVariants(name) {
    const out = new Set(), add = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s) out.add(s); };
    const o = String(name || '').trim(); if (!o) return [];
    const noCity = o.replace(/\b(kota|kab\.?|kabupaten|pekanbaru|riau)\b/ig, ' ').replace(/\s+/g, ' ').trim();
    const bases = [o, noCity]; if (noCity && !/pekanbaru/i.test(o)) bases.push(noCity + ' Pekanbaru');
    bases.forEach(v => { add(v); add(v.replace(/oyy/ig, 'ayy')); add(v.replace(/ayy/ig, 'oyy')); add(v.replace(/yy/ig, 'y')); });
    return Array.from(out).slice(0, 12);
  }
  const gradeOf = k => { const m = normKelas(k).match(/^([789])/); return m ? m[1] : ''; };
  const matchKelas = (kls, target) => target.length === 1 ? gradeOf(kls) === target : normKelas(kls) === target;

  async function gather() {
    const list = [], stat = { sek: 0, room: 0, fail: 0, sekolah: [], rooms: [] };
    const put = (n, k, s) => { n = String(n || '').replace(/[<>]/g, '').trim().slice(0, 40); if (!n) return; list.push({ n, k: String(k || '').trim(), s }); if (s === 'd') stat.sek++; else stat.room++; };
    if (online() && PP.akun && PP.akun.schAll && PP.akun.req) {
      const names = new Set(), base = (window.PPStore && PPStore.data && PPStore.data.sekolah) || '';
      schoolVariants(base).concat(jget(LSEK, [])).forEach(x => names.add(x));
      const hashes = new Map();
      for (const nm of names) { try { const h = await PP.akun.schAll(nm); if (!hashes.has(h)) hashes.set(h, nm); } catch (e) { } }
      for (const [h, nm] of hashes) {
        try {
          const o = await PP.akun.req('GET', 'daftar/' + h), n0 = stat.sek;
          if (o && typeof o === 'object') Object.values(o).forEach(r => r && r.r !== 'guru' && put(r.n, r.k, 'd'));
          if (stat.sek > n0) stat.sekolah.push(nm);
        } catch (e) { stat.fail++; }
      }
    }
    if (online()) {
      const rooms = Array.from(new Set([myRoom(), defRoom()].concat(jget(LROOM, [])).filter(validRoom)));
      for (const rm of rooms) {
        stat.rooms.push(rm);
        try { const o = await fj(roomUrl(rm, 'players')); if (o && typeof o === 'object') Object.values(o).forEach(p => p && typeof p.name === 'string' && p.kelas !== 'Guru' && !(PP.AV_GURU && PP.AV_GURU[p.avatar]) && put(p.name, p.kelas, 'r')); } catch (e) { stat.fail++; }
        try { const o = await fj(roomUrl(rm, 'rapor')); if (o && typeof o === 'object') Object.values(o).forEach(r => r && typeof r.n === 'string' && put(r.n, r.k, 'r')); } catch (e) { stat.fail++; }
      }
    }
    return { list, stat };
  }

  const st = { busy: false, k: '', t: 0, msg: '' };
  const setTxt = m => { st.msg = m; const e = document.getElementById('abAutoTxt'); if (e) e.textContent = m; };

  async function run(k, manual) {
    const A = window.PPAbsen, C = cloud(); if (!A || !C || !k || st.busy) return;
    st.busy = true; st.k = k; st.t = Date.now(); setTxt('Menarik data siswa…');
    try {
      const g = await gather(), cur = await C.get('absen/roster/' + k);
      if (cur === undefined) { setTxt('Gagal membaca daftar kelas dari server. Cek internet.'); return; }
      const have = new Set(Object.keys(cur || {}).map(i => cur[i] && typeof cur[i].n === 'string' ? normName(cur[i].n) : '').filter(Boolean));
      const cocok = g.list.filter(x => matchKelas(x.k, k)), seen = new Set(); let add = [];
      cocok.forEach(x => { const nn = normName(x.n); if (!nn || have.has(nn) || seen.has(nn)) return; seen.add(nn); add.push(x); });
      add.sort((a, b) => a.n.localeCompare(b.n));
      if (have.size + add.length > 200) add = add.slice(0, Math.max(0, 200 - have.size));
      let ok = true;
      if (add.length) {
        const o0 = Date.now(), ob = {}; add.forEach((x, j) => { ob[uid()] = { n: x.n, o: o0 + j }; });
        ok = await C.patch('absen/roster/' + k, ob);
        if (ok) { try { PP.ui.toast(add.length + ' siswa baru ditarik otomatis ke ' + kLabel(k) + '.'); } catch (e) { } }
      }
      const src = []; if (g.stat.sek) src.push('akun sekolah ' + g.stat.sek + (g.stat.sekolah.length ? ' (“' + g.stat.sekolah[0] + '”)' : '')); if (g.stat.room) src.push('pemain/rapor ruang ' + g.stat.rooms.join(', ') + ' ' + g.stat.room);
      setTxt((ok ? '' : 'Gagal menyimpan ke server. ') + 'Terbaca ' + g.list.length + ' siswa (' + (src.join(' · ') || 'belum ada sumber') + '). Cocok ' + kLabel(k) + ': ' + cocok.length + ', baru ditambahkan: ' + add.length + '.' + (g.stat.fail ? ' ' + g.stat.fail + ' sumber gagal dibuka.' : ''));
    } catch (e) { setTxt('Gagal menarik data: ' + (e && e.message || e)); }
    finally { st.busy = false; }
  }

  function injectOptions(sel) {
    if (sel.dataset.abGr) return; sel.dataset.abGr = '1';
    const cur = (window.PPAbsen && PPAbsen.data().kelas) || '';
    ['7', '8', '9'].forEach(g => {
      const grp = Array.from(sel.querySelectorAll('optgroup')).find(o => o.label === 'Kelas ' + g); if (!grp) return;
      const op = document.createElement('option'); op.value = g; op.textContent = 'Kelas ' + g + ' · SEMUA siswa'; if (cur === g) op.selected = true;
      grp.insertBefore(op, grp.firstChild);
    });
    if (/^[789]$/.test(cur)) sel.value = cur;
  }
  function injectUi(root) {
    if (document.getElementById('abAuto')) return;
    const box = document.createElement('div'); box.id = 'abAuto'; box.className = 'small';
    box.style.cssText = 'margin:8px 0;padding:8px 10px;border:2px dashed #c79a3a;border-radius:12px;background:rgba(255,243,196,.55)';
    box.innerHTML = '<b>🔄 Tarik siswa otomatis</b><div id="abAutoTxt" style="margin:4px 0;opacity:.85">' + esc(st.msg || 'Menunggu…') + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><input id="abAutoSek" class="ab-inp" maxlength="60" placeholder="Tambah nama sekolah siswa (jika beda)" style="flex:1;min-width:150px">' +
      '<button type="button" class="btn sm" id="abAutoAdd">Tambah sekolah</button><button type="button" class="btn sm green" id="abAutoNow">Tarik sekarang</button></div>';
    const anchor = root.querySelector('#abMode');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor.nextSibling); else (root.querySelector('.ab-body') || root).appendChild(box);
    box.querySelector('#abAutoNow').onclick = () => { const k = PPAbsen.data().kelas; if (!k) return PP.ui.toast('Pilih kelas dulu.'); st.busy = false; run(k, true); };
    box.querySelector('#abAutoAdd').onclick = () => {
      const v = box.querySelector('#abAutoSek').value.trim(); if (!v) return;
      const l = jget(LSEK, []); if (l.indexOf(v) < 0) l.push(v); jset(LSEK, l.slice(-10)); box.querySelector('#abAutoSek').value = '';
      PP.ui.toast('Sekolah “' + v + '” ditambahkan.'); const k = PPAbsen.data().kelas; if (k) { st.busy = false; run(k, true); }
    };
  }
  function tick() {
    const root = document.getElementById('abRoot'); if (!root || !window.PPAbsen || !isGuruPin()) return;
    const sel = document.getElementById('abKelas'); if (!sel) return;
    injectOptions(sel); injectUi(root);
    const k = PPAbsen.data().kelas || ''; if (!k || st.busy) return;
    if (st.k === k && Date.now() - st.t < 60000) return;
    run(k, false);
  }
  (function restoreGrade() {
    try { const s = JSON.parse(localStorage.getItem('pp_absen_v1') || '{}'); if (window.PPAbsen && /^[789]$/.test(String(s.kelas || ''))) PPAbsen.data().kelas = s.kelas; } catch (e) { }
  })();
  setInterval(tick, 2000);

  /* =====================================================
     3. ABSEN SISWA: Riwayat Absen Saya (cari di beberapa ruang, kelas dan tingkat)
     ===================================================== */
  const ST = { H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' };
  const tglId = d => { try { return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d; } };
  const myKelas = () => { const m = normKelas((window.PPStore && PPStore.data && PPStore.data.kelas) || '').match(/^([789])([A-J])$/); return m ? m[1] + m[2] : ''; };

  async function findHistory(name, keys, rooms) {
    const target = normName(name), hist = [], found = [], seen = new Set();
    for (const rm of rooms) {
      for (const key of keys) {
        let ros; try { ros = await fj(roomUrl(rm, 'absen/roster/' + key)); } catch (e) { continue; }
        if (!ros || typeof ros !== 'object') continue;
        const id = Object.keys(ros).find(i => ros[i] && typeof ros[i].n === 'string' && normName(ros[i].n) === target); if (!id) continue;
        found.push({ rm, key });
        let rec = {}; try { rec = (await fj(roomUrl(rm, 'absen/rec'))) || {}; } catch (e) { }
        Object.keys(rec).forEach(d => { const v = rec[d] && rec[d][key] && rec[d][key][id]; if (v && !seen.has(d)) { seen.add(d); hist.push([d, v]); } });
      }
    }
    hist.sort((a, b) => b[0].localeCompare(a[0]));
    return { hist, found };
  }

  function studentScreen() {
    return {
      html: '<div class="wrap narrowish"><div class="panel fill pad ab" id="abSw2"></div></div>',
      mount(root) {
        const box = root.querySelector('#abSw2'); let kelas = myKelas();
        const nm = String((PP.nm && PP.nm()) || '').trim();
        const head = '<div class="ab-head"><span class="ab-ic">' + ((PP.ICONS && PP.ICONS.absen) || '') + '</span><div><h2 class="h-title" style="margin:0">Riwayat Absen Saya</h2><p class="small" style="margin:0">Hanya kehadiranmu sendiri yang tampil di sini.</p></div></div>';
        const pick = () => {
          const KL = (window.PPAbsen && PPAbsen.KELAS) || [];
          box.innerHTML = head + '<label class="ab-f">Pilih kelasmu <select id="abSwK" aria-label="Pilih kelas"><option value="">— pilih kelas —</option>' + KL.map(k => '<option value="' + k + '">' + esc(kLabel(k)) + '</option>').join('') + '</select></label>';
          box.querySelector('#abSwK').onchange = e => { kelas = e.target.value; if (kelas) load(); };
        };
        const load = async () => {
          box.innerHTML = head + '<p class="small">Memuat riwayat absenmu…</p>';
          const rooms = Array.from(new Set([myRoom(), defRoom()].concat(jget(LROOM, [])).filter(validRoom))), keys = [kelas, kelas[0]];
          let res = { hist: [], found: [] };
          try {
            if (online()) res = await findHistory(nm, keys, rooms);
            else {
              const D = window.PPAbsen && PPAbsen.data(), s = D && (D.siswa || []).find(x => normName(x.nama) === normName(nm));
              if (s) { res.found.push({ rm: 'lokal', key: kelas }); res.hist = Object.keys(D.rekam || {}).filter(d => D.rekam[d] && D.rekam[d][s.id]).sort().reverse().map(d => [d, D.rekam[d][s.id]]); }
            }
          } catch (e) { box.innerHTML = head + '<p class="small">Riwayat belum bisa dimuat. Periksa koneksi lalu coba lagi.</p><button class="btn sm" id="abSwRe">Coba lagi</button>'; box.querySelector('#abSwRe').onclick = load; return; }
          if (!res.found.length) {
            box.innerHTML = head + '<p class="small">Namamu belum ada di daftar absen <b>' + esc(kLabel(kelas)) + '</b>.</p>' +
              '<p class="small" style="opacity:.8">Nama: <b>' + esc(nm) + '</b> · Ruang yang dicek: <b>' + esc(rooms.join(', ') || '-') + '</b></p>' +
              '<p class="small">Guru perlu membuka menu <b>Absen Kehadiran</b>, daftar siswa akan ditarik otomatis. Kalau gurumu memakai kode ruang, ketik kodenya di sini:</p>' +
              '<div class="row" style="gap:6px;margin:6px 0"><input id="abSwRm" class="ab-inp" maxlength="10" placeholder="Kode ruang guru" autocapitalize="characters" spellcheck="false" style="flex:1;min-width:0"><button class="btn sm green" id="abSwGo">Cari</button></div>' +
              '<button class="btn sm" id="abSwGanti">Ganti kelas</button>';
            box.querySelector('#abSwGanti').onclick = pick;
            box.querySelector('#abSwGo').onclick = () => { const c = normRoom(box.querySelector('#abSwRm').value); if (!validRoom(c)) return PP.ui.toast('Kode ruang harus 3 sampai 10 huruf atau angka.'); const l = jget(LROOM, []); if (l.indexOf(c) < 0) l.push(c); jset(LROOM, l.slice(-5)); load(); };
            return;
          }
          const c = { H: 0, I: 0, S: 0, A: 0 }; res.hist.forEach(h => { if (c[h[1]] !== undefined) c[h[1]]++; });
          box.innerHTML = head + '<p class="small" style="margin:6px 0"><b>' + esc(nm) + '</b> · ' + esc(kLabel(kelas)) + '</p>' +
            '<div class="ab-sum"><span class="pill ok">Hadir ' + c.H + '</span><span class="pill">Izin ' + c.I + '</span><span class="pill">Sakit ' + c.S + '</span><span class="pill no">Alpa ' + c.A + '</span></div>' +
            '<div class="ab-list scrollbox ro">' + (res.hist.length ? res.hist.map((h, i) => '<div class="ab-row"><span class="ab-n">' + (i + 1) + '</span><span class="ab-name">' + esc(tglId(h[0])) + '</span><span class="ab-ro ab-' + esc(h[1]) + '">' + esc(ST[h[1]] || h[1]) + '</span></div>').join('') : '<p class="small" style="text-align:center">Belum ada catatan absen untukmu.</p>') + '</div>';
        };
        kelas ? load() : pick();
      }
    };
  }
  const baseAbsen = PP.screens.absen;
  if (typeof baseAbsen === 'function') {
    PP.screens.absen = function () { return isTeacher() ? baseAbsen.apply(this, arguments) : studentScreen(); };
  }

  window.PPAbsenAuto = { gather, run, normName, normKelas, schoolVariants, matchKelas };
})();
