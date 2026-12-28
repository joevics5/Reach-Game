/* Smoke test for a challenge: node tools/smoke.js <cat> <id-or-title-words> [outPrefix]   (cat: toasting|friends|startup|speaking|career)
   Needs the dev server (npm run dev -- -p 3111) and Playwright (NODE_PATH=$(npm root -g)).
   It opens the challenge on the demo path, walks to the person, sends two messages and screenshots each step.
   Prints a JSON summary: scene stats, camera, console errors. */
const { chromium } = require('playwright');
(async () => {
  const [cat, idArg, out] = [process.argv[2], process.argv[3], process.argv[4] || '/tmp/smoke'];
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  await pg.goto('http://localhost:3111/?all=1', { waitUntil: 'load' }); await pg.waitForTimeout(4000);
  const sum = {};
  if (process.env.TARGET) await pg.evaluate(t => { __FW.G.target = t; __FW.G.me = t === 'man' ? 'woman' : 'man'; }, process.env.TARGET);
  await pg.evaluate(c => document.querySelector('.card[data-cat="' + c + '"]').click(), cat); await pg.waitForTimeout(300);
  await pg.evaluate(i => { const rows = Array.from(document.querySelectorAll('.row')); const r = /^\d+$/.test(i) ? document.querySelector('.row[data-id="' + i + '"]') : rows.find(x => x.textContent.toLowerCase().includes(i.toLowerCase())); r.click(); }, idArg); await pg.waitForTimeout(500);
  sum.title = await pg.evaluate(() => document.querySelector('#brief h1').textContent);
  await pg.evaluate(() => { const a = document.getElementById('adult'); if (a) a.checked = true; });
  await pg.evaluate(() => document.getElementById('go').click());
  await pg.waitForTimeout(5000);
  sum.status = await pg.evaluate(() => __FW.G.status);
  sum.scene = await pg.evaluate(() => ({ npcs: (__FW.W.npcs || []).length, girls: (__FW.W.girls || []).length, names: (__FW.W.girls || []).map(g => g.p.name), spot: __FW.W.spot || null, mode: __FW.G.ch.mode }));
  await pg.screenshot({ path: out + '-1-explore.png' });
  if (sum.scene.mode === 'chat') {
    const m = await pg.$('#openchat'); if (m) await m.click();
  } else {
    // walk to the first person (or the speaking spot) and start talking
    for (let k = 0; k < 40 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
      const near = await pg.evaluate(() => { const W = __FW.W; const t = document.getElementById('talk'); if (t.classList.contains('on')) return true; const g = W.spot ? W.spot : W.girls[0] && W.girls[0].base; if (g) W.tgt = { x: g.x, z: g.z }; return false; });
      if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; }
      await pg.waitForTimeout(500);
    }
    await pg.waitForTimeout(4000);
  }
  sum.afterWalk = await pg.evaluate(() => __FW.G.status);
  await pg.screenshot({ path: out + '-2-talk.png' });
  for (let n = 1; n <= 2; n++) {
    await pg.fill('#msg', n === 1 ? 'Hi, I am glad I came over. How is your evening going?' : 'That sounds great. Tell me more about that.');
    await pg.click('#send'); await pg.waitForTimeout(4500);
    await pg.screenshot({ path: out + '-' + (2 + n) + '-msg' + n + '.png' });
  }
  sum.log = await pg.evaluate(() => Array.from(document.querySelectorAll('#log .m')).slice(-4).map(e => e.textContent.slice(0, 90)));
  sum.statusEnd = await pg.evaluate(() => __FW.G.status);
  sum.errors = errs.slice(0, 6);
  console.log(JSON.stringify(sum, null, 1)); await b.close();
})().catch(e => { console.log('SMOKE FAIL', e.message); process.exit(1); });
