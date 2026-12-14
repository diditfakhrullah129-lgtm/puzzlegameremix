/* Ikon "Jelajah Dunia": bola dunia + benua + pin lokasi + kompas kecil. Gaya sama dengan icons_pro.js (garis tepi tebal, warna cerah). */
(function () {
  if (!window.PP) return; PP.ICONS = PP.ICONS || {};
  const K = '#10181c', S = `stroke="${K}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`, T = `stroke="${K}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  PP.ICONS.jelajah_dunia = `<svg class="mic mic-jelajah" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <ellipse cx="32" cy="58" rx="16" ry="3.2" fill="#000" opacity=".22"/>
    <circle cx="31" cy="31" r="24" fill="#3fa9f5" ${S}/>
    <clipPath id="jdG"><circle cx="31" cy="31" r="22.4"/></clipPath>
    <g clip-path="url(#jdG)">
      <path d="M12 20c5-6 12-6 15-3 2 3-1 6-4 7-3 1-3 5-6 6-4 1-8-3-9-6z" fill="#58c95f" ${T}/>
      <path d="M33 38c4-2 9-1 11 2 2 4-1 10-6 12-4-1-7-6-5-10z" fill="#58c95f" ${T}/>
      <path d="M36 13c4-3 10-2 13 2-2 4-6 6-10 5-3-1-5-4-3-7z" fill="#58c95f" ${T}/>
      <path d="M31 7v48M7 31h48" stroke="#fff" stroke-width="1.6" opacity=".35" fill="none"/>
      <ellipse cx="31" cy="31" rx="11" ry="23" fill="none" stroke="#fff" stroke-width="1.6" opacity=".35"/>
      <path d="M16 15c4-6 10-8 16-8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>
    </g>
    <path d="M48 8c-5 0-8 4-8 8 0 6 8 14 8 14s8-8 8-14c0-4-3-8-8-8z" fill="#ef4b55" ${S}/><circle cx="48" cy="16" r="3.2" fill="#fff3d6" ${T}/>
    <g transform="translate(14 49)"><circle r="8.5" fill="#ffd34d" ${S}/><path d="M0-5l2.6 5.4L0 5-2.6-.4z" fill="#ef4b55" ${T}/><circle r="1.2" fill="${K}"/></g>
  </svg>`;
})();
