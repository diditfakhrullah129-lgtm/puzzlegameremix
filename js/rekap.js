/* =========================================================
   REKAP NILAI — tabel semua kategori nilai (siswa + kehadiran), urut, cetak,
   unduh CSV / Excel (.xlsx asli) / Word (.doc) / PDF (lewat cetak).
   Tab "Kelas" hanya untuk guru. Tab "Data Saya" untuk siapa saja.
   ========================================================= */
(function () {
  'use strict';
  const IN_VIEWER = !!window.claude;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const xe = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

  /* ---------- penulis berkas ---------- */
  const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = crcT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {                                  // ZIP tanpa kompresi (cukup untuk .xlsx)
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    const u16 = v => [v & 255, (v >> 8) & 255], u32 = v => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
    files.forEach(f => {
      const nm = enc.encode(f.name), d = enc.encode(f.data), crc = crc32(d);
      const h = new Uint8Array([0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(d.length), ...u32(d.length), ...u16(nm.length), ...u16(0)]);
      parts.push(h, nm, d);
      cen.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(d.length), ...u32(d.length), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nm);
      off += h.length + nm.length + d.length;
    });
    const cl = cen.reduce((a, b) => a + b.length, 0);
    const end = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(cl), ...u32(off), 0, 0]);
    return new Blob([...parts, ...cen, end], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  const col = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  function sheetXml(rows, widths) {
    const body = rows.map((r, ri) => `<row r="${ri + 1}"${ri === 0 ? ' ht="32" customHeight="1"' : ''}>${r.map((v, ci) => { const ref = col(ci) + (ri + 1); if (v === '' || v == null) return `<c r="${ref}"${ri === 0 ? ' s="1"' : ''}/>`; if (typeof v === 'number' && ri > 0) return `<c r="${ref}" s="2"><v>${v}</v></c>`; return `<c r="${ref}" t="inlineStr" s="${ri === 0 ? 1 : 3}"><is><t xml:space="preserve">${xe(v)}</t></is></c>`; }).join('')}</row>`).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane xSplit="2" ySplit="1" topLeftCell="C2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${body}</sheetData></worksheet>`;
  }
  function xlsx(sheets) {                                // sheets: [{name, rows}]
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF8B5A2B"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFBBA77A"/></left><right style="thin"><color rgb="FFBBA77A"/></right><top style="thin"><color rgb="FFBBA77A"/></top><bottom style="thin"><color rgb="FFBBA77A"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/></cellXfs></styleSheet>`;
    const files = [
      { name: '[Content_Types].xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>` },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xe(s.name).slice(0, 31)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>` },
      { name: 'xl/_rels/workbook.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
      { name: 'xl/styles.xml', data: styles }
    ];
    sheets.forEach((s, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s.rows, s.rows[0].map((h, ci) => ci === 0 ? 26 : Math.max(9, Math.min(22, String(h).length + 3)))) }));
    return zip(files);
  }
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
  const csvText = rows => '﻿' + rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const tsv = rows => rows.map(r => r.map(v => String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
  const tableHtml = (rows, id) => `<table${id ? ' id="' + id + '"' : ''} class="rk-tbl"><thead><tr>${rows[0].map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const tgl = () => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const docHtml = (title, sub, rows) => `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:29.7cm 21cm;mso-page-orientation:landscape;margin:1.2cm}body{font-family:Arial,sans-serif}h2{margin:0}table{border-collapse:collapse}th,td{border:1px solid #555;padding:3px 5px;font-size:8pt}th{background:#8b5a2b;color:#fff}</style></head><body><h2>${esc(title)}</h2><p>${esc(sub)}</p>${tableHtml(rows)}</body></html>`;
  function printRows(title, sub, rows) {                 // PDF: lewat dialog cetak (Simpan sebagai PDF)
    const d = document.createElement('div'); d.className = 'rk-printroot';
    d.innerHTML = `<h2>${esc(title)}</h2><p>${esc(sub)}</p>${tableHtml(rows)}<p class="small">Dicetak dari ZAPIN · Made by Didit Fakhrullah</p>`;
    document.body.appendChild(d); document.body.classList.add('rk-printing');
    const done = () => { document.body.classList.remove('rk-printing'); d.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    try { if (window.self !== window.top) PP.ui.toast('Game dibuka di dalam platform lain. Jika dialog cetak tidak muncul, buka game langsung di Chrome atau pakai tombol Word / Excel.'); } catch (e) { }
    setTimeout(() => { try { window.print(); } catch (e) { PP.ui.toast('Cetak tidak tersedia di sini.'); done(); } setTimeout(done, 60000); }, 120);
  }

  /* koreksi nilai oleh guru: meta/koreksi/{idSiswa}/{kolom} = nilai tampilan (tidak tertimpa kiriman siswa) */
  const cellOf = (r, k) => (r && r._o && Object.prototype.hasOwnProperty.call(r._o, k)) ? r._o[k] : PPRapor.cell(r, k);
  { const oAll = PPRapor.all; if (!oAll.__ko) { PPRapor.all = async function () { const res = await oAll.apply(this, arguments); try { const ed = await PPCloud.get('meta/koreksi'); if (ed && typeof ed === 'object') (res.rows || []).forEach(r => { const o = ed[r.id]; if (o && typeof o === 'object') r._o = o; }); } catch (e) { } return res; }; PPRapor.all.__ko = 1; } }
  { const st = document.createElement('style'); st.textContent = '.rk-views{display:flex;flex-wrap:wrap;gap:6px}.rk-vb{border:3px solid #3b2314;border-radius:12px;background:#fff7e0;color:#3b2314;font:800 .8rem Nunito,system-ui,sans-serif;padding:5px 10px;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.2);transition:transform .12s}.rk-vb:active{transform:translateY(2px);box-shadow:none}.rk-vb.on{background:linear-gradient(#ffd23f,#ff9a2e);box-shadow:0 3px 0 #a85a00,0 0 0 3px rgba(255,255,255,.6) inset}.rk-swipe{font-weight:800;font-size:.78rem;color:#7a3b00;background:#fff0b3;border:2px dashed #d9a300;border-radius:10px;padding:3px 10px;animation:rkSw 1.4s ease-in-out infinite}@keyframes rkSw{50%{transform:translateX(6px)}}.rk-fit th{white-space:normal;line-height:1.05;font-size:.68rem;padding:3px 4px;min-width:0;vertical-align:bottom}.rk-fit td{padding:3px 5px}.rk-edt{cursor:pointer}.rk-edt:hover{outline:2px solid #2f9e44;outline-offset:-2px;background:#e8f8e0}.rk-ed{background:#fff0b3!important;font-weight:900}.rk-ed::after{content:"✎";font-size:.6rem;margin-left:2px;color:#b3341f}.rk-hint{font-size:.74rem;font-weight:700;color:#6b5a45;margin:0}.rk-fit th.rk-vt{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;height:130px;width:24px;min-width:24px;padding:4px 2px;vertical-align:middle;text-align:left}.rk-fit td.rk-vc{text-align:center;padding:3px 2px;min-width:24px;font-weight:900;color:#1d7a2e}'; document.head.appendChild(st); }
  PP.screens.rekap = function () {
    let tab = 'kelas', sel = new Set(), rows = [], ab = {}, kf = '', sortK = 'k', sortD = 1, q = '', loading = false, unG = null, stop = null;
    const COL = PPRapor.HEAD;
    /* tampilan per pilihan tombol (ekspor tetap memuat SEMUA kolom) */
    const KEYS = { ring: ['n', 'k', 'fn', 'pr', 'fxa', 'xp', 'lv'], kg: ['n', 'k', 'q', 'qa', 'ga', 'gb', 'gc', 'gd'], mg: ['n', 'k', 'gr', 'gp', 'gt', 'tc', 'tw', 'hn'], st: ['n', 'k', 'stn', 'pzt', 'pzn', 'dkt', 'mis'], pz: ['n', 'k', 'pza', 'pzs', 'pdn', 'pzb', 'pzw', 'kjs', 'kjb', 'kjw', 'kjm', 'cps', 'cpc'], bel: null, gm: null, lain: null };
    const FX = id => 'fx_' + id;
    const G_BEL = ['pend', 'tuj', 'peta', 'materi', 'buku', 'ebook', 'vanim', 'vyt', 'desa', 'e3d', 'eslid', 'eedu', 'scan'];
    const G_GM = ['pos', 'jel', 'gA', 'gB', 'gC', 'gD', 'gp', 'gt', 'kuis', 'kartu', 'pzd', 'cerita'];
    const VIEWS = [['ring', '⭐ Ringkasan'], ['kg', '📝 Kuis & Game'], ['mg', '🕹️ Mini Game'], ['pz', '🧩 Puzzle, Kartu, Cerita'], ['st', '🔄 Stasiun'], ['bel', '📖 Ceklis Belajar'], ['gm', '🎮 Ceklis Nilai Fitur'], ['lain', '✅ Ceklis Lainnya'], ['semua', '📋 Semua kolom']];
    let vw = 'ring';
    const colsOf = v => {
      if (v === 'semua') return COL;
      const has = k => COL.some(c => c[0] === k), pick = ks => ks.filter(has).map(k => COL.find(c => c[0] === k));
      const base = pick(['n', 'k']);
      if (KEYS[v]) return pick(KEYS[v]);
      if (v === 'bel') return base.concat(pick(G_BEL.map(FX)));
      if (v === 'gm') return base.concat(pick(G_GM.map(FX)));
      if (v === 'lain') { const used = new Set(G_BEL.concat(G_GM).map(FX)); return base.concat(COL.filter(c => /^fx_/.test(c[0]) && !used.has(c[0]))); }
      return COL;
    };
    const lab = (c, v) => (v === 'semua' || !/^fx_/.test(c[0])) ? c[1] : c[1].replace(/^Fitur: /, '').replace(/ \((ceklis|nilai)\)$/, '');
    return {
      html: `<div class="wrap"><div class="panel fill pad rk"><div class="rk-head"><span class="rk-ic"><img src="assets/lomba/ikon/ikon_rapor.png" alt="" class="px"></span><div><h2 class="h-title" style="margin:0">Rekap Nilai</h2><p class="small" style="margin:0">Semua kategori nilai dalam game, siap dicetak atau diunduh.</p></div></div>
        <div class="gr-bar" id="rkGr"></div>
        <div class="ab-tabs"><button class="ab-tab on" data-rk="kelas">Rekap Kelas (Guru)</button><button class="ab-tab" data-rk="saya">Data Saya</button></div>
        <div class="rk-body" id="rkBody"></div></div></div>`,
      unmount() { unG && unG(); },
      mount(root) {
        const body = PP.$('#rkBody', root);
        unG = PPGuru.bar(PP.$('#rkGr', root));
        const myRow = () => Object.assign({ id: PPNet.id() }, PPRapor.mine());
        const view = () => {
          let src = tab === 'saya' ? [myRow()] : rows.slice();
          if (tab === 'kelas') { if (kf) src = src.filter(r => r.k === kf); if (q) src = src.filter(r => r.n.toLowerCase().includes(q)); }
          const sk = sortK, f = r => { const c = cellOf(r, sk); return typeof c === 'number' ? c : String(c).toLowerCase(); };
          src.sort((a, b) => { const x = f(a), y = f(b); return (x < y ? -1 : x > y ? 1 : a.n.localeCompare(b.n)) * sortD; });
          return src;
        };
        const mkRows = src => [['No'].concat(COL.map(c => c[1]))].concat(src.map((r, i) => [i + 1].concat(COL.map(c => cellOf(r, c[0])))));
        const title = () => 'Rekap Nilai ZAPIN' + (tab === 'kelas' && kf ? ' · Kelas ' + kf.slice(0, 1) + ' ' + kf.slice(1) : '');
        const sub = () => 'SMP · ruangan ' + PPCloud.room() + ' · ' + tgl();
        const absRows = () => {                          // lembar kedua: matriks kehadiran
          const rec = ab.rec || {}, ros = ab.roster || {}, dates = Object.keys(rec).sort(), out = [['Kelas', 'Nama'].concat(dates, ['Hadir', 'Izin', 'Sakit', 'Alpa'])];
          Object.keys(ros).sort().filter(k => !kf || k === kf).forEach(k => Object.keys(ros[k]).map(id => ({ id, n: ros[k][id].n, o: ros[k][id].o || 0 })).sort((a, b) => a.o - b.o).forEach(s => { const v = dates.map(d => (rec[d] && rec[d][k] && rec[d][k][s.id]) || ''); out.push([k.slice(0, 1) + ' ' + k.slice(1), s.n].concat(v, ['H', 'I', 'S', 'A'].map(c => v.filter(x => x === c).length))); }));
          return out;
        };
        const draw = () => {
          PP.$$('[data-rk]', root).forEach(b => b.classList.toggle('on', b.dataset.rk === tab));
          if (tab === 'kelas' && !PPGuru.isGuru()) { body.innerHTML = `<div class="rk-lock"><img class="px" src="assets/lomba/ikon/ikon_pin_guru.png" alt=""><h3>Khusus Guru</h3><p class="small">Rekap seluruh kelas memuat data semua siswa, jadi hanya bisa dibuka dengan akun guru.</p><button class="btn green" data-rkin>Masuk Guru</button></div>`; PP.$('[data-rkin]', body).onclick = () => PPGuru.login(ok => ok && load()); return; }
          const src = view(), tbl = mkRows(src), VC = colsOf(vw), vrows = src.map((r, i) => [i + 1].concat(VC.map(c => cellOf(r, c[0])))), vtbl = [['No'].concat(VC.map(c => lab(c, vw)))].concat(vrows);
          body.innerHTML = `${tab === 'kelas' ? `<div class="ab-bar"><label class="ab-f">Kelas<select id="rkK"><option value="">Semua kelas</option>${PPAbsen.KELAS.map(k => `<option value="${k}" ${k === kf ? 'selected' : ''}>${PPAbsen.kelasLabel(k)}</option>`).join('')}</select></label><label class="ab-f">Cari nama<input id="rkQ" value="${esc(q)}" placeholder="nama siswa"></label><button class="btn sm" id="rkRef">${loading ? 'Memuat…' : 'Muat ulang'}</button></div>` : '<p class="small" style="margin:0">Ini data milikmu di perangkat ini. Kirim ke guru atau cetak untuk laporan.</p>'}
            ${tab === 'kelas' ? '<p class="rk-hint">✎ Guru: ketuk angka di tabel untuk mengubah atau mengosongkannya. Sel yang diubah berwarna kuning.</p>' : ''}<div class="rk-sum small">${src.length} siswa${tab === 'kelas' && !PPCloud.online() ? ' · mode lokal (Firebase belum diisi: hanya data di perangkat ini)' : ''}</div>
            <div class="rk-views no-print" role="tablist" aria-label="Pilih isi tabel">${VIEWS.map(v => `<button type="button" class="rk-vb ${v[0] === vw ? 'on' : ''}" data-rkv="${v[0]}">${v[1]}</button>`).join('')}</div>
            <div class="rk-swipe" id="rkSw" hidden>↔ Tabel lebar: geser ke samping untuk melihat kolom lain</div>
            <div class="rk-scroll"><table class="rk-tbl ${vw === 'semua' ? '' : 'rk-fit'}" id="rkT"><thead><tr>${tab === 'kelas' ? '<th class="rk-ck"><input type="checkbox" id="rkAll" aria-label="Pilih semua yang tampil"></th>' : ''}<th>No</th>${VC.map(c => `<th data-s="${c[0]}" class="${c[0] === sortK ? 'on' : ''}${vw !== 'semua' && /^fx_/.test(c[0]) ? ' rk-vt' : ''}" title="Urutkan">${esc(lab(c, vw))}${c[0] === sortK ? (sortD > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead><tbody>${vrows.map((r, ri) => `<tr${tab === 'kelas' && sel.has(src[ri].id) ? ' class="rk-on"' : ''}>${tab === 'kelas' ? `<td class="rk-ck"><input type="checkbox" data-ck="${esc(src[ri].id)}" ${sel.has(src[ri].id) ? 'checked' : ''} aria-label="Pilih ${esc(src[ri].n)}"></td>` : ''}${r.map((v, i) => { const ck = i ? VC[i - 1][0] : '', ed = tab === 'kelas' && i && ck !== 'n' && ck !== 'k', was = ed && src[ri]._o && Object.prototype.hasOwnProperty.call(src[ri]._o, ck), cl = ((i && vw !== 'semua' && /^fx_/.test(ck)) ? 'rk-vc ' : '') + (ed ? 'rk-edt ' : '') + (was ? 'rk-ed' : ''); return `<td${cl.trim() ? ' class="' + cl.trim() + '"' : ''}${ed ? ' data-ed="' + esc(src[ri].id) + '|' + esc(ck) + '" title="Ketuk untuk mengubah nilai"' : ''}>${esc(v)}</td>`; }).join('')}</tr>`).join('') || `<tr><td colspan="${VC.length + 1}" class="small">Belum ada data siswa di ruangan ini.</td></tr>`}</tbody></table></div>
            <div class="rk-act no-print"><button class="btn sm green" data-x="xlsx">Excel (.xlsx)</button><button class="btn sm blue" data-x="doc">Word (.doc)</button><button class="btn sm gold" data-x="pdfv">🖨 Cetak tampilan ini</button><button class="btn sm gold" data-x="pdf">PDF / Cetak semua</button><button class="btn sm" data-x="csv">CSV</button><button class="btn sm" data-x="copy">Salin tabel</button></div>
            ${tab === 'kelas' ? `<div class="rk-mng no-print"><span class="small" id="rkSel">${sel.size ? sel.size + ' siswa dipilih' : 'Centang siswa untuk direset atau dihapus'}</span><button class="btn sm" data-rkact="reset" ${sel.size ? '' : 'disabled'}>↺ Reset nilai</button><button class="btn sm red" data-rkact="hapus" ${sel.size ? '' : 'disabled'}>🗑 Hapus siswa</button></div>` : ''}
            ${IN_VIEWER ? '<p class="small ab-note">Pratinjau di dalam artefak tidak bisa mengunduh berkas; gunakan Salin tabel lalu tempel ke Excel/Docs. Unduhan bekerja di versi yang dibuka langsung.</p>' : ''}`;
          PP.$$('[data-rkv]', body).forEach(b => b.onclick = () => { vw = b.dataset.rkv; draw(); });
          { const sc = PP.$('.rk-scroll', body), sw = PP.$('#rkSw', body); if (sc && sw) { const chk = () => { sw.hidden = !(sc.scrollWidth > sc.clientWidth + 4); }; chk(); setTimeout(chk, 250); } }
          const k = PP.$('#rkK', body); if (k) k.onchange = e => { kf = e.target.value; draw(); };
          const qq = PP.$('#rkQ', body); if (qq) qq.oninput = e => { q = e.target.value.trim().toLowerCase(); const p = e.target.selectionStart; draw(); const n = PP.$('#rkQ', body); n.focus(); try { n.setSelectionRange(p, p); } catch (x) { } };
          const rf = PP.$('#rkRef', body); if (rf) rf.onclick = load;
          PP.$$('th[data-s]', body).forEach(th => th.onclick = () => { if (sortK === th.dataset.s) sortD = -sortD; else { sortK = th.dataset.s; sortD = 1; } draw(); });
          PP.$$('[data-x]', body).forEach(b => b.onclick = () => (b.dataset.x === 'pdfv' ? exp('pdf', vtbl) : exp(b.dataset.x, tbl)));
          PP.$$('td[data-ed]', body).forEach(td => td.onclick = () => koreksi(td.dataset.ed));
          const ids = src.map(r => r.id);
          PP.$$('[data-ck]', body).forEach(c => c.onchange = () => { c.checked ? sel.add(c.dataset.ck) : sel.delete(c.dataset.ck); draw(); });
          const all = PP.$('#rkAll', body); if (all) { all.checked = ids.length > 0 && ids.every(i => sel.has(i)); all.onchange = () => { ids.forEach(i => all.checked ? sel.add(i) : sel.delete(i)); draw(); }; }
          PP.$$('[data-rkact]', body).forEach(b => b.onclick = () => manage(b.dataset.rkact));
        };
        const exp = (kind, tbl) => {
          const base = 'rekap_nilai_' + (tab === 'kelas' ? (kf || 'semua') : 'saya') + '_' + new Date().toISOString().slice(0, 10);
          if (!tbl.length || tbl.length < 2) return PP.ui.toast('Belum ada data untuk diekspor.');
          try {
            if (kind === 'copy') { const t = tsv(tbl); const fb = () => PP.ui.modal(`<h3>Salin tabel</h3><p class="modal-text small">Pilih semua, salin, lalu tempel ke Excel atau Google Sheets.</p><textarea class="csvbox" readonly rows="10">${esc(t)}</textarea><div class="row end"><button class="btn" data-close>Tutup</button></div>`); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => PP.ui.toast('Tabel disalin. Tempel di Excel/Sheets.'), fb); else fb(); }
            else if (IN_VIEWER && kind !== 'pdf') return PP.ui.toast('Unduhan tidak tersedia di pratinjau. Pakai Salin tabel.');
            else if (kind === 'csv') save(new Blob([csvText(tbl)], { type: 'text/csv;charset=utf-8' }), base + '.csv');
            else if (kind === 'xlsx') { const sh = [{ name: 'Nilai', rows: tbl }]; if (tab === 'kelas') { const a = absRows(); if (a.length > 1) sh.push({ name: 'Absensi', rows: a }); } save(xlsx(sh), base + '.xlsx'); }
            else if (kind === 'doc') save(new Blob(['﻿' + docHtml(title(), sub(), tbl)], { type: 'application/msword' }), base + '.doc');
            else if (kind === 'pdf') printRows(title(), sub(), tbl);
          } catch (e) { console.error(e); PP.ui.toast('Ekspor gagal: ' + (e.message || e)); }
        };
        /* reset nilai / hapus siswa (khusus guru) */
        const C = () => window.PPCloud, A = () => window.PP && PP.akun;
        const gone = async r => {                         // hapus semua jejak satu siswa di server
          const jobs = [C().del('rapor/' + r.id), C().del('meta/koreksi/' + r.id), C().del('lkpd/nilai/' + r.id), C().del('players/' + r.id)];
          try { const a = A(), role = r.k === 'GURU' ? 'guru' : 'siswa', key = await a.key(role, r.n, r.sk || '', r.k), sk = await a.schKey(role, r.sk || ''), sa = await a.schAll(r.sk || '');
            jobs.push(a.req('DELETE', 'akun/' + key), a.req('DELETE', 'sekolah/' + sk + '/' + key)); if (sa) jobs.push(a.req('DELETE', 'daftar/' + sa + '/' + key)); } catch (e) { }
          await Promise.allSettled(jobs);
        };
        const koreksi = async key => {
          const i = key.indexOf('|'), id = key.slice(0, i), ck = key.slice(i + 1), r = rows.find(x => x.id === id); if (!r || !PPGuru.isGuru()) return;
          const col = COL.find(c => c[0] === ck), now = cellOf(r, ck), was = r._o && Object.prototype.hasOwnProperty.call(r._o, ck);
          PP.ui.modal(`<h3 class="h-title">Ubah nilai</h3><p class="modal-text small"><b>${esc(r.n)}</b> · ${esc(col ? col[1] : ck)}${was ? '<br>Nilai ini sudah pernah diubah guru.' : ''}</p><input id="rkEv" class="rt-in" style="width:100%;min-height:40px;font-size:1rem" value="${esc(now)}" maxlength="40"><div class="row center" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="btn green" id="rkEs">Simpan</button><button class="btn" id="rkEc">Kosongkan</button>${was ? '<button class="btn gold" id="rkEr">Kembalikan asli</button>' : ''}<button class="btn" data-close>Batal</button></div>`);
          const inp = PP.$('#rkEv'); inp && inp.focus();
          const path = 'meta/koreksi/' + id + '/' + ck;
          const done = msg => { PP.ui.close(); PP.ui.toast(msg); draw(); };
          const save = async v => { const ok = await C().put(path, v); if (!ok) return PP.ui.toast('Gagal menyimpan. Periksa koneksi.'); r._o = Object.assign({}, r._o || {}); r._o[ck] = v; done('Nilai disimpan.'); };
          const b1 = PP.$('#rkEs'); if (b1) b1.onclick = () => { const t = String((inp || {}).value || '').trim(); save(t !== '' && isFinite(+t) ? +t : t); };
          const b2 = PP.$('#rkEc'); if (b2) b2.onclick = () => save('');
          const b3 = PP.$('#rkEr'); if (b3) b3.onclick = async () => { const ok = await C().del(path); if (!ok) return PP.ui.toast('Gagal. Periksa koneksi.'); if (r._o) { delete r._o[ck]; } done('Dikembalikan ke nilai asli.'); };
        };
        const manage = kind => {
          const pick = rows.filter(r => sel.has(r.id)); if (!pick.length) return;
          const names = pick.slice(0, 6).map(r => esc(r.n)).join(', ') + (pick.length > 6 ? ' dan ' + (pick.length - 6) + ' lainnya' : '');
          const del = kind === 'hapus';
          PP.ui.modal(`<h3 class="h-title">${del ? 'Hapus siswa?' : 'Reset nilai?'}</h3><p class="modal-text">${del ? 'Data dan nilai <b>' + pick.length + ' siswa</b> (' + names + ') dihapus dari server, termasuk akunnya. Tidak bisa dibatalkan.' : 'Semua nilai <b>' + pick.length + ' siswa</b> (' + names + ') dikosongkan di rekap supaya bisa dinilai ulang. Nama tetap ada.'}</p><p class="small muted">Jika perangkat siswa masih aktif, nilainya terkirim lagi saat ia membuka aplikasi.</p>${del ? '<label class="fld"><span>Ketik <b>HAPUS</b> untuk melanjutkan</span><input id="rkTxt" autocomplete="off"></label>' : ''}<div class="row end"><button class="btn" data-close>Batal</button><button class="btn ${del ? 'red' : 'green'}" id="rkOk">${del ? 'Hapus' : 'Reset'}</button></div>`);
          const ok = PP.$('#rkOk'); if (!ok) return;
          ok.onclick = async () => {
            if (del && String((PP.$('#rkTxt') || {}).value || '').trim().toUpperCase() !== 'HAPUS') return PP.ui.toast('Ketik HAPUS dulu.');
            ok.disabled = true; ok.textContent = 'Memproses…';
            try {
              for (const r of pick) { if (del) await gone(r); else { await Promise.allSettled([C().del('meta/koreksi/' + r.id), C().put('rapor/' + r.id, { n: r.n, k: r.k, sk: r.sk || '', ts: Date.now() }), C().del('lkpd/nilai/' + r.id)]); } }
              sel.clear(); PP.ui.close(); PP.ui.toast(del ? 'Siswa dihapus.' : 'Nilai direset.'); load();
            } catch (e) { PP.ui.close(); PP.ui.toast('Gagal: ' + (e.message || e)); }
          };
        };
        const load = async () => {
          if (tab !== 'kelas' || !PPGuru.isGuru()) return draw(); loading = true; draw();
          try { const r = await PPRapor.all(); rows = r.rows; ab = r.ab; } catch (e) { PP.ui.toast('Data belum bisa diambil. Periksa koneksi.'); }
          loading = false; draw();
        };
        PP.$$('[data-rk]', root).forEach(b => b.onclick = () => { tab = b.dataset.rk; tab === 'kelas' ? load() : draw(); });
        const off = PPGuru.onChange(() => load()); const prev = unG; unG = () => { prev && prev(); off(); };
        PPRapor.push(true); load();
        /* segarkan otomatis tiap 5 detik (diam-diam; tidak mengganggu saat mengetik) */
        const sig = () => JSON.stringify(tab === 'saya' ? [myRow()] : rows, (k, v) => (k === 'lv' || k === 'ts') ? undefined : v);
        let lastSig = '';
        const auto = setInterval(async () => {
          try {
            if (document.hidden || loading || !root.isConnected) return;
            if (tab === 'kelas') {
              if (!PPGuru.isGuru()) return;
              const r = await PPRapor.all(); const before = sig(); rows = r.rows; ab = r.ab; if (sig() === before && lastSig) return; lastSig = sig();
            } else { const s = sig(); if (s === lastSig) return; lastSig = s; }
            const a = document.activeElement; if (a && body.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return;
            const sc = root.querySelector('.rk-scroll'), x = sc ? sc.scrollLeft : 0, y = sc ? sc.scrollTop : 0;
            draw(); const n = root.querySelector('.rk-scroll'); if (n) { n.scrollLeft = x; n.scrollTop = y; }
          } catch (e) { }
        }, 5000);
        const p2 = unG; unG = () => { p2 && p2(); clearInterval(auto); };
      }
    };
  };
})();
