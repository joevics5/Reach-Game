/* Pro speech-to-text in the browser: fake microphone, /api/stt answered by a stub. Needs mock-supabase on 4010 and dev on 3112 with the SUPABASE_* vars. */
const { chromium } = require('playwright');
const R = []; const ok = (n, c, d) => R.push((c ? 'PASS ' : 'FAIL ') + n + (d ? ' ' + d : ''));
(async () => {
  await fetch('http://localhost:4010/__admin/setpro', { method: 'POST', body: JSON.stringify({ email: 'stt@x.co', tier: 'pro' }) });
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 760 }, permissions: ['microphone'] });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let sttCalls = 0, sttHeaders = null;
  await pg.route('**/api/stt', async r => { sttCalls++; sttHeaders = r.request().headers(); await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ text: 'Hi, is this seat taken?' }) }); });
  await pg.goto('http://localhost:3112/', { waitUntil: 'load' }); await pg.waitForTimeout(3000);
  await pg.click('#acct'); await pg.fill('#aemail', 'stt@x.co'); await pg.click('#asend'); await pg.waitForTimeout(500);
  await pg.fill('#acode', '123456'); await pg.click('#averify'); await pg.waitForTimeout(1200);
  ok('pro plan active', await pg.evaluate(() => /Pro/.test(document.getElementById('acct').textContent)), await pg.evaluate(() => document.getElementById('acct').textContent));
  ok('voice mode is Whisper', await pg.evaluate(() => ReachAccount.voiceMode() === 'stt'));
  await pg.evaluate(() => { document.querySelector('.card[data-cat="toasting"]').click(); document.querySelector('.row[data-id="1"]').click(); document.getElementById('adult').checked = true; document.getElementById('go').click(); });
  await pg.waitForTimeout(4500);
  for (let k = 0; k < 40 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
    const near = await pg.evaluate(() => { const t = document.getElementById('talk'); if (t.classList.contains('on')) return true; const W = __FW.W, g = W.girls[0]; W.tgt = { x: g.base.x, z: g.base.z + 1.6 }; return false; });
    if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; }
    await pg.waitForTimeout(500);
  }
  await pg.waitForTimeout(3000);
  await pg.click('#mic'); await pg.waitForTimeout(1800);
  ok('recording started', await pg.evaluate(() => ReachVoice.recording() && document.getElementById('mic').classList.contains('rec')), await pg.evaluate(() => document.getElementById('micnote').textContent));
  ok('play counted in the stt pool', await pg.evaluate(() => ReachAccount.pool === 'stt' && !!ReachAccount.playId));
  await pg.click('#mic'); await pg.waitForTimeout(1500);
  ok('clip sent to /api/stt with auth and play id', sttCalls === 1 && /^Bearer /.test(sttHeaders.authorization || '') && /^[0-9a-f-]{36}$/.test(sttHeaders['x-play-id'] || ''), 'type=' + (sttHeaders && sttHeaders['content-type']));
  ok('transcript placed in the message box', (await pg.inputValue('#msg')) === 'Hi, is this seat taken?', await pg.inputValue('#msg'));
  await pg.click('#send'); await pg.waitForTimeout(4500);
  ok('transcript sends like typed text', await pg.evaluate(() => __FW.G.turn === 1));
  const plays = await (await fetch('http://localhost:4010/__admin/plays')).json();
  ok('one stt play stored', plays.length === 1 && plays[0].pool === 'stt', JSON.stringify(plays.map(p => p.pool)));
  // free user keeps browser speech recognition
  ok('no page errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.log('CRASH', e.message); process.exit(1); });
