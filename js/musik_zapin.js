/* =========================================================
   MUSIK ZAPIN — soundtrack layar pembuka
   Hari Putra - Zapin Hati Melayang

   Fase:
   - loading : layar loading ZAPIN          -> suara KUAT
   - intro   : Mulai Petualangan, Panduan, biodata guru/siswa,
               pilih karakter (ada video tutor) -> suara PELAN
   - stop    : masuk Menu Utama / fitur lain -> musik berhenti (fade out)

   Berdiri sendiri: tidak mengubah file lain. Kalau PPAudio ada,
   musik latar bawaan di layar pembuka dimatikan agar tidak tabrakan.
   ========================================================= */
(function () {
  'use strict';
  if (window.ZapinMusik) return;

  var SRC = 'assets/audio/bgm/zapin_hati_melayang.mp3';
  var VOL = { loading: 0.9, intro: 0.28, introVideo: 0.12 };   // ubah di sini bila perlu
  var INTRO = ['splash', 'petunjuk', 'profil', 'profil-guru', 'masuk', 'capaian'];       // nama layar yang termasuk "pembuka"
  var FADE_MS = 900;

  var el = new Audio();
  el.src = SRC; el.loop = true; el.preload = 'auto'; el.volume = 0;
  el.setAttribute('playsinline', '');

  var KEY = 'zapin_musik_pos_v1', saved = 0;
  try { saved = parseFloat(sessionStorage.getItem(KEY)) || 0; } catch (e) {}
  function savePos() {
    if (el.currentTime > 0.2) saved = el.currentTime;
    try { sessionStorage.setItem(KEY, String(saved)); } catch (e) {}
  }
  function seekSaved() {                                    // lanjut dari detik terakhir, bukan dari awal
    try { if (saved > 0.5 && (el.duration || 1e9) > saved + 1 && Math.abs(el.currentTime - saved) > 1.5) el.currentTime = saved; } catch (e) {}
  }
  el.addEventListener('loadedmetadata', seekSaved);

  var phase = 'loading', forced = null, target = 0, fx = null, dead = false;
  var t0 = Date.now();

  function userAllows() {
    try {
      var s = window.PPAudio && PPAudio.set;
      if (s && (s.master === false || s.musicOn === false)) return false;
    } catch (e) {}
    return true;
  }
  function videoPlaying() {
    var v = document.querySelectorAll('video'), i;
    for (i = 0; i < v.length; i++) {
      var x = v[i];
      if (!x.paused && !x.ended && !x.muted && x.volume > 0 && x.offsetWidth > 0) return true;
    }
    return false;
  }
  function loaderVisible() {
    if (window.ZAPIN_LOADER_SELECTOR) {
      var e = document.querySelector(window.ZAPIN_LOADER_SELECTOR);
      return !!(e && e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden');
    }
    var list = document.querySelectorAll('[id],[class]'), vw = innerWidth, vh = innerHeight, i;
    for (i = 0; i < list.length; i++) {
      var n = list[i], k = (n.id || '') + ' ' + (typeof n.className === 'string' ? n.className : '');
      if (!/(^|[\s_-])(loader|loading|preload|preloader|boot)([\s_-]|$)/i.test(k)) continue;
      var r = n.getBoundingClientRect(), cs = getComputedStyle(n);
      if (r.width >= vw * 0.6 && r.height >= vh * 0.6 && cs.display !== 'none' &&
          cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.15) return true;
    }
    return false;
  }
  function detect() {
    if (forced) return forced;
    var scr = document.body && document.body.dataset.screen;
    if (!scr) return 'loading';
    if (loaderVisible()) return 'loading';
    return INTRO.indexOf(scr) >= 0 ? 'intro' : 'stop';
  }
  function volFor(p) {
    if (p === 'loading') return VOL.loading;
    if (p === 'intro') return (videoPlaying() || (document.body.dataset.screen === 'capaian')) ? VOL.introVideo : VOL.intro;
    return 0;
  }
  function ramp(to, ms, done) {
    clearInterval(fx);
    var from = el.volume, a = performance.now();
    if (ms <= 0) { el.volume = to; done && done(); return; }
    fx = setInterval(function () {
      var k = Math.min(1, (performance.now() - a) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k >= 1) { clearInterval(fx); done && done(); }
    }, 40);
  }
  function tryPlay() {
    if (el.paused) { var p = el.play(); if (p && p.catch) p.catch(function () {}); }
  }

  var lastApplied = null;
  function apply() {
    if (dead) return;
    var p = detect(), want = userAllows() ? volFor(p) : 0;
    phase = p;
    if (p === 'stop') {
      if (lastApplied !== 'stop') { savePos(); ramp(0, 1200, function () { savePos(); el.pause(); }); }
      lastApplied = 'stop';
      return;
    }
    if (document.hidden) { el.pause(); return; }
    if (lastApplied === 'stop') seekSaved();                // kembali ke pembuka: lanjut dari posisi terakhir
    tryPlay();
    if (Math.abs(want - target) > 0.001 || lastApplied !== p) { target = want; ramp(want, FADE_MS); }
    lastApplied = p;
  }

  /* buka kunci autoplay pada interaksi pertama */
  function unlock() { if (phase !== 'stop') { tryPlay(); } }
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (ev) {
    window.addEventListener(ev, unlock, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) apply(); else el.pause(); });

  /* matikan musik latar bawaan (bgm_main_theme) di layar pembuka */
  function patchPPAudio() {
    var A = window.PPAudio;
    if (!A || A.__zapin || typeof A.scene_ !== 'function') return !!(A && A.__zapin);
    var orig = A.scene_;
    A.scene_ = function (key) {
      if (!dead && INTRO.indexOf(key) >= 0) { try { A.scene = key; A.playBgm(null); } catch (e) {} return; }
      return orig.apply(this, arguments);
    };
    A.__zapin = true;
    try { if (INTRO.indexOf(document.body.dataset.screen) >= 0) A.playBgm(null); } catch (e) {}
    return true;
  }
  var pt = setInterval(function () { if (patchPPAudio() || Date.now() - t0 > 30000) clearInterval(pt); }, 200);

  setInterval(function () { if (!el.paused) savePos(); }, 1000);
  window.addEventListener('pagehide', savePos);

  /* loop pengecekan */
  setInterval(apply, 300);
  apply();

  /* API manual */
  window.ZapinMusik = {
    el: el,
    phase: function () { return phase; },
    set: function (p) { forced = p || null; apply(); },     // 'loading' | 'intro' | 'stop' | null
    stop: function () { forced = 'stop'; apply(); },
    destroy: function () { dead = true; ramp(0, 400, function () { el.pause(); }); }
  };
})();
