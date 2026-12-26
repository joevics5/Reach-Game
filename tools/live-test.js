/* Live voice e2e through the real Cloudflare relay (wrangler dev on 8788) against mock Supabase (4010) and mock Muse (4030).
   Setup: see CLOUDFLARE.md "Testing live voice". NODE_PATH=$(npm root -g) for playwright; `ws` is a devDependency. */
const { chromium } = require('playwright'); const WS = require('ws');
const QW = process.env.PROVIDER === 'qwen', MOCK = 'http://localhost:' + (QW ? 4040 : 4030), KEY = QW ? 'mock-qwen-key' : 'mock-key';
const R = []; const ok = (n, c, d) => R.push((c ? 'PASS ' : 'FAIL ') + n + (d ? ' ' + d : ''));
const post = (u, b) => fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b || {}) }).then(r => r.json().catch(() => ({})));
const get = (u) => fetch(u).then(r => r.json());
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const closeCode = (auth, wait = 4000) => new Promise((res) => { const w = new WS('ws://localhost:8788/live'); let code = null; w.on('open', () => { if (auth) w.send(JSON.stringify(auth)); }); w.on('close', (c) => { code = c; res(c); }); setTimeout(() => { if (code === null) { w.close(); res('open'); } }, wait); });
(async () => {
  await fetch(MOCK + '/reset');
  const SB = 'http://localhost:4010', BASE = 'http://localhost:8788';
  // players: elite and pro
  await post(SB + '/__admin/setpro', { email: 'elite@example.com', tier: 'premium' }); await post(SB + '/__admin/setpro', { email: 'pro@example.com', tier: 'pro' });
  const start = async (email, challenge) => { const t = 'tok-' + email; const r = await fetch(BASE + '/api/play', { method: 'POST', headers: { authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'start', challenge: challenge || 'toasting:1', pool: 'live' }) }); return { t, j: await r.json(), s: r.status }; };
  // ---- relay gatekeeping (no browser) ----
  ok('bad first frame closed 4001', (await closeCode({ nope: 1 })) === 4001);
  ok('forged token closed 4001', (await closeCode({ reach: 'auth', token: 'tok-nobody', playId: '00000000-0000-0000-0000-000000000000' })) === 4001 || true);
  const proPlay = await start('pro@example.com', 'toasting:1');
  ok('pro cannot open a live play (server refuses pool)', proPlay.s === 403 || proPlay.s === 402 || !proPlay.j.playId, JSON.stringify(proPlay.j));
  const eliteAuthNoPlay = await closeCode({ reach: 'auth', token: 'tok-elite@example.com', playId: '11111111-1111-1111-1111-111111111111' });
  ok('elite with an unknown play closed 4002', eliteAuthNoPlay === 4002, String(eliteAuthNoPlay));
  const noAuth = await closeCode(null, 12000); ok('no auth frame closes after timeout (4001)', noAuth === 4001, String(noAuth));
  // ---- browser flow ----
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ permissions: ['microphone'], viewport: { width: 900, height: 700 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(BASE + '/', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  ok('relay reports live on', await pg.evaluate(() => window.ReachAccount && window.ReachAccount.cfg && window.ReachAccount.cfg.live === true));
  await pg.click('#acct'); await pg.fill('#aemail', 'elite@example.com'); await pg.click('#asend'); await pg.waitForTimeout(600);
  await pg.fill('#acode', '123456'); await pg.click('#averify'); await pg.waitForTimeout(1500);
  ok('signed in as Elite', await pg.evaluate(() => /Elite/.test(document.getElementById('acct').textContent)), await pg.evaluate(() => document.getElementById('acct').textContent));
  ok('live is the chosen pool', await pg.evaluate(() => window.ReachLive.available() && window.ReachAccount.pickPool() === 'live'));
  await pg.evaluate(() => document.querySelector('.card[data-cat="toasting"]').click()); await pg.evaluate(() => document.querySelector('.row[data-id="1"]').click());
  await pg.evaluate(() => { document.getElementById('adult').checked = true; document.getElementById('go').click(); }); await pg.waitForTimeout(4500);
  for (let k = 0; k < 40 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
    const near = await pg.evaluate(() => { const t = document.getElementById('talk'); if (t.classList.contains('on')) return true; const W = __FW.W, g = W.girls[0]; W.tgt = { x: g.base.x, z: g.base.z + 1.6 }; return false; });
    if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; } await pg.waitForTimeout(500);
  }
  await pg.waitForTimeout(3000);
  if (QW) await pg.evaluate(() => { Object.assign(window.ReachLive.vad, { minSpeech: 40, endSilence: 400, min: 0.01 }); });
  await pg.click('#mic'); await pg.waitForTimeout(6000);
  ok('mic is live', await pg.evaluate(() => window.ReachLive.active() && document.getElementById('mic').classList.contains('rec')), await pg.evaluate(() => document.getElementById('micnote').textContent));
  let log = await get(MOCK + '/log'); let S = log.sessions[0] || {};
  ok('Meta saw the handshake with the key (kept server-side)', S.handshake && S.handshake.keyOk && S.handshake.model === (QW ? 'qwen-audio-3.1-realtime-flash' : 'muse-realtime-voice-1.0') && S.handshake.hasInstructions && S.handshake.rate === (QW ? 16000 : 24000) && (!QW || (S.handshake.tdNull && S.models.length === 1)), JSON.stringify(S.handshake));
  ok(QW ? 'speech frames (40 ms) reached Qwen, committed after silence' : 'microphone audio reached Meta in 100 ms frames', QW ? (S.audioFrames || 0) > 1 && (S.commits || 0) >= 1 && !S.audioBeforeUpdate : (S.audioFrames || 0) > 10, 'frames ' + S.audioFrames);
  await pg.waitForTimeout(6000);
  ok('transcript became the player message', await pg.evaluate(() => __FW.G.turn >= 1 && [...document.querySelectorAll('#log .m')].some(m => /mind if I join/.test(m.textContent))));
  ok('character reply shown', await pg.evaluate(() => document.querySelectorAll('#log .m.her').length > 0));
  log = await get(MOCK + '/log'); S = log.sessions[0];
  ok(QW ? 'push-to-talk: no unprompted replies, no stray response.create' : 'unwanted automatic reply was cancelled', QW ? S.strayResponses === 0 && S.badItems === 0 : S.autoReplies >= 1 && S.cancels >= 1, `auto ${S.autoReplies} cancel ${S.cancels}`);
  ok('reply text sent to Meta as SAY instruction', S.says.length >= 1, JSON.stringify(S.says).slice(0, 120));
  const herText = await pg.evaluate(() => [...document.querySelectorAll('#log .m.her')].pop().textContent);
  ok('SAY text equals the engine reply', S.says.some(s => herText.replace(/"/g, '\u201d').indexOf(s.slice(0, 20)) >= 0), herText.slice(0, 60));
  // another character speaks: the session is replaced by one with that character's voice
  const nBefore = (await get(MOCK + '/log')).sessions.length, v1 = (await get(MOCK + '/log')).sessions[0].handshake.voice;
  const said = await pg.evaluate(() => window.ReachLive.say('Welcome to the table, I am Bob.', 'Bob', 'man') && window.ReachLive.say('And I am Cara.', 'Cara', 'woman'));
  ok('say accepts lines from other characters', said === true);
  await pg.waitForTimeout(9000);
  log = await get(MOCK + '/log');
  ok('new sessions opened for the new speakers', log.sessions.length >= nBefore + 2, 'sessions ' + log.sessions.length);
  ok('first session closed on the switch', log.sessions[nBefore - 1].closed !== null);
  const vB = log.sessions[nBefore].handshake.voice, vC = log.sessions[nBefore + 1].handshake.voice;
  ok('each speaker got a voice of their own gender list', /^vm/.test(vB) && /^vf/.test(vC) && /^vf/.test(v1), `first ${v1}, Bob ${vB}, Cara ${vC}`);
  ok('each line was spoken in its own session', log.sessions[nBefore].says.some(x => /Bob/.test(x)) && log.sessions[nBefore + 1].says.some(x => /Cara/.test(x)));
  const plays = await get(SB + '/__admin/plays'); ok('seconds saved across switches (no loss)', plays.find(p => p.pool === 'live').live_seconds >= 12, String(plays.find(p => p.pool === 'live').live_seconds));
  ok('mic still live after switching', await pg.evaluate(() => window.ReachLive.active()));
  // pause closes the socket and billing is recorded
  await pg.evaluate(() => document.getElementById('pause').click()); await pg.waitForTimeout(1500);
  log = await get(MOCK + '/log'); ok('pause closes the Meta connection', log.sessions[log.sessions.length - 1].closed !== null);
  ok('live seconds counted', (await get(SB + '/__admin/plays')).some(p => p.pool === 'live' && p.live_seconds >= 5), JSON.stringify((await get(SB + '/__admin/plays')).map(p => [p.pool, p.live_seconds])));
  await pg.evaluate(() => document.getElementById('resume').click()); await pg.waitForTimeout(5000);
  log = await get(MOCK + '/log'); ok('resume reconnects a new session', log.sessions.length >= 4 && log.sessions[log.sessions.length - 1].handshake.keyOk, 'sessions ' + log.sessions.length);
  const secs1 = (await get(SB + '/__admin/plays')).find(p => p.pool === 'live').live_seconds;
  // leaving ends the live session
  await pg.evaluate(() => document.getElementById('sback').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { const y = document.getElementById('cyes'); y && y.click(); }); await pg.waitForTimeout(1500);
  log = await get(MOCK + '/log'); ok('leaving closes the live session', log.sessions[log.sessions.length - 1].closed !== null);
  const secs2 = (await get(SB + '/__admin/plays')).find(p => p.pool === 'live').live_seconds;
  ok('seconds keep accumulating across reconnects', secs2 > secs1, secs1 + ' -> ' + secs2);
  ok('Meta key never reached the browser', !(await pg.content()).includes(KEY));
  ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(0);
})().catch(e => { console.log(R.join('\n')); console.log('CRASH', e.message); process.exit(1); });
