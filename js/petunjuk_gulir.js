/* Petunjuk gulir: bila isi layar/panel masih ada di bawah (perlu digulir), muncul lencana
   "Masih ada di bawah" dengan panah bergerak. Hilang otomatis saat sudah sampai bawah.
   Berlaku untuk semua layar dan panel yang bisa digulir. Tidak mengubah isi layar. */
(function () {
  'use strict';
  if (window.__ppGulir) return; window.__ppGulir = true;
  const CSS = `
  .sh-fade{position:fixed;z-index:60;height:44px;pointer-events:none;background:linear-gradient(to bottom,rgba(58,32,18,0),rgba(58,32,18,.45));border-radius:0 0 10px 10px;transition:opacity .2s}
  .sh-badge{position:fixed;z-index:61;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:4px 14px 4px 10px;cursor:pointer;
    font:700 .85rem 'Pixelify Sans',Nunito,system-ui,sans-serif;color:#3a2012;white-space:nowrap;background:linear-gradient(#ffe36a,#f2a91c);
    border:3px solid #3a2012;border-radius:999px;box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 3px 0 #3a2012,0 0 12px 2px rgba(255,227,106,.7);
    animation:sh-pulse 1.6s ease-in-out infinite;transition:opacity .2s;-webkit-tap-highlight-color:transparent}
  .sh-badge i{font-style:normal;display:inline-block;font-size:1rem;line-height:1;animation:sh-arrow .9s ease-in-out infinite}
  .sh-badge:focus-visible{outline:3px solid #fff;outline-offset:2px}
  .sh-off{opacity:0;pointer-events:none}
  @keyframes sh-arrow{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}
  @keyframes sh-pulse{0%,100%{box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 3px 0 #3a2012,0 0 6px 1px rgba(255,227,106,.5)}50%{box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 3px 0 #3a2012,0 0 16px 5px rgba(255,227,106,.95)}}
  @media (prefers-reduced-motion:reduce){.sh-badge,.sh-badge i{animation:none}}
  @media (max-width:520px){.sh-badge{font-size:.78rem;padding:3px 10px 3px 8px}}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  const pool = [];                       // pasangan lencana + bayangan yang dipakai ulang
  const mk = i => {
    if (pool[i]) return pool[i];
    const f = document.createElement('div'); f.className = 'sh-fade sh-off';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sh-badge sh-off'; b.setAttribute('aria-label', 'Masih ada di bawah, ketuk untuk menggulir');
    b.innerHTML = '<i>▼</i><span>Masih ada di bawah</span>';
    b.addEventListener('click', () => { const t = b._t; if (!t) return; (t === document.scrollingElement ? window : t).scrollBy({ top: Math.max(120, (t === document.scrollingElement ? innerHeight : t.clientHeight) * .8), behavior: 'smooth' }); });
    document.body.append(f, b); return (pool[i] = { f, b });
  };
  const dockTop = () => { const d = document.getElementById('dock'); if (!d) return innerHeight; const r = d.getBoundingClientRect(); return (r.height > 0 && r.width > innerWidth * .5) ? Math.min(innerHeight, r.top) : innerHeight; };

  function scan() {
    const found = []; const lim = dockTop();
    const consider = (el, isDoc) => {
      let sh, ch, top, rect;
      if (isDoc) { sh = el.scrollHeight; ch = innerHeight; top = el.scrollTop; rect = { left: 0, right: innerWidth, bottom: innerHeight, top: 0, width: innerWidth, height: innerHeight }; }
      else { sh = el.scrollHeight; ch = el.clientHeight; top = el.scrollTop; rect = el.getBoundingClientRect(); }
      if (sh - ch - top <= 14) return;
      if (rect.height < 110 || rect.width < 150 || rect.bottom < 60 || rect.top > innerHeight - 40) return;
      found.push({ el, rect, area: rect.width * rect.height });
    };
    const de = document.scrollingElement;
    if (de && de.scrollHeight - innerHeight > 14 && getComputedStyle(document.body).overflowY !== 'hidden' && getComputedStyle(document.documentElement).overflowY !== 'hidden') consider(de, true);
    const root = document.getElementById('app') || document.body;
    root.querySelectorAll('*').forEach(el => {
      if (el.scrollHeight - el.clientHeight <= 14) return;
      if (/^(TEXTAREA|SELECT|INPUT|OPTION|SVG)$/i.test(el.tagName)) return;
      const oy = getComputedStyle(el).overflowY; if (oy !== 'auto' && oy !== 'scroll') return;
      if (el.closest('[hidden],.sh-badge')) return;
      consider(el, false);
    });
    /* jika tombol "Gulir ke bawah" bawaan aplikasi sedang tampil, jangan dobel */
    const sa = [...document.querySelectorAll('.sa-b,.sa-dn,[class*="scroll-assist"],[data-scroll-assist]')].some(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && /gulir/i.test(e.textContent || ''); });
    if (sa) found.length = 0;
    found.sort((a, b) => b.area - a.area);
    const shown = [];
    found.forEach(f => {
      let bl = Math.min(f.rect.bottom, lim); if (!f.el.matches || f.el !== document.scrollingElement) { const ft = f.el.querySelector('.pl-foot,[data-sh-lift]') || f.el.closest('.panel,.wrap,body').querySelector('.pl-foot,[data-sh-lift]'); if (ft) { const fr = ft.getBoundingClientRect(); if (fr.height > 0 && fr.bottom >= bl - 6 && fr.top > f.rect.top + 60) bl = Math.min(bl, fr.top - 2); } }
      const bottom = bl, cx = (Math.max(f.rect.left, 0) + Math.min(f.rect.right, innerWidth)) / 2;
      if (shown.some(s => Math.abs(s.bottom - bottom) < 36 && Math.abs(s.cx - cx) < 200)) return;
      shown.push({ el: f.el, rect: f.rect, bottom, cx });
    });
    const n = Math.max(shown.length, pool.length);
    for (let i = 0; i < n; i++) {
      const s = shown[i];
      if (!s) { if (pool[i]) { pool[i].b.classList.add('sh-off'); pool[i].f.classList.add('sh-off'); pool[i].b._t = null; } continue; }
      const p = mk(i), l = Math.max(s.rect.left, 0), w = Math.min(s.rect.right, innerWidth) - l;
      p.f.style.cssText = 'left:' + l + 'px;width:' + w + 'px;top:' + (s.bottom - 44) + 'px';
      p.b.style.left = s.cx + 'px'; p.b.style.top = (s.bottom - 40) + 'px'; p.b._t = s.el;
      p.b.classList.remove('sh-off'); p.f.classList.remove('sh-off');
    }
  }
  let raf = 0; const sched = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { scan(); } catch (e) { } }); };
  addEventListener('scroll', sched, { capture: true, passive: true });
  addEventListener('resize', sched); addEventListener('hashchange', () => setTimeout(sched, 300));
  new MutationObserver(() => setTimeout(sched, 120)).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  setInterval(sched, 900); sched();
})();
