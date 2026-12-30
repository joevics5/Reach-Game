/* Panel vote test: node tools/panel-test.js "Shark Tank"|"Board Pitch" (dev on 3111, demo path). Plays the flow to the end and checks the per-person verdict tags. */
const { chromium } = require('playwright');
(async () => {
  const title = process.argv[2] || 'Shark Tank', out = '/tmp/panel-' + title.replace(/ /g, '_');
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:3111/?all=1', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  const cat = process.argv[3] || 'startup'; await pg.evaluate(c => document.querySelector('.card[data-cat="' + c + '"]').click(), cat); await pg.waitForTimeout(300);
  await pg.evaluate(t => Array.from(document.querySelectorAll('.row')).find(x => x.textContent.includes(t)).click(), title);
  await pg.evaluate(() => { document.getElementById('adult').checked = true; document.getElementById('go').click() }); await pg.waitForTimeout(5000);
  for (let k = 0; k < 30 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
    const near = await pg.evaluate(() => { const W = __FW.W, t = document.getElementById('talk'); if (t.classList.contains('on')) return true; if (W.spot) W.tgt = { x: W.spot.x, z: W.spot.z }; return false });
    if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break } await pg.waitForTimeout(500);
  }
  await pg.waitForTimeout(3000);
  for (let i = 0; i < 30; i++) {
    const st = await pg.evaluate(() => __FW.G.status); if (st !== 'talk') break;
    const dis = await pg.evaluate(() => document.getElementById('send').disabled || document.getElementById('msg').disabled);
    if (!dis) { await pg.fill('#msg', 'We make a solid product, sales are growing 20% a month, and I am asking for a fair deal.'); await pg.click('#send') }
    await pg.waitForTimeout(3000);
    const sk = await pg.$('#skipcl'); if (sk) await sk.click();
  }
  await pg.waitForTimeout(1500);
  const info = await pg.evaluate(() => ({ status: __FW.G.status, end: __FW.G.end, log: Array.from(document.querySelectorAll('#log .m,#log .cue,#log i')).slice(-9).map(e => e.textContent.slice(0, 60)), tags: (__FW.G.grp.agents || []).map(a => a.name + ':' + !!(a.npc ? a.npc.tag : a.tagSp)) }));
  await pg.screenshot({ path: out + '.png' });
  console.log(JSON.stringify({ info, errs }, null, 1)); await b.close();
})();
