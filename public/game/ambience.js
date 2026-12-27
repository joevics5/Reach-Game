/* Reach ambience: procedural Web Audio background sound for every scene (no audio files).
   ReachAmbience.play(sceneName) / stop() / pause() / resume() / toggle() / enabled().
   Layers: music styles, voices (talking), street, birds, water, wind, office, crowd, clatter, room, fire, crickets, hum. Kept very quiet. */
(function () {
  var A = { on: true, ctx: null, master: null, layers: [], timers: [], scene: null, paused: false, noise: {} };
  try { A.on = localStorage.getItem('reach-amb') !== '0'; } catch (e) {}
  var MASTER = 0.5;

  /* ---------- scene -> layers (levels 0..1) ---------- */
  var MAP = {
    bar: { music: 'jazz', mv: .8, voices: .6, clatter: .3 },
    restaurant: { music: 'piano', mv: .7, voices: .4, clatter: .35 },
    busstop: { street: .8, wind: .2 },
    cafe: { music: 'piano', mv: .5, voices: .5, clatter: .4 },
    street: { street: 1, voices: .3 },
    doubledate: { music: 'piano', mv: .6, voices: .4, clatter: .3 },
    gardenwedding: { music: 'party', mv: .6, voices: .5, birds: .3 },
    riverpark: { birds: .6, water: .5, wind: .3 },
    speeddating: { music: 'lounge', mv: .6, voices: .6 },
    socialevent: { music: 'lounge', mv: .4, voices: .5, clatter: .2 },
    gathering: { music: 'party', mv: .6, voices: .5, wind: .1 },
    bookcafe: { music: 'piano', mv: .4, voices: .3, clatter: .3 },
    familyhome: { room: .6, clatter: .1 },
    apartment: { room: .5, street: .15 },
    lakeside: { water: .6, wind: .3, birds: .3 },
    doorstep: { street: .4, birds: .5 },
    stadium: { crowd: 1 },
    park: { birds: .7, voices: .2, wind: .2 },
    cafeteria: { voices: 1, clatter: .8 },
    club: { voices: .3, room: .3 },
    salon: { hum: .4, voices: .4, music: 'gentle', mv: .4 },
    petpark: { birds: .6, voices: .15, wind: .3 },
    bookshop: { music: 'gentle', mv: .35, voices: .15, room: .3 },
    richbay: { music: 'piano', mv: .35, voices: .3 },
    gym: { music: 'gym', mv: .8, clatter: .3 },
    conference: { voices: .8, clatter: .2 },
    boardroom: { hum: .4, room: .3 },
    sharktank: { hum: .3, voices: .2 },
    shop: { music: 'gentle', mv: .4, voices: .1 },
    clientoffice: { office: .5 },
    loan: { office: .5, voices: .2 },
    citystreet: { street: 1, voices: .3 },
    influencerhub: { music: 'lounge', mv: .5, voices: .2 },
    coworking: { voices: .4, office: .3, music: 'lounge', mv: .25, clatter: .3 },
    networkhall: { voices: .9, music: 'lounge', mv: .3, clatter: .3 },
    wedding: { voices: .6, music: 'party', mv: .3, clatter: .3 },
    graduation: { voices: .7 },
    debate: { voices: .4, room: .2 },
    qa: { voices: .6 },
    press: { voices: .5, hum: .2 },
    campaignhall: { voices: .7 },
    tvstudio: { hum: .35, voices: .25 },
    storycircle: { fire: .7, crickets: .6, wind: .1 },
    interview: { office: .35 },
    electronics: { music: 'gentle', mv: .3, voices: .3, hum: .2 },
    beverage: { music: 'gentle', mv: .35, voices: .2, hum: .3 },
    office: { office: .35 },
    bank: { office: .3, voices: .2 },
    meetingroom: { room: .3, office: .2 },
    teamdesk: { office: .8, voices: .4 },
    rooftop: { music: 'lounge', mv: .5, voices: .6, wind: .15, street: .15 },
    carlot: { street: .5, wind: .2, birds: .1 },
    designstudio: { music: 'lounge', mv: .3, office: .2 }
  };

  /* ---------- plumbing ---------- */
  function ctx() {
    if (!A.ctx) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { A.ctx = new C(); } catch (e) { return null; }
      A.master = A.ctx.createGain(); A.master.gain.value = 0; A.master.connect(A.ctx.destination);
    }
    if (A.ctx.state === 'suspended') { try { A.ctx.resume(); } catch (e) {} }
    return A.ctx;
  }
  // phones only allow audio after a touch: create and resume the context on the first tap anywhere
  function unlock() { ctx(); }
  document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  document.addEventListener('keydown', unlock, { capture: true, passive: true });

  function noise(kind) {   // 4 s looping buffer: white, pink or brown
    if (A.noise[kind]) return A.noise[kind];
    var c = A.ctx, n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), l = 0, b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      if (kind === 'brown') { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; }
      else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
      else d[i] = w;
    }
    return (A.noise[kind] = b);
  }
  function src(kind) { var s = ctx().createBufferSource(); s.buffer = noise(kind); s.loop = true; s.loopStart = 0; s.start(0, Math.random() * 3); return s; }
  function gain(v, to) { var g = ctx().createGain(); g.gain.value = v; if (to) g.connect(to); return g; }
  function filt(type, f, q, to) { var x = ctx().createBiquadFilter(); x.type = type; x.frequency.value = f; if (q != null) x.Q.value = q; if (to) x.connect(to); return x; }
  function every(fn, min, max, L) {   // run fn at random intervals (seconds) until the layer stops
    var id; (function go() { id = setTimeout(function () { if (L.dead) return; if (!A.paused) { try { fn(); } catch (e) {} } go(); }, (min + Math.random() * (max - min)) * 1000); })();
    L.stops.push(function () { clearTimeout(id); });
  }
  function layer(out) { var L = { out: out, stops: [], dead: false }; A.layers.push(L); return L; }
  function env(g, t, a, hold, r, peak) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + r); }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ---------- layers ---------- */
  var B = {
    hum: function (lv) { var L = layer(gain(lv * .22, A.master)), s = src('brown'), f = filt('lowpass', 220, .7, L.out); s.connect(f); var o = ctx().createOscillator(); o.type = 'sine'; o.frequency.value = 100; var og = gain(lv * .02, L.out); o.connect(og); o.start(); L.stops.push(function () { s.stop(); o.stop(); }); return L; },
    room: function (lv) { var L = B.hum(lv * .5); every(function () { var c = ctx(), o = c.createOscillator(), g = gain(0, L.out); o.type = 'square'; o.frequency.value = 1400; var f = filt('bandpass', 1800, 2, g); o.connect(f); g.connect(L.out); env(g, c.currentTime, .002, .004, .03, lv * .05); o.start(); o.stop(c.currentTime + .1); }, 1, 1, L); return L; },
    street: function (lv) {
      var L = layer(gain(1, A.master)), s = src('brown'), f = filt('lowpass', 380, .6, gain(lv * .35, L.out)); s.connect(f); L.stops.push(function () { s.stop(); });
      every(function () {   // a car passing: filtered noise sweeping up then down
        var c = ctx(), t = c.currentTime, n = src('pink'), bp = filt('bandpass', 250, 1.2), g = gain(0, L.out); n.connect(bp); bp.connect(g); var dur = 3 + Math.random() * 2;
        bp.frequency.setValueAtTime(250, t); bp.frequency.linearRampToValueAtTime(900, t + dur * .5); bp.frequency.linearRampToValueAtTime(300, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(lv * .28, t + dur * .5); g.gain.linearRampToValueAtTime(0.0001, t + dur); n.stop(t + dur + .1);
      }, 3, 9, L);
      every(function () { var c = ctx(), t = c.currentTime; [400, 505].forEach(function (fr) { var o = c.createOscillator(), g = gain(0, L.out); o.type = 'square'; o.frequency.value = fr; var lp = filt('lowpass', 900, .5, g); o.connect(lp); env(g, t, .01, .22, .08, lv * .03); o.start(t); o.stop(t + .4); }); }, 18, 40, L);
      return L;
    },
    birds: function (lv) {
      var L = layer(gain(1, A.master));
      every(function () {
        var c = ctx(), t = c.currentTime, base = 2200 + Math.random() * 2000, n = 2 + Math.floor(Math.random() * 3);
        for (var i = 0; i < n; i++) { var o = c.createOscillator(), g = gain(0, L.out), tt = t + i * .14; o.type = 'sine'; o.frequency.setValueAtTime(base, tt); o.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * .5), tt + .09); o.connect(g); env(g, tt, .01, .05, .05, lv * .035); o.start(tt); o.stop(tt + .2); }
      }, .6, 3, L); return L;
    },
    wind: function (lv) { var L = layer(gain(1, A.master)), s = src('pink'), f = filt('bandpass', 500, .5), g = gain(lv * .12, L.out); s.connect(f); f.connect(g); L.stops.push(function () { s.stop(); });
      every(function () { var t = ctx().currentTime; f.frequency.linearRampToValueAtTime(300 + Math.random() * 500, t + 3); g.gain.linearRampToValueAtTime(lv * (.05 + Math.random() * .12), t + 3); }, 2.5, 5, L); return L; },
    water: function (lv) { var L = layer(gain(1, A.master)), s = src('pink'), f = filt('bandpass', 1100, .8), g = gain(lv * .09, L.out); s.connect(f); f.connect(g); L.stops.push(function () { s.stop(); });
      every(function () { var t = ctx().currentTime; f.frequency.linearRampToValueAtTime(700 + Math.random() * 900, t + .6); g.gain.linearRampToValueAtTime(lv * (.05 + Math.random() * .08), t + .6); }, .5, 1.1, L); return L; },
    voices: function (lv) {   // a few mumbling talkers: a buzzing source through moving vowel filters with syllable pulses and pauses
      var L = layer(gain(1, A.master)), c = ctx(), n = 4;
      for (var k = 0; k < n; k++) (function () {
        var o = c.createOscillator(), f1 = filt('bandpass', 700, 4), f2 = filt('bandpass', 1300, 5), g = gain(0, L.out), vib = c.createOscillator(), vg = gain(6, o.frequency);
        o.type = 'sawtooth'; o.frequency.value = 95 + Math.random() * 130; vib.frequency.value = 5; vib.connect(vg); vib.start(); o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); o.start();
        L.stops.push(function () { o.stop(); vib.stop(); });
        var talk = false;
        every(function () {
          var t = c.currentTime;
          if (Math.random() < .35) talk = !talk;   // sentences and pauses
          if (!talk) { g.gain.setTargetAtTime(0, t, .08); return; }
          f1.frequency.setTargetAtTime(450 + Math.random() * 450, t, .03); f2.frequency.setTargetAtTime(1000 + Math.random() * 1200, t, .03);
          o.frequency.setTargetAtTime(90 + Math.random() * 140, t, .05);
          g.gain.setTargetAtTime(lv * .05 * (.5 + Math.random() * .5), t, .03);
        }, .12, .32, L);
      })();
      every(function () {   // now and then a laugh-like burst
        var t = c.currentTime, s = src('white'), bp = filt('bandpass', 1500, 1.5), g = gain(0, L.out); s.connect(bp); bp.connect(g);
        for (var i = 0; i < 4; i++) { g.gain.setValueAtTime(0.0001, t + i * .13); g.gain.linearRampToValueAtTime(lv * .03, t + i * .13 + .03); g.gain.linearRampToValueAtTime(0.0001, t + i * .13 + .11); } s.stop(t + .7);
      }, 6, 16, L);
      return L;
    },
    crowd: function (lv) {   // stadium: a big wash of voices with swells and cheers
      var L = B.voices(lv * 1.6), s = src('pink'), f = filt('bandpass', 700, .4), g = gain(lv * .12, A.master); s.connect(f); f.connect(g); L.stops.push(function () { s.stop(); });
      every(function () { var t = ctx().currentTime; g.gain.linearRampToValueAtTime(lv * (.1 + Math.random() * .22), t + 1.2); g.gain.linearRampToValueAtTime(lv * .1, t + 3.5); }, 5, 12, L); return L;
    },
    clatter: function (lv) { var L = layer(gain(1, A.master)); every(function () { var c = ctx(), t = c.currentTime, o = c.createOscillator(), g = gain(0, L.out); o.type = 'sine'; o.frequency.value = 2400 + Math.random() * 2600; o.connect(g); env(g, t, .002, .01, .12 + Math.random() * .15, lv * .035); o.start(t); o.stop(t + .4); }, .8, 3, L); return L; },
    office: function (lv) {
      var L = B.hum(lv * .8);
      every(function () { var c = ctx(), n = 3 + Math.floor(Math.random() * 7), t = c.currentTime; for (var i = 0; i < n; i++) { var s = src('white'), g = gain(0, L.out), hp = filt('highpass', 2500, .7, g); s.connect(hp); env(g, t + i * (.07 + Math.random() * .08), .001, .004, .02, lv * .06); s.stop(t + i * .16 + .1); } }, 1, 5, L);   // keyboard
      every(function () { var c = ctx(), t = c.currentTime; for (var i = 0; i < 4; i++) { var o = c.createOscillator(), g = gain(0, L.out); o.type = 'sine'; o.frequency.value = i % 2 ? 880 : 1040; o.connect(g); env(g, t + i * .22, .01, .12, .06, lv * .03); o.start(t + i * .22); o.stop(t + i * .22 + .3); } }, 25, 55, L);   // distant phone
      return L;
    },
    fire: function (lv) { var L = layer(gain(1, A.master)), s = src('brown'), f = filt('lowpass', 500, .5, gain(lv * .12, L.out)); s.connect(f); L.stops.push(function () { s.stop(); });
      every(function () { var c = ctx(), t = c.currentTime, n = src('white'), g = gain(0, L.out), hp = filt('highpass', 3000, .7, g); n.connect(hp); env(g, t, .001, .003, .03, lv * .09); n.stop(t + .1); }, .08, .6, L); return L; },
    crickets: function (lv) { var L = layer(gain(1, A.master)); var o = ctx().createOscillator(), g = gain(0, L.out), lfo = ctx().createOscillator(), lg = gain(lv * .012, g.gain); o.type = 'sine'; o.frequency.value = 4300; lfo.frequency.value = 22; lfo.connect(lg); g.gain.value = lv * .012; o.connect(g); o.start(); lfo.start(); L.stops.push(function () { o.stop(); lfo.stop(); }); return L; },
    music: function (style, lv) {
      var S = {
        jazz: { bpm: 92, swing: .18, prog: [[2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 11], [9, 12, 16, 19]], root: [38, 43, 36, 45], keys: .5, bass: .6, hat: .5, kick: 0, wave: 'triangle', lp: 1800 },
        piano: { bpm: 68, swing: 0, prog: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], root: [36, 45, 41, 43], keys: .8, bass: .3, hat: 0, kick: 0, wave: 'sine', lp: 2600, arp: true },
        lounge: { bpm: 100, swing: .08, prog: [[2, 5, 9, 12], [0, 4, 7, 11], [5, 9, 12, 16], [7, 10, 14, 17]], root: [38, 36, 41, 43], keys: .4, bass: .7, hat: .6, kick: .6, wave: 'triangle', lp: 1500 },
        party: { bpm: 112, swing: 0, prog: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], root: [36, 43, 45, 41], keys: .6, bass: .8, hat: .8, kick: .9, wave: 'triangle', lp: 2200 },
        gentle: { bpm: 80, swing: 0, prog: [[0, 4, 7, 11], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 17]], root: [36, 41, 45, 43], keys: .6, bass: .3, hat: 0, kick: 0, wave: 'sine', lp: 2000, arp: true },
        gym: { bpm: 126, swing: 0, prog: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [10, 14, 17]], root: [33, 33, 29, 31], keys: .3, bass: .9, hat: .9, kick: 1, wave: 'sawtooth', lp: 700 }
      }[style] || null;
      if (!S) return null;
      var L = layer(gain(lv * .5, A.master)), lp = filt('lowpass', S.lp, .5, L.out), c = ctx(), step = 60 / S.bpm / 2, next = c.currentTime + .2, i = 0;
      function note(m, t, dur, vol, wave) { var o = c.createOscillator(), g = gain(0, lp); o.type = wave || S.wave; o.frequency.value = mtof(m); o.connect(g); env(g, t, .01, dur * .3, dur, vol); o.start(t); o.stop(t + dur * 1.5 + .1); }
      function tick() {
        if (L.dead) return;
        if (A.paused) { next = c.currentTime + .2; return; }
        while (next < c.currentTime + .6) {
          var bar = Math.floor(i / 8) % 4, pos = i % 8, t = next + (pos % 2 ? step * S.swing : 0), ch = S.prog[bar], r = S.root[bar];
          if (pos % 2 === 0 && S.bass) note(r + (pos === 4 && S.hat ? 7 : 0), t, step * 1.6, .16 * S.bass, 'sine');
          if (S.arp) { if (S.keys) note(60 + ch[pos % ch.length], t, step * 3, .06 * S.keys); }
          else if (pos === 0 || pos === 3 || pos === 6) ch.forEach(function (m, k) { note(60 + m, t + k * .012, step * 2.5, .045 * S.keys); });
          if (S.kick && (pos === 0 || pos === 4)) { var o = c.createOscillator(), g = gain(0, lp); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); o.connect(g); env(g, t, .002, .02, .15, .22 * S.kick); o.start(t); o.stop(t + .3); }
          if (S.hat && pos % 2 === 1) { var n = src('white'), g2 = gain(0, L.out), hp = filt('highpass', 6500, .7, g2); n.connect(hp); env(g2, t, .001, .002, .04, .035 * S.hat); n.stop(t + .12); }
          i++; next += step;
        }
      }
      var id = setInterval(tick, 200); L.stops.push(function () { clearInterval(id); }); tick(); return L;
    }
  };

  /* ---------- public ---------- */
  function clear(fade) {
    var ls = A.layers; A.layers = [];
    ls.forEach(function (L) { L.dead = true; L.stops.forEach(function (f) { try { f(); } catch (e) {} }); try { L.out.disconnect(); } catch (e) {} });
  }
  function level(v, t) { if (A.master) A.master.gain.setTargetAtTime(v, A.ctx.currentTime, t || .6); }
  var R = {
    play: function (scene) {
      R.stop(true); A.scene = scene; var m = MAP[scene];
      if (!m || !A.on || !ctx()) return;
      A.paused = false; A.master.gain.cancelScheduledValues(A.ctx.currentTime); A.master.gain.value = 0;
      ['hum', 'room', 'street', 'birds', 'wind', 'water', 'voices', 'crowd', 'clatter', 'office', 'fire', 'crickets'].forEach(function (k) { if (m[k]) B[k](m[k]); });
      if (m.music) B.music(m.music, m.mv || .5);
      level(MASTER, 1.5);
    },
    stop: function (quick) { level(0, quick ? .05 : .3); var old = A.layers; A.layers = []; setTimeout(function () { old.forEach(function (L) { L.dead = true; L.stops.forEach(function (f) { try { f(); } catch (e) {} }); try { L.out.disconnect(); } catch (e) {} }); }, quick ? 60 : 500); A.scene = quick ? A.scene : null; },
    pause: function () { A.paused = true; if (A.ctx && A.ctx.state === 'running') { level(0, .1); setTimeout(function () { if (A.paused && A.ctx) try { A.ctx.suspend(); } catch (e) {} }, 400); } },
    resume: function () { A.paused = false; if (A.ctx && A.scene && A.on) { try { A.ctx.resume(); } catch (e) {} level(MASTER, .6); } },
    enabled: function () { return A.on; },
    toggle: function () {
      A.on = !A.on; try { localStorage.setItem('reach-amb', A.on ? '1' : '0'); } catch (e) {}
      if (!A.on) R.stop(); else if (A.scene) { var s = A.scene; A.scene = null; R.play(s); }
      return A.on;
    },
    has: function (scene) { return !!MAP[scene]; },
    layersCount: function () { return A.layers.length; },
    map: MAP
  };
  window.ReachAmbience = R;
})();
