/* node tools/timer-test.js <cat> <title words>: opens a challenge on the demo path, talks, checks the silence nudge (no turn used) and the time-up ending. */
const { chromium } = require('playwright');
(async () => {
  const [cat, idArg] = process.argv.slice(2, 4);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:3111/?all=1'); await pg.waitForTimeout(3500);
  await pg.evaluate(c => document.querySelector('.card[data-cat="' + c + '"]').click(), cat); await pg.waitForTimeout(300);
  await pg.evaluate(i => Array.from(document.querySelectorAll('.row')).find(x => x.textContent.toLowerCase().includes(i.toLowerCase())).click(), idArg); await pg.waitForTimeout(400);
  await pg.evaluate(() => { const a = document.getElementById('adult'); if (a) a.checked = true; document.getElementById('go').click(); }); await pg.waitForTimeout(5000);
  const mode = await pg.evaluate(() => __FW.G.ch.mode);
  if (mode === 'chat') { await pg.click('#contacts .contact'); await pg.waitForTimeout(800); const m = await pg.$('#openchat'); if (m) await m.click(); }
  else for (let k = 0; k < 40 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
    const near = await pg.evaluate(() => document.getElementById('talk').classList.contains('on'));
    if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; }
    if (k === 0) await pg.evaluate(() => { const W = __FW.W; const g = W.spot || (W.girls[0] && W.girls[0].base); if (g) { W.mePos.set(g.x, 0, g.z + 1.2) } });
    await pg.waitForTimeout(500);
  }
  await pg.waitForTimeout(4000);
  const st = () => pg.evaluate(() => ({ s: __FW.G.status, turn: __FW.G.turn, max: __FW.G.maxT, end: __FW.G.end, clk: __FW.G.clk && Math.round(__FW.G.clk.left), msgs: document.querySelectorAll('#log .m').length, exit: !!__FW.W.exit, cry: !!(__FW.W.her && __FW.W.her.crying) }));
  console.log('start', JSON.stringify(await st()));
  await pg.fill('#msg', 'Hi, it is really nice to meet you.'); await pg.click('#send'); await pg.waitForTimeout(4500);
  const a = await st(); console.log('after msg', JSON.stringify(a));
  await pg.evaluate(() => { __FW.G.lastAct = Date.now() - 50000 }); await pg.waitForTimeout(4500);
  const n = await st(); console.log('after silence', JSON.stringify(n), n.turn === a.turn && n.msgs > a.msgs ? 'PASS nudge (no turn used)' : 'FAIL nudge');
  await pg.evaluate(() => { if (__FW.G.clk) __FW.G.clk.left = 1.2 }); await pg.waitForTimeout(8000);
  const e = await st(); console.log('after time up', JSON.stringify(e), e.s === 'ended' ? 'PASS ended' : 'FAIL not ended');
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
