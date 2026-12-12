/* LKPD Detektif — hiasan layar presentasi: ikon vektor tiap slide + kerlip. Tidak mengubah logika; aman bila elemen tidak ada. */
(function () {
  'use strict';
  const sl = document.getElementById('sl'); if (!sl || !window.MutationObserver) return;
  const W = '#3a2012', G = '#f2a91c', Y = '#ffe98a';
  const I = {
    lup: `<svg viewBox="0 0 64 64"><circle cx="27" cy="27" r="17" fill="#cdeeff" stroke="${W}" stroke-width="4"/><path d="M18 22a11 11 0 0 1 9-7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 40l16 16" stroke="${W}" stroke-width="9" stroke-linecap="round"/><path d="M40 40l16 16" stroke="${G}" stroke-width="4" stroke-linecap="round"/></svg>`,
    cup: `<svg viewBox="0 0 64 64"><path d="M18 8h28v16a14 14 0 0 1-28 0z" fill="${Y}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/><path d="M18 14H8v6a10 10 0 0 0 10 10M46 14h10v6a10 10 0 0 1-10 10" fill="none" stroke="${W}" stroke-width="4"/><path d="M32 38v10M22 56h20M25 48h14v8H25z" fill="${G}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/><path d="M32 14l2.5 5 5.5.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.5-.8z" fill="#fff" stroke="${W}" stroke-width="1.5"/></svg>`,
    card: `<svg viewBox="0 0 64 64"><rect x="10" y="8" width="44" height="48" rx="6" fill="#fff9e9" stroke="${W}" stroke-width="4"/><path d="M18 22h28M18 32h28M18 42h16" stroke="#c9a46a" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="46" r="10" fill="${G}" stroke="${W}" stroke-width="3.5"/><path d="M41 46l3.5 3.5L51 42" stroke="${W}" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`,
    med: `<svg viewBox="0 0 64 64"><path d="M20 4l12 22 12-22" fill="#d9483a" stroke="${W}" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="40" r="17" fill="${Y}" stroke="${W}" stroke-width="4"/><path d="M32 29l3.4 7 7.6 1-5.5 5.3 1.4 7.6-6.9-3.7-6.9 3.7 1.4-7.6L21 37l7.6-1z" fill="${G}" stroke="${W}" stroke-width="2.2" stroke-linejoin="round"/></svg>`
  };
  let busy = false;
  const pick = el => el.querySelector('.tri') ? 'lup' : el.querySelector('.wrapr') ? 'cup' : el.querySelector('.qrow') ? 'card' : el.querySelector('.big') ? 'med' : '';
  function deco() {
    if (busy) return; busy = true;
    try {
      sl.querySelectorAll('.dp-spark,.dp-ico').forEach(e => e.remove());
      const k = pick(sl);
      if (k && !sl.querySelector('.tri') ) { const d = document.createElement('div'); d.className = 'dp-ico'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = I[k]; sl.insertBefore(d, sl.firstChild); }
      else if (k === 'lup') { const d = document.createElement('div'); d.className = 'dp-ico'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = I.lup; sl.insertBefore(d, sl.firstChild); }
      for (let i = 0; i < 7; i++) { const s = document.createElement('i'); s.className = 'dp-spark'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'left:' + (6 + Math.random() * 88) + '%;top:' + (6 + Math.random() * 88) + '%;animation-delay:' + (Math.random() * 2).toFixed(2) + 's;transform:scale(' + (0.6 + Math.random() * .8).toFixed(2) + ')'; sl.appendChild(s); }
    } catch (e) { }
    busy = false;
  }
  new MutationObserver(m => { if (busy) return; if (m.some(x => Array.from(x.addedNodes).some(n => n.nodeType === 1 && !/dp-(ico|spark)/.test(n.className)))) deco(); }).observe(sl, { childList: true });
})();
