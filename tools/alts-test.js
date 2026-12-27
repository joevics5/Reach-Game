/* Scenes that offer a choice of people: node tools/alts-test.js   (dev server on 3111, Playwright via NODE_PATH=$(npm root -g))
   For each: 3+ approachable people, arrows over them, walk to an EXTRA person, talk, send a message, leave. Screenshots in /tmp/alts-*.png */
const { chromium } = require('playwright');
const R = []; const ok = (n, c, d) => R.push((c ? 'PASS ' : 'FAIL ') + n + (d ? ' ' + d : ''));
const LIST = [['toasting', 3], ['toasting', 10], ['toasting', 13], ['friends', 2], ['friends', 3], ['friends', 4], ['friends', 6], ['friends', 7], ['friends', 8], ['friends', 10], ['friends', 11], ['startup', 6], ['startup', 7], ['startup', 8]];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:3111/?all=1', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  for (const [cat, id] of LIST) {
    await pg.evaluate(() => { const bk = document.getElementById('back'); if (!document.querySelector('.card[data-cat]') && !bk.hidden) bk.click(); });
    await pg.evaluate(c => { if (!document.querySelector('.card[data-cat="' + c + '"]')) document.getElementById('back').click(); document.querySelector('.card[data-cat="' + c + '"]').click(); }, cat); await pg.waitForTimeout(200);
    await pg.evaluate(i => document.querySelector('.row[data-id="' + i + '"]').click(), id); await pg.waitForTimeout(250);
    await pg.evaluate(() => { const a = document.getElementById('adult'); if (a) a.checked = true; document.getElementById('go').click(); });
    for (let k = 0; k < 30; k++) { await pg.waitForTimeout(400); if (await pg.evaluate(() => __FW.G.screen === 'play' && __FW.W.girls && __FW.W.girls.length)) break; }
    await pg.waitForTimeout(800);
    const info = await pg.evaluate(() => { const W = __FW.W; return { scene: __FW.G.ch.scene, n: W.girls.length, names: W.girls.map(g => g.p.name), alts: W.girls.filter(g => g.alt).length, arrows: (W.arrows || []).filter(a => a.visible).length }; });
    const tag = cat + ':' + id + ' ' + info.scene;
    ok(tag + ' has 3+ people to approach', info.n >= 3, JSON.stringify(info.names));
    ok(tag + ' arrows over all of them', info.arrows === info.n, info.arrows + '/' + info.n);
    // walk to the LAST person (an extra one) and talk
    let talked = false;
    for (let k = 0; k < 80; k++) {
      const st = await pg.evaluate(() => { const W = __FW.W, t = document.getElementById('talk'), g = W.girls[W.girls.length - 1]; if (__FW.G.status !== 'explore') return 'moved'; if (t.classList.contains('on') && W.girls[W.sel] === g) return 'near'; W.tgt = { x: g.base.x, z: g.base.z }; return 'walk'; });
      if (st === 'near') { await pg.evaluate(() => document.getElementById('talk').click()); talked = true; break; }
      if (st === 'moved') break; await pg.waitForTimeout(400);
    }
    await pg.waitForTimeout(3500);
    const s1 = await pg.evaluate(() => ({ status: __FW.G.status, who: __FW.G.p.name, head: document.getElementById('chname').textContent, ph: document.getElementById('msg').placeholder, alt: !!__FW.W.girls[__FW.W.sel].alt }));
    ok(tag + ' can talk to an extra person', talked && s1.status === 'talk' && s1.alt && s1.head === s1.who, JSON.stringify(s1));
    if (s1.status === 'talk') {
      await pg.fill('#msg', 'Hi, mind if I say hello?'); await pg.click('#send'); await pg.waitForTimeout(4200);
      const rep = await pg.evaluate(() => document.querySelectorAll('#log .m.her').length);
      ok(tag + ' gets a reply', rep > 0);
      if (id % 3 === 0) await pg.screenshot({ path: '/tmp/alts-' + info.scene + '.png' });
    }
    await pg.evaluate(() => document.getElementById('sback').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { const y = document.getElementById('cyes'); y && y.click(); }); await pg.waitForTimeout(600);
  }
  ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(0);
})().catch(e => { console.log(R.join('\n')); console.log('CRASH', e.message); process.exit(1); });
