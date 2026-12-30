/* Urgent Plus One: three numbered people, talk to one, let her go, go on to the next. node tools/plusone-test.js (dev on 3111) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
  await pg.goto('http://localhost:3111/?all=1', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  await pg.evaluate(() => { __FW.G.target = 'man'; __FW.G.me = 'woman'; });
  await pg.evaluate(() => document.querySelector('.card[data-cat="toasting"]').click()); await pg.waitForTimeout(300);
  await pg.evaluate(() => Array.from(document.querySelectorAll('.row')).find(x => x.textContent.includes('Plus One')).click()); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const a = document.getElementById('adult'); if (a) a.checked = true; document.getElementById('go').click(); }); await pg.waitForTimeout(4500);
  ok(await pg.evaluate(() => __FW.W.girls.length === 3 && __FW.W.girls.every(g => g.p.gender === 'man')), 'three men on the street');
  for (let i = 1; i <= 3; i++) {
    for (let k = 0; k < 60 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
      const near = await pg.evaluate(() => { const W = __FW.W, t = document.getElementById('talk'); if (t.classList.contains('on')) return true; const g = W.girls.find(x => !x.done); W.auto = null; W.tgt = { x: g.base.x - 1.3, z: g.base.z }; return false });
      if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; }
      await pg.waitForTimeout(500);
    }
    await pg.waitForTimeout(2500);
    ok((await pg.evaluate(() => __FW.G.status)) === 'talk', 'talking to person ' + i);
    await pg.fill('#msg', 'Hi, quick question: would you come to my sister\'s wedding as my plus-one?'); await pg.click('#send'); await pg.waitForTimeout(4500);
    if (i < 3) {
      await pg.click('#walkaway'); await pg.waitForTimeout(2500);
      const lab = await pg.evaluate(() => Array.from(document.querySelectorAll('#acts button')).map(b => b.id + ':' + b.textContent));
      console.log(i, JSON.stringify(lab)); 
      const else_ = await pg.$('#acts button:not(#see)'); const more = await pg.evaluate(() => { const b = Array.from(document.querySelectorAll('#acts button')).find(x => /someone else/i.test(x.textContent)); if (b) { b.click(); return true } return false });
      ok(more, 'offered someone else after person ' + i); await pg.waitForTimeout(1500);
      { const t = await pg.evaluate(() => document.getElementById('tmlab').textContent); const sec = (+t.split(':')[0]) * 60 + (+t.split(':')[1]); ok(sec > 300, 'skipped time carried over (clock ' + t + ')'); }
    }
  }
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
