// Stand-in for Meta's Muse Realtime Voice socket, built from Meta's published event names. node tools/mock-muse.js [port]
// GET /log -> what the mock saw (handshake summary, event types, SAY texts, close events). POST /reset clears it.
const http = require('http'), { WebSocketServer } = require('ws');
const port = +process.argv[2] || 4030, KEY = 'mock-key';
let log = { sessions: [] };
const env = (type, message) => JSON.stringify({ event_id: 'e' + Math.random().toString(36).slice(2, 8), type, message: Object.assign({ type }, message) });
const tone = (ms) => { const n = 24 * ms, b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 8) * 6000), i * 2); return b.toString('base64'); };
const srv = http.createServer((req, res) => {
  if (req.url === '/log') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify(log)); }
  if (req.url === '/reset') { log = { sessions: [] }; return res.end('ok'); }
  res.writeHead(404); res.end();
});
const wss = new WebSocketServer({ server: srv, path: '/' });
wss.on('connection', (ws) => {
  const S = { handshake: null, types: {}, says: [], audioFrames: 0, loud: 0, closed: null, autoReplies: 0, cancels: 0 };
  log.sessions.push(S); let got = false, spoke = false, pending = null;
  const timer = setTimeout(() => { if (!got) ws.close(4408, 'handshake_timeout'); }, 30000);
  ws.on('message', (d) => {
    let j; try { j = JSON.parse(d.toString()); } catch { return; }
    if (!got) {
      got = true; clearTimeout(timer);
      S.handshake = { keyOk: j.authorization && j.authorization.access_token === KEY, model: j.model, hasInstructions: !!(j.session && j.session.instructions), rate: j.session && j.session.audio && j.session.audio.input && j.session.audio.input.format && j.session.audio.input.format.rate, voice: j.session && j.session.audio && j.session.audio.output && j.session.audio.output.voice || null };
      if (!S.handshake.keyOk) { ws.close(1008, 'bad_key'); return; }
      ws.send(env('session.created', { session: { id: 's1' } })); return;
    }
    const t = (j.message && j.message.type) || j.type; S.types[t] = (S.types[t] || 0) + 1;
    if (t === 'input_audio_buffer.append') {
      S.audioFrames++; const a = Buffer.from(j.message.audio || '', 'base64'); if (a.some((x) => x !== 0)) S.loud++;
      // the first time loud audio arrives, behave like a user turn: speech, transcript, and (like a real model) an unwanted auto reply
      if (S.loud === 3 && !spoke) { spoke = true;
        ws.send(env('input_audio_buffer.speech_started', {})); ws.send(env('input_audio_buffer.speech_stopped', {}));
        ws.send(env('conversation.item.input_audio_transcription.completed', { transcript: 'Hi there, mind if I join you?' }));
        S.autoReplies++; ws.send(env('response.created', {})); ws.send(env('response.output_audio.delta', { delta: tone(100) }));
      }
    } else if (t === 'response.cancel') { S.cancels++; ws.send(env('response.done', { status: 'cancelled' })); }
    else if (t === 'conversation.item.create') { const item = j.message.item || j.message; pending = JSON.stringify(item.content || ''); const m = /SAY: \\"(.*)\\"/.exec(pending); if (m) S.says.push(m[1]); }
    else if (t === 'response.create') {
      if (pending && /SAY:/.test(pending)) { ws.send(env('response.created', {})); for (let i = 0; i < 4; i++) ws.send(env('response.output_audio.delta', { delta: tone(100) }));
        ws.send(env('response.output_audio_transcript.done', { transcript: S.says[S.says.length - 1] })); ws.send(env('response.done', { status: 'completed' })); pending = null; }
    }
  });
  ws.on('close', (c) => { S.closed = c; });
});
srv.listen(port, () => console.log('mock muse on', port));
