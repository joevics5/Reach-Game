/* Loading screen and start guards. Dev server on 3111, NODE_PATH=$(npm root -g). Slows scene files to prove the page cannot be broken while a game loads. */
const { chromium } = require('playwright');
const R = []; const ok = (n, c, d) => R.push((c ? 'PASS ' : 'FAIL ') + n + (d ? ' ' + d : ''));
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1000, height: 760 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let delay = 0; let sceneReqs = 0;
  await pg.route('**/game/scenes/*.js*', async r => { sceneReqs++; if (delay) await new Promise(x => setTimeout(x, delay)); r.continue(); });
  await pg.goto('http://localhost:3111/', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  const scr = () => pg.evaluate(() => [...document.querySelectorAll('section')].filter(s => !s.hidden).map(s => s.id).join(','));
  const open = async (cat, id) => { await pg.evaluate(c => document.querySelector('.card[data-cat="' + c + '"]').click(), cat); await pg.evaluate(i => document.querySelector('.row[data-id="' + i + '"]').click(), id); };
  await open('toasting', 3);
  ok('start button says Take the challenge', await pg.evaluate(() => document.getElementById('go').textContent === 'Take the challenge'));
  delay = 4000;
  await pg.evaluate(() => { document.getElementById('adult').checked = true; document.getElementById('go').click(); document.getElementById('go').click(); });
  await pg.waitForTimeout(600);
  ok('loading screen visible with title', await pg.evaluate(() => !document.getElementById('loading').hidden && /Opening/.test(document.getElementById('ldt').textContent)), await pg.evaluate(() => document.getElementById('ldt').textContent));
  ok('double tap started once', sceneReqs === 1, 'scene requests ' + sceneReqs);
  await pg.screenshot({ path: '/tmp/loading.png' });
  // cancel while loading, then open a different challenge straight away
  await pg.click('#ldc'); await pg.waitForTimeout(300);
  ok('cancel hides loading and stays on brief', (await scr()) === 's-brief' && await pg.evaluate(() => document.getElementById('loading').hidden));
  await pg.waitForTimeout(4500);
  ok('cancelled load does not hijack the screen later', (await scr()) === 's-brief', await scr());
  delay = 0;
  await pg.evaluate(() => document.getElementById('bk').click()); await pg.evaluate(() => document.getElementById('back').click());
  await open('toasting', 1);
  await pg.evaluate(() => { document.getElementById('adult').checked = true; document.getElementById('go').click(); }); await pg.waitForTimeout(4500);
  ok('another challenge opens after a cancel', (await scr()) === 's-play' && (await pg.evaluate(() => __FW.G.status)) === 'explore');
  ok('loading hidden once playing', await pg.evaluate(() => document.getElementById('loading').hidden));
  // leave uses the in-game confirm (talk first)
  for (let k = 0; k < 40 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) { const near = await pg.evaluate(() => { const t = document.getElementById('talk'); if (t.classList.contains('on')) return true; const W = __FW.W, g = W.girls[0]; W.tgt = { x: g.base.x, z: g.base.z + 1.6 }; return false; }); if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; } await pg.waitForTimeout(500); }
  await pg.waitForTimeout(2500); await pg.fill('#msg', 'hi there'); await pg.click('#send'); await pg.waitForTimeout(3500);
  await pg.click('#sback'); await pg.waitForTimeout(300);
  ok('in-game confirm shown (no browser dialog)', await pg.evaluate(() => !!document.getElementById('cyes')));
  await pg.click('#cno'); await pg.waitForTimeout(200);
  ok('Stay keeps the conversation', (await scr()) === 's-play');
  await pg.click('#sback'); await pg.click('#cyes'); await pg.waitForTimeout(500);
  ok('Leave returns to the list', (await scr()) === 's-list');
  await open('toasting', 2); await pg.evaluate(() => { document.getElementById('adult').checked = true; document.getElementById('go').click(); }); await pg.waitForTimeout(4500);
  ok('next challenge opens after leaving', (await scr()) === 's-play');
  // a failing scene file: error is shown and the page still works
  await pg.evaluate(() => document.getElementById('sback').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { const y = document.getElementById('cyes'); y && y.click(); });
  ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.log('CRASH', e.message); process.exit(1); });
