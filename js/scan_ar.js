/* Scan Kamera AR: kartu di Menu Utama + layar fitur (kamera, unggah gambar QR, galeri QR siap pakai).
   Memakai pemindai yang sudah ada (PPScan dari rotasi.js). Tombol kamera lama di bilah atas disembunyikan lewat css/scan_ar.css.
   Kode QR berisi "PPAR:<id>". Untuk menyambungkan ke konten AR nanti: PPAR.onScan = (id, raw) => {...}
   atau dengarkan event window 'pp-ar-scan' (detail: {id, raw}). */
(function () {
  'use strict';
  if (!window.PP || !PP.screens) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = t => { try { const u = new URL(String(t).trim()); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } };
  const QR = [
    { id: 'tiang-seimbang', t: 'Tiang Seimbang' },
    { id: 'segitiga', t: 'Segitiga' },
    { id: 'segitiga-polos', t: 'Segitiga Polos' },
    { id: 'rumus-pythagoras', t: 'Rumus Pythagoras' },
    { id: 'bendera-seimbang', t: 'Bendera Seimbang' }
  ];
  const nameOf = id => { const q = QR.find(x => x.id === id); return q ? q.t : id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); };
  const IK = 'assets/ui/ikon/';
  window.PPAR = window.PPAR || { qr: QR, onScan: null };

  /* ---------- Pustaka QR bersama: setiap kode yang berhasil dipindai/diunggah otomatis tersimpan (Firebase + salinan lokal) ---------- */
  const LK = 'pp_qrlib_v1', MAXQ = 200;
  const cfg = () => window.PP_FIREBASE || {};
  const fbBase = () => String(cfg().databaseURL || '').trim().replace(/\/+$/, '');
  const fbOn = () => /^https:\/\/[^\s/]+/.test(fbBase());
  const fbUrl = p => fbBase() + '/' + encodeURIComponent(cfg().root || 'pythagoras') + '/' + p + '.json';
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const hash = str => { let out = ''; for (let k = 0; k < 2; k++) { let h = 0x811c9dc5 ^ (k * 0x9e3779b1); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } out += (h >>> 0).toString(36); } return 'q' + out.slice(0, 14); };
  const builtinRaw = new Set(QR.map(q => 'PPAR:' + q.id));
  const labelOf = raw => {
    const m = /^PPAR:([\w-]+)$/.exec(raw); if (m) return nameOf(m[1]);
    const u = url(raw); if (u) { const seg = u.pathname.split('/').filter(Boolean).pop() || ''; const host = u.hostname.replace(/^www\./, ''); return (seg ? decodeURIComponent(seg).replace(/^-/, '').slice(0, 14) + ' · ' : '') + host.slice(0, 22); }
    return String(raw).slice(0, 28);
  };
  const Lib = {
    items: () => { const m = jget(LK, {}); return Object.keys(m).map(id => Object.assign({ id }, m[id])).sort((x, y) => (x.t || 0) - (y.t || 0)); },
    merge(remote) { const m = jget(LK, {}); let ch = false; Object.keys(m).forEach(id => { if (m[id].s && !(remote && remote[id])) { delete m[id]; ch = true; } }); Object.keys(remote || {}).forEach(id => { const r = remote[id]; if (r && typeof r.r === 'string' && !m[id]) { m[id] = { r: r.r.slice(0, 500), n: String(r.n || labelOf(r.r)).slice(0, 60), t: +r.t || 0, s: 1 }; ch = true; } else if (r && m[id] && !m[id].s) { m[id].s = 1; ch = true; } }); const ks = Object.keys(m); if (ks.length > MAXQ) { ks.sort((a, b) => (m[a].t || 0) - (m[b].t || 0)).slice(0, ks.length - MAXQ).forEach(k => delete m[k]); } jset(LK, m); return ch; },
    async pull() { if (!fbOn()) return false; try { const r = await fetch(fbUrl('qrar')); if (!r.ok) return false; return Lib.merge(await r.json()); } catch (e) { return false; } },
    async push(id) { if (!fbOn()) return; const m = jget(LK, {}), it = m[id]; if (!it || it.s) return; try { const r = await fetch(fbUrl('qrar/' + id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ r: it.r, n: it.n, t: it.t }) }); if (r.ok || r.status === 401 || r.status === 403) { const m2 = jget(LK, {}); if (m2[id]) { m2[id].s = r.ok ? 1 : (m2[id].s || 0); jset(LK, m2); } } } catch (e) { } },
    async pushPending() { for (const it of Lib.items()) if (!it.s) await Lib.push(it.id); },
    add(raw) {                                                   // -> id kode bila baru disimpan, '' bila sudah ada / tidak valid
      raw = String(raw == null ? '' : raw).trim(); if (!raw || raw.length > 500 || builtinRaw.has(raw)) return '';
      const id = hash(raw), m = jget(LK, {}); if (m[id]) return '';
      m[id] = { r: raw, n: labelOf(raw), t: Date.now(), s: 0, mine: 1 }; jset(LK, m); Lib.push(id); return id;
    },
    canDel: it => !!(it && ((window.PP && PP.ctx && PP.ctx.isGuru) || it.mine)),
    async del(id) { const m = jget(LK, {}); delete m[id]; jset(LK, m); if (!fbOn()) return true; try { const r = await fetch(fbUrl('qrar/' + id), { method: 'DELETE' }); return r.ok; } catch (e) { return false; } }
    }
  window.PPAR.lib = Lib;

  PP.screens.scan_ar = function () {
    const tiles = QR.map((q, i) => '<div class="sar-cell"><button type="button" class="sar-tile" data-qr="' + q.id + '" style="--i:' + i + '"><span class="sar-qrbox"><img src="assets/ar/qr/' + q.id + '.png" alt="Kode QR ' + esc(q.t) + '" width="96" height="96"></span><b>' + esc(q.t) + '</b></button><a class="sar-dl" href="assets/ar/qr/' + q.id + '.png" download="QR-' + esc(String(q.t).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-')) + '.png" aria-label="Unduh kode QR ' + esc(q.t) + '" title="Unduh QR">⬇</a></div>').join('');
    return {
      html: '<div class="wrap sar-wrap"><div class="sar-board">' +
        '<span class="sar-nail n1"></span><span class="sar-nail n2"></span><span class="sar-nail n3"></span><span class="sar-nail n4"></span>' +
        '<i class="sar-spark s1"></i><i class="sar-spark s2"></i><i class="sar-spark s3"></i><i class="sar-spark s4"></i>' +
        '<div class="sar-head"><span class="sar-scanico" aria-hidden="true"><i></i></span><div><h2>Scan Kamera AR</h2><p>Arahkan kamera ke kode QR, atau unggah gambar kode QR.</p></div></div>' +
        '<div class="sar-body"><div class="sar-acts">' +
        '<button type="button" class="sar-card cam" id="sarCam"><span class="sar-ic" style="background-image:url(' + IK + 'sar_kamera.svg)"></span><span class="sar-tx"><b>Buka Kamera</b><small>Pindai kode QR langsung</small></span></button>' +
        '<label class="sar-card up" for="sarFile" role="button" tabindex="0"><span class="sar-ic" style="background-image:url(' + IK + 'sar_unggah.svg)"></span><span class="sar-tx"><b>Unggah Gambar QR</b><small>Pilih foto atau tangkapan layar</small></span></label>' +
        '<input type="file" id="sarFile" accept="image/*" hidden></div>' +
        '<div class="sar-gal"><div class="sar-rib"><span>Kode QR Siap Pakai</span></div><div class="sar-tiles">' + tiles + '</div>' +
        '<div class="sar-rib sar-rib2"><span>Kode QR Tersimpan <em id="sarCnt"></em></span></div><p class="sar-hint">Setiap kode QR yang kamu pindai atau unggah otomatis tersimpan di sini dan bisa dilihat semua akun.</p><div class="sar-tiles" id="sarSaved"></div></div></div>' +
        '<div id="sarRes" class="sar-res" hidden aria-live="polite"></div>' +
        '</div></div>',
      mount() {
        const h = document.getElementById('hudTitle'); if (h) h.textContent = 'Scan Kamera AR';
        const q = s => document.querySelector(s), res = q('#sarRes');
        const show = (raw, err) => {
          if (!res) return; res.hidden = false; res.className = 'sar-res' + (err ? ' err' : '');
          const m = !err && /^PPAR:([\w-]+)$/.exec(String(raw).trim());
          const u = !err && !m && url(raw);
          if (m) {
            res.innerHTML = '<span class="sar-badge">✔</span><div><b>Penanda AR terdeteksi</b><div class="sar-name">' + esc(nameOf(m[1])) + '</div><div class="sar-code">' + esc(raw) + '</div></div>';
            try { if (window.PPAR && typeof PPAR.onScan === 'function') PPAR.onScan(m[1], raw); window.dispatchEvent(new CustomEvent('pp-ar-scan', { detail: { id: m[1], raw: raw } })); } catch (e) { console.warn('[scan_ar]', e); }
          } else {
            res.innerHTML = '<span class="sar-badge">' + (err ? '✖' : '✔') + '</span><div><b>' + (err ? 'Gagal' : 'Hasil pindai') + '</b><div class="sar-code">' + esc(raw) + '</div>' +
              (u ? '<button type="button" class="sar-open" id="sarGo">Buka tautan</button>' : '') + '</div>';
            const go = q('#sarGo'); if (go) go.onclick = () => window.open(u.href, '_blank', 'noopener');
          }
          try { res.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { }
        };
        const decode = async (blob, fallback) => {
          try {
            if (!window.PPScan) throw new Error('nodecoder');
            const bmp = await createImageBitmap(blob);
            const t = await PPScan.decode(bmp, 1400);
            if (t) { show(t); remember(t); return; }
            show('Kode QR tidak ditemukan pada gambar ini.', true);
          } catch (err) { if (fallback) show(fallback); else show('Gambar tidak bisa dibaca.', true); }
        };
        const saved = q('#sarSaved'), cnt = q('#sarCnt');
        const tileHtml = (it, isNew) => { let svg = ''; try { svg = window.QRMake ? QRMake.svg(it.r, { size: 96 }) : ''; } catch (e) { } return '<button type="button" class="sar-tile sar-saved' + (isNew ? ' new' : '') + '" data-id="' + esc(it.id) + '"><span class="sar-qrbox">' + (svg || '<span class="sar-noqr">QR</span>') + '</span><b>' + esc(it.n) + '</b>' + (isNew ? '<i class="sar-new">Baru</i>' : '') + '</button>'; };
        const delBtn = it => Lib.canDel(it) ? '<button type="button" class="sar-del" data-del="' + esc(it.id) + '" aria-label="Hapus kode QR ' + esc(it.n) + '" title="Hapus">🗑</button>' : '';
        const bindSaved = () => { if (!saved) return; saved.querySelectorAll('.sar-dl').forEach(d => d.onclick = e => { e.stopPropagation(); const it = Lib.items().find(x => x.id === d.dataset.dl); if (!it) return; try { const svg = QRMake.svg(it.r, { size: 480, level: 'M' }); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), pad = 40; c.width = c.height = 480 + pad * 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, pad, pad, 480, 480); c.toBlob(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'QR-' + String(it.n || 'kode').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'image/png'); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); } catch (x) { try { PP.ui.toast('QR tidak bisa diunduh.'); } catch (y) { } } }); saved.querySelectorAll('.sar-del').forEach(d => d.onclick = e => { e.stopPropagation(); const id = d.dataset.del, it = Lib.items().find(x => x.id === id); if (!it) return; const go = async () => { await Lib.del(id); renderSaved(); const r = document.getElementById('sarRes'); if (r) r.hidden = true; try { PP.ui.toast('Kode QR dihapus.'); } catch (x) { } }; if (PP.ui && PP.ui.confirm) PP.ui.confirm('Hapus kode QR "' + it.n + '" dari daftar? Kode ini juga hilang dari akun lain.', 'Ya, hapus', go); else go(); });
        saved.querySelectorAll('.sar-saved').forEach(b => b.onclick = () => { const it = Lib.items().find(x => x.id === b.dataset.id); if (!it) return; document.querySelectorAll('.sar-tile.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); show(it.r); }); };
        const renderSaved = newId => { if (!saved) return; const its = Lib.items().reverse(); if (cnt) cnt.textContent = its.length ? '(' + its.length + ')' : ''; saved.innerHTML = its.length ? its.map(it => '<div class="sar-cell">' + tileHtml(it, it.id === newId) + delBtn(it) + '<button type="button" class="sar-dl" data-dl="' + esc(it.id) + '" aria-label="Unduh kode QR ' + esc(it.n) + '" title="Unduh QR">⬇</button></div>').join('') : '<p class="sar-empty">Belum ada. Pindai atau unggah kode QR, nanti tersimpan di sini.</p>'; bindSaved(); };
        const remember = raw => { const id = Lib.add(raw); if (id) { renderSaved(id); try { PP.ui && PP.ui.toast && PP.ui.toast('Kode QR baru tersimpan.'); } catch (e) { } } };
        renderSaved(); Lib.pull().then(ch => { if (ch) renderSaved(); return Lib.pushPending(); });
        const onFound = e => { const t = e && e.detail && e.detail.text; if (t && document.body.dataset.screen === 'scan_ar') remember(t); };
        window.__sarFound = onFound; window.addEventListener('pp-scan-found', onFound);
        const cam = q('#sarCam'); if (cam) cam.onclick = () => { if (window.PPScan) PPScan.open(); else show('Pemindai belum siap. Muat ulang halaman.', true); };
        const f = q('#sarFile');
        if (f) f.onchange = e => { const file = e.target.files && e.target.files[0]; e.target.value = ''; if (file) decode(file); };
        const lab = q('label.sar-card'); if (lab) lab.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f && f.click(); } };
        document.querySelectorAll('.sar-tile').forEach(b => b.onclick = async () => {
          document.querySelectorAll('.sar-tile.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
          const id = b.dataset.qr;
          try { const r = await fetch('assets/ar/qr/' + id + '.png'); await decode(await r.blob(), 'PPAR:' + id); } catch (e) { show('PPAR:' + id); }
        });
      },
      unmount() { try { window.removeEventListener('pp-scan-found', window.__sarFound); } catch (e) { } }
    };
  };

  const base = PP.screens.menu;
  if (typeof base === 'function') {
    PP.screens.menu = function () {
      const r = base.apply(this, arguments);
      try {
        const t = document.createElement('template'); t.innerHTML = r.html;
        const g = t.content.querySelector('.menu-grid');
        if (g && !t.content.querySelector('[data-go="scan_ar"]')) {
          g.insertAdjacentHTML('beforeend', '<button class="menu-card c8" data-go="scan_ar" style="--i:22"><span class="mc-ic"><span class="mc-plate" style="font-size:2.2rem">📷</span></span><b>Scan Kamera AR</b><span class="mc-d">Pindai kode QR dengan kamera atau gambar.</span></button>');
          r.html = t.innerHTML;
        }
      } catch (e) { console.warn('[scan_ar]', e); }
      return r;
    };
  }
})();
