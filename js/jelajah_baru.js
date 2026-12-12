/* =========================================================
   JELAJAH DUNIA — Persiapan versi BARU (sederhana, dibagi 3 langkah, gaya panel game)
   Langkah 1  Kenalan Dulu   : nama · kelas · karakter (panel terpisah + pratinjau besar)
   Langkah 2  Pilih Tantangan: materi (Pythagoras saja) · tingkat · contoh soal langsung
   Langkah 3  Siap Berangkat : ringkasan + tombol Mulai
   Soal HANYA teorema Pythagoras (js/pyth_soal.js): sisi alas/tegak/miring, rumus, soal cerita.
   Dipanggil oleh js/jsetup.js (PPJelajahWizard) — bila modul ini tidak ada, wizard lama tetap jalan.
   ========================================================= */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sfx = n => { try { window.FX && FX.sfx && FX.sfx.play(n); } catch (e) { } };
  const K = '#10181c', S3 = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = b => `<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">${b}</svg>`;

  /* ---------- ikon (gaya sama dengan ikon menu) ---------- */
  const IC = {
    all: svg(`<path d="M28 4l6.500 15.500L50 26l-15.500 6.500L28 48l-6.500-15.500L6 26l15.500-6.500z" fill="#ffd23f" ${S3}/><path d="M44 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ee5fb8" stroke="${K}" stroke-width="2"/><circle cx="12" cy="44" r="4" fill="#22c4a0" stroke="${K}" stroke-width="2"/>`),
    kenal: svg(`<path d="M10 46V10L46 46Z" fill="#fff3d6" ${S3}/><path d="M10 46H46" stroke="#14a085" stroke-width="6" stroke-linecap="round"/><path d="M10 46V10" stroke="#f2a516" stroke-width="6" stroke-linecap="round"/><path d="M10 10L46 46" stroke="#e04a5a" stroke-width="6" stroke-linecap="round"/><path d="M10 34h12v12" fill="none" ${S3} stroke-width="2.600"/>`),
    rumus: svg(`<path d="M16 28V12L32 28Z" fill="#22c4a0" ${S3} stroke-width="2.600"/><rect x="4" y="12" width="12" height="16" fill="#9fdcf5" ${S3} stroke-width="2.600"/><rect x="16" y="28" width="16" height="16" fill="#ffb82e" ${S3} stroke-width="2.600"/><path d="M16 12L32 28L44 16L28 0Z" fill="#ee5fb8" ${S3} stroke-width="2.600" transform="translate(0 4)"/>`),
    cerita: svg(`<rect x="4" y="6" width="14" height="42" fill="#c8793f" ${S3} stroke-width="2.600"/><path d="M4 18h14M4 30h14M11 6v12M11 30v18" stroke="${K}" stroke-width="1.600"/><path d="M4 48H52" stroke="#3b8f3f" stroke-width="6" stroke-linecap="round"/><path d="M22 46L38 8M30 46L46 8" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M22 46L38 8M30 46L46 8" stroke="#ffb82e" stroke-width="2.600" stroke-linecap="round"/><path d="M25 38h13M28 30h13M31 22h13M34 14h12" stroke="#ffb82e" stroke-width="2.600" stroke-linecap="round"/>`),
    lvAll: svg(`<circle cx="28" cy="28" r="22" fill="#fff3d6" ${S3}/><path d="M28 28V6A22 22 0 0 1 50 28Z" fill="#4cc46a"/><path d="M28 28H50A22 22 0 0 1 28 50Z" fill="#ffb82e"/><path d="M28 28V50A22 22 0 0 1 6 28Z" fill="#ef4b55"/><circle cx="28" cy="28" r="22" fill="none" ${S3}/><circle cx="28" cy="28" r="5" fill="#fff" ${S3} stroke-width="2.400"/>`),
    star: (n, c) => svg(Array.from({ length: n }, (_, i) => { const cx = n === 1 ? 28 : n === 2 ? 17 + i * 22 : 11 + i * 17, s = n === 1 ? 1.3 : n === 2 ? 1 : .8, cy = n === 3 && i === 1 ? 22 : n === 3 ? 30 : 28; return `<path transform="translate(${cx} ${cy}) scale(${s})" d="M0-16l4.700 9.600 10.600 1.500-7.700 7.400 1.800 10.500L0 7.400-9.400 13l1.800-10.500-7.700-7.400 10.600-1.500z" fill="${c}" ${S3} stroke-width="3.400"/>`; }).join(''))
  };
  const LV = [['all', 'Campur', IC.lvAll, 'semua tingkat'], ['Mudah', 'Mudah', IC.star(1, '#4cc46a'), 'pemanasan'], ['Sedang', 'Sedang', IC.star(2, '#ffb82e'), 'mulai menantang'], ['Sulit', 'Sulit', IC.star(3, '#ef4b55'), 'untuk jagoan']];
  const MT = [['all', 'Semua Materi', IC.all, 'campur semuanya'], ['kenal', 'Kenali Sisi', IC.kenal, 'alas · tegak · miring'], ['rumus', 'Rumus', IC.rumus, 'a² + b² = c²'], ['cerita', 'Soal Cerita', IC.cerita, 'tangga, jalan, perahu']];
  const lvName = v => (LV.find(x => x[0] === v) || LV[0])[1], mtName = v => (MT.find(x => x[0] === v) || MT[0])[1];

  /* ---------- bangun peta soal (semua warga = soal Pythagoras) ---------- */
  function buildMap(cfg) {
    const J = PP.JSESS = PP.JSESS || { map: {}, ready: false, lastUn: 0, cfg: null }, ids = PP.xIds ? PP.xIds() : [], map = {};
    const items = PPPyth.batch(ids.length, Math.floor(Math.random() * 4e9), { materi: cfg.materi, lv: cfg.lv === 'all' ? 'Semua' : cfg.lv });
    items.forEach((it, i) => { if (ids[i] !== undefined) map[ids[i]] = it; });
    J.map = map; J.ready = true; J.cfg = cfg; return items.length;
  }
  /* kompatibel dengan kode lama yang memanggil J.build(c) */
  (function () { const J = PP.JSESS = PP.JSESS || { map: {}, ready: false, lastUn: 0, cfg: null }; J.build = c => buildMap({ materi: (c && c.materi) || 'all', lv: (c && c.lv && c.lv !== 'Semua') ? c.lv : 'all' }); })();

  window.PPJelajahWizard = function (ctx) {
    const host = ctx.host, start = ctx.start, S = () => window.PPStore, d = S().data;
    const isG = !!(PP.isTeacher && PP.isTeacher());
    const list = isG ? (PP.GURU_ORDER || []) : (PP.AVORDER || []), DB = isG ? (PP.AV_GURU || {}) : (PP.AV || {});
    const old = d.jelajahCfg || {};
    const cfg = { materi: ['all', 'kenal', 'rumus', 'cerita'].includes(old.materi) ? old.materi : 'all', lv: ['all', 'Mudah', 'Sedang', 'Sulit'].includes(old.lv) ? old.lv : 'all' };
    const KEL = (window.PPAbsen && PPAbsen.KELAS) || [];
    const bio = { name: d.name && d.name !== 'Guru' ? d.name : (d.name || ''), kelas: isG ? 'Guru' : (d.kelas || ''), avatar: DB[d.avatar] ? d.avatar : list[0] };
    let step = 1, dir = 1, sample = 11;
    const GR = Array.from(new Set(KEL.map(k => k[0]))); let gr = (bio.kelas && /^\d/.test(bio.kelas)) ? bio.kelas[0] : (GR[0] || '7');
    const chipsHTML = () => KEL.filter(k => k[0] === gr).map(k => `<button type="button" class="jb-chip ${bio.kelas === k ? 'on' : ''}" role="radio" aria-checked="${bio.kelas === k}" data-k="${k}">${k.slice(1)}</button>`).join('');
    const kName = k => /^\d/.test(k) ? k[0] + ' ' + k.slice(1) : k;
    const bioOk = () => bio.name.trim().length >= 2 && (isG || !!bio.kelas);
    const rec = () => DB[bio.avatar] || DB[list[0]] || { name: '', idle: '' };
    const pic = (cls) => { const r = rec(); return `<img class="px ${cls || ''}" src="${PP.imgSrc(r.idle)}" alt="${esc(r.name)}" draggable="false">`; };
    const TITLE = ['', 'Kenalan Dulu', 'Pilih Tantangan', 'Siap Berangkat!'];
    const HINT = ['', 'Datamu tersimpan di perangkat ini dan terisi otomatis lain kali.', 'Semua soal tentang Teorema Pythagoras — pilih yang kamu mau latih.', 'Cek lagi, lalu tekan Mulai!'];

    host.classList.add('js-on', 'jb-host');
    const dots = () => `<ol class="jb-dots" aria-label="Langkah">${['Kenalan', 'Tantangan', 'Berangkat'].map((t, i) => `<li class="${step > i + 1 ? 'done' : step === i + 1 ? 'on' : ''}"><span>${step > i + 1 ? '✓' : i + 1}</span><em>${t}</em></li>`).join('<i class="jb-line"></i>')}</ol>`;
    const panel = (cls, title, body) => `<section class="jb-panel ${cls}"><i class="jb-k k1"></i><i class="jb-k k2"></i><i class="jb-k k3"></i><i class="jb-k k4"></i><h3>${title}</h3>${body}</section>`;
    const sw = (grp, val, cur, ico, name, sub) => `<button type="button" class="jb-sw ${cur === val ? 'on' : ''}" data-g="${grp}" data-v="${esc(val)}" role="radio" aria-checked="${cur === val}"><span class="jb-ring">${ico}<b class="jb-ck">✓</b></span><strong>${name}</strong><small>${sub}</small></button>`;

    /* ---------------- langkah 1 ---------------- */
    function s1() {
      const left = panel('jb-l', '✏️ Namamu', `<label class="jb-field"><input id="jbN" maxlength="40" autocomplete="name" placeholder="Tulis namamu" value="${esc(bio.name)}"></label><p class="jb-note" id="jbE" role="alert" hidden></p>`);
      const right = isG
        ? panel('jb-r', '🎓 Peranmu', `<div class="jb-role"><span>👩‍🏫</span><b>Guru</b><small>Kamu masuk sebagai guru</small></div>`)
        : panel('jb-r', '🏫 Kelasmu', `<div class="jb-gr" role="tablist" aria-label="Tingkat kelas">${GR.map(g => `<button type="button" class="jb-gt ${g === gr ? 'on' : ''}" role="tab" aria-selected="${g === gr}" data-g="${g}">Kelas ${g}</button>`).join('')}</div><div class="jb-chips" id="jbChips" role="radiogroup" aria-label="Rombel">${chipsHTML()}</div>`);
      const mid = `<section class="jb-mid"><div class="jb-stagebox"><button class="jb-ar l" id="jbPrev" aria-label="Karakter sebelumnya">◀</button><div class="jb-hero" id="jbHero">${pic('jb-hero-img')}</div><button class="jb-ar r" id="jbNext" aria-label="Karakter berikutnya">▶</button></div>
        <div class="jb-nametag"><b id="jbNick">${esc(bio.name.trim() || '…')}</b><small id="jbChar">${esc(rec().name)}</small></div>
        <div class="jb-thumbs" role="radiogroup" aria-label="Pilih karakter">${list.map(k => `<button type="button" class="jb-th ${bio.avatar === k ? 'on' : ''}" data-a="${k}" role="radio" aria-checked="${bio.avatar === k}" aria-label="${esc((DB[k] || {}).name || k)}"><img class="px" src="${PP.imgSrc((DB[k] || {}).idle)}" alt="" draggable="false"></button>`).join('')}</div></section>`;
      return left + mid + right;
    }
    function w1() {
      const n = host.querySelector('#jbN'), nick = host.querySelector('#jbNick'), e = host.querySelector('#jbE');
      n.oninput = () => { bio.name = n.value; nick.textContent = n.value.trim() || '…'; e.hidden = true; };
      const bindChips = () => host.querySelectorAll('.jb-chip').forEach(b => b.onclick = () => { bio.kelas = b.dataset.k; sfx('klik'); host.querySelectorAll('.jb-chip').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); });
      bindChips();
      host.querySelectorAll('.jb-gt').forEach(t => t.onclick = () => { gr = t.dataset.g; if (bio.kelas && /^\d/.test(bio.kelas)) bio.kelas = gr + bio.kelas.slice(1); sfx('klik'); host.querySelectorAll('.jb-gt').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); }); const c = host.querySelector('#jbChips'); c.innerHTML = chipsHTML(); bindChips(); });
      const setAv = k => { bio.avatar = k; sfx('klik'); const h = host.querySelector('#jbHero'); h.classList.remove('swap'); void h.offsetWidth; h.innerHTML = pic('jb-hero-img'); h.classList.add('swap'); host.querySelector('#jbChar').textContent = rec().name; host.querySelectorAll('.jb-th').forEach(x => { x.classList.toggle('on', x.dataset.a === k); x.setAttribute('aria-checked', x.dataset.a === k); }); };
      const cyc = s => setAv(list[(list.indexOf(bio.avatar) + s + list.length) % list.length]);
      host.querySelector('#jbPrev').onclick = () => cyc(-1); host.querySelector('#jbNext').onclick = () => cyc(1);
      host.querySelectorAll('.jb-th').forEach(b => b.onclick = () => setAv(b.dataset.a));
    }
    function next1() {
      const e = host.querySelector('#jbE'), n = host.querySelector('#jbN');
      if (!bioOk()) { e.hidden = false; e.textContent = bio.name.trim().length < 2 ? 'Tulis namamu dulu ya.' : 'Pilih kelasmu dulu ya.'; const t = bio.name.trim().length < 2 ? host.querySelector('.jb-l') : host.querySelector('.jb-r'); t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake'); sfx('salah'); if (bio.name.trim().length < 2) n.focus(); return false; }
      d.name = bio.name.trim().slice(0, 40); d.kelas = bio.kelas; d.avatar = bio.avatar; S().save(); try { window.PPNet && PPNet.sync && PPNet.sync(); } catch (x) { }
      return true;
    }

    /* ---------------- langkah 2 ---------------- */
    function sampleCard() {
      const it = PPPyth.batch(1, sample, { materi: cfg.materi, lv: cfg.lv === 'all' ? 'Semua' : cfg.lv })[0];
      return `<div class="jb-sample" aria-live="polite"><span class="jb-tag">Contoh soal · ${esc(it.lv)}</span>${it.fig ? `<div class="jb-sfig">${it.fig}</div>` : '<div class="jb-sfig jb-sq">❓</div>'}<p>${esc(it.q)}</p></div>`;
    }
    function s2() {
      const left = panel('jb-l', '📐 Materi', `<div class="jb-grid" role="radiogroup" aria-label="Materi">${MT.map(m => sw('materi', m[0], cfg.materi, m[2], m[1], m[3])).join('')}</div>`);
      const right = panel('jb-r', '⭐ Tingkat', `<div class="jb-grid" role="radiogroup" aria-label="Tingkat">${LV.map(m => sw('lv', m[0], cfg.lv, m[2], m[1], m[3])).join('')}</div>`);
      return left + `<section class="jb-mid"><div class="jb-sampbox" id="jbSamp">${sampleCard()}</div></section>` + right;
    }
    function w2() {
      host.querySelectorAll('.jb-sw').forEach(b => b.onclick = () => {
        cfg[b.dataset.g] = b.dataset.v; sfx('klik');
        host.querySelectorAll(`.jb-sw[data-g="${b.dataset.g}"]`).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
        sample = Math.floor(Math.random() * 1e6); const s = host.querySelector('#jbSamp'); s.classList.remove('flip'); void s.offsetWidth; s.innerHTML = sampleCard(); s.classList.add('flip');
      });
    }

    /* ---------------- langkah 3 ---------------- */
    function s3() {
      const total = PP.xIds ? PP.xIds().length : 0;
      const left = panel('jb-l', '🙋 Kamu', `<p class="jb-big">${esc(bio.name.trim())}</p><p class="jb-sub">${isG ? 'Guru' : 'Kelas ' + esc(kName(bio.kelas))}</p>`);
      const right = panel('jb-r', '🎯 Tantangan', `<div class="jb-sum"><span class="jb-mini">${(MT.find(x => x[0] === cfg.materi) || MT[0])[2]}</span><b>${esc(mtName(cfg.materi))}</b></div><div class="jb-sum"><span class="jb-mini">${(LV.find(x => x[0] === cfg.lv) || LV[0])[2]}</span><b>Tingkat ${esc(lvName(cfg.lv))}</b></div>`);
      const mid = `<section class="jb-mid"><div class="jb-hero go" id="jbHero">${pic('jb-hero-img')}</div><div class="jb-nametag"><b>${esc(bio.name.trim())}</b><small>${total} warga menunggu soalmu!</small></div><button class="jb-go" id="jbGo" type="button"><span>▶</span> Mulai Petualangan</button></section>`;
      return left + mid + right;
    }
    function w3() { host.querySelector('#jbGo').onclick = go; setTimeout(() => { const g = host.querySelector('#jbGo'); g && g.focus({ preventScroll: true }); }, 300); }
    function confetti() {
      if (reduce()) return; const box = document.createElement('div'); box.className = 'jb-conf'; const cols = ['#ffd23f', '#ee5fb8', '#22c4a0', '#9fdcf5', '#ef4b55', '#fff3d6'], sh = ['▲', '◆', '★', '●', '◣'];
      box.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="--x:${Math.round(Math.random() * 100)}%;--dx:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;--c:${cols[i % cols.length]};--d:${(Math.random() * .25).toFixed(2)}s;--s:${(0.8 + Math.random() * 1).toFixed(2)}rem">${sh[i % sh.length]}</i>`).join('');
      host.appendChild(box); setTimeout(() => box.remove(), 1600);
    }
    function go() {
      if (!bioOk()) { step = 1; draw(); return; }
      d.jelajahCfg = { src: 'pyth', materi: cfg.materi, lv: cfg.lv, topic: 'all', batch: 'all', n: 10 }; S().save();
      buildMap(cfg); sfx('mulai'); confetti();
      host.classList.add('js-iris'); setTimeout(() => { host.classList.remove('jb-host'); start(); }, reduce() ? 0 : 520);
    }

    /* ---------------- kerangka ---------------- */
    function draw() {
      const body = step === 1 ? s1() : step === 2 ? s2() : s3();
      const quick = step === 1 && old.materi && bioOk();
      host.innerHTML = `<div class="jb" data-step="${step}" data-dir="${dir > 0 ? 'f' : 'b'}">
        <header class="jb-top"><button class="jb-home" id="jbX" aria-label="Kembali ke beranda">◀ Beranda</button><h2><span>✦</span> ${TITLE[step]} <span>✦</span></h2>${dots()}</header>
        <main class="jb-stage">${body}</main>
        <footer class="jb-bar"><p class="jb-hint">${HINT[step]}</p><div class="jb-btns">
          ${step > 1 ? '<button class="jb-btn ghost" id="jbBack" type="button">◀ Kembali</button>' : ''}
          ${quick ? '<button class="jb-btn ghost" id="jbQuick" type="button">⚡ Langsung mulai</button>' : ''}
          ${step < 3 ? '<button class="jb-btn main" id="jbNextBtn" type="button">Lanjut ▶</button>' : ''}</div></footer></div>`;
      host.querySelector('#jbX').onclick = () => PP.go('menu');
      const bk = host.querySelector('#jbBack'); if (bk) bk.onclick = () => { sfx('klik'); step--; dir = -1; draw(); };
      const q = host.querySelector('#jbQuick'); if (q) q.onclick = () => { if (next1()) go(); };
      const nx = host.querySelector('#jbNextBtn'); if (nx) nx.onclick = () => { if (step === 1 && !next1()) return; sfx('klik'); step++; dir = 1; draw(); };
      (step === 1 ? w1 : step === 2 ? w2 : w3)();
      const n = host.querySelector('#jbN'); if (n) n.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nx && nx.click(); } });
    }
    draw();
  };
})();
