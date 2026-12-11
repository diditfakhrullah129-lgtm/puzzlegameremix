/* Tampilan awal: pilihan "Masuk sebagai", Profil Guru, Pendaftaran Siswa. Ditambah pantun.
   Tidak mengubah logika simpan/validasi: elemen asli hanya dipindah ke panel baru. Muat setelah app.js. */
(function () {
  'use strict';
  if (!window.PP || !PP.screens) return;
  const PANTUN = {
    guru: [
      ['Bunga melati harum mewangi,', 'Dipetik ibu di pagi hari.', 'Guru mengajar sepenuh hati,', 'Ilmu bermanfaat tiada henti.'],
      ['Pergi ke pasar membeli tiang,', 'Tiang dipasang di halaman rumah.', 'Rajin mengajar hati senang,', 'Murid pintar, ilmu bertambah.'],
      ['Kapal berlayar menuju pulau,', 'Angin bertiup layar terkembang.', 'Segitiga siku-siku jangan risau,', 'Sisi miringnya yang paling panjang.']
    ],
    siswa: [
      ['Buah duku dimakan bersama,', 'Manis rasanya sampai ke hati.', 'Mari belajar bersama-sama,', 'Pythagoras mudah dipahami.'],
      ['Jalan-jalan ke Pekanbaru,', 'Beli tali panjang ke atas.', 'Rajin belajar pantang malu,', 'Bertanya itu tak perlu cemas.'],
      ['Kapal berlayar menuju pulau,', 'Angin bertiup layar terkembang.', 'Segitiga siku-siku jangan risau,', 'Sisi miringnya yang paling panjang.']
    ]
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pantunHTML = (who, i) => { const p = PANTUN[who][i % PANTUN[who].length]; return p.map((l, k) => '<span class="mk-l' + (k % 2 ? ' b' : ' a') + '">' + esc(l) + '</span>').join(''); };
  function pantunBox(who, root) {
    const box = document.createElement('div'); box.className = 'mk-pantun'; let i = Math.floor(Math.random() * PANTUN[who].length);
    box.innerHTML = '<span class="mk-pic" aria-hidden="true">' + (PP.img ? PP.img(who === 'guru' ? 'teacher_0' : 'owl_0') : '') + '</span><div class="mk-ptx"><b>Pantun ' + (who === 'guru' ? 'Guru' : 'Penjelajah') + '</b><div class="mk-pl">' + pantunHTML(who, i) + '</div></div><button type="button" class="mk-next nosfx" aria-label="Pantun berikutnya">↻</button>';
    const pl = box.querySelector('.mk-pl');
    const nx = () => { i++; pl.classList.remove('in'); void pl.offsetWidth; pl.innerHTML = pantunHTML(who, i); pl.classList.add('in'); };
    box.querySelector('.mk-next').onclick = nx; pl.classList.add('in');
    const t = setInterval(() => { if (!document.body.contains(box)) clearInterval(t); else nx(); }, 9000);
    return box;
  }
  const pan = (cls, title, nodes) => { const d = document.createElement('section'); d.className = 'mk-pan ' + cls; const h = document.createElement('h3'); h.className = 'mk-pt'; h.textContent = title; d.appendChild(h); nodes.forEach(n => n && d.appendChild(n)); return d; };


  /* ---------- pilihan karakter: kartu + layar pilih penuh ---------- */
  function buildPicker(form, av, who, root) {
    const data = who === 'guru' ? PP.AV_GURU : PP.AV;
    const groups = who === 'guru'
      ? [['Bapak Guru', ['guru0', 'guru1', 'guru4']], ['Ibu Guru', ['guru2', 'guru3', 'guru5']]]
      : [['Siswa', ['boy', 'boy2', 'boy3']], ['Siswi', ['girl', 'girl2', 'girl3']], ['Siswi Berhijab', ['hijab', 'hijab2', 'hijab3']]];
    const lbl = who === 'guru' ? 'Pilih karakter guru' : 'Pilih karakter siswa';
    const radios = [...av.querySelectorAll('input[type=radio]')];
    const cur = () => (radios.find(r => r.checked) || {}).value || '';
    const nm = k => (data[k] && data[k].name) || '';
    const pic = k => (data[k] ? PP.img(data[k].idle) : '');
    av.classList.add('mk-hide');
    const card = document.createElement('div'); card.className = 'mk-ch';
    card.innerHTML = '<span class="mk-cth"></span><div class="mk-ctx"><b>' + lbl + ' <i class="req">*</i></b><span class="mk-cnm"></span></div><button type="button" class="mk-cbtn nosfx">Pilih Karakter</button>';
    av.parentNode.insertBefore(card, av);
    const paint = () => { const k = cur(); card.querySelector('.mk-cth').innerHTML = k ? pic(k) : '?'; card.classList.toggle('on', !!k); card.querySelector('.mk-cnm').textContent = k ? nm(k) : 'Belum dipilih'; card.querySelector('.mk-cbtn').textContent = k ? 'Ganti Karakter' : 'Pilih Karakter'; };
    paint(); radios.forEach(r => r.addEventListener('change', paint));
    let ov = null, before = '', pend = '';
    const close = () => { if (ov) { ov.remove(); ov = null; document.removeEventListener('keydown', onKey); } };
    const onKey = e => { if (e.key === 'Escape') back(); };
    const setPick = k => { pend = k; ov.querySelectorAll('.mk-tile').forEach(t => t.classList.toggle('on', t.dataset.k === k)); const st = ov.querySelector('.mk-stage-pic'); st.innerHTML = k ? pic(k) : '?'; st.classList.toggle('has', !!k); ov.querySelector('.mk-pillt').textContent = k ? nm(k) : 'Pilih karakter'; ov.querySelector('.mk-done').disabled = !k; try { PP.audio && 0; } catch (e) { } };
    const back = () => { const r = radios.find(x => x.value === before); radios.forEach(x => x.checked = false); if (r) r.checked = true; paint(); close(); };
    const open = () => {
      before = cur(); ov = document.createElement('div'); ov.className = 'mk-pick';
      const star = '<span class="mk-spk">✦</span>';
      ov.innerHTML = '<div class="mk-ph">' + star + '<h3>Pilih Karakter ' + (who === 'guru' ? 'Guru' : 'Siswa') + '</h3>' + star + '<span class="mk-pal" aria-hidden="true">🎨</span></div>' +
        '<div class="mk-stage"><div class="mk-rays"></div><div class="mk-pill"><span class="mk-pillt">Pilih karakter</span></div><div class="mk-disc"><div class="mk-stage-pic">?</div></div><div class="mk-plat"></div>' +
        groups.map((g, gi) => '<section class="mk-gp g' + gi + '"><h4>' + g[0] + '</h4><div class="mk-gt">' + g[1].map(k => '<button type="button" class="mk-tile nosfx" data-k="' + k + '"><span class="mk-tp">' + pic(k) + '</span><span class="mk-tn">' + esc(nm(k)) + '</span></button>').join('') + '</div></section>').join('') +
        '<div class="mk-hint">Ketuk salah satu karakter, lalu tekan <b>Selesai</b>.</div></div>' +
        '<div class="mk-pf"><button type="button" class="mk-back nosfx">◀ Kembali</button><span>Kamu bisa mengubah karakter nanti.</span><button type="button" class="mk-done nosfx" disabled>Selesai ➜</button></div>';
      document.body.appendChild(ov);
      ov.querySelectorAll('.mk-tile').forEach(t => t.onclick = () => setPick(t.dataset.k));
      ov.querySelector('.mk-back').onclick = back;
      ov.querySelector('.mk-done').onclick = () => { if (!pend) return; radios.forEach(x => { x.checked = x.value === pend; }); const r = radios.find(x => x.value === pend); if (r) r.dispatchEvent(new Event('change', { bubbles: true })); paint(); close(); };
      document.addEventListener('keydown', onKey);
      setPick(before);
    };
    card.querySelector('.mk-cbtn').onclick = open; card.querySelector('.mk-cth').onclick = open;
    root.__mkClose = close;
  }

  function wrapProfile(name, who, fid) {
    const orig = PP.screens[name]; if (typeof orig !== 'function') return;
    PP.screens[name] = function () {
      const sc = orig.apply(this, arguments), om = sc.mount;
      const ou = sc.unmount; sc.unmount = function () { document.querySelectorAll('.mk-pick').forEach(n => n.remove()); return ou ? ou.apply(this, arguments) : undefined; };
      sc.mount = function (root) {
        const r = om ? om.apply(this, arguments) : undefined;
        try {
          const panel = root.querySelector('.reg'), form = root.querySelector('#' + fid); if (!panel || !form || form.dataset.mk) return r;
          form.dataset.mk = 1; panel.classList.add('mk-board'); const h2 = panel.querySelector('.h-title'); if (h2) h2.classList.add('mk-title');
          const guide = panel.querySelector('.guide'); if (guide) guide.classList.add('mk-hide');
          const grid = form.querySelector('.pf-grid'), av = form.querySelector('fieldset.avs');
          const rmLbl = [...form.children].filter(e => e.matches('label.fld')).pop(), note = form.querySelector('p.small');
          const err = form.querySelector('.err'), row = form.querySelector('.row');
          
          const wrap = document.createElement('div'); wrap.className = 'mk-form';
          wrap.appendChild(pan('id', who === 'guru' ? 'Data Guru' : 'Data Diri', [grid]));
          if (rmLbl) wrap.appendChild(pan('rm', 'Ruang Kelas', [rmLbl, note]));
          form.insertBefore(wrap, form.firstChild);   /* pilihan karakter dibiarkan seperti semula */
          if (av && !form.querySelector('.cp-card')) buildPicker(form, av, who, root);   /* bila charpick.js sudah memasang kartu karakter, jangan dobel */
          if (err) { err.classList.add('mk-err'); form.appendChild(err); } if (row) form.appendChild(row);
          panel.insertBefore(pantunBox(who, root), form);
        } catch (e) { }
        return r;
      };
      return sc;
    };
  }
  wrapProfile('profil-guru', 'guru', 'pfGForm');
  wrapProfile('profil', 'siswa', 'pfForm');

  /* pilihan "Masuk sebagai..." */
  const st = PP.acts && PP.acts.start;
  if (st) PP.acts.start = function () {
    const r = st.apply(this, arguments);
    try {
      const lp = document.querySelector('.login-pilih'); if (!lp || lp.dataset.mk) return r; lp.dataset.mk = 1;
      lp.classList.add('mk-lp'); const h = lp.querySelector('.h-title'); if (h) { h.textContent = 'Masuk sebagai…'; h.classList.add('mk-lpt'); }
      const g = lp.querySelector('#lpGuru'), s = lp.querySelector('#lpSiswa');
      if (g) { const sm = g.querySelector('small'); if (sm) sm.textContent = 'Kelola kelas & materi'; g.insertAdjacentHTML('beforeend', '<span class="mk-go">Masuk ▶</span>'); }
      if (s) { const sm = s.querySelector('small'); if (sm) sm.textContent = 'Belajar & berpetualang'; s.insertAdjacentHTML('beforeend', '<span class="mk-go">Masuk ▶</span>'); }
      const d = document.createElement('p'); d.className = 'mk-lpp'; d.innerHTML = '“' + PANTUN.siswa[0].slice(2).map(esc).join(' ') + '”'; lp.appendChild(d);
    } catch (e) { }
    return r;
  };
})();
