/* PILIHAN TEMA — Pengaturan → "Tema Tampilan": Percantik (bawaan) atau Desa Pixel.
   Hanya memasang atribut html[data-tema]; tema desa ada di css/tema_layar.css. Tidak mengubah kode lain. */
(function () {
  'use strict';
  const KEY = 'pp_tema_v1', T = [
    { id: 'percantik', n: 'Percantik', d: 'Latar bergambar berwarna per fitur', c: 'linear-gradient(135deg,#8a55d6,#3f8fe0 55%,#f2b705)' },
    { id: 'desa', n: 'Desa Pixel', d: 'Papan kayu & latar desa bergaya pixel', c: 'linear-gradient(135deg,#6cc04a,#c68240 60%,#f9e8b9)' }];
  const get = () => { try { return localStorage.getItem(KEY) === 'desa' ? 'desa' : 'percantik'; } catch (e) { return 'percantik'; } };
  const apply = t => { if (t === 'desa') document.documentElement.setAttribute('data-tema', 'desa'); else document.documentElement.removeAttribute('data-tema'); };
  const set = t => { try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); };
  apply(get());
  const st = document.createElement('style');
  st.textContent = '.tp-box{margin:10px 0 14px}.tp-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tp-opt{position:relative;text-align:left;font:inherit;padding:0 0 8px;border:3px solid #3b2314;border-radius:12px;background:#fffaf0;color:#3b2314;overflow:hidden;box-shadow:0 3px 0 rgba(59,35,20,.55);cursor:pointer}'
    + '.tp-opt i{display:block;height:46px;margin-bottom:6px}.tp-opt b,.tp-opt small{display:block;padding:0 10px}.tp-opt small{opacity:.75;font-size:.78rem}'
    + '.tp-opt.on{border-color:#2a8a22;box-shadow:0 3px 0 rgba(59,35,20,.55),0 0 0 3px #7be66a,0 0 16px rgba(110,230,90,.7)}.tp-opt.on b::after{content:" ✓";color:#2a8a22}';
  document.head.appendChild(st);
  function mount() {
    const w = document.querySelector('.pgt-wrap'); if (!w || w.querySelector('#ppTema')) return;
    const h = w.querySelector('h2'), box = document.createElement('div'); box.id = 'ppTema'; box.className = 'pgt-box tp-box';
    box.innerHTML = '<h3 class="pgt-sec">🎨 Tema Tampilan</h3><div class="tp-row">' + T.map(t => `<button type="button" class="tp-opt" data-t="${t.id}"><i style="background:${t.c}"></i><b>${t.n}</b><small>${t.d}</small></button>`).join('') + '</div>';
    const mark = () => box.querySelectorAll('.tp-opt').forEach(b => b.classList.toggle('on', b.dataset.t === get()));
    box.addEventListener('click', e => { const b = e.target.closest('.tp-opt'); if (b) { set(b.dataset.t); mark(); } });
    mark(); if (h && h.nextSibling) h.parentNode.insertBefore(box, h.nextSibling); else w.prepend(box);
  }
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true }); mount();
})();
