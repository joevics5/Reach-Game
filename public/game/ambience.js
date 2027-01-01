/* Reach ambience: procedural Web Audio background sound for every scene (no audio files).
   ReachAmbience.play(sceneName) / stop() / pause() / resume() / toggle() / enabled().
   Layers: music styles, voices (talking), street, birds, water, wind, office, crowd, clatter, room, fire, crickets, hum. Kept very quiet. */
(function () {
  var A = { on: true, ctx: null, master: null, layers: [], timers: [], scene: null, paused: false, noise: {} };
  try { A.on = localStorage.getItem('reach-amb') !== '0'; } catch (e) {}
  var MASTER = 0.5;

  /* ---------- scene -> layers (levels 0..1) ---------- */
  /* crowd events: the room noise plays from the moment the scene opens until the player starts the speech, then only slow music remains */
  var CROWD = { wedding: 1, gardenwedding: 1, graduation: 1, campaignhall: 1, qa: 1, press: 1, debate: 1, tvstudio: 1, rallyhall: 1, stadium: 1, boardroom: 1, sharktank: 1 };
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
    phonechat: { music: 'lounge', mv: .5, room: .15 },
    apartment: { room: .5, street: .15 },
    lakeside: { water: .6, wind: .3, birds: .3 },
    doorstep: { street: .9, birds: .4 },
    stadium: { crowd: 1, music: 'gentle', mv: .3 },
    park: { birds: .7, voices: .2, wind: .2 },
    cafeteria: { voices: 1, clatter: .8 },
    club: { voices: .3, room: .3 },
    rallyhall: { voices: .8, room: .2, music: 'gentle', mv: .3 },
    clubhall: { voices: .9, room: .2, clatter: .15 },
    salon: { hum: .4, voices: .4, music: 'gentle', mv: .4 },
    petpark: { birds: .6, voices: .15, wind: .3 },
    bookshop: { music: 'gentle', mv: .35, voices: .15, room: .3 },
    richbay: { music: 'piano', mv: .35, voices: .3 },
    gym: { music: 'gym', mv: .8, clatter: .3 },
    conference: { voices: .8, clatter: .2 },
    boardroom: { hum: .25, room: .3, music: 'gentle', mv: .12 },
    sharktank: { hum: .3, voices: .25, music: 'gentle', mv: .2 },
    shop: { music: 'gentle', mv: .4, voices: .1 },
    clientoffice: { office: .5 },
    loan: { office: .5, voices: .2 },
    citystreet: { street: 1, voices: .3 },
    influencerhub: { music: 'lounge', mv: .5, voices: .2 },
    coworking: { voices: .4, office: .3, music: 'lounge', mv: .25, clatter: .3 },
    networkhall: { voices: .9, music: 'lounge', mv: .3, clatter: .3 },
    wedding: { voices: .6, music: 'party', mv: .3, clatter: .3 },
    graduation: { voices: .7, music: 'gentle', mv: .3 },
    debate: { voices: .4, room: .2, music: 'gentle', mv: .3 },
    qa: { voices: .6, music: 'gentle', mv: .3 },
    press: { voices: .5, hum: .2, music: 'gentle', mv: .3 },
    campaignhall: { voices: .7, music: 'gentle', mv: .3 },
    tvstudio: { hum: .35, voices: .25, music: 'gentle', mv: .3 },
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
    gymlot: { street: .6, wind: .15, voices: .1, music: 'gentle', mv: .25 },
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

  /* ---------- your own music files (public/music/tracks.json) ---------- */
  var TR = { cfg: null, buf: {}, loading: null };
  function trackCfg() {
    if (TR.cfg) return Promise.resolve(TR.cfg);
    if (!TR.loading) TR.loading = fetch('/music/tracks.json').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (j) { TR.cfg = j || {}; return TR.cfg; });
    return TR.loading;
  }
  function pickTrack(cfg, scene, key) {
    var e = (key && cfg.challenges && cfg.challenges[key]) || (cfg.scenes && cfg.scenes[scene]);
    if (!e) return null;
    if (Array.isArray(e)) e = e[Math.floor(Math.random() * e.length)];
    if (typeof e === 'string') e = { file: e };
    return e && e.file ? e : null;
  }
  function loadBuf(file) {
    if (TR.buf[file]) return TR.buf[file];
    return TR.buf[file] = fetch('/music/' + encodeURI(file)).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (ok, no) { ctx().decodeAudioData(ab, ok, no); }); }).catch(function () { delete TR.buf[file]; return null; });
  }
  function startTrack(e, scene) {
    loadBuf(e.file).then(function (b) {
      if (!b || A.scene !== scene) return;
      var L = layer(gain(0, A.master)), s = ctx().createBufferSource(); s.buffer = b; s.loop = true; s.connect(L.out); s.start(0);
      L.out.gain.setTargetAtTime(e.vol != null ? e.vol : .35, ctx().currentTime, 1.2); L.stops.push(function () { try { s.stop(); } catch (x) {} });
      if (e.stopOnTalk) (A.talkL = A.talkL || []).push({ L: L, s: s });
      if (e.music && CROWD[scene]) (A.musL = A.musL || []).push({ L: L, v: e.vol != null ? e.vol : .35 });
    });
  }
  /* recordings marked stopOnTalk (the office hum in the interview lobby) fade out when the conversation begins */
  function talkStarts() { var c = A.ctx; if (!c) return; (A.talkL || []).forEach(function (x) { try { x.L.out.gain.cancelScheduledValues(c.currentTime); x.L.out.gain.setTargetAtTime(0, c.currentTime, .8); setTimeout(function () { try { x.s.stop(); } catch (e) {} }, 4000); } catch (e) {} }); A.talkL = [];
    /* crowd scenes: the noise fades out above, the music stays but drops to a slow, quiet bed */
    (A.musL || []).forEach(function (x) { try { x.L.out.gain.cancelScheduledValues(c.currentTime); x.L.out.gain.setTargetAtTime(x.v * .45, c.currentTime, 1.5); } catch (e) {} }); A.musL = [];
  }
  /* warm the cache so the files are ready when a scene opens */
  function preloadTracks(scene, key) { trackCfg().then(function (c) { var m = MAP[scene] || {}, seen = {}, add = function (e) { [].concat(e || []).forEach(function (x) { var f = typeof x === 'string' ? x : x && x.file; if (f && !seen[f]) { seen[f] = 1; fetch('/music/' + encodeURI(f)).catch(function () {}); } }); };
    add((key && c.challenges && c.challenges[key]) || (c.scenes && c.scenes[scene])); Object.keys(c.sounds || {}).forEach(function (k) { if (m[k]) add(c.sounds[k]); }); var ss = c.sceneSounds && c.sceneSounds[scene]; Object.keys(ss || {}).forEach(function (k) { add(ss[k]); }); }); }
  /* short effects used by scene events (waiter, neighbours) */
  var FX = { last: 0 };
  function crowdFx(kind) {
    var c = ctx(), t = c.currentTime;
    function burst(dur, f0, f1, q, vol, att) { var n = src('pink'), g = gain(0, A.master), b = filt('bandpass', f0, q, g); n.connect(b); env(g, t, att, dur * .25, dur, vol); b.frequency.setValueAtTime(f0, t); b.frequency.linearRampToValueAtTime(f1, t + dur); n.stop(t + dur + .3); }
    function voices(n, base, dur, vol, glide, type) { for (var i = 0; i < n; i++) { var o = c.createOscillator(), g = gain(0, A.master), bp = filt('bandpass', 500 + Math.random() * 300, 1.2, g), d = Math.random() * .4; o.type = type || 'sawtooth'; o.frequency.setValueAtTime(base * (.85 + Math.random() * .3), t + d); o.frequency.linearRampToValueAtTime(base * glide * (.85 + Math.random() * .3), t + d + dur); o.connect(bp); env(g, t + d, .15, dur * .5, dur, vol / n * 3); o.start(t + d); o.stop(t + d + dur + .4); } }
    if (kind === 'applause') { /* dense clap noise that swells and fades */ var n = src('white'), g = gain(0, A.master), hp = filt('highpass', 1200, .5, g); n.connect(hp); env(g, t, .6, 2.4, 3.2, .28); n.stop(t + 6); }
    else if (kind === 'cheer') { burst(3.2, 900, 1500, .8, .22, .25); voices(7, 420, 2.4, .12, 1.35); }
    else if (kind === 'boo') { voices(9, 190, 2.6, .16, .78, 'sawtooth'); burst(2.6, 300, 200, 1.2, .1, .3); }
    else if (kind === 'murmur') { burst(3.8, 500, 800, .6, .12, 1); voices(6, 160, 3.4, .06, 1.05); }
    else if (kind === 'silence' && A.master) { var v = A.master.gain.value; A.master.gain.setTargetAtTime(v * .25, t, .4); A.master.gain.setTargetAtTime(v, t + 5, .8); }
  }
  /* a crowd reaction: tracks.json "sfx" may map a kind to recordings, otherwise it is generated */
  function react(kind) {
    if (!A.on || A.paused || !A.ctx || !A.master || !kind) return;
    var now = Date.now(); if (now - FX.last < 1500 && kind !== 'silence') return; FX.last = now;
    trackCfg().then(function (cfg) {
      var e = cfg.sfx && cfg.sfx[kind]; if (Array.isArray(e)) e = e[Math.floor(Math.random() * e.length)]; if (typeof e === 'string') e = { file: e };
      if (!e || !e.file) { if (kind === 'laugh') return sfx('laugh'); return crowdFx(kind); }
      loadBuf(e.file).then(function (b) {
        if (!b) return kind === 'laugh' ? sfx('laugh') : crowdFx(kind);
        var c = ctx(), s = c.createBufferSource(), g = gain(0, A.master), t = c.currentTime, d = Math.min(b.duration, 9); s.buffer = b; s.connect(g);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(e.vol != null ? e.vol : .6, t + .25); g.gain.setValueAtTime(e.vol != null ? e.vol : .6, t + Math.max(.3, d - 1.2)); g.gain.linearRampToValueAtTime(0, t + d); s.start(t); s.stop(t + d + .1);
      });
    });
  }
  function sfx(kind) {
    if (!A.on || A.paused || !A.ctx || !A.master) return;
    var c = ctx(), t = c.currentTime;
    if (kind === 'glass') {
      var n = src('white'), g = gain(0, A.master), hp = filt('highpass', 3500, .7, g); n.connect(hp); env(g, t, .001, .01, .25, .22); n.stop(t + .4);
      [3100, 4300, 5600, 6900].forEach(function (f, i) { var o = c.createOscillator(), g2 = gain(0, A.master); o.type = 'sine'; o.frequency.value = f; o.connect(g2); env(g2, t + i * .012, .001, .02, .5, .06); o.start(t); o.stop(t + .7); });
    } else if (kind === 'laugh') {
      var k = 3 + Math.floor(Math.random() * 3), base = 190 + Math.random() * 110;
      for (var i = 0; i < k; i++) { var o2 = c.createOscillator(), g3 = gain(0, A.master), bp = filt('bandpass', 900, 1.4, g3); o2.type = 'sawtooth'; o2.frequency.setValueAtTime(base * (1 - i * .04), t + i * .17); o2.connect(bp); env(g3, t + i * .17, .01, .03, .11, .05 + Math.random() * .02); o2.start(t + i * .17); o2.stop(t + i * .17 + .2); }
    }
  }

  /* ---------- public ---------- */
  function clear(fade) {
    var ls = A.layers; A.layers = [];
    ls.forEach(function (L) { L.dead = true; L.stops.forEach(function (f) { try { f(); } catch (e) {} }); try { L.out.disconnect(); } catch (e) {} });
  }
  function level(v, t) { if (A.master) A.master.gain.setTargetAtTime(v, A.ctx.currentTime, t || .6); }
  var R = {
    play: function (scene, key) {
      if (A.live === scene + '|' + key && A.on) return;   /* already running (started when the challenge was opened) */
      R.stop(true); A.live = scene + '|' + key; A.talkL = []; A.musL = []; A.scene = scene; var m = MAP[scene];
      if (!m || !A.on || !ctx()) return;
      A.paused = false; A.master.gain.cancelScheduledValues(A.ctx.currentTime); A.master.gain.value = 0;
      var LK = ['hum', 'room', 'street', 'birds', 'wind', 'water', 'voices', 'crowd', 'clatter', 'office', 'fire', 'crickets', 'rain'];
      /* tracks.json "sounds": {layer: file | {file,vol}} swaps a generated noise layer for a recording (files in /music/ambience/) */
      trackCfg().then(function (c) { if (A.scene !== scene) return; LK.forEach(function (k) { if (!m[k]) return; var ss = c.sceneSounds && c.sceneSounds[scene], e = ss && k in ss ? ss[k] : c.sounds && c.sounds[k]; if (e === '') return; if (typeof e === 'string') e = { file: e }; if (e && e.file) startTrack({ file: e.file, vol: (e.vol != null ? e.vol : .5) * m[k], stopOnTalk: e.stopOnTalk || !!CROWD[scene] }, scene); else if (B[k]) { var n0 = A.layers.length; B[k](m[k]); if (CROWD[scene]) A.layers.slice(n0).forEach(function (L) { (A.talkL = A.talkL || []).push({ L: L, s: { stop: function () {} } }); }); } }); });
      /* your own file (tracks.json) replaces the generated music for that scene; no entry keeps the generated music */
      var startMusic = function () { trackCfg().then(function (c) { if (A.scene !== scene) return; var e = pickTrack(c, scene, key); if (e) startTrack(Object.assign({ music: true }, e), scene); else if (m.music) { var n1 = A.layers.length; B.music(m.music, m.mv || .5); if (CROWD[scene]) A.layers.slice(n1).forEach(function (L) { (A.musL = A.musL || []).push({ L: L, v: m.mv || .5 }); }); } }); };
      /* the room noise starts at once; where there are voices the music comes in a little later */
      if (m.voices && !CROWD[scene]) setTimeout(function () { if (A.scene === scene && !A.paused) startMusic(); }, 9000); else startMusic();
      level(MASTER, .35);
    },
    stop: function (quick) { if (!quick) A.live = null; level(0, quick ? .05 : .3); var old = A.layers; A.layers = []; setTimeout(function () { old.forEach(function (L) { L.dead = true; L.stops.forEach(function (f) { try { f(); } catch (e) {} }); try { L.out.disconnect(); } catch (e) {} }); }, quick ? 60 : 500); A.scene = quick ? A.scene : null; },
    pause: function () { A.paused = true; if (A.ctx && A.ctx.state === 'running') { level(0, .1); setTimeout(function () { if (A.paused && A.ctx) try { A.ctx.suspend(); } catch (e) {} }, 400); } },
    resume: function () { A.paused = false; if (A.ctx && A.scene && A.on) { try { A.ctx.resume(); } catch (e) {} level(MASTER, .6); } },
    enabled: function () { return A.on; },
    toggle: function () {
      A.on = !A.on; try { localStorage.setItem('reach-amb', A.on ? '1' : '0'); } catch (e) {}
      if (!A.on) R.stop(); else if (A.scene) { var s = A.scene; A.scene = null; R.play(s); }
      return A.on;
    },
    has: function (scene) { return !!MAP[scene]; },
    sfx: sfx, react: react, talk: talkStarts, preload: preloadTracks,
    layersCount: function () { return A.layers.length; },
    map: MAP
  };
  window.ReachAmbience = R;
})();
