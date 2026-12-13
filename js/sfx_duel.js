/* SFX DUEL — suara pertarungan dibuat langsung dengan WebAudio (tanpa berkas audio).
   PPSfx.hurt('wolf'|'lion'|'tiger'|'trex'|'deer'|'rabbit'|'me')  suara kesakitan
   PPSfx.roar(kind)  PPSfx.cast('fire'|'ice'|'bolt')  PPSfx.hit('fire'|'ice'|'bolt')  PPSfx.claw()  PPSfx.swoosh()  PPSfx.thud()
   Mengikuti pengaturan suara aplikasi (PPAudio.set.master / sfxOn). */
(function () {
  'use strict';
  let ac = null, out = null, nbuf = null;
  function on() { const A = window.PPAudio; return !(A && A.set && (!A.set.master || !A.set.sfxOn)); }
  function ctx() {
    if (!on()) return null;
    try {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); out = ac.createGain(); out.gain.value = .9;
        const comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
        nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (ac.state === 'suspended') ac.resume(); return ac;
    } catch (e) { return null; }
  }
  const now = () => ac.currentTime;
  function env(g, t, a, d, peak, end) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end || 0.0001, t + a + d); }
  /* nada bersuara (geraman/lolongan): osilator gergaji + vibrato, melewati filter formant */
  function voice(o) {
    const c = ctx(); if (!c) return; const t = now() + (o.delay || 0), dur = o.dur;
    const osc = c.createOscillator(), g = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter();
    osc.type = o.type || 'sawtooth';
    osc.frequency.setValueAtTime(o.f0, t); (o.path || []).forEach(p => osc.frequency.exponentialRampToValueAtTime(Math.max(20, p[1]), t + p[0] * dur));
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur + .05); }
    f1.type = 'bandpass'; f1.frequency.value = o.fm[0]; f1.Q.value = 3; f2.type = 'bandpass'; f2.frequency.value = o.fm[1]; f2.Q.value = 4;
    const mix = c.createGain(); mix.gain.value = 1; osc.connect(f1); osc.connect(f2); f1.connect(g); f2.connect(g);
    if (o.growl) { const am = c.createOscillator(), ag = c.createGain(); am.frequency.value = o.growl; ag.gain.value = .45; am.connect(ag); ag.connect(g.gain); am.start(t); am.stop(t + dur + .05); }
    env(g, t, o.atk || .03, dur - (o.atk || .03), o.vol || .5); g.connect(out); osc.start(t); osc.stop(t + dur + .05);
    if (o.noise) noise({ dur: dur, vol: o.noise, f: o.fm[0] * 2, delay: o.delay || 0, q: .8, type: 'bandpass' });
  }
  function noise(o) {
    const c = ctx(); if (!c) return; const t = now() + (o.delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nbuf; f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur); f.Q.value = o.q || 1;
    env(g, t, o.atk || .005, o.dur, o.vol || .4); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + o.dur + .1);
  }
  function tone(o) {
    const c = ctx(); if (!c) return; const t = now() + (o.delay || 0), os = c.createOscillator(), g = c.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(o.f0, t); if (o.f1) os.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    env(g, t, o.atk || .005, o.dur, o.vol || .4); os.connect(g); g.connect(out); os.start(t); os.stop(t + o.dur + .05);
  }

  const P = {
    /* serigala kesakitan: kaing-kaing melengking naik-turun */
    wolf() { voice({ f0: 520, path: [[.12, 980], [.3, 720], [.55, 1050], [1, 380]], dur: .95, vib: [18, 22], fm: [900, 2300], vol: .5, atk: .02, noise: .03 });
      voice({ f0: 640, path: [[.2, 1100], [.6, 800], [1, 450]], dur: .5, delay: .62, vib: [20, 25], fm: [1000, 2500], vol: .4, atk: .02 }); },
    wolfHowl() { voice({ f0: 330, path: [[.3, 620], [.65, 700], [1, 420]], dur: 1.6, vib: [5.5, 14], fm: [700, 1500], vol: .45, atk: .25 }); },
    /* singa / harimau mengaum kesakitan */
    lion() { voice({ f0: 150, path: [[.15, 230], [.5, 170], [1, 85]], dur: 1.05, growl: 26, fm: [450, 1100], vol: .65, atk: .04, noise: .22 }); },
    tiger() { voice({ f0: 190, path: [[.12, 300], [.45, 210], [1, 100]], dur: .95, growl: 32, fm: [600, 1400], vol: .6, atk: .03, noise: .26 }); },
    /* dinosaurus: raungan rendah panjang + jerit tinggi */
    trex() { voice({ f0: 70, path: [[.2, 120], [.55, 95], [1, 45]], dur: 1.5, growl: 18, fm: [260, 700], vol: .8, atk: .06, noise: .3 });
      voice({ f0: 520, path: [[.3, 900], [1, 380]], dur: .9, delay: .1, vib: [30, 40], fm: [1300, 2600], vol: .28, atk: .04 }); },
    deer() { voice({ f0: 700, path: [[.3, 1300], [1, 600]], dur: .45, vib: [14, 40], fm: [1400, 2800], vol: .38 }); },
    rabbit() { voice({ f0: 1400, path: [[.3, 2300], [1, 1100]], dur: .3, vib: [22, 60], fm: [2200, 3600], vol: .3 }); },
    /* pemain: "aduh!" — suara manusia pendek (dua formant 'a' → 'u') */
    me() { voice({ f0: 260, path: [[.25, 300], [1, 170]], dur: .42, vib: [9, 6], fm: [800, 1250], vol: .45, atk: .02 });
      voice({ f0: 190, path: [[1, 130]], dur: .3, delay: .24, fm: [420, 800], vol: .4, atk: .03 }); }
  };
  const H = { on: false, bus: null, nodes: [], tm: 0 };
  const P2 = { horrorStop() {
    if (!H.on) return; H.on = false; clearInterval(H.tm);
    try { const t = now(); H.bus.gain.cancelScheduledValues(t); H.bus.gain.setValueAtTime(Math.max(.0001, H.bus.gain.value), t); H.bus.gain.exponentialRampToValueAtTime(.0001, t + .8); H.nodes.forEach(n => { try { n.stop(t + .9); } catch (e) { } }); const b = H.bus; setTimeout(() => { try { b.disconnect(); } catch (e) { } }, 1200); } catch (e) { }
    H.nodes = [];
  } };
  window.PPSfx = {
    hurt(k) { (P[k] || P.me)(); },
    roar(k) { const f = { wolf: P.wolfHowl, lion: P.lion, tiger: P.tiger, trex: P.trex }[k]; f && f(); },
    swoosh() { noise({ dur: .22, f: 600, f2: 3200, vol: .3, type: 'bandpass', q: 1.2, atk: .08 }); },
    claw() { noise({ dur: .18, f: 5200, f2: 2500, vol: .35, type: 'highpass', q: .7 }); noise({ dur: .18, f: 4300, vol: .3, type: 'highpass', delay: .07 }); },
    thud() { tone({ f0: 140, f1: 45, dur: .25, vol: .7, type: 'sine' }); noise({ dur: .12, f: 500, vol: .3 }); },
    cast(t) {
      if (t === 'fire') { noise({ dur: .8, f: 400, f2: 2600, vol: .35, type: 'bandpass', q: 1.4, atk: .5 }); }
      else if (t === 'ice') { [1568, 2093, 2637].forEach((f, i) => tone({ f0: f, dur: .35, vol: .15, delay: i * .08, type: 'triangle' })); noise({ dur: .4, f: 6000, vol: .1, type: 'highpass', atk: .2 }); }
      else { noise({ dur: .55, f: 2000, f2: 120, vol: .3, type: 'bandpass', q: 2, atk: .3 }); tone({ f0: 90, f1: 400, dur: .5, vol: .2, type: 'sawtooth' }); }
    },
    hit(t) {
      if (t === 'fire') { noise({ dur: .6, f: 1800, f2: 150, vol: .7, atk: .004 }); tone({ f0: 110, f1: 38, dur: .5, vol: .8 }); }
      else if (t === 'ice') { noise({ dur: .35, f: 7000, vol: .5, type: 'highpass', atk: .003 }); [2400, 3100, 1900, 3600].forEach((f, i) => tone({ f0: f, f1: f * .6, dur: .15, vol: .15, delay: i * .03, type: 'triangle' })); tone({ f0: 100, f1: 45, dur: .3, vol: .5 }); }
      else { noise({ dur: .5, f: 6000, f2: 200, vol: .8, atk: .002, type: 'bandpass', q: .6 }); tone({ f0: 70, f1: 30, dur: .9, vol: .8 }); }
    },
    /* musik seram saat duel: dengung rendah sumbang + detak jantung + angin + sengatan nada sumbang. Berhenti sendiri bila layar duel hilang. */
    horrorStart() {
      const c = ctx(); if (!c || H.on) return; H.on = true;
      const bus = c.createGain(); bus.gain.setValueAtTime(0.0001, now()); bus.gain.exponentialRampToValueAtTime(.55, now() + 1.6); bus.connect(out); H.bus = bus; H.nodes = [];
      const drone = (f, type, vol, lfoHz) => { const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(), l = c.createOscillator(), lg = c.createGain();
        o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 420; g.gain.value = vol; l.frequency.value = lfoHz; lg.gain.value = vol * .6; l.connect(lg); lg.connect(g.gain);
        o.connect(fl); fl.connect(g); g.connect(bus); o.start(); l.start(); H.nodes.push(o, l); };
      drone(55, 'sawtooth', .16, .11); drone(58.3, 'sawtooth', .13, .17); drone(82.4, 'triangle', .1, .07); drone(77.8, 'sine', .08, .13);
      const wn = c.createBufferSource(), wf = c.createBiquadFilter(), wg = c.createGain(), wl = c.createOscillator(), wlg = c.createGain();
      wn.buffer = nbuf; wn.loop = true; wf.type = 'bandpass'; wf.frequency.value = 520; wf.Q.value = 6; wg.gain.value = .05; wl.frequency.value = .09; wlg.gain.value = 380; wl.connect(wlg); wlg.connect(wf.frequency);
      wn.connect(wf); wf.connect(wg); wg.connect(bus); wn.start(); wl.start(); H.nodes.push(wn, wl);
      let beat = 0;
      H.tm = setInterval(() => {
        if (!document.getElementById('duel')) return P2.horrorStop();
        if (!ac || ac.state !== 'running') return;
        beat++;
        const t = now(); [0, .22].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(i ? 52 : 64, t + d); o.frequency.exponentialRampToValueAtTime(30, t + d + .2); env(g, t + d, .01, .22, i ? .5 : .75); o.connect(g); g.connect(bus); o.start(t + d); o.stop(t + d + .3); });
        if (beat % 7 === 3) { const f = [466, 494, 659, 698][beat % 4]; [f, f * 1.414].forEach(ff => { const o = ac.createOscillator(), g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(ff, t); o.frequency.exponentialRampToValueAtTime(ff * .93, t + 1.4); v.frequency.value = 6; vg.gain.value = ff * .02; v.connect(vg); vg.connect(o.frequency); const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1400; env(g, t, .5, 1.1, .05); o.connect(fl); fl.connect(g); g.connect(bus); o.start(t); v.start(t); o.stop(t + 1.7); v.stop(t + 1.7); }); }
        if (beat % 11 === 6) noise({ dur: .9, f: 3000, f2: 700, vol: .08, type: 'bandpass', q: 3, atk: .4 });
      }, 900);
    },
    horrorStop() { P2.horrorStop(); },
    unlock() { ctx(); }
  };
})();
