// Stand-in for Alibaba's Qwen Audio realtime socket, built from Alibaba's published event names (push-to-talk flow). node tools/mock-qwen.js [port]
// Auth is the Bearer header on the upgrade request; settings come in a session.update after session.created.
// GET /log -> what the mock saw. GET /reset clears it.
const http = require('http'), { WebSocketServer } = require('ws');
const port = +process.argv[2] || 4040, KEY = 'mock-qwen-key';
let log = { sessions: [], rejected: 0 };
const send = (ws, o) => ws.send(JSON.stringify(Object.assign({ event_id: 'e' + Math.random().toString(36).slice(2, 8) }, o)));
const tone = (ms) => { const n = 24 * ms, b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 8) * 6000), i * 2); return b.toString('base64'); };
const srv = http.createServer((req, res) => {
  if (req.url === '/log') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify(log)); }
  if (req.url === '/reset') { log = { sessions: [], rejected: 0 }; return res.end('ok'); }
  res.writeHead(404); res.end();
});
const wss = new WebSocketServer({
  server: srv,
  verifyClient: (info, cb) => {
    const ok = info.req.headers.authorization === 'Bearer ' + KEY;
    if (!ok) log.rejected++;
    ok ? cb(true) : cb(false, 401, 'Unauthorized');
  },
});
wss.on('connection', (ws, req) => {
  const q = new URL(req.url, 'http://x').searchParams;
  const S = { autoReplies: 0, cancels: 0, handshake: null, url: req.url, models: q.getAll('model'), update: null, types: {}, says: [], audioFrames: 0, loud: 0, commits: 0, clears: 0, badItems: 0, strayResponses: 0, closed: null, audioBeforeUpdate: 0 };
  log.sessions.push(S); let pending = null, updated = false, utter = 0;
  send(ws, { type: 'session.created', session: { object: 'realtime.session', model: S.models[0], modalities: ['audio', 'text'], voice: 'longanqian_v3.1', turn_detection: { type: 'server_vad' }, id: 'sess_1' } });
  ws.on('message', (d) => {
    let j; try { j = JSON.parse(d.toString()); } catch { return; }
    const t = j.type; S.types[t] = (S.types[t] || 0) + 1;
    if (t === 'session.update') {
      if (!updated) { updated = true; const s = j.session || {}; S.update = { voice: s.voice, hasInstructions: !!s.instructions, tdNull: s.turn_detection === null, inFmt: s.input_audio_format, outFmt: s.output_audio_format, modalities: s.modalities };
        S.handshake = { keyOk: true, model: S.models[0], hasInstructions: !!s.instructions, rate: 16000, voice: s.voice || null, tdNull: s.turn_detection === null }; }
      send(ws, { type: 'session.updated', session: j.session });
    } else if (t === 'input_audio_buffer.append') {
      if (!updated) S.audioBeforeUpdate++;
      S.audioFrames++; const a = Buffer.from(j.audio || '', 'base64'); if (a.some((x) => x !== 0)) S.loud++;
    } else if (t === 'input_audio_buffer.commit') {
      S.commits++; send(ws, { type: 'input_audio_buffer.committed', item_id: 'item_' + (++utter) });
      // like the Muse mock: one real utterance per session (the Chromium fake microphone beeps forever, later commits are treated as noise)
      if (utter === 1) send(ws, { type: 'conversation.item.input_audio_transcription.completed', item_id: 'item_' + utter, content_index: 0, transcript: 'Hi there, mind if I join you?' });
    } else if (t === 'input_audio_buffer.clear') { S.clears++; send(ws, { type: 'input_audio_buffer.cleared' }); }
    else if (t === 'conversation.item.create') {
      const it = j.item || {}, c = (it.content || [])[0] || {};
      if (it.type !== 'message' || it.role !== 'user' || c.type !== 'input_text' || !/^SAY: "/.test(c.text || '')) { S.badItems++; send(ws, { type: 'error', error: { type: 'invalid_request_error', code: 'bad_item', message: 'bad item' } }); return; }
      pending = c.text; const m = /^SAY: "(.*)"$/s.exec(c.text); if (m) S.says.push(m[1]);
    } else if (t === 'response.create') {
      if (!pending) { S.strayResponses++; send(ws, { type: 'error', error: { type: 'invalid_request_error', code: 'nothing_to_say', message: 'no SAY' } }); return; }
      send(ws, { type: 'response.created', response: { id: 'r1', status: 'in_progress' } });
      for (let i = 0; i < 4; i++) send(ws, { type: 'response.audio.delta', response_id: 'r1', item_id: 'i', output_index: 0, content_index: 0, delta: tone(100) });
      send(ws, { type: 'response.audio_transcript.done', transcript: S.says[S.says.length - 1] });
      send(ws, { type: 'response.done', response: { id: 'r1', object: 'realtime.response', status: 'completed' } }); pending = null;
    } else if (t === 'response.cancel') { send(ws, { type: 'response.done', response: { status: 'cancelled' } }); }
  });
  ws.on('close', (c) => { S.closed = c; });
});
srv.listen(port, () => console.log('mock qwen on', port));
