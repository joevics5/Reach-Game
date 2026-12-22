/* Accounts e2e: needs tools/mock-supabase.js on 4010 and a dev server on 3112 started with
   SUPABASE_URL=http://localhost:4010 SUPABASE_ANON_KEY=anon SUPABASE_SERVICE_ROLE_KEY=svc. NODE_PATH=$(npm root -g). */
const { chromium } = require('playwright');
const R = []; const ok = (n, c, d) => { R.push((c ? 'PASS ' : 'FAIL ') + n + (d ? ' ' + d : '')); };
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:3112/', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  ok('account chip visible', await pg.evaluate(() => !document.getElementById('acct').hidden && document.getElementById('acct').textContent === 'Sign in'));
  // locked challenge before sign in: friends 5 (Club President) is Pro
  await pg.evaluate(() => document.querySelector('.card[data-cat="friends"]').click());
  ok('lock badge on a Pro challenge', await pg.evaluate(() => document.querySelectorAll('.st.lock').length > 0));
  await pg.evaluate(() => document.querySelector('.row[data-id="5"]').click());
  ok('locked brief says Unlock', await pg.evaluate(() => document.getElementById('go').textContent === 'Unlock with Pro'));
  await pg.evaluate(() => document.getElementById('go').click());
  ok('plans modal opens for locked', await pg.evaluate(() => !document.getElementById('modal').hidden && /Plans/.test(document.getElementById('modal').textContent)));
  await pg.evaluate(() => document.getElementById('mclose').click());
  // free challenge: Break the Ice
  await pg.evaluate(() => document.getElementById('back').click()); await pg.evaluate(() => document.getElementById('back').click()).catch(() => {});
  await pg.evaluate(() => document.querySelector('.card[data-cat="toasting"]').click());
  await pg.evaluate(() => document.querySelector('.row[data-id="1"]').click());
  await pg.evaluate(() => { document.getElementById('adult').checked = true; document.getElementById('go').click(); });
  await pg.waitForTimeout(4500);
  // walk and talk
  for (let k = 0; k < 40 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
    const near = await pg.evaluate(() => { const t = document.getElementById('talk'); if (t.classList.contains('on')) return true; const W = __FW.W, g = W.girls[0]; W.tgt = { x: g.base.x, z: g.base.z + 1.6 }; return false; });
    if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; }
    await pg.waitForTimeout(500);
  }
  await pg.waitForTimeout(3500);
  ok('in talk', (await pg.evaluate(() => __FW.G.status)) === 'talk');
  // first message asks for sign in
  await pg.fill('#msg', 'Hi there, mind if I join you?'); await pg.click('#send'); await pg.waitForTimeout(800);
  ok('sign-in modal on first message', await pg.evaluate(() => /Sign in/.test(document.getElementById('modal').textContent)));
  ok('message kept, not sent', await pg.evaluate(() => document.getElementById('msg').value.length > 0 && __FW.G.turn === 0));
  await pg.fill('#aemail', 'tester@example.com'); await pg.click('#asend'); await pg.waitForTimeout(600);
  await pg.fill('#acode', '123456'); await pg.click('#averify'); await pg.waitForTimeout(1200);
  ok('signed in chip', await pg.evaluate(() => /Free/.test(document.getElementById('acct').textContent)));
  await pg.waitForTimeout(4500);
  ok('message sent after sign-in', await pg.evaluate(() => __FW.G.turn === 1));
  ok('reply arrived', await pg.evaluate(() => document.querySelectorAll('#log .m.her').length > 0));
  ok('play counted (9 left)', await pg.evaluate(() => /9 plays left/.test(document.getElementById('acct').textContent)) || await pg.evaluate(() => document.getElementById('acct').hidden), await pg.evaluate(() => document.getElementById('acct').textContent));
  // pause
  await pg.evaluate(() => document.getElementById('pause').click());
  ok('paused overlay', await pg.evaluate(() => !document.getElementById('pausescr').hidden && __FW.W.run === false));
  await pg.evaluate(() => { document.getElementById('msg').value = 'And you?'; });
  const t0 = await pg.evaluate(() => __FW.W.time); await pg.waitForTimeout(700);
  ok('time frozen while paused', (await pg.evaluate(() => __FW.W.time)) === t0);
  await pg.evaluate(() => document.getElementById('resume').click()); await pg.waitForTimeout(500);
  ok('resumed', await pg.evaluate(() => __FW.W.run === true && document.getElementById('pausescr').hidden));
  ok('time runs after resume', (await pg.evaluate(() => __FW.W.time)) > t0);
  // pause holds replies
  await pg.route('**/api/ai', async r => { await new Promise(x => setTimeout(x, 1500)); r.continue(); });
  await pg.click('#send'); await pg.waitForTimeout(150);
  const nHer = await pg.evaluate(() => document.querySelectorAll('#log .m.her').length);
  await pg.evaluate(() => document.getElementById('pause').click()); await pg.waitForTimeout(3500); await pg.unroute('**/api/ai');
  ok('reply held during pause', (await pg.evaluate(() => document.querySelectorAll('#log .m.her').length)) === nHer);
  await pg.evaluate(() => document.getElementById('resume').click()); await pg.waitForTimeout(1500);
  ok('reply shows after resume', (await pg.evaluate(() => document.querySelectorAll('#log .m.her').length)) > nHer);
  // auth-protected server-side
  const plays = await (await fetch('http://localhost:4010/__admin/plays')).json();
  ok('one play stored with calls', plays.length === 1 && plays[0].ai_calls >= 2, JSON.stringify(plays.map(p => [p.challenge, p.pool, p.ai_calls, p.status])));
  // leave = abandoned
  await pg.evaluate(() => document.getElementById('sback').click()); await pg.waitForTimeout(300); await pg.click('#cyes'); await pg.waitForTimeout(800);
  const plays2 = await (await fetch('http://localhost:4010/__admin/plays')).json();
  ok('left play marked abandoned', plays2[0].status === 'abandoned');
  ok('no page errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.log('TEST CRASH', e.message); process.exit(1); });
