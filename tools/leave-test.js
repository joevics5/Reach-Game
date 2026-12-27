/* Leave-then-open-another regression: node tools/leave-test.js   (dev server on 3111, Playwright via NODE_PATH=$(npm root -g))
   For several challenges: open it, optionally walk up and talk, Leave (confirm), then open a different challenge and check it starts. */
const { chromium } = require('playwright');
const R = []; const ok = (n, c, d) => R.push((c ? 'PASS ' : 'FAIL ') + n + (d ? ' ' + d : ''));
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)); });
  await pg.goto('http://localhost:3111/?all=1', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  const open = async (cat, id) => {
    await pg.evaluate(() => { const bk = document.getElementById('back'); });
    await pg.evaluate(c => { if (!document.querySelector('.card[data-cat="' + c + '"]')) document.getElementById('back').click(); }, cat);
    await pg.evaluate(c => document.querySelector('.card[data-cat="' + c + '"]').click(), cat); await pg.waitForTimeout(250);
    await pg.evaluate(i => document.querySelector('.row[data-id="' + i + '"]').click(), id); await pg.waitForTimeout(300);
    await pg.evaluate(() => { const a = document.getElementById('adult'); if (a) a.checked = true; document.getElementById('go').click(); });
    for (let k = 0; k < 30; k++) { await pg.waitForTimeout(500); if (await pg.evaluate(() => __FW.G.screen === 'play' && !document.getElementById('loading') || (document.getElementById('loading') || {}).hidden !== false && __FW.G.screen === 'play')) break; }
    await pg.waitForTimeout(1500);
    return pg.evaluate(() => ({ screen: __FW.G.screen, status: __FW.G.status, title: (__FW.G.ch || {}).t || (__FW.G.ch || {}).title || document.querySelector('#s-play') && 'x' }));
  };
  const talkUp = async () => {
    for (let k = 0; k < 40 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
      const near = await pg.evaluate(() => { const W = __FW.W, t = document.getElementById('talk'); if (t.classList.contains('on')) return true; const g = W.spot ? W.spot : W.girls[0] && W.girls[0].base; if (g) W.tgt = { x: g.x, z: g.z }; return false; });
      if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; } await pg.waitForTimeout(500);
    }
    await pg.waitForTimeout(3500);
  };
  const leave = async () => { await pg.evaluate(() => document.getElementById('sback').click()); await pg.waitForTimeout(400); await pg.evaluate(() => { const y = document.getElementById('cyes'); y && y.click(); }); await pg.waitForTimeout(800); };
  const walk = async () => { await pg.evaluate(() => document.getElementById('walkaway').click()); await pg.waitForTimeout(600); await pg.evaluate(() => { const y = document.getElementById('cyes'); y && y.click(); }); await pg.evaluate(() => { const s = document.getElementById('see'); s && s.click(); }); await pg.waitForTimeout(6000); };
  const toList = async (cat) => { await pg.evaluate(() => { const b = document.getElementById('back'); if (!b.hidden) b.click(); }); await pg.waitForTimeout(300); };
  for (const [c1, i1, c2, i2, msgs] of [['toasting', 2, 'friends', 1, 0], ['toasting', 2, 'toasting', 1, 2], ['career', 1, 'startup', 3, 1]]) {
    const a = await open(c1, i1); ok(`walk-away case: open ${c1}:${i1}`, a.screen === 'play');
    await talkUp(); ok('talking', (await pg.evaluate(() => __FW.G.status)) === 'talk', await pg.evaluate(() => __FW.G.status));
    for (let n = 0; n < msgs; n++) { await pg.fill('#msg', 'Hello there, how are you doing today?'); await pg.click('#send'); await pg.waitForTimeout(4200); }
    await walk();
    const scr = await pg.evaluate(() => __FW.G.screen); ok('review screen after walking away', scr === 'review', scr + ' ' + errs.slice(-2).join('|'));
    await pg.evaluate(() => { const b = document.querySelector('#review button, #rv button'); }); await pg.waitForTimeout(500);
    // go back to the lists the way a player does
    await pg.evaluate(() => { const bs = Array.from(document.querySelectorAll('#review button, #rv button, .cta')).filter(b => b.offsetParent); window.__btns = bs.map(b => b.id + ':' + b.textContent.trim().slice(0, 20)); });
    ok('review buttons', true, JSON.stringify(await pg.evaluate(() => window.__btns)));
    await pg.evaluate(() => document.getElementById('tolist').click()); await pg.waitForTimeout(500);
    const n2 = await open(c2, i2); ok(`after the review, ${c2}:${i2} opens without a reload`, n2.screen === 'play' && n2.status === 'explore', JSON.stringify(n2) + ' ' + errs.filter(e => !/ERR_TUNNEL/.test(e)).slice(-2).join(' | '));
    ok('the new scene is really rendering', await pg.evaluate(() => { const W = __FW.W; return !!(W && W.scene && (W.girls || []).length >= 0 && document.querySelector('canvas').width > 0); }));
    await leave();
  }
  const cases = [
    ['toasting', 2, 'friends', 1, true, 2],      // the Date, talk + 2 messages, leave, then another
    ['toasting', 1, 'toasting', 2, true, 1],     // bar
    ['friends', 1, 'startup', 3, false, 0],      // leave while exploring
    ['speaking', 1, 'career', 1, true, 1],
    ['toasting', 2, 'toasting', 2, true, 0],     // same challenge again
  ];
  for (const [c1, i1, c2, i2, talk, msgs] of cases) {
    const a = await open(c1, i1); ok(`open ${c1}:${i1}`, a.screen === 'play', JSON.stringify(a));
    if (talk) await talkUp();
    for (let n = 0; n < msgs; n++) { await pg.fill('#msg', 'Hello there, how are you doing today?'); await pg.click('#send'); await pg.waitForTimeout(4200); }
    await leave();
    ok(`left ${c1}:${i1} to the list`, await pg.evaluate(() => __FW.G.screen === 'list' || !!document.querySelector('.row')), await pg.evaluate(() => __FW.G.screen));
    const n = await open(c2, i2); ok(`then ${c2}:${i2} opens`, n.screen === 'play' && !!n.title, JSON.stringify(n) + ' ' + errs.slice(-2).join(' | '));
    await leave();
  }
  const real = errs.filter(e => !/ERR_TUNNEL/.test(e)); ok('no page errors', real.length === 0, real.slice(0, 4).join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(0);
})().catch(e => { console.log(R.join('\n')); console.log('CRASH', e.message); process.exit(1); });
