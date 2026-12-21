/* Reach voices. Browser text-to-speech with a different voice for each character, plus recorded speech-to-text for Pro (via /api/stt). */
(function () {
  var V = { on: false, voices: [], KEY: 'reach-tts-v1' };
  try { V.on = localStorage.getItem(V.KEY) === '1'; } catch (e) { /* */ }
  var syn = window.speechSynthesis;
  V.supported = !!syn && !!window.SpeechSynthesisUtterance;
  function load() { if (!V.supported) return; V.voices = (syn.getVoices() || []).filter(function (v) { return /^en/i.test(v.lang); }); }
  if (V.supported) { load(); if (syn.addEventListener) syn.addEventListener('voiceschanged', load); }

  function hash(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  var FEM = /female|woman|samantha|karen|moira|tessa|fiona|victoria|zira|susan|hazel|libby|sonia|aria|jenny|google uk english female|serena|allison|ava|nicky/i;
  var MALE = /\bmale\b|daniel|alex|fred|tom|david|mark|george|ryan|guy|james|oliver|arthur|google uk english male|aaron|rishi/i;
  /** Same name always gets the same voice and pitch, and different names get different ones. */
  V.pick = function (name, gender) {
    var wantF = gender === 'woman' || gender === 'female', pool = V.voices.filter(function (v) { return wantF ? FEM.test(v.name) : MALE.test(v.name); });
    if (!pool.length) pool = V.voices;
    var h = hash(name);
    return { voice: pool.length ? pool[h % pool.length] : null, pitch: (wantF ? 1.05 : .9) + ((h >> 3) % 7) / 40, rate: .95 + ((h >> 6) % 5) / 40 };
  };
  V.speak = function (text, name, gender) {
    if (!V.on || !V.supported || !text) return;
    try {
      var u = new SpeechSynthesisUtterance(String(text)), p = V.pick(name, gender);
      if (p.voice) u.voice = p.voice; u.lang = (p.voice && p.voice.lang) || 'en-US'; u.pitch = p.pitch; u.rate = p.rate;
      syn.speak(u);
    } catch (e) { /* speech is a bonus */ }
  };
  V.stop = function () { try { if (V.supported) syn.cancel(); } catch (e) { /* */ } };
  V.set = function (on) { V.on = !!on; try { localStorage.setItem(V.KEY, on ? '1' : '0'); } catch (e) { /* */ } if (!on) V.stop(); };

  /* ---- recorded speech-to-text (Pro) ---- */
  var rec = null, chunks = [], stream = null, timer = null;
  function mime() { var m = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']; for (var i = 0; i < m.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported(m[i])) return m[i]; return ''; }
  V.recording = function () { return !!rec; };
  V.startRec = async function () {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    var mt = mime(); rec = new MediaRecorder(stream, mt ? { mimeType: mt } : {}); chunks = [];
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.start(); timer = setTimeout(function () { if (rec && rec.state === 'recording') rec.stop(); }, 45000);
  };
  /** Stops and returns the clip as a Blob (null if aborted). */
  V.stopRec = function (abort) {
    return new Promise(function (resolve) {
      if (!rec) { resolve(null); return; }
      var r = rec; clearTimeout(timer);
      function done() { var type = (r.mimeType || 'audio/webm').split(';')[0]; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); rec = null; stream = null; resolve(abort ? null : new Blob(chunks, { type: type })); }
      r.onstop = done;
      if (r.state === 'inactive') done(); else r.stop();
    });
  };
  V.transcribe = async function (blob, headers) {
    headers = headers || {}; headers['content-type'] = blob.type || 'audio/webm';
    var r = await fetch('/api/stt', { method: 'POST', headers: headers, body: blob });
    var j = {}; try { j = await r.json(); } catch (e) { /* */ }
    if (!r.ok) throw { code: j.error || 'stt_failed', status: r.status };
    return j.text || '';
  };
  window.ReachVoice = V;
})();
