/* Planning Pembelajaran: sisipkan tab bagian A-D (satu bagian per tampilan).
   draw() planning.js merender ulang isi, jadi tab dipasang ulang otomatis. */
(function () {
  'use strict';
  if (window.__plBaru) return; window.__plBaru = true;
  const NAMA = { A: 'Pendahuluan', B: 'Inti', C: 'Penutup', D: 'Penilaian' };
  let cur = 'A';
  function fix() {
    const box = document.getElementById('plRoot'); if (!box) return;
    const secs = box.querySelector('.pl-secs'); if (!secs) return;
    const info = {};
    ['A', 'B', 'C', 'D'].forEach(k => {
      const sh = box.querySelector('.pl-sh[data-tog="' + k + '"]');
      const m = sh && /(\d+)\s*\/\s*(\d+)/.exec(sh.textContent); info[k] = m ? [+m[1], +m[2]] : [0, 0];
    });
    const sig = JSON.stringify(info) + cur;
    let bar = box.querySelector('.plx-tabs');
    if (bar && bar.dataset.sig === sig && box.dataset.plx === cur) return;
    box.dataset.plx = cur;
    if (!bar) { bar = document.createElement('div'); bar.className = 'plx-tabs'; bar.setAttribute('role', 'tablist'); secs.parentNode.insertBefore(bar, secs); }
    bar.dataset.sig = sig;
    bar.innerHTML = ['A', 'B', 'C', 'D'].map(k => '<button type="button" role="tab" class="plx-tab' + (k === cur ? ' on' : '') + (info[k][1] && info[k][0] === info[k][1] ? ' full' : '') + '" data-plx="' + k + '" aria-selected="' + (k === cur) + '"><b>' + k + '</b><span>' + NAMA[k] + '</span><em>' + info[k][0] + '/' + info[k][1] + '</em></button>').join('');
    secs.scrollTop = 0;
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.plx-tab'); if (!t) return;
    cur = t.dataset.plx; fix();
  });
  const mo = new MutationObserver(() => { if (document.getElementById('plRoot')) fix(); });
  mo.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  setInterval(fix, 700);
})();
