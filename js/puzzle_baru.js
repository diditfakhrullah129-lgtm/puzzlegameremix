/* Eksplorasi Edukasi: tab berubin + potongan puzzle 3D + animasi WOW. Hanya menambah tampilan, logika puzzle tidak diubah. */
(function () {
  'use strict';
  if (!window.PP) return;
  const NS = 'http://www.w3.org/2000/svg';
  const TAB = { geser: ['📐', 'Geser Sisi', 'Eksplor'], persegi: ['🟦', 'Bukti Persegi', 'Puzzle'], bukti: ['🧩', 'Puzzle Bukti', 'Puzzle'], cari: ['🔍', 'Cari Hipotenusa', 'Game'], latihan: ['📝', 'Latihan', 'Soal buku'], jalur: ['🗺️', 'Jalur Belajar', '6 pos'] };
  const NUM = { geser: 1, persegi: 2, bukti: 3, cari: 4, latihan: 5, jalur: 6 };
  const DEPTH = .2;

  /* gradien kilap dipakai semua potongan (dibuat sekali) */
  function defs() {
    if (document.getElementById('pbDefs')) return;
    const s = document.createElementNS(NS, 'svg'); s.id = 'pbDefs'; s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.style.cssText = 'position:absolute;width:0;height:0';
    const g = (id, a, b, c) => `<linearGradient id="pbG-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    s.innerHTML = '<defs>' + g('tri', '#fff0a8', '#ffd04a', '#f0a020') + g('a', '#bfe0ff', '#6fb7ff', '#3a86e0') + g('b', '#c9f5a8', '#86d96e', '#44b45e') + g('c', '#ffd0c4', '#ff9a86', '#f0604a') + '</defs>';
    document.body.appendChild(s);
  }

  /* tab -> ubin berikon */
  function tabs() {
    document.querySelectorAll('.x3-edu-host .exh-tabs .tab[data-t]').forEach(b => {
      if (b.dataset.pb) return; const t = TAB[b.dataset.t]; if (!t) return;
      b.dataset.pb = '1'; b.title = b.textContent.trim(); b.setAttribute('aria-label', b.title);
      b.innerHTML = `<i class="pb-ic" aria-hidden="true">${t[0]}</i><span class="pb-tx"><span>${NUM[b.dataset.t]}. ${t[1]}</span><small>${t[2]}</small></span>`;
    });
  }

  /* tebalkan potongan: poligon sisi di belakang, selalu menghadap ke bawah layar */
  function thick(svg) {
    svg.querySelectorAll('.pz-piece').forEach(g => {
      let side = g.querySelector('.pz-side');
      if (!side) { const m = g.querySelector('polygon'); if (!m) return; side = m.cloneNode(); side.setAttribute('class', 'pz-side'); g.insertBefore(side, m); }
      const tr = g.getAttribute('transform') || '', r = /rotate\(\s*(-?[\d.]+)/.exec(tr), a = r ? -parseFloat(r[1]) * Math.PI / 180 : 0;
      const dx = -Math.sin(a) * DEPTH, dy = Math.cos(a) * DEPTH, v = dx.toFixed(3) + ' ' + dy.toFixed(3);
      if (side.__v !== v) { side.setAttribute('transform', 'translate(' + v + ')'); side.__v = v; }
    });
  }
  const watched = new WeakSet();
  function watch(svg) {
    if (watched.has(svg)) return; watched.add(svg); thick(svg);
    new MutationObserver(() => thick(svg)).observe(svg, { childList: true, subtree: true, attributes: true, attributeFilter: ['transform'] });
  }

  /* WOW saat puzzle selesai */
  function wow() {
    if (document.querySelector('.pb-wow')) return;
    const w = document.createElement('div'); w.className = 'pb-wow'; w.setAttribute('role', 'status');
    w.innerHTML = '<div class="pb-card"><b>WOW, KEREN!</b><span>🎉 Puzzle selesai, buktinya lengkap!</span></div>';
    const cols = ['#ff4d6d', '#ffd34d', '#4dd0ff', '#7be06a', '#b07bff', '#ff9a3c'];
    for (let i = 0; i < 46; i++) { const c = document.createElement('i'); c.className = 'pb-conf'; const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 300; c.style.cssText = `background:${cols[i % cols.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 80}px;--rt:${(Math.random() * 900 - 450) | 0}deg;animation-delay:${(Math.random() * .25).toFixed(2)}s`; w.appendChild(c); }
    document.body.appendChild(w); setTimeout(() => w.remove(), 2700);
    document.querySelectorAll('.pz-svg').forEach(s => { s.classList.add('pb-win'); setTimeout(() => s.classList.remove('pb-win'), 3200); });
  }
  const lastOk = new WeakMap();
  function stat() {
    document.querySelectorAll('.pz-stat').forEach(s => { const ok = s.classList.contains('ok'), was = lastOk.get(s); if (was === undefined) { lastOk.set(s, ok); return; } if (ok && !was) wow(); lastOk.set(s, ok); });
  }

  function tick() { defs(); tabs(); document.querySelectorAll('.pz-svg').forEach(watch); stat(); }
  let q = 0; const sched = () => { if (q) return; q = setTimeout(() => { q = 0; tick(); }, 60); };
  new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  tick();
})();
