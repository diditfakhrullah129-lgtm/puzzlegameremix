/* ZAPIN — Capaian Pembelajaran (di layar Tujuan) + Profil Pengembang (identitas resmi karya).
   Hanya menambah. Isi diambil dari Modul Ajar Teorema Pythagoras ZAPIN. Ubah teks di blok DATA. */
(function () {
  'use strict';
  const PP = window.PP; if (!PP) return;
  /* ---------------- DATA (boleh diubah) ---------------- */
  const CP = {
    fase: 'Fase D (Kelas VIII)', elemen: 'Pengukuran dan Geometri', mapel: 'Matematika',
    teks: 'Peserta didik dapat menjelaskan dan menggunakan Teorema Pythagoras untuk menyelesaikan masalah yang berkaitan dengan segitiga siku-siku, termasuk dalam konteks nyata dan bangun datar.'
  };
  const DEV = {
    nama: 'Didit Fakhrullah, S.Pd.', sekolah: 'SMPIT Ibnu Qoyyim Pekanbaru', bidang: 'Guru Matematika SMP', nuptk: '4555775676130232',
    karya: 'ZAPIN — Zona Belajar Mandiri · Aplikasi Digital Pythagoras Interaktif berbasis Navigasi Stasiun Rotasi',
    materi: 'Teorema Pythagoras · Kelas VIII / Fase D', model: 'Station Rotation (3 stasiun) · Game-Based Learning · kooperatif & tutor sebaya',
    tahun: '2026',
    orisinal: 'ZAPIN dirancang, dikembangkan, dan diujicobakan sendiri oleh pengembang di atas untuk pembelajaran Matematika di kelas. Nama pengembang tertera di setiap layar sebagai tanda identitas karya.'
  };
  /* ----------------------------------------------------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* 1) Kartu Capaian Pembelajaran di layar Tujuan Pembelajaran */
  const cpHTML = '<div class="cp-kartu" role="note"><span class="cp-ik" aria-hidden="true">🎯</span><div><div class="cp-kick">Capaian Pembelajaran · ' + esc(CP.mapel) + ' · ' + esc(CP.fase) + '</div>' +
    '<div class="cp-el">Elemen ' + esc(CP.elemen) + '</div><p>' + esc(CP.teks) + '</p></div></div>';
  try {
    const base = PP.screens.tujuan;
    if (typeof base === 'function') {
      PP.screens.tujuan = function () {
        const r = base.apply(this, arguments);
        if (r && typeof r.html === 'string' && r.html.indexOf('cp-kartu') < 0) {
          r.html = r.html.indexOf('<ol class="tb-list">') >= 0 ? r.html.replace('<ol class="tb-list">', cpHTML + '<ol class="tb-list">') : r.html;
        }
        return r;
      };
    }
  } catch (e) { }

  /* 2) Profil Pengembang */
  function tutup() { const e = document.getElementById('zdv'); if (e) { e.remove(); document.removeEventListener('keydown', esk); } }
  function esk(ev) { if (ev.key === 'Escape') tutup(); }
  PP.profilPengembang = function () {
    tutup();
    const baris = [['Nama pengembang', DEV.nama], ['NUPTK', DEV.nuptk], ['Satuan pendidikan', DEV.sekolah], ['Bidang', DEV.bidang], ['Karya', DEV.karya], ['Materi / fase', DEV.materi], ['Model pembelajaran', DEV.model], ['Tahun pembuatan', DEV.tahun], ['Alamat aplikasi', location.origin + location.pathname]];
    const d = document.createElement('div'); d.id = 'zdv'; d.className = 'zdv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Profil pengembang');
    d.innerHTML = '<div class="zdv-box"><button class="zdv-x" type="button" aria-label="Tutup">✕</button>' +
      '<div class="zdv-top"><img src="assets/img/zapin_lambang.png" alt="" draggable="false"><div><div class="zdv-k">Profil Pengembang</div><h2>' + esc(DEV.nama) + '</h2><p>' + esc(DEV.sekolah) + '</p></div></div>' +
      '<dl class="zdv-dl">' + baris.map(b => '<div><dt>' + esc(b[0]) + '</dt><dd>' + esc(b[1]) + '</dd></div>').join('') + '</dl>' +
      '<p class="zdv-ori">✅ <b>Pernyataan orisinalitas.</b> ' + esc(DEV.orisinal) + '</p>' +
      '<div class="zdv-ft"><button class="btn green" type="button" id="zdvOk">Tutup</button></div></div>';
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.zdv-x') || e.target.id === 'zdvOk') tutup(); });
    document.addEventListener('keydown', esk); document.body.appendChild(d);
    const ok = d.querySelector('#zdvOk'); if (ok) ok.focus();
  };
  PP.acts = PP.acts || {};
  PP.acts['zapin-dev'] = () => { try { PP.ui.close(); } catch (e) { } PP.profilPengembang(); };

  /* tombol "Profil Pengembang" di jendela Tentang ZAPIN, Lembar Identitas, dan Pengaturan */
  function pasang() {
    const t = document.querySelector('.zp-about .row.end');
    if (t && !t.querySelector('[data-act="zapin-dev"]')) { const b = document.createElement('button'); b.className = 'btn blue'; b.setAttribute('data-act', 'zapin-dev'); b.textContent = '👤 Profil Pengembang'; t.insertBefore(b, t.firstChild); }
    const f = document.querySelector('#zid .zid-foot');
    if (f && !f.querySelector('#zidDev')) { const b = document.createElement('button'); b.className = 'btn blue'; b.id = 'zidDev'; b.type = 'button'; b.textContent = '👤 Profil Pengembang'; b.onclick = () => { const z = document.getElementById('zid'); if (z) z.remove(); PP.profilPengembang(); }; f.insertBefore(b, f.querySelector('#zidOk')); }
    const p = document.querySelector('#ppZapinBox');
    if (p && !p.querySelector('.zdv-open')) { const b = document.createElement('button'); b.className = 'btn blue sm zdv-open'; b.type = 'button'; b.textContent = '👤 Profil Pengembang'; b.onclick = PP.profilPengembang; p.querySelector('.zb-row').appendChild(b); }
  }
  function mulai() { new MutationObserver(pasang).observe(document.body, { childList: true, subtree: true }); pasang(); }
  if (document.body) mulai(); else document.addEventListener('DOMContentLoaded', mulai);
})();
