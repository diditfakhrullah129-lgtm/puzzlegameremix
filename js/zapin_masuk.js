/* =====================================================
   LAYAR MASUK ZAPIN — setelah siswa/guru selesai mengisi data (nama, sekolah, kelas, karakter, kode ruangan),
   tampil loading beberapa detik dengan Lembar Identitas ZAPIN sebesar layar, baru masuk ke Menu Utama.
   Hanya menyela perpindahan layar SEKALI, tepat setelah pendaftaran pertama selesai. Tidak mengubah fitur lain.
   Atur lama tampil: DURASI (milidetik).
   ===================================================== */
(function () {
  'use strict';
  const PP = window.PP; if (!PP || typeof PP.go !== 'function') return;
  const DURASI = 6000, BISA_LEWATI = 3000;
  const PESAN = ['Menyiapkan layar songket…', 'Menyalakan lampu Lancang Kuning…', 'Menyusun segitiga siku-siku…', 'Membuka stasiun rotasi…', 'Siap berlayar!'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = `
  #zpMasuk{position:fixed;inset:0;z-index:9700;display:flex;flex-direction:column;overflow:hidden;font-family:Nunito,system-ui,sans-serif;color:#4A0A18;
    background:radial-gradient(ellipse at 28% 40%,#fffbe0 0,#ffe9a8 38%,#ffcf5e 100%);opacity:0;transition:opacity .35s ease}
  #zpMasuk.on{opacity:1}#zpMasuk.out{opacity:0}
  #zpMasuk .zm-pita{flex:none;height:clamp(18px,4vh,28px);background:url(assets/img/motif_songket_pita.svg) repeat-x left center/auto 100%;box-shadow:0 3px 0 rgba(74,10,24,.35);position:relative;z-index:2}
  #zpMasuk .zm-pita.b{box-shadow:0 -3px 0 rgba(74,10,24,.35)}
  #zpMasuk .zm-sheet{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.25fr);gap:clamp(10px,3vw,40px);align-items:center;padding:clamp(8px,2.5vh,26px) clamp(14px,4vw,56px)}
  #zpMasuk .zm-logo{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0;height:100%}
  #zpMasuk .zm-logo img{max-width:100%;max-height:calc(100% - 3.4rem);width:auto;height:auto;object-fit:contain;filter:drop-shadow(0 6px 0 rgba(74,10,24,.2)) drop-shadow(0 0 22px rgba(255,200,61,.6));animation:zmBob 3.4s ease-in-out infinite}
  @keyframes zmBob{50%{transform:translateY(-8px)}}
  #zpMasuk .zm-eq{margin-top:1vh;padding:3px 16px;border:3px solid #4A0A18;border-radius:12px;background:#fff6d8;font-weight:900;font-size:clamp(.9rem,2.6vh,1.35rem);box-shadow:0 3px 0 #4A0A18;white-space:nowrap}
  #zpMasuk .zm-txt{min-width:0;display:flex;flex-direction:column;gap:clamp(4px,1.2vh,12px);min-height:0}
  #zpMasuk .zm-hi{margin:0;font-weight:900;font-size:clamp(.85rem,2.4vh,1.2rem);color:#9B1B30}
  #zpMasuk h2{margin:0;font:900 clamp(2rem,9vh,4.4rem)/.95 Nunito,sans-serif;color:#7a0f24;letter-spacing:2px;text-shadow:0 3px 0 rgba(255,226,122,.9)}
  #zpMasuk .zm-full{margin:0;font-weight:800;color:#8a5a1a;font-size:clamp(.72rem,2.1vh,1.1rem);line-height:1.3}
  #zpMasuk .zm-full b{color:#9B1B30;font-size:1.12em}
  #zpMasuk .zm-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(5px,1.2vh,12px)}
  #zpMasuk .zm-c{padding:clamp(5px,1.2vh,11px) clamp(8px,1.4vw,14px);border:3px solid #e9c46a;border-radius:12px;background:#fffaf0;box-shadow:0 2px 0 rgba(74,10,24,.25)}
  #zpMasuk .zm-c b{display:block;font-size:clamp(.74rem,2vh,1.05rem)}
  #zpMasuk .zm-c p{margin:2px 0 0;font-size:clamp(.62rem,1.7vh,.9rem);line-height:1.25;font-weight:700;color:#5a3a1a}
  #zpMasuk .zm-pal{display:flex;gap:clamp(4px,.8vw,9px)}
  #zpMasuk .zm-sw{flex:1;border:3px solid #4A0A18;border-radius:9px;overflow:hidden;background:#fff;font-size:clamp(.5rem,1.4vh,.7rem);font-weight:800;line-height:1.15}
  #zpMasuk .zm-sw i{display:block;height:clamp(14px,3.4vh,30px)}#zpMasuk .zm-sw span{display:block;padding:2px 5px}
  #zpMasuk .zm-load{flex:none;padding:clamp(6px,1.6vh,14px) clamp(14px,4vw,56px) clamp(8px,2vh,18px);display:flex;flex-direction:column;gap:5px;align-items:center;background:linear-gradient(rgba(74,10,24,0),rgba(74,10,24,.12))}
  #zpMasuk .zm-msg{margin:0;font-weight:900;font-size:clamp(.8rem,2.3vh,1.1rem);color:#4A0A18;min-height:1.3em}
  #zpMasuk .zm-bar{position:relative;width:min(760px,100%);height:clamp(16px,3.4vh,26px);padding:3px;border-radius:15px;background:#4A0A18;border:3px solid #FFE27A;box-shadow:0 4px 0 rgba(0,0,0,.3);box-sizing:border-box}
  #zpMasuk .zm-fill{display:block;height:100%;width:0;border-radius:11px;background:linear-gradient(90deg,#E39A0A,#FFC83D,#FFF0A0,#FFC83D,#E39A0A);background-size:200% 100%;animation:zmFlow 2.4s linear infinite;box-shadow:inset 0 -4px 0 rgba(120,60,0,.3)}
  @keyframes zmFlow{to{background-position:-200% 0}}
  #zpMasuk .zm-ship{position:absolute;top:-24px;left:0;width:34px;transform:translateX(-50%);transition:left .2s linear;pointer-events:none}
  #zpMasuk .zm-ship svg{display:block;width:100%;height:auto;filter:drop-shadow(0 2px 0 rgba(0,0,0,.3))}
  #zpMasuk .zm-go{display:none;margin-top:2px;padding:8px 26px;border:4px solid #4A0A18;border-radius:16px;cursor:pointer;color:#4A0A18;font:900 clamp(.95rem,2.6vh,1.25rem) Nunito,sans-serif;background:linear-gradient(#FFF0A0,#FFC83D 55%,#E39A0A);box-shadow:0 5px 0 #4A0A18}
  #zpMasuk .zm-go.on{display:block}#zpMasuk .zm-go:active{transform:translateY(3px);box-shadow:0 2px 0 #4A0A18}
  @media (max-aspect-ratio:1/1),(max-width:700px){
    #zpMasuk .zm-sheet{grid-template-columns:1fr;grid-template-rows:minmax(0,.9fr) auto;align-content:center;gap:6px;padding:8px 14px}
    #zpMasuk .zm-logo{height:100%}#zpMasuk .zm-txt{align-items:center;text-align:center}
    #zpMasuk h2{font-size:clamp(1.6rem,6.5vh,3rem)}#zpMasuk .zm-grid{text-align:left}
    #zpMasuk .zm-c p{display:none}#zpMasuk .zm-pal{display:none}#zpMasuk .zm-full{font-size:clamp(.66rem,1.7vh,.9rem)}}
  @media (prefers-reduced-motion:reduce){#zpMasuk .zm-logo img,#zpMasuk .zm-fill{animation:none}}`;
  const SHIP = '<svg viewBox="0 0 64 46" aria-hidden="true"><path d="M30 3v26" stroke="#4A0A18" stroke-width="3" stroke-linecap="round"/><path d="M33 5l18 22H33z" fill="#9B1B30" stroke="#4A0A18" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 31h52l-7 11H14z" fill="#FFC83D" stroke="#4A0A18" stroke-width="3" stroke-linejoin="round"/></svg>';
  let aktif = false;

  function tampil(selesai) {
    aktif = true;
    if (!document.getElementById('zpMasukCss')) { const s = document.createElement('style'); s.id = 'zpMasukCss'; s.textContent = css; document.head.appendChild(s); }
    const D = PP._zidData || { MAKNA: [], WARNA: [] };
    let nama = ''; try { nama = PP.nm ? PP.nm() : (PPStore.data.name || ''); } catch (e) { }
    const el = document.createElement('div'); el.id = 'zpMasuk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Lembar identitas ZAPIN');
    el.innerHTML = `<div class="zm-pita"></div>
      <div class="zm-sheet"><div class="zm-logo"><img src="assets/img/zapin_lambang.svg" alt="Lambang ZAPIN" draggable="false" onerror="this.onerror=null;this.src='assets/img/zapin_lambang.png'"><div class="zm-eq">a² + b² = c²</div></div>
      <div class="zm-txt"><p class="zm-hi">${nama ? 'Selamat datang, ' + esc(nama) + '!' : 'Selamat datang!'}</p><h2>ZAPIN</h2>
      <p class="zm-full"><b>Z</b>ona Belajar Mandiri · <b>A</b>plikasi Digital <b>P</b>ythagoras <b>I</b>nteraktif berbasis <b>N</b>avigasi Stasiun Rotasi</p>
      <div class="zm-grid">${D.MAKNA.map(m => `<div class="zm-c"><b>${m[0]} ${esc(m[1])}</b><p>${esc(m[2])}</p></div>`).join('')}</div>
      <div class="zm-pal">${D.WARNA.map(w => `<div class="zm-sw"><i style="background:${w[0]}"></i><span>${esc(w[1])}</span></div>`).join('')}</div></div></div>
      <div class="zm-load"><p class="zm-msg" aria-live="polite"></p><div class="zm-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="zm-fill"></span><span class="zm-ship">${SHIP}</span></div>
      <button type="button" class="zm-go">▶ Mulai Petualangan</button></div><div class="zm-pita b"></div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const fill = el.querySelector('.zm-fill'), ship = el.querySelector('.zm-ship'), msg = el.querySelector('.zm-msg'), bar = el.querySelector('.zm-bar'), go = el.querySelector('.zm-go');
    const t0 = performance.now(); let fin = false, raf = 0;
    const tutup = () => { if (fin) return; fin = true; cancelAnimationFrame(raf); el.classList.add('out'); setTimeout(() => { el.remove(); aktif = false; selesai(); }, 350); };
    const tik = now => {
      const p = Math.min(1, (now - t0) / DURASI), pct = Math.round(p * 100);
      fill.style.width = pct + '%'; ship.style.left = pct + '%'; bar.setAttribute('aria-valuenow', pct);
      msg.textContent = PESAN[Math.min(PESAN.length - 1, Math.floor(p * PESAN.length))];
      if (now - t0 >= BISA_LEWATI) go.classList.add('on');
      if (p >= 1) { setTimeout(tutup, 500); return; }
      raf = requestAnimationFrame(tik);
    };
    raf = requestAnimationFrame(tik);
    go.addEventListener('click', tutup);
  }

  /* sela PP.go: hanya saat pendaftaran BARU selesai (dari layar profil siswa/guru) */
  const asli = PP.go; let reg = false; try { reg = !!PP.registered(); } catch (e) { }
  PP.go = function (route) {
    const args = arguments; let now = reg;
    try { now = !!PP.registered(); } catch (e) { }
    const dari = document.body.dataset.screen;
    const baru = !aktif && (dari === 'profil' || dari === 'profil-guru') && now && !reg && route && !/^profil/.test(route) && route !== 'splash';
    reg = now;
    if (baru) { tampil(() => asli.apply(PP, args)); return; }
    return asli.apply(PP, args);
  };
  PP.zapinMasuk = tampil;
})();
