/* Halaman Video: 3 tombol pilihan (Video Animasi bawaan, Video YouTube, Desa Pythagoras Bersuara).
   Membungkus PP.screens.video (report.js) tanpa mengubah isinya. */
(function () {
  'use strict';
  const orig = PP.screens && PP.screens.video;
  if (!orig) return;

  /* ---------- Desa Pythagoras Bersuara (dibuka di dalam aplikasi) ---------- */
  let layar = null, bingkai = null;
  const tutup = () => { if (layar) layar.remove(); layar = bingkai = null; };
  const DESA_GO = { pendahuluan: 1, tujuan: 1, absen: 1, pengaturan: 1, planning: 1, papan: 1, materi_hub: 1, peta: 1, jelajah: 1, games: 1, kuis: 1, stasiun_hub: 1, stasiun: 1, scan_ar: 1, presentasi: 1, offline: 1, nilai: 1, refleksi: 1, lomba: 1 };
  const abs = n => { try { return new URL(PP.imgSrc(n), location.href).href; } catch (e) { return ''; } };
  function kirimId() {
    if (!bingkai || !bingkai.contentWindow) return;
    try {
      const k = PPStore.data.avatar, r = (PP.AV && PP.AV[k]) || (PP.AV_GURU && PP.AV_GURU[k]) || null;
      const m = { src: 'pp', type: 'identity', nama: PPStore.data.name || '', guru: !!(PP.isTeacher && PP.isTeacher()) };
      if (r) m.av = { idle: abs(r.idle), walk: (r.walk || []).map(abs) };
      bingkai.contentWindow.postMessage(m, location.origin);
    } catch (e) { }
  }
  function bukaDesa() {
    if (layar) return;
    layar = document.createElement('div'); layar.id = 'vpcDesa';
    layar.style.cssText = 'position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:#1b1426;animation:vpcIn .35s ease-out';
    const t = document.createElement('button'); t.type = 'button'; t.textContent = '⬅ Kembali';
    t.style.cssText = 'align-self:flex-start;margin:4px 8px;border:0;border-radius:99px;padding:6px 14px;background:#ffd43b;font-weight:900;cursor:pointer;color:#3b2314';
    t.onclick = tutup;
    bingkai = document.createElement('iframe'); bingkai.title = 'Desa Pythagoras Bersuara'; bingkai.setAttribute('allow', 'fullscreen; autoplay');
    bingkai.style.cssText = 'flex:1;min-height:0;width:100%;border:0;background:#1b1426';
    bingkai.onload = () => setTimeout(kirimId, 50);
    bingkai.src = 'desa/index.html';
    layar.append(t, bingkai); document.body.appendChild(layar);
  }
  addEventListener('message', e => {
    const m = e.data;
    if (!bingkai || e.source !== bingkai.contentWindow || e.origin !== location.origin || !m || m.src !== 'dunia' && m.src !== 'desa' && !m.type) return;
    if (m.type === 'ready') return kirimId();
    if (m.type === 'keluar' || m.type === 'pilih') return tutup();
    if (m.type === 'go') {
      const r = String(m.route || '');
      if (r === 'petualangan') { if (window.PPKartu) PPKartu.buka(); else PP.ui.toast('Kartu Jawab belum siap. Muat ulang aplikasi.'); return; }
      if (r === 'menu_klasik') { tutup(); return PP.go('menu'); }
      if (DESA_GO[r] && PP.screens[r]) { tutup(); return PP.go(r); }
      try { PP.ui.toast('Fitur ini belum tersedia di sini.'); } catch (er) { }
    }
  });
  window.PPDesa = { buka: bukaDesa, tutup };

  /* ---------- tampilan pilihan ---------- */
  const CSS = `
  .vpc{height:100%;min-height:0;display:flex;flex-direction:column;gap:10px;padding:10px;box-sizing:border-box;overflow:hidden}
  .vpc-h{flex:none;text-align:center;color:#fff;text-shadow:0 2px 0 #0006}
  .vpc-h b{display:block;font-size:1.25rem;line-height:1.1}.vpc-h small{opacity:.92;font-size:.82rem}
  .vpc-g{flex:1;min-height:0;display:grid;grid-template-columns:1fr;grid-template-rows:repeat(3,1fr);gap:10px}
  @media (min-aspect-ratio:4/3){.vpc-g{grid-template-columns:repeat(3,1fr);grid-template-rows:1fr}}
  .vpc-t{position:relative;overflow:hidden;min-height:0;border:4px solid #3b2314;border-radius:22px;padding:10px 14px;color:#fff;cursor:pointer;display:flex;align-items:center;gap:14px;text-align:left;font-family:inherit;
    background:linear-gradient(150deg,var(--a),var(--b));box-shadow:0 7px 0 #3b2314,0 14px 22px #0005,inset 0 3px 0 #fff6,inset 0 -8px 16px #0003;transition:transform .15s,box-shadow .15s;animation:vpcPop .5s both;animation-delay:calc(var(--i)*.12s)}
  .vpc-t:active{transform:translateY(5px);box-shadow:0 2px 0 #3b2314,0 4px 8px #0005,inset 0 3px 0 #fff6}
  .vpc-t::before{content:"";position:absolute;left:0;right:0;top:0;height:46%;background:linear-gradient(#fff5,#fff0);pointer-events:none;border-radius:18px 18px 60% 60%/18px 18px 22px 22px}
  .vpc-t::after{content:"";position:absolute;top:0;bottom:0;width:70px;left:-110px;background:linear-gradient(100deg,transparent,#fff6,transparent);transform:skewX(-20deg);animation:vpcShine 4.2s ease-in-out infinite;animation-delay:calc(var(--i)*.7s)}
  .vpc-ic{flex:none;width:clamp(64px,22vmin,120px);height:clamp(64px,22vmin,120px);display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff9,#fff2 60%,#0002);border:3px solid #fff8;box-shadow:inset 0 -6px 10px #0003,0 4px 0 #0004;animation:vpcBob 3s ease-in-out infinite;animation-delay:calc(var(--i)*.4s)}
  .vpc-ic svg{width:70%;height:70%;filter:drop-shadow(0 3px 0 #0004)}
  .vpc-tx{position:relative;z-index:1;min-width:0;display:flex;flex-direction:column;gap:3px}
  .vpc-tx b{font-size:clamp(1rem,3.6vmin,1.5rem);line-height:1.1;text-shadow:0 2px 0 #0006}
  .vpc-tx span{font-size:clamp(.74rem,2.3vmin,1rem);line-height:1.2;opacity:.96;text-shadow:0 1px 0 #0005}
  .vpc-tg{align-self:flex-start;margin-top:2px;background:#fff;color:#3b2314;border-radius:99px;padding:2px 9px;font-size:.7rem;font-weight:900;box-shadow:0 2px 0 #0004}
  .vpc-new{position:absolute;top:8px;right:-30px;transform:rotate(38deg);background:#ffd43b;color:#3b2314;font-weight:900;font-size:.7rem;padding:2px 34px;box-shadow:0 2px 0 #0005;animation:vpcPulse 1.6s ease-in-out infinite;z-index:2}
  .vpc-bk{border:3px solid #3b2314;border-radius:99px;background:#ffd43b;color:#3b2314;font-weight:900;padding:4px 12px;cursor:pointer;box-shadow:0 3px 0 #3b2314;flex:none}
  @keyframes vpcPop{from{opacity:0;transform:translateY(24px) scale(.92)}}
  @keyframes vpcShine{0%,55%{left:-110px}100%{left:125%}}
  @keyframes vpcBob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-5px) rotate(3deg)}}
  @keyframes vpcPulse{50%{transform:rotate(38deg) scale(1.08)}}
  @keyframes vpcIn{from{opacity:0;transform:scale(.94)}}
  @media (min-aspect-ratio:4/3){.vpc-t{flex-direction:column;justify-content:center;text-align:center;padding:12px 8px}.vpc-tx{align-items:center}.vpc-tg{align-self:center}}

  @property --vpa{syntax:'<angle>';initial-value:0deg;inherits:false}
  #vpRoot.vpc-play .vwrap>.vstage{margin:14px 0;border:5px solid transparent;border-radius:16px;width:min(calc(100cqw - 28px),calc((100cqh - 90px)*16/9));max-height:calc(100cqh - 90px);
    background:linear-gradient(#0b0616,#0b0616) padding-box,conic-gradient(from var(--vpa),#ffd43b,#ff5a5a,#a64bff,#3fb0ff,#56d36e,#ffd43b) border-box;
    box-shadow:0 0 18px #ffd43b88,0 0 44px #a64bff66,0 8px 0 #0006;outline:5px dotted #ffe58a;outline-offset:5px;animation:vpcSpin 5s linear infinite,vpcBulb 1.1s steps(1) infinite}
  #vpRoot.vpc-play .vstage::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 38%,#fff3 50%,transparent 62%);transform:translateX(-120%);animation:vpcGlass 5.5s ease-in-out infinite;z-index:3}
  #vpRoot.vpc-play .vstage.ph{background:linear-gradient(#0b0616,#0b0616) padding-box,conic-gradient(from var(--vpa),#ffd43b,#ff5a5a,#a64bff,#3fb0ff,#56d36e,#ffd43b) border-box}
  @keyframes vpcSpin{to{--vpa:360deg}}
  @keyframes vpcBulb{0%{outline-color:#ffe58a}50%{outline-color:#ff8a3c}}
  @keyframes vpcGlass{0%,45%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
  @media (prefers-reduced-motion:reduce){#vpRoot.vpc-play .vwrap>.vstage,#vpRoot.vpc-play .vstage::after{animation:none!important}}
  @media (prefers-reduced-motion:reduce){.vpc-t,.vpc-t::after,.vpc-ic,.vpc-new{animation:none!important}}`;

  const SVG = {
    film: '<svg viewBox="0 0 64 64"><rect x="6" y="14" width="52" height="38" rx="6" fill="#ffd43b" stroke="#3b2314" stroke-width="3"/><rect x="6" y="14" width="52" height="9" fill="#3b2314"/><g fill="#ffd43b"><rect x="11" y="16" width="6" height="5"/><rect x="23" y="16" width="6" height="5"/><rect x="35" y="16" width="6" height="5"/><rect x="47" y="16" width="6" height="5"/></g><path d="M26 30v16l15-8z" fill="#e8451a" stroke="#3b2314" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    yt: '<svg viewBox="0 0 64 64"><rect x="4" y="14" width="56" height="36" rx="12" fill="#fff" stroke="#3b2314" stroke-width="3"/><rect x="8" y="18" width="48" height="28" rx="9" fill="#e62117"/><path d="M27 25v14l13-7z" fill="#fff"/></svg>',
    desa: '<svg viewBox="0 0 64 64"><path d="M6 56h52" stroke="#3b2314" stroke-width="3" stroke-linecap="round"/><path d="M10 30 32 12l22 18z" fill="#e8451a" stroke="#3b2314" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="30" width="36" height="26" fill="#ffe9a8" stroke="#3b2314" stroke-width="3"/><rect x="27" y="38" width="10" height="18" fill="#7a4a22" stroke="#3b2314" stroke-width="2.5"/><text x="32" y="28" font-size="9" font-weight="900" text-anchor="middle" fill="#fff" stroke="#3b2314" stroke-width=".6">a²+b²=c²</text><path d="M52 8c3 2 3 6 0 8M56 5c5 4 5 11 0 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  const TILES = [
    { k: 'v0', a: '#ff9a4a', b: '#d9380f', ic: SVG.film, t: 'Video Animasi', d: 'Petualangan Mengenal Teorema Pythagoras (video bawaan aplikasi).', g: '📴 Tanpa internet' },
    { k: 'v1', a: '#ff5a5a', b: '#a60f1e', ic: SVG.yt, t: 'Video YouTube', d: 'Penjelasan tambahan dari video YouTube yang disematkan.', g: '🌐 Butuh internet' },
    { k: 'desa', a: '#56d36e', b: '#0f7d49', ic: SVG.desa, t: 'Desa Pythagoras Bersuara', d: 'Jelajahi desa, masuki 3 rumah sisi, dan dengarkan tutor menjelaskan.', g: '🔊 Ada suara tutor', n: 1 }
  ];

  PP.screens.video = function () {
    let cur = null, host = null;
    const css = () => { if (!document.getElementById('vpcCss')) { const s = document.createElement('style'); s.id = 'vpcCss'; s.textContent = CSS; document.head.appendChild(s); } };
    const menu = () => {
      if (cur && cur.unmount) { try { cur.unmount(); } catch (e) { } } cur = null;
      host.style.display = ''; host.classList.remove('vpc-play');
      host.innerHTML = '<div class="vpc"><div class="vpc-h"><b>🎬 Pilih Video Belajar</b><small>Ketuk salah satu tombol di bawah</small></div><div class="vpc-g">' +
        TILES.map((x, i) => '<button type="button" class="vpc-t" data-vp="' + x.k + '" style="--a:' + x.a + ';--b:' + x.b + ';--i:' + i + '">' + (x.n ? '<i class="vpc-new">BARU</i>' : '') + '<span class="vpc-ic">' + x.ic + '</span><span class="vpc-tx"><b>' + x.t + '</b><span>' + x.d + '</span><em class="vpc-tg" style="font-style:normal">' + x.g + '</em></span></button>').join('') + '</div></div>';
      host.querySelectorAll('[data-vp]').forEach(b => b.onclick = () => {
        const k = b.dataset.vp;
        if (k === 'desa') return bukaDesa();
        play(+k.slice(1));
      });
    };
    const play = i => {
      cur = orig(); host.style.display = 'contents'; host.classList.add('vpc-play'); host.innerHTML = cur.html; cur.mount(host);
      const hd = host.querySelector('.vhead');
      if (hd) { const bk = document.createElement('button'); bk.type = 'button'; bk.className = 'vpc-bk'; bk.textContent = '⬅ Pilihan'; bk.onclick = menu; hd.insertBefore(bk, hd.firstChild); }
      const tabs = host.querySelector('#vTabs'); if (tabs) tabs.style.display = 'none';
      const c = host.querySelector('#vTabs .chip[data-i="' + i + '"]'); if (c) c.click();
    };
    return {
      html: '<div id="vpRoot" style="height:100%;min-height:0"></div>',
      mount(root) { css(); host = root.querySelector('#vpRoot'); menu(); },
      unmount() { if (cur && cur.unmount) { try { cur.unmount(); } catch (e) { } } cur = null; tutup(); }
    };
  };
})();
