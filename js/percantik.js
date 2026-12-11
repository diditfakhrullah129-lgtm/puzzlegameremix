/* PERCANTIK — pemilih kelas rapi. Daftar <select> kelas (7A…9J) diganti tombol + jendela "Pilih Kelas"
   (tab 7, 8, 9 dan kotak huruf). <select> aslinya tetap ada (disembunyikan) sehingga kode lain tidak berubah.
   Untuk membatalkan: hapus <script> ini dari index.html. */
(function () {
  'use strict';
  const isKelas = s => { const v = [...s.options].map(o => o.value).filter(Boolean); return v.length >= 10 && v.every(x => /^[789][A-J]$/.test(x)); };
  function enhance(sel) {
    if (sel.dataset.ppPick) return; sel.dataset.ppPick = '1'; sel.classList.add('pp-hide');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-pick'; b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = '<span class="pp-t"></span><i>Pilih ▾</i>'; sel.parentNode.insertBefore(b, sel.nextSibling);
    const sync = () => { const o = sel.options[sel.selectedIndex], has = !!(o && o.value); b.classList.toggle('has', has); b.querySelector('.pp-t').textContent = has ? o.textContent : '— pilih kelas —'; };
    sel.addEventListener('change', sync); sync();
    const poll = setInterval(() => { if (!sel.isConnected) clearInterval(poll); else sync(); }, 800);
    b.addEventListener('click', () => open(sel, sync));
  }
  function open(sel, sync) {
    const opts = [...sel.options].filter(o => o.value), cur = sel.value, grades = [...new Set(opts.map(o => o.value[0]))];
    let g = cur ? cur[0] : grades.includes('8') ? '8' : grades[0];
    const ov = document.createElement('div'); ov.className = 'pp-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Pilih Kelas');
    ov.innerHTML = '<div class="pp-card"><div class="pp-h"><b>Pilih Kelas</b><button type="button" class="pp-x" aria-label="Tutup">✕</button></div><div class="pp-tabs"></div><div class="pp-grid"></div><div class="pp-f"><button type="button" class="pp-clear">Kosongkan pilihan</button></div></div>';
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.removeEventListener('keydown', esc); }, esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    const draw = () => {
      ov.querySelector('.pp-tabs').innerHTML = grades.map(x => `<button type="button" class="pp-tab ${x === g ? 'on' : ''}" data-g="${x}">Kelas ${x}</button>`).join('');
      ov.querySelector('.pp-grid').innerHTML = opts.filter(o => o.value[0] === g).map(o => `<button type="button" class="pp-chip ${o.value === sel.value ? 'on' : ''}" data-v="${o.value}" title="${o.textContent.replace(/"/g, '')}">${o.value[1]}</button>`).join('');
    };
    draw();
    ov.addEventListener('click', e => {
      if (e.target === ov || e.target.closest('.pp-x')) return close();
      const t = e.target.closest('.pp-tab'); if (t) { g = t.dataset.g; return draw(); }
      const c = e.target.closest('.pp-chip'); if (c) { sel.value = c.dataset.v; sel.dispatchEvent(new Event('change', { bubbles: true })); sync(); return close(); }
      if (e.target.closest('.pp-clear')) { sel.value = ''; sel.dispatchEvent(new Event('change', { bubbles: true })); sync(); close(); }
    });
  }
  const scan = () => document.querySelectorAll('select:not([data-pp-pick])').forEach(s => { try { if (isKelas(s)) enhance(s); } catch (e) {} });
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
