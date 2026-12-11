/* Absen Manual: bagi layar jadi 2 panel (Pengaturan di kiri, Daftar Siswa di kanan).
   Hanya memindah elemen yang sudah ada (id tetap), jadi semua fungsi absen tetap jalan. */
(function () {
  'use strict';
  if (window.__abBaru) return; window.__abBaru = true;
  const mk = (c, t) => { const d = document.createElement('div'); d.className = c; if (t) d.innerHTML = '<h3 class="abz-t">' + t + '</h3>'; return d; };
  function fix() {
    const body = document.querySelector('#abRoot .ab-body'); if (!body || body.dataset.abz) return;
    const bar = body.querySelector(':scope > .ab-bar'), sum = body.querySelector(':scope > #abSum'), list = body.querySelector(':scope > #abList');
    if (!bar || !sum || !list) return;
    const add = body.querySelector(':scope > #abAddBox'), note = body.querySelector(':scope > #abMode'), act = body.querySelector(':scope > .row.end');
    body.dataset.abz = '1';
    const L = mk('abz-left'), R = mk('abz-right');
    const p1 = mk('abz-pan abz-set', 'Pengaturan'); p1.appendChild(bar);
    const p2 = mk('abz-pan abz-sum', 'Ringkasan'); p2.appendChild(sum);
    const p3 = mk('abz-pan abz-add', 'Tambah Siswa'); if (add) p3.appendChild(add);
    const p4 = mk('abz-pan abz-act', 'Simpan'); if (act) p4.appendChild(act);
    L.append(p1, p3, p4); if (note) L.appendChild(note);
    const pl = mk('abz-pan abz-lst', 'Daftar Siswa'); pl.appendChild(list);
    R.append(p2, pl);
    body.append(L, R);
    p3.hidden = false;
  }
  new MutationObserver(fix).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  setInterval(fix, 600);
})();
