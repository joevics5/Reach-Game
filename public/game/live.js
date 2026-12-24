/* Reach live voice (Elite). Talks to the Cloudflare relay at /live, which talks to Meta Muse Realtime Voice.
   Muse only hears and speaks: what the character says still comes from the game's own text engine, which this file
   hands to Muse with say(). Half duplex: the microphone is silenced while the character speaks (no echo loop). */
(function () {
  var L = { _ws: null, _name: '', _on: false }, RATE = 24000;
  var ctx = null, stream = null, node = null, src = null, nextAt = 0, playing = [], gate = 0;
  var expect = false, queue = [], opts = null;

  function A() { return window.ReachAccount; }
  /** Live voice needs the relay enabled on the server (cfg.live) and a browser with the audio APIs. */
  L.available = function () {
    var a = A(); return !!(a && a.cfg && a.cfg.live && window.WebSocket && window.AudioContext && window.AudioWorkletNode && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  };
  L.active = function () { return L._on; };
  L.name = function () { return L._name; };
  function ev(type, fields) { return JSON.stringify({ event_id: 'c' + Math.random().toString(36).slice(2, 10), type: type, message: Object.assign({ type: type }, fields || {}) }); }
  function send(s) { if (L._ws && L._ws.readyState === 1) L._ws.send(s); }
  function b64(u8) { var s = '', n = 0x8000; for (var i = 0; i < u8.length; i += n) s += String.fromCharCode.apply(null, u8.subarray(i, i + n)); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

  var WORKLET = 'class P extends AudioWorkletProcessor{constructor(){super();this.buf=[];this.pos=0;this.r=sampleRate/24000;this.acc=0}' +
    'process(i){var c=i[0]&&i[0][0];if(!c)return true;for(var k=0;k<c.length;k++){this.acc+=1;if(this.acc>=this.r){this.acc-=this.r;this.buf.push(c[k])}}' +
    'if(this.buf.length>=2400){var o=new Int16Array(2400);for(var j=0;j<2400;j++){var v=Math.max(-1,Math.min(1,this.buf[j]));o[j]=v<0?v*32768:v*32767}this.buf=this.buf.slice(2400);this.port.postMessage(o.buffer,[o.buffer])}return true}}' +
    'registerProcessor("reach-mic",P)';

  function stopPlayback() { playing.forEach(function (s) { try { s.stop(); } catch (e) { /* */ } }); playing = []; nextAt = 0; }
  function playPcm(u8) {
    if (!ctx) return;
    var n = u8.length >> 1, dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), buf = ctx.createBuffer(1, n, RATE), ch = buf.getChannelData(0);
    for (var i = 0; i < n; i++) ch[i] = dv.getInt16(i * 2, true) / 32768;
    var s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination);
    var t = Math.max(ctx.currentTime + .03, nextAt); s.start(t); nextAt = t + buf.duration; gate = nextAt;
    playing.push(s); s.onended = function () { var k = playing.indexOf(s); if (k >= 0) playing.splice(k, 1); };
  }
  /** True while the character is (or is about to be) speaking, plus a short tail so the room echo is not heard as the player. */
  function speaking() { return expect || (ctx && ctx.currentTime < gate + .35); }
  L.speaking = speaking;

  function status(s) { if (opts && opts.onState) opts.onState(s); }
  function onMsg(e) {
    var j; try { j = JSON.parse(e.data); } catch (x) { return; }
    if (j.reach) {
      if (j.reach === 'limit') { if (opts && opts.onLimit) opts.onLimit(); }
      return;
    }
    var m = j.message || j, t = j.type || m.type;
    if (t === 'session.created') { status('listening'); startMic(); }
    else if (t === 'response.output_audio.delta') { if (expect && m.delta) playPcm(unb64(m.delta)); }
    else if (t === 'response.created') { if (!expect) send(ev('response.cancel')); else status('speaking'); }
    else if (t === 'response.done') { expect = false; status('listening'); next(); }
    else if (t === 'conversation.item.input_audio_transcription.completed') {
      var tx = String(m.transcript || '').trim(); if (tx.length > 1 && opts && opts.onUser) opts.onUser(tx);
    } else if (t === 'error') { if (opts && opts.onError) opts.onError(m.error || m); }
  }

  async function startMic() {
    if (node || !ctx) return;
    try {
      var blob = new Blob([WORKLET], { type: 'application/javascript' }), url = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
      src = ctx.createMediaStreamSource(stream); node = new AudioWorkletNode(ctx, 'reach-mic');
      var silence = new Uint8Array(4800);
      node.port.onmessage = function (m) {
        var pcm = speaking() ? silence : new Uint8Array(m.data);   // keep the stream real-time: Meta closes idle or too-fast sessions
        send(ev('input_audio_buffer.append', { audio: b64(pcm) }));
      };
      src.connect(node);
    } catch (e) { if (opts && opts.onError) opts.onError({ message: 'mic_failed' }); L.stop(); }
  }

  /** Opens the socket for one character's voice. Resolves {ok,left} once the relay has accepted and connected to Meta. */
  function openSocket(name, gender) {
    var a = A(); L._name = name || ''; L._gender = gender || 'woman';
    return a.headers().then(function (h) {
      var token = (h.authorization || '').replace(/^Bearer /, '');
      return new Promise(function (resolve) {
        var ws, done = false, proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
        function fin(r) { if (!done) { done = true; resolve(r); } }
        try { ws = new WebSocket(proto + '//' + location.host + '/live'); } catch (e) { fin({ ok: false, why: 'relay' }); return; }
        L._ws = ws;
        ws.onopen = function () { ws.send(JSON.stringify({ reach: 'auth', token: token, playId: a.playId, name: L._name, gender: L._gender })); };
        ws.onmessage = function (e) {
          if (L._ws !== ws) return;
          var j; try { j = JSON.parse(e.data); } catch (x) { j = {}; }
          if (j.reach === 'ready') { status('connecting'); fin({ ok: true, left: j.left }); }
          onMsg(e);
        };
        ws.onclose = function (e) {
          var why = e.code === 4004 ? 'quota' : e.code === 4003 ? 'plan' : 'relay';
          fin({ ok: false, why: why, code: e.code });
          if (ws._intent || L._ws !== ws) return;          // a planned close (voice change or stop)
          var wasOn = L._on; cleanup(); if (wasOn && opts && opts.onEnd) opts.onEnd(e.code);
        };
        ws.onerror = function () { /* onclose follows */ };
      });
    });
  }
  /** Closes the current socket and waits until the relay has saved the connected seconds (so the next session starts from the right total). */
  function closeSocket() {
    var w = L._ws; L._ws = null; if (!w) return Promise.resolve();
    return new Promise(function (res) {
      w._intent = true; var t = setTimeout(res, 3000);
      w.onclose = function () { clearTimeout(t); res(); };
      try { w.close(1000, 'switch'); } catch (e) { clearTimeout(t); res(); }
    });
  }

  /** Opens a session for opts.name. Resolves {ok:true} when connected, or {ok:false, why} if the relay or microphone is unavailable. */
  L.start = async function (o) {
    if (L._on) return { ok: true };
    opts = o || {};
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
      ctx = new AudioContext(); if (ctx.state === 'suspended') await ctx.resume();
    } catch (e) { cleanup(); return { ok: false, why: 'mic' }; }
    L._on = true;
    var r = await openSocket(opts.name, opts.gender);
    if (!r.ok) cleanup();
    return r;
  };

  /** Another character speaks: reconnect with their voice (about a second), then continue with the queued lines. */
  var switching = false;
  async function switchVoice(name, gender) {
    switching = true; expect = false; stopPlayback(); status('connecting');
    await closeSocket();
    var r = L._on ? await openSocket(name, gender) : { ok: false };
    switching = false;
    if (!r.ok) {
      // keep the game going: those lines are spoken by the browser voice instead, then try the lead's voice again is not needed
      var rest = queue; queue = [];
      rest.forEach(function (q) { if (opts && opts.onFallback) opts.onFallback(q.text, q.name, q.gender); });
      if (L._on) { var was = L._on; cleanup(); if (was && opts && opts.onEnd) opts.onEnd(r.code || 0); }
      return;
    }
    // session.created arrives through onMsg and restarts listening; the queue continues once the socket is up
    next();
  }

  function cleanup() {
    L._on = false; expect = false; queue = []; stopPlayback();
    try { if (node) { node.port.onmessage = null; node.disconnect(); } } catch (e) { /* */ } node = null;
    try { if (src) src.disconnect(); } catch (e) { /* */ } src = null;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null;
    if (ctx) { try { ctx.close(); } catch (e) { /* */ } } ctx = null; gate = 0;
    var w = L._ws; L._ws = null; if (w) { w._intent = true; w.onclose = null; try { w.close(1000, 'bye'); } catch (e) { /* */ } }
  }
  L.stop = function () { var was = L._on; cleanup(); if (was) status('ended'); };

  function next() {
    if (expect || switching || !queue.length || !L._on) return;
    var h = queue[0];
    if (h.name && L._name && h.name !== L._name) { switchVoice(h.name, h.gender); return; }
    queue.shift(); expect = true;
    send(ev('conversation.item.create', { item: { type: 'message', role: 'developer', content: [{ type: 'input_text', text: 'SAY: "' + h.text.replace(/"/g, '\u201d') + '"' }] } }));
    send(ev('response.create'));
  }
  /** Asks Muse to speak a character's line in that character's voice. Returns false only when no live session is open (caller uses the browser voice). */
  L.say = function (text, name, gender) {
    if (!L._on || !text) return false;
    queue.push({ text: String(text).slice(0, 600), name: name || L._name, gender: gender || L._gender }); next(); return true;
  };
  window.ReachLive = L;
})();
