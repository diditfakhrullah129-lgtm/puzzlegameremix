/* Suara dialog cerita (Capaian Pembelajaran): Didit dan Hoot punya karakter suara berbeda.
   Memakai suara bawaan perangkat (speechSynthesis, bahasa Indonesia) — tidak butuh internet/berkas audio.
   Perbedaan karakter lewat nada & kecepatan. Tombol 🔊 untuk menyalakan/mematikan. */
(function () {
  'use strict';
  var OK = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  var KEY = 'zapin_suara_cerita_v1', cur = null, curScr = 'capaian';
  var CH = { didit: { pitch: 0.75, rate: 0.98 }, owl: { pitch: 1.85, rate: 1.06 } };
  function on() { try { if (localStorage.getItem(KEY) === '0') return false; } catch (e) { } try { var s = window.PPAudio && PPAudio.set; if (s && s.master === false) return false; } catch (e) { } return true; }
  function setOn(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { } if (!v) stop(); }
  function voice(who) {
    var v = speechSynthesis.getVoices() || [], id = v.filter(function (x) { return /^id/i.test(x.lang); });
    if (!id.length) return null;
    var male = id.filter(function (x) { return /male|pria|ardi|rizki|id-id-x-(idc|idd)/i.test(x.name + ' ' + x.voiceURI) && !/female/i.test(x.name); });
    var fem = id.filter(function (x) { return /female|wanita|gadis|id-id-x-(idb|ida)/i.test(x.name + ' ' + x.voiceURI); });
    return (who === 'didit' ? (male[0] || id[0]) : (fem[0] || id[0]));
  }
  function stop() { try { if (OK) speechSynthesis.cancel(); } catch (e) { } cur = null; }
  function speak(who, text, scr, hk) {
    stop(); curScr = scr || 'capaian'; hk = hk || {}; if (!OK || !on() || !text) return false;
    try {
      var u = new SpeechSynthesisUtterance(String(text).replace(/[“”"]/g, ''));
      var c = CH[who] || CH.didit, v = voice(who);
      u.lang = 'id-ID'; u.pitch = c.pitch; u.rate = c.rate; u.volume = 1; if (v) u.voice = v;
      var done = false, fin = function () { if (done) return; done = true; if (cur === u) cur = null; try { hk.end && hk.end(); } catch (e) { } };
      u.onstart = function () { try { hk.start && hk.start(); } catch (e) { } };
      u.onend = fin; u.onerror = fin;
      u.onboundary = function (ev) { try { hk.boundary && hk.boundary(ev.charIndex || 0); } catch (e) { } };
      cur = u; speechSynthesis.speak(u); return true;
    } catch (e) { }
    return false;
  }
  /* berhenti bila keluar dari layar Capaian */
  setInterval(function () { if (cur && document.body.dataset.screen !== curScr) stop(); }, 500);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  window.PPSuara = { speak: speak, stop: stop, on: on, setOn: setOn, ok: OK };
})();
