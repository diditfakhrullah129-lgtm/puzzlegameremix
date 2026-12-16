/* LKPD Detektif: tampilan baru (panel terbagi + animasi). Dimuat di lkpd-detektif.html SETELAH skrip utama.
   Tidak mengubah logika: elemen asli hanya dipindah ke panel baru (id tetap). Aman bila elemen tertentu tidak ada. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const wrap = document.querySelector('.wrap'); if (!wrap) return;
  document.documentElement.classList.add('lk');

  /* ---------- latar bergerak: simbol melayang ---------- */
  const fx = el('div', 'lk-fx'); fx.setAttribute('aria-hidden', 'true');
  const SYM = ['a²', 'b²', 'c²', '△', '🔍', '√', '90°', '👣', 'π', '?', '🕵️', 'a²+b²=c²'];
  for (let i = 0; i < 16; i++) { const s = el('span', '', SYM[i % SYM.length]); s.style.cssText = '--x:' + Math.round(Math.random() * 96) + '%;--d:' + (9 + Math.random() * 10).toFixed(1) + 's;--w:' + (-Math.random() * 14).toFixed(1) + 's;--z:' + (0.8 + Math.random() * 1.1).toFixed(2) + ';--r:' + Math.round(Math.random() * 60 - 30) + 'deg'; fx.appendChild(s); }
  document.body.insertBefore(fx, document.body.firstChild);

  /* ---------- banner ---------- */
  const hero = el('div', 'lk-hero', '<span class="lk-glass" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="26" cy="26" r="17" fill="#cdeeff" fill-opacity=".55" stroke="#3a2012" stroke-width="5"/><path d="M16 20 A12 12 0 0 1 28 14" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M39 39 L57 57" stroke="#3a2012" stroke-width="9" stroke-linecap="round"/><path d="M39 39 L57 57" stroke="#c68240" stroke-width="4" stroke-linecap="round"/></svg></span>' +
    '<div class="lk-ht"><h1>Markas Detektif Pythagoras</h1><p id="lkSub">Cari jawaban di kartu fisik, foto kartunya, lalu isi angkanya di sini.</p></div>' +
    '<span class="lk-badge" aria-hidden="true">KASUS<br>AKTIF</span><i class="lk-sweep"></i>');
  wrap.insertBefore(hero, wrap.firstChild);
  const SUBS = ['Cari jawaban di kartu fisik, foto kartunya, lalu isi angkanya di sini.', 'Teliti seperti detektif sungguhan. Satu petunjuk bisa mengubah segalanya!', 'Kerja sama tim: waktu 15 menit mulai saat misi dimulai.'];
  let si = 0; setInterval(() => { const s = $('lkSub'); if (!s) return; s.classList.remove('in'); void s.offsetWidth; s.textContent = SUBS[++si % SUBS.length]; s.classList.add('in'); }, 7000);

  /* ---------- layar daftar: bagi jadi panel ---------- */
  function bangunDaftar() {
    const s1 = $('s1'); if (!s1 || s1.dataset.lk) return; s1.dataset.lk = 1; s1.classList.add('lk-s1');
    const grp = $('grp'), tn = $('tn'), mem = $('mem'), start = $('start'), media = $('media');
    if (!grp || !tn || !mem || !start) return;
    const lab = f => (f && f.id ? s1.querySelector('label[for="' + f.id + '"]') : null);
    const h2 = s1.querySelector('h2'); if (h2) h2.classList.add('lk-hide');
    const grid = el('div', 'lk-grid');
    const pan = (cls, ico, title, nodes) => { const p = el('section', 'lk-pan ' + cls); p.innerHTML = '<h3 class="lk-pt"><span class="lk-pi">' + ico + '</span>' + title + '</h3>'; nodes.forEach(n => n && p.appendChild(n)); return p; };
    const memLab = [...s1.children].find(c => c.tagName === 'LABEL' && !c.getAttribute('for'));
    const p1 = pan('p1', '🕵️', 'Data Tim', [lab(grp), grp, lab(tn), tn]);
    const p2 = pan('p2', '👥', 'Anggota Tim', [memLab, mem]);
    const act = [$('e1'), start.parentElement];
    const rr = $('rr'), note = [...s1.querySelectorAll('p.sub')].find(p => /15 menit/.test(p.textContent));
    const p3 = pan('p3', '🚀', 'Mulai Misi', [act[0], act[1], rr, note]);
    grid.append(p1, p2, p3); s1.insertBefore(grid, s1.firstChild);
    start.insertAdjacentHTML('afterbegin', '<span class="lk-ico">🔍</span> ');
    const row2 = el('div', 'lk-row2');
    if (media) {
      media.classList.add('lk-media'); const t = media.querySelector('table.kt');
      if (t) { const d = el('details', 'lk-det'); d.innerHTML = '<summary>Lihat halaman cetak tiap kelompok</summary>'; t.parentNode.insertBefore(d, t); d.appendChild(t); }
      row2.appendChild(media);
    }
    const gd = [...s1.children].find(c => c.tagName === 'DETAILS' && !c.classList.contains('lk-det'));
    if (gd) { gd.classList.add('lk-guru'); row2.appendChild(gd); }
    grid.after(row2);
    /* panduan langkah: nama kelompok -> anggota -> mulai misi */
    const gd2 = el('div', 'lk-guide');
    gd2.innerHTML = '<div class="lk-gs" data-k="1"><b>1</b><span>Isi <em>nama kelompok</em></span></div><i>›</i><div class="lk-gs" data-k="2"><b>2</b><span>Isi <em>nama anggota</em> (min. 2)</span></div><i>›</i><div class="lk-gs" data-k="3"><b>3</b><span>Tekan <em>Mulai misi</em></span></div><p class="lk-gm" aria-live="polite"></p>';
    s1.insertBefore(gd2, grid);
    s1.addEventListener('input', guideUpd); s1.addEventListener('change', guideUpd);
    /* tombol berurutan muncul bergantian */
    [...grid.children, ...row2.children].forEach((c, i) => c.style.setProperty('--i', i));
  }

  function guideUpd() {
    const s1 = $('s1'), g = s1 && s1.querySelector('.lk-guide'); if (!g) return;
    const tn = $('tn'), mem = $('mem'), start = $('start');
    const d1 = !!(tn && tn.value.trim()), nm = mem ? [...mem.querySelectorAll('input')].filter(i => i.value.trim()).length : 0, d2 = nm >= 2, all3 = d1 && d2;
    const cur = !d1 ? 1 : !d2 ? 2 : 3;
    g.querySelectorAll('.lk-gs').forEach(e => { const k = +e.dataset.k; e.classList.toggle('done', k === 1 ? d1 : k === 2 ? d2 : false); e.classList.toggle('now', k === cur); });
    const m = g.querySelector('.lk-gm'), msg = !d1 ? 'Mulai dari sini: ketik nama kelompokmu di kotak "Nama kelompok".' : !d2 ? 'Bagus! Sekarang tulis nama anggota kelompok (minimal 2 orang).' : 'Semua sudah terisi. Tekan tombol hijau "Mulai misi" ya!';
    if (m && m.textContent !== msg) m.textContent = msg;
    s1.querySelectorAll('.lk-pan').forEach(p => p.classList.remove('lk-need'));
    const tp = s1.querySelector('.lk-pan.p' + cur); if (tp) tp.classList.add('lk-need');
    if (start) start.classList.toggle('lk-glow', all3);
  }

  /* ---------- layar misi: bungkus jawaban jadi 2 kolom ---------- */
  function bangunSoal() {
    const q = $('q'); if (!q) return;
    if (q.querySelector('.lk-ans')) return;
    const up = q.querySelector('.up'), h3 = [...q.children].find(c => c.tagName === 'H3'), sm = $('sm'); if (!up || !h3 || !sm) return;
    q.classList.add('lk-q');
    const ans = el('div', 'lk-ans'), kids = [...q.children], a = kids.indexOf(h3), z = kids.indexOf(sm);
    const fields = el('div', 'lk-fields');
    let i = a + 1; const tail = [];
    for (; i <= z; i++) {
      const n = kids[i];
      if (n.tagName === 'LABEL' && kids[i + 1] && /^(SELECT|INPUT)$/.test(kids[i + 1].tagName)) { const f = el('div', 'lk-f'); f.append(n, kids[i + 1]); fields.appendChild(f); i++; }
      else tail.push(n);
    }
    ans.append(h3, fields); tail.forEach(n => ans.appendChild(n));
    q.appendChild(ans); up.classList.add('lk-up'); up.setAttribute('data-ic', '📸');
    const tag = q.querySelector('.tag'); if (tag) { tag.classList.remove('lk-pop'); void tag.offsetWidth; tag.classList.add('lk-pop'); }
    const t2 = q.querySelector('h2'); if (t2) { t2.classList.remove('lk-stamp'); void t2.offsetWidth; t2.classList.add('lk-stamp'); }
  }

  /* ---------- ledakan bintang saat benar ---------- */
  function burst(good) {
    const c = el('div', 'lk-burst'); const E = good ? ['⭐', '✨', '🎉', '🔍', '💡'] : ['💢', '❗'];
    for (let i = 0; i < 16; i++) { const s = el('span', '', E[i % E.length]); const a = (i / 16) * Math.PI * 2, d = 70 + Math.random() * 90; s.style.cssText = '--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d - 30) + 'px;animation-delay:' + (i * 12) + 'ms'; c.appendChild(s); }
    document.body.appendChild(c); setTimeout(() => c.remove(), 1400);
  }
  let lastMsg = '';
  const watch = () => { const sm = $('sm'); if (!sm) return; const t = sm.className + '|' + sm.textContent; if (t !== lastMsg && sm.textContent.trim()) { lastMsg = t; burst(/good/.test(sm.className)); } };

  /* ---------- petunjuk gulir di dalam halaman ---------- */
  const hint = el('button', 'lk-hint', '<i>▼</i> Masih ada di bawah'); hint.type = 'button'; hint.hidden = true; document.body.appendChild(hint);
  hint.onclick = () => window.scrollBy({ top: innerHeight * 0.8, behavior: 'smooth' });
  const se = () => document.scrollingElement || document.documentElement;
  const cekGulir = () => { const e = se(); hint.hidden = !(e.scrollHeight - innerHeight > 28 && e.scrollTop + innerHeight < e.scrollHeight - 18); };
  addEventListener('scroll', cekGulir, { passive: true }); addEventListener('resize', cekGulir);

  const all = () => { try { bangunDaftar(); guideUpd(); bangunSoal(); watch(); cekGulir(); } catch (e) { } };
  new MutationObserver(() => setTimeout(all, 30)).observe(wrap, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  setInterval(all, 900); all();
  /* mode tampil di dalam game: subjudul disembunyikan di layar misi */
  setInterval(() => { const m = $('s2'); document.documentElement.classList.toggle('lk-play', !!(m && !m.hidden)); }, 400);
})();
