/* =====================================================
   IKON PETA PETUALANGAN — versi vektor (SVG) baru, penuh warna.
   Menggantikan sprite lama di Peta & jendela Pos. Hanya tampilan.
   PP.nodeArt[1..6] = pos 1-6, PP.nodeArt.fin = FINISH. Bila file ini
   tidak dimuat, app.js otomatis memakai sprite lama.
   ===================================================== */
(function () {
  'use strict';
  const PP = window.PP = window.PP || {};
  const svg = (id, body, defs) => `<svg class="pk" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>${defs || ''}</defs>${body}</svg>`;
  const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const shadow = '<ellipse cx="60" cy="112" rx="46" ry="6" fill="#1b3a1f" opacity=".28"/>';
  const spark = (x, y, s, c) => `<path d="M${x} ${y - s}L${x + s * .3} ${y - s * .3}L${x + s} ${y}L${x + s * .3} ${y + s * .3}L${x} ${y + s}L${x - s * .3} ${y + s * .3}L${x - s} ${y}L${x - s * .3} ${y - s * .3}Z" fill="${c || '#fff'}"/>`;

  /* 1. Gerbang Geometri: gerbang batu + portal bercahaya + bentuk melayang */
  const gerbang = () => svg('g1', `${shadow}
    <rect x="12" y="98" width="96" height="12" rx="5" fill="#8a7fa8"/><rect x="18" y="92" width="84" height="10" rx="5" fill="#b3a8d1"/>
    <path d="M24 94V46a36 36 0 0 1 72 0v48h-14V48a22 22 0 0 0-44 0v46z" fill="url(#pk1s)"/>
    <path d="M24 94V46a36 36 0 0 1 12-27" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
    <path d="M38 94V48a22 22 0 0 1 44 0v46z" fill="url(#pk1p)"/>
    <ellipse cx="60" cy="68" rx="15" ry="22" fill="url(#pk1c)" opacity=".95"/>
    <path d="M60 50c10 4 12 14 4 20s-8 12 0 18M60 50c-10 4-12 14-4 20s8 12 0 18" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M52 17l8-9 8 9-8 9z" fill="#ffd43b" stroke="#c98a00" stroke-width="1.5"/>
    <path d="M60 8l8 9-8 3z" fill="#fff" opacity=".4"/>
    <path d="M10 32l9-16 9 16z" fill="#ff8a3d"/><rect x="92" y="18" width="16" height="16" rx="3" fill="#ff5d9e" transform="rotate(14 100 26)"/><circle cx="102" cy="52" r="7" fill="#37d0e6"/><circle cx="16" cy="56" r="6" fill="#ffd43b"/>
    ${spark(30, 36, 5)}${spark(94, 66, 4)}`,
    lg('pk1s', '#d8d0f0', '#8a7bb8') + lg('pk1p', '#4a2f8f', '#1c1450') + `<radialGradient id="pk1c"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#7df3ff"/><stop offset=".75" stop-color="#7a5cff"/><stop offset="1" stop-color="#3b1fa8"/></radialGradient>`);

  /* 2. Hutan Sisi Segitiga: pohon-pohon segitiga warna-warni */
  const tri = (cx, base, w, h, c1, c2, trunk) => `<rect x="${cx - 3}" y="${base - 4}" width="6" height="${trunk || 12}" rx="1.5" fill="#7a4a22"/>
    <path d="M${cx} ${base - h}L${cx + w / 2} ${base - h * .38}H${cx - w / 2}z" fill="${c1}"/>
    <path d="M${cx} ${base - h * .75}L${cx + w * .62} ${base}H${cx - w * .62}z" fill="${c2}"/>
    <path d="M${cx} ${base - h}L${cx - w / 2} ${base - h * .38}H${cx - w * .08}z" fill="#fff" opacity=".22"/>`;
  const hutan = () => svg('g2', `${shadow}
    <ellipse cx="60" cy="104" rx="52" ry="9" fill="#58b84a"/><ellipse cx="60" cy="102" rx="46" ry="6" fill="#7bd45f"/>
    ${tri(28, 96, 34, 62, '#1fb89a', '#0e8f7e')}${tri(92, 96, 34, 62, '#8e6bff', '#6444d6')}${tri(60, 100, 44, 82, '#4fd35a', '#25a244', 12)}
    <path d="M60 22l-5 9h10z" fill="#ffe066"/>${spark(60, 12, 6, '#fff3a0')}
    <path d="M18 64l5-9 5 9z M100 58l4-7 4 7z" fill="#ffd43b"/><circle cx="10" cy="92" r="5" fill="#ff7eb6"/><circle cx="112" cy="94" r="4.5" fill="#ff9d4d"/>`);

  /* 3. Kerajaan Persegi: istana dari kotak-kotak warna */
  const kerajaan = () => svg('g3', `${shadow}
    <rect x="8" y="64" width="30" height="40" rx="3" fill="url(#pk3a)"/><rect x="82" y="64" width="30" height="40" rx="3" fill="url(#pk3a)"/>
    <rect x="30" y="38" width="60" height="66" rx="4" fill="url(#pk3b)"/>
    <rect x="22" y="22" width="76" height="20" rx="3" fill="url(#pk3c)"/>
    <path d="M22 22h8v-7h8v7h8v-7h8v7h8v-7h8v7h8v-7h8v7h8" fill="none" stroke="#c9341e" stroke-width="0"/>
    <rect x="22" y="12" width="9" height="12" fill="#ff6b4a"/><rect x="38" y="12" width="9" height="12" fill="#ff6b4a"/><rect x="55.5" y="12" width="9" height="12" fill="#ff6b4a"/><rect x="73" y="12" width="9" height="12" fill="#ff6b4a"/><rect x="89" y="12" width="9" height="12" fill="#ff6b4a"/>
    <rect x="42" y="50" width="14" height="14" rx="2" fill="#ffe066"/><rect x="64" y="50" width="14" height="14" rx="2" fill="#ffe066"/>
    <rect x="42" y="50" width="14" height="7" rx="2" fill="#fff" opacity=".4"/><rect x="64" y="50" width="14" height="7" rx="2" fill="#fff" opacity=".4"/>
    <rect x="48" y="76" width="24" height="28" rx="3" fill="#3b2a78"/><path d="M48 80a12 12 0 0 1 24 0" fill="#5a43b5"/><rect x="58.5" y="82" width="3" height="22" fill="#2a1d58"/>
    <rect x="14" y="74" width="10" height="10" rx="2" fill="#7df3ff"/><rect x="96" y="74" width="10" height="10" rx="2" fill="#7df3ff"/><rect x="14" y="90" width="10" height="10" rx="2" fill="#ffe066"/><rect x="96" y="90" width="10" height="10" rx="2" fill="#ffe066"/>
    <rect x="59" y="-2" width="2.4" height="14" fill="#5b3b1a" transform="translate(0 4)"/><path d="M61.4 2l16 5-16 5z" fill="#ff3d6e"/>`,
    lg('pk3a', '#5ec8ff', '#2a7fe0') + lg('pk3b', '#ffb36b', '#ff6f4a') + lg('pk3c', '#ffd75e', '#ffa51f'));

  /* 4. Lembah Pythagoras: segitiga siku-siku dengan tiga persegi a² b² c² */
  const lembah = () => svg('g4', `${shadow}
    <path d="M6 104Q40 94 60 100T114 104V112H6z" fill="#5cbf4d" opacity=".9"/>
    <rect x="36" y="70" width="40" height="40" fill="url(#pk4b)" rx="2"/>
    <rect x="6" y="40" width="30" height="30" fill="url(#pk4a)" rx="2"/>
    <path d="M76 70L36 40L66 0L106 30z" fill="url(#pk4c)"/>
    <path d="M36 70L76 70L36 40z" fill="url(#pk4t)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
    <path d="M36 62h8v8" fill="none" stroke="#fff" stroke-width="2"/>
    <g font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="13" fill="#fff" text-anchor="middle" stroke="#00000033" stroke-width=".6">
      <text x="56" y="95">b²</text><text x="21" y="60">a²</text><text x="86" y="23" transform="rotate(-37 86 23)">c²</text></g>
    ${spark(100, 8, 6, '#fff3a0')}${spark(14, 22, 4)}`,
    lg('pk4a', '#ff8fc4', '#e0408f') + lg('pk4b', '#6fd0ff', '#2c7be0') + lg('pk4c', '#ffbf54', '#ff7a1c') + lg('pk4t', '#a07bff', '#5a3bd6'));

  /* 5. Jembatan Tantangan: jembatan lengkung di atas sungai */
  const jembatan = () => svg('g5', `<ellipse cx="60" cy="108" rx="54" ry="9" fill="url(#pk5w)"/>
    <path d="M6 106q12-5 24 0t24 0t24 0t24 0t12 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="2" y="58" width="22" height="46" rx="4" fill="#5cbf4d"/><rect x="96" y="58" width="22" height="46" rx="4" fill="#5cbf4d"/>
    <path d="M10 62h100v14q-50-30-100 0z" fill="url(#pk5d)"/>
    <path d="M10 76q50-32 100 0v8q-50-30-100 0z" fill="#ffd9a1"/>
    <path d="M18 84q42-30 84 0v22H86V92q-26-20-52 0v14H18z" fill="url(#pk5s)"/>
    <path d="M34 92q26-20 52 0v14H34z" fill="url(#pk5w)" opacity=".85"/>
    <g stroke="#7a4a22" stroke-width="3" stroke-linecap="round"><path d="M18 62v-16M42 56v-14M60 53v-14M78 56v-14M102 62v-16"/></g>
    <path d="M18 46Q60 30 102 46" fill="none" stroke="#ff5d9e" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="18" cy="44" r="4" fill="#ffd43b"/><circle cx="102" cy="44" r="4" fill="#ffd43b"/><circle cx="60" cy="38" r="4" fill="#ffd43b"/>
    <g stroke="#a86a2c" stroke-width="1.6"><path d="M30 64v10M44 62v10M58 61v10M72 62v10M86 64v10"/></g>
    ${spark(100, 24, 5)}`,
    lg('pk5w', '#6fe0ff', '#2c9be0') + lg('pk5d', '#d8893f', '#a45b1f') + lg('pk5s', '#c9c3dc', '#8d85b0'));

  /* 6. Istana Matematika: istana megah menara biru-ungu, kubah emas */
  const istana = () => svg('g6', `${shadow}
    <rect x="8" y="70" width="104" height="36" rx="4" fill="url(#pk6w)"/>
    <rect x="44" y="40" width="32" height="66" rx="3" fill="url(#pk6w)"/>
    <rect x="8" y="48" width="22" height="58" rx="3" fill="url(#pk6w)"/><rect x="90" y="48" width="22" height="58" rx="3" fill="url(#pk6w)"/>
    <path d="M4 50L19 12L34 50z" fill="url(#pk6r)"/><path d="M86 50L101 12L116 50z" fill="url(#pk6r)"/>
    <path d="M40 42Q60-2 80 42z" fill="url(#pk6g)"/><path d="M60 4v-0" stroke="#7a4a22" stroke-width="2"/>
    <rect x="59" y="-4" width="2" height="14" fill="#7a4a22" transform="translate(0 4)"/><path d="M61 2l14 4-14 4z" fill="#ff3d6e"/>
    <rect x="18.2" y="2" width="1.8" height="11" fill="#7a4a22"/><path d="M20 3l9 3-9 3z" fill="#ffd43b"/><rect x="100.2" y="2" width="1.8" height="11" fill="#7a4a22"/><path d="M102 3l9 3-9 3z" fill="#ffd43b"/>
    <rect x="14" y="58" width="10" height="16" rx="5" fill="#ffe066"/><rect x="96" y="58" width="10" height="16" rx="5" fill="#ffe066"/>
    <rect x="54" y="50" width="12" height="16" rx="6" fill="#ffe066"/>
    <path d="M48 106V88a12 12 0 0 1 24 0v18z" fill="#3b2a78"/><path d="M52 106V89a8 8 0 0 1 16 0v17z" fill="#ffc83d" opacity=".9"/>
    <g fill="#fff" opacity=".35"><rect x="10" y="50" width="4" height="54" rx="2"/><rect x="46" y="42" width="4" height="62" rx="2"/></g>
    ${spark(8, 30, 5, '#fff3a0')}${spark(112, 34, 4, '#fff3a0')}`,
    lg('pk6w', '#e8e2ff', '#a79bd8') + lg('pk6r', '#5aa0ff', '#3a3fc0') + lg('pk6g', '#ffe27a', '#f0a000'));

  /* FINISH: gerbang bendera kotak-kotak + piala */
  const finish = () => svg('gf', `${shadow}
    <rect x="12" y="30" width="8" height="78" rx="3" fill="url(#pkfp)"/><rect x="100" y="30" width="8" height="78" rx="3" fill="url(#pkfp)"/>
    <circle cx="16" cy="28" r="6" fill="#ffd43b"/><circle cx="104" cy="28" r="6" fill="#ffd43b"/>
    <rect x="12" y="34" width="96" height="24" rx="5" fill="url(#pkfc)" stroke="#2b2b3a" stroke-width="3"/>
    <text x="60" y="52" text-anchor="middle" font-family="'Pixelify Sans',Nunito,Arial,sans-serif" font-weight="900" font-size="17" fill="#fff" stroke="#2b2b3a" stroke-width="3" paint-order="stroke" letter-spacing="1.5">FINISH</text>
    <path d="M42 108h36l-3-10H45z" fill="#c98a00"/><rect x="50" y="86" width="20" height="14" fill="#f0a000"/>
    <path d="M40 66h40v8q0 18-20 20q-20-2-20-20z" fill="url(#pkfg)"/><path d="M40 70q-10 0-10 8t12 10M80 70q10 0 10 8t-12 10" fill="none" stroke="#f0a000" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M60 71l3.4 7 7.6 1-5.5 5.3 1.3 7.6-6.8-3.7-6.8 3.7 1.3-7.6L49 79l7.6-1z" fill="#fff"/>
    ${spark(26, 76, 5, '#fff3a0')}${spark(96, 82, 4, '#fff3a0')}`,
    lg('pkfp', '#f5f5f5', '#9aa0b5', 1, 0) + lg('pkfg', '#ffe27a', '#f0a000') +
    `<pattern id="pkfc" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><rect width="6" height="6" fill="#2b2b3a"/><rect x="6" y="6" width="6" height="6" fill="#2b2b3a"/></pattern>`);

  PP.nodeArt = { 1: gerbang, 2: hutan, 3: kerajaan, 4: lembah, 5: jembatan, 6: istana, fin: finish };
})();
