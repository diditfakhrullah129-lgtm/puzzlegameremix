/* Ikon menu berdenyut saat disebut tutor. Pakai: PPDenyutSiswa(elemenVideo) */
(function () {
  const C = [[6.56, 10.44, "absen"], [10.44, 14.93, "peta"], [14.93, 19.63, "materi_hub"], [19.63, 22.99, "video"], [22.99, 27.14, "eksplorasi"], [27.14, 30.15, "games"], [30.15, 34.36, "kuis"], [34.36, 37.85, "refleksi"], [37.85, 41.33, "nilai"], [41.33, 46.15, "integrasi"], [46.15, 50.63, "offline"], [50.63, 54.73, "lomba"], [54.73, 57.83, "presentasi"], [57.83, 61.1, "pengaturan"], [61.1, 68.47, "stasiun"], [68.47, 74.11, "stasiun_hub"], [74.11, 79.0, "stasiun_hub"], [79.0, 84.09, "stasiun_hub"], [84.09, 86.98, "stasiun"]];
  const s = document.createElement('style');
  s.textContent = '.pp-denyut{animation:ppDenyut .7s ease-in-out infinite;box-shadow:0 0 0 4px #ffd54a}@keyframes ppDenyut{50%{transform:scale(1.08)}}';
  document.head.appendChild(s);
  window.PPDenyutSiswa = function (v) {
    let last; const set = r => { if (r && r !== last) { const el = document.querySelector('.menu-card[data-go="' + r + '"]'); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } last = r; document.querySelectorAll('.menu-card[data-go]').forEach(c => c.classList.toggle('pp-denyut', c.dataset.go === r)); };
    v.addEventListener('timeupdate', () => { const h = C.find(c => v.currentTime >= c[0] && v.currentTime < c[1]); set(h && h[2]); });
    ['pause', 'ended', 'emptied'].forEach(e => v.addEventListener(e, () => set()));
  };
})();
