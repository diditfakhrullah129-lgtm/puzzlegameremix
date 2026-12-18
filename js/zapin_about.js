/* =========================================================
   ZAPIN — Tentang, nilai jual & pantun pembuka
   1) Layar "Tentang ZAPIN" (tombol di layar pembuka + tautan di Panduan)
   2) Kalimat nilai jual (di Tentang & Panduan)
   3) Pantun pembuka — tampil SEKALI saat aplikasi pertama dibuka
   Mengubah teks? Cari bagian "ISI TEKS" di bawah. Dimuat setelah icons_pro.js.
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP) return;

  /* ---------------- ISI TEKS (boleh diubah) ---------------- */
  const NILAI_JUAL = 'Belajar Pythagoras mandiri lewat stasiun rotasi, bertema budaya Riau.';
  const PANTUN = [
    'Lancang Kuning belayar tenang,',
    'Layarnya songket bersulam emas.',
    'Rajin belajar hati pun senang,',
    'Ilmu Pythagoras bekal yang cerdas.'
  ];
  const KEPANJANGAN = [
    ['Z', 'Zona Belajar Mandiri', 'Siswa belajar sendiri, sesuai langkah dan kecepatannya.'],
    ['A', 'Aplikasi Digital', 'Dipakai lewat HP, tablet, atau komputer — ada mode offline.'],
    ['P', 'Pythagoras', 'Materi inti: sisi miring, tripel Pythagoras, dan soal cerita.'],
    ['I', 'Interaktif', 'Kuis, game, dan tantangan dengan umpan balik langsung.'],
    ['N', 'Navigasi Stasiun Rotasi', 'Siswa berpindah dari stasiun ke stasiun, seperti model Station Rotation.']
  ];
  const BUDAYA = [
    ['⛵', 'Lancang Kuning', 'Perahu legenda dalam cerita rakyat dan lagu daerah Riau. Di logo, Lancang Kuning membawa layar belajar; lampunya melambangkan cahaya ilmu.'],
    ['🧵', 'Songket', 'Kain tenun Melayu yang disulam benang emas atau perak. Di logo, layar bercorak songket dan berbentuk segitiga siku-siku 3-4-5.'],
    ['🔺', 'Pucuk Rebung', 'Motif segitiga pada tepi kain Melayu, lazim dimaknai sebagai lambang pertumbuhan dan harapan. Tampil di tepi layar logo dan pita loading.'],
    ['💃', 'Zapin', 'Tari tradisional Melayu yang diiringi gambus dan marwas, dikenal luas di Riau. Nama ZAPIN dipilih agar belajar terasa berirama dan bersemangat.']
  ];
  const WARNA = 'Kuning emas (kebesaran), merah marun (keberanian), dan hijau toska (kesuburan) — warna yang lazim dipakai dalam budaya Melayu.';
  const KREDIT = 'Dibuat oleh Didit Fakhrullah';
  /* --------------------------------------------------------- */

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 1. Layar Tentang (modal) ---------- */
  function tentangHTML() {
    return `<div class="zp-about">
      <img class="zp-ab-logo" src="assets/img/logo.png" alt="ZAPIN">
      <p class="zp-ab-tag">${esc(NILAI_JUAL)}</p>
      <h3 class="zp-ab-h">Arti nama ZAPIN</h3>
      <ul class="zp-ab-kp">${KEPANJANGAN.map(k => `<li><span class="zp-ab-l">${k[0]}</span><div><b>${esc(k[1])}</b><p>${esc(k[2])}</p></div></li>`).join('')}</ul>
      <h3 class="zp-ab-h">Unsur budaya Riau</h3>
      <ul class="zp-ab-bd">${BUDAYA.map(b => `<li><span class="zp-ab-e">${b[0]}</span><div><b>${esc(b[1])}</b><p>${esc(b[2])}</p></div></li>`).join('')}</ul>
      <p class="zp-ab-warna">🎨 ${esc(WARNA)}</p>
      <p class="zp-ab-kredit">${esc(KREDIT)} · ZAPIN</p>
      <div class="row end"><button class="btn green" data-act="zapin-lembar">📄 Lembar Identitas</button><button class="btn gold" data-close>Tutup</button></div>
    </div>`;
  }
  PP.acts = PP.acts || {};
  PP.acts['zapin-lembar'] = () => { try { PP.ui.close(); } catch (e) { } if (PP.zapinIdentitas) PP.zapinIdentitas(); };
  PP.acts['show-tentang'] = () => { PP.ui.modal(tentangHTML(), { cls: 'zp-about-card' }); setTimeout(() => { const c = document.querySelector('.zp-about-card'); if (c) c.scrollTop = 0; }, 0); };

  /* tombol "Tentang" di layar pembuka (sesudah tombol Suara) */
  try {
    const base = PP.screens.splash;
    PP.screens.splash = function () {
      const r = base.apply(this, arguments);
      if (r && typeof r.html === 'string' && r.html.indexOf('show-tentang') < 0) {
        const ic = '<span class="zi"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12.500" fill="#ffd23f" stroke="#10181c" stroke-width="2.200"/><path d="M16 14.500V23" stroke="#10181c" stroke-width="3.400" stroke-linecap="round"/><circle cx="16" cy="9.800" r="2.200" fill="#10181c"/></svg></span>';
        r.html = r.html.replace(/(<button[^>]*data-act="audio-toggle"[\s\S]*?<\/button>)/, '$1<button class="btn zp-about" data-act="show-tentang">' + ic + '<span class="zt">Tentang</span></button>');
      }
      return r;
    };
  } catch (e) { }

  /* ---------- 2. Nilai jual & tautan Tentang di modal Panduan ---------- */
  function decoratePanduan(root) {
    const pm = root.querySelector && root.querySelector('.panduan-modal');
    if (!pm || pm.querySelector('.zp-nilai')) return;
    const h = pm.querySelector('h2'); if (!h) return;
    const box = document.createElement('div'); box.className = 'zp-nilai';
    box.innerHTML = '<p>' + esc(NILAI_JUAL) + '</p><button type="button" class="btn gold" data-act="show-tentang">ℹ️ Tentang ZAPIN</button>';
    h.insertAdjacentElement('afterend', box);
  }

  /* ---------- 3. Pantun pembuka (sekali saja) ---------- */
  const KEY = 'zapin_pantun_v1';
  let seen = false;                            // pantun tampil setiap aplikasi dibuka / kembali ke layar awal
  window.ZP_HOLD = true;            // tahan video tutor pembuka sampai pantun selesai
  const release = () => { window.ZP_HOLD = false; try { window.PPTutor && PPTutor.replay && PPTutor.replay('splash'); } catch (e) { } };

  function showPantun() {
    if (document.getElementById('zpPantun')) return;
    const el = document.createElement('div'); el.id = 'zpPantun'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pantun pembuka');
    el.innerHTML = `<div class="zp-pt-card"><div class="zp-pt-top">Pantun Pembuka</div>
      <div class="zp-pt-lines">${PANTUN.map((l, i) => `<p style="--d:${0.5 + i * 0.9}s">${esc(l)}</p>`).join('')}</div>
      <button class="btn xl gold zp-pt-go" type="button" style="--d:${0.5 + PANTUN.length * 0.9 + 0.2}s">▶ Mulai Belajar</button></div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const go = el.querySelector('.zp-pt-go');
    go.addEventListener('click', () => { el.classList.remove('on'); setTimeout(() => el.remove(), 350); release(); });
    setTimeout(() => go.focus && go.focus(), 600);
  }

  function ready() {
    return document.body.dataset.screen === 'splash' && !document.getElementById('ppLoad') && !document.querySelector('#modal:not([hidden])');
  }
  function init() {
    // modal Panduan
    const m = document.getElementById('modal');
    if (m) new MutationObserver(() => decoratePanduan(m)).observe(m, { childList: true });
    let armed = false;
    function arm() {
      if (armed) return; armed = true; window.ZP_HOLD = true; let tries = 0;
      const iv = setInterval(() => {
        tries++;
        if (ready()) { clearInterval(iv); armed = false; showPantun(); }
        else if (tries > 300) { clearInterval(iv); armed = false; release(); }      // 90 dtk: jangan menahan tutor selamanya
      }, 300);
    }
    arm();
    /* keluar (logout) lalu kembali ke layar awal: pantun muncul lagi */
    let prev = document.body.dataset.screen || '';
    setInterval(() => { const cur = document.body.dataset.screen || ''; if (prev && cur === 'splash' && !/^(splash|capaian|petunjuk|profil|profil-guru|masuk)$/.test(prev)) arm(); if (cur) prev = cur; }, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
