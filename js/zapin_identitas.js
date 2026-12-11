/* =====================================================
   LEMBAR IDENTITAS ZAPIN — jendela "Tentang ZAPIN" (lambang, kepanjangan, makna, warna).
   Tombol dipasang di layar pembuka dan di Pengaturan. Hanya menambah; tidak mengubah fitur lain.
   Buka dari kode lain: PP.zapinIdentitas()
   ===================================================== */
(function () {
  'use strict';
  const PP = window.PP = window.PP || {};
  const LB = 'assets/img/zapin_lambang.svg';
  const MAKNA = [
    ['⛵', 'Kapal Lancang Kuning', 'Kapal kebanggaan Melayu Riau: perjalanan belajar mandiri. Cahaya kuning keemasan di belakangnya adalah ilmu yang menuntun arah.'],
    ['📐', 'Layar segitiga siku-siku 3-4-5', 'Layar kapal adalah segitiga Pythagoras: 3 titik, 4 titik, 5 titik di sisinya, dan tanda siku di sudutnya. 3² + 4² = 5².'],
    ['🧵', 'Tenun songket Melayu', 'Layar bermotif pucuk rebung dan benang pakan emas: identitas budaya yang menyatu dengan matematika.'],
    ['🧭', 'Cincin 5 stasiun rotasi', 'Lima simpul bertanda titik (1 sampai 5) dengan panah searah jarum jam: navigasi dari stasiun ke stasiun belajar.']
  ];
  const WARNA = [['#FFC83D', 'Kuning Lancang Kuning'], ['#FFE27A', 'Emas Cahaya'], ['#9B1B30', 'Merah Songket'], ['#4A0A18', 'Maroon Tua'], ['#0A5C52', 'Hijau Zamrud Melayu']];
  const css = `
  .zid{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(40,6,16,.72);backdrop-filter:blur(3px);animation:zidIn .25s ease}
  @keyframes zidIn{from{opacity:0}to{opacity:1}}
  .zid-box{position:relative;width:min(960px,100%);max-height:100%;overflow:auto;border:4px solid #4A0A18;border-radius:16px;box-sizing:border-box;
    background:linear-gradient(#fff6d8,#ffdc80);box-shadow:0 0 0 3px #FFE27A,0 10px 0 rgba(0,0,0,.3);font-family:Nunito,system-ui,sans-serif;color:#4A0A18}
  .zid-pita{height:22px;background:url(assets/img/motif_songket_pita.svg) repeat-x left center/auto 22px;border-bottom:3px solid #4A0A18}
  .zid-pita.b{border-bottom:0;border-top:3px solid #4A0A18}
  .zid-x{position:absolute;top:30px;right:10px;z-index:2;width:40px;height:40px;border-radius:50%;border:3px solid #4A0A18;background:linear-gradient(#ff7a5a,#d62d28);color:#fff;font:900 1.2rem/1 Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #4A0A18}
  .zid-body{display:grid;grid-template-columns:minmax(180px,300px) 1fr;gap:18px;padding:16px 20px 12px;align-items:start}
  .zid-logo{text-align:center}.zid-logo img{width:100%;max-width:280px;height:auto;filter:drop-shadow(0 5px 0 rgba(0,0,0,.2)) drop-shadow(0 0 18px rgba(255,200,61,.55));animation:zidBob 3.2s ease-in-out infinite}
  @keyframes zidBob{50%{transform:translateY(-6px)}}
  .zid-eq{display:inline-block;margin-top:8px;padding:4px 14px;border:3px solid #4A0A18;border-radius:12px;background:#fff6d8;font-weight:900;font-size:1.15rem;box-shadow:0 3px 0 #4A0A18}
  .zid-tx h2{margin:0;font:900 clamp(1.7rem,5vw,2.4rem)/1 Nunito,sans-serif;color:#7a0f24;letter-spacing:1px}
  .zid-full{margin:4px 0 12px;font-weight:800;color:#8a5a1a;font-size:clamp(.82rem,2.2vw,1rem);line-height:1.3}
  .zid-full b{color:#9B1B30;font-size:1.1em}
  .zid-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .zid-c{padding:9px 12px;border:3px solid #e9c46a;border-radius:12px;background:#fffaf0;box-shadow:0 2px 0 rgba(74,10,24,.25)}
  .zid-c b{display:block;font-size:.95rem}.zid-c p{margin:3px 0 0;font-size:.8rem;line-height:1.3;font-weight:700;color:#5a3a1a}
  .zid-pal{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
  .zid-sw{flex:1 1 90px;min-width:88px;border:3px solid #4A0A18;border-radius:10px;overflow:hidden;background:#fff;font-size:.68rem;font-weight:800;text-align:left}
  .zid-sw i{display:block;height:34px}.zid-sw span{display:block;padding:3px 6px}
  .zid-foot{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap;padding:6px 20px 14px}
  .zid-foot .btn{font-weight:900}
  .zid-tri{width:56px;height:53px;background:url(assets/img/motif_songket_siku.svg) no-repeat center/contain}
  @media(max-width:640px){.zid-body{grid-template-columns:1fr;padding:12px}.zid-logo img{max-width:170px}.zid-grid{grid-template-columns:1fr}.zid-x{top:28px}}
  @media(max-height:480px){.zid-logo img{max-width:120px}.zid-eq{display:none}}
  .zi img{width:100%;height:100%;display:block;object-fit:contain}
  #ppZapinBox .zb-row{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}#ppZapinBox img{width:72px;height:auto;flex:none}
  #ppZapinBox p{margin:2px 0 0;font-size:.85rem;font-weight:700}#ppZapinBox .btn{margin:0!important}
  @media(max-width:520px){#spZapin .zt{font-size:0}#spZapin .zt::after{content:'ZAPIN';font-size:.8rem}}
  @media(prefers-reduced-motion:reduce){.zid-logo img{animation:none}}`;
  function style() { if (document.getElementById('zidCss')) return; const s = document.createElement('style'); s.id = 'zidCss'; s.textContent = css; document.head.appendChild(s); }
  function close() { const e = document.getElementById('zid'); if (e) { e.remove(); document.removeEventListener('keydown', esc); } }
  function esc(ev) { if (ev.key === 'Escape') close(); }
  PP.zapinIdentitas = function () {
    style(); close();
    const d = document.createElement('div'); d.className = 'zid'; d.id = 'zid'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Lembar identitas ZAPIN');
    d.innerHTML = `<div class="zid-box"><div class="zid-pita"></div><button class="zid-x" aria-label="Tutup">✕</button>
      <div class="zid-body"><div class="zid-logo"><img src="${LB}" alt="Lambang ZAPIN" draggable="false" onerror="this.onerror=null;this.src='assets/img/zapin_lambang.png'"><div class="zid-eq">a² + b² = c²</div></div>
      <div class="zid-tx"><h2>ZAPIN</h2><p class="zid-full"><b>Z</b>ona Belajar Mandiri · <b>A</b>plikasi Digital <b>P</b>ythagoras <b>I</b>nteraktif berbasis <b>N</b>avigasi Stasiun Rotasi</p>
      <div class="zid-grid">${MAKNA.map(m => `<div class="zid-c"><b>${m[0]} ${m[1]}</b><p>${m[2]}</p></div>`).join('')}</div>
      <div class="zid-pal">${WARNA.map(w => `<div class="zid-sw"><i style="background:${w[0]}"></i><span>${w[1]}<br>${w[0]}</span></div>`).join('')}</div></div></div>
      <div class="zid-foot"><span class="zid-tri" aria-hidden="true"></span><span style="flex:1;font-size:.8rem;font-weight:800;min-width:160px">Motif songket pucuk rebung tersusun membentuk segitiga siku-siku. ZAPIN juga nama tarian tradisional Melayu.</span>
      <a class="btn gold" href="assets/img/lembar_identitas_zapin.png" target="_blank" rel="noopener" download="lembar_identitas_zapin.png">⬇ Unduh Lembar</a><button class="btn green" id="zidOk">Tutup</button></div><div class="zid-pita b"></div></div>`;
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.zid-x') || e.target.id === 'zidOk') close(); });
    document.addEventListener('keydown', esc); document.body.appendChild(d);
    const ok = d.querySelector('#zidOk'); if (ok) ok.focus();
  };
  /* tombol: layar pembuka + Pengaturan */
  function pasang() {
    const m = document.querySelector('.sp-mini');
    if (m && !m.querySelector('#spZapin')) {
      const b = document.createElement('button'); b.className = 'btn gold'; b.id = 'spZapin'; b.type = 'button';
      b.innerHTML = '<span class="zi"><img src="assets/img/zapin_lambang.png" alt="" draggable="false"></span><span class="zt">Tentang ZAPIN</span>';
      m.appendChild(b); b.addEventListener('click', e => { e.stopPropagation(); PP.zapinIdentitas(); });
    }
    const w = document.querySelector('.pgt-wrap');
    if (w && !w.querySelector('#ppZapinBox')) {
      style();
      const x = document.createElement('div'); x.id = 'ppZapinBox'; x.className = 'pgt-box';
      x.innerHTML = '<div class="zb-row"><img src="assets/img/zapin_lambang.png" alt="" draggable="false"><div><b>ℹ️ Tentang ZAPIN</b><p>Lambang, kepanjangan, dan makna rancangan aplikasi.</p></div><button class="btn gold sm" type="button" >Buka Lembar</button></div>';
      x.querySelector('button').addEventListener('click', PP.zapinIdentitas);
      const t = w.querySelector('#ppTema'), h = w.querySelector('h2');
      (t || h || w.firstChild).insertAdjacentElement('afterend', x);
    }
  }
  function mulai() { new MutationObserver(pasang).observe(document.body, { childList: true, subtree: true }); pasang(); }
  if (document.body) mulai(); else document.addEventListener('DOMContentLoaded', mulai);
})();
