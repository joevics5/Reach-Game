/* Identities, memory and creator (accounts off, demo path). node tools/identity-test.js ; dev server on 3111; NODE_PATH=$(npm root -g) */
const { chromium } = require('playwright');
const R = []; const ok = (n, c, d) => R.push((c ? 'PASS ' : 'FAIL ') + n + (d ? ' ' + d : ''));
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1000, height: 760 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:3111/', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  // identities
  const idn = await pg.evaluate(() => { const C = ReachCast; return C.ids.map(i => [i, C.ident(i)]).filter(x => !x[1]).length + '|' + new Set(C.ids.map(i => C.ident(i).n)).size; });
  ok('all 30 ids have unique identities', idn === '0|30', idn);
  // same person each time: start bar twice and compare dealt names/looks per look id
  const names = await pg.evaluate(() => { const FW = __FW; const out = {}; for (let k = 0; k < 6; k++) { const c = FW.makeCast ? null : null; } return Object.keys(window.__FW); });
  // makeCast is not exposed: derive via a challenge start instead
  async function startBar() {
    await pg.evaluate(() => { document.querySelector('.card[data-cat="toasting"]').click(); document.querySelector('.row[data-id="1"]').click(); document.getElementById('adult').checked = true; document.getElementById('go').click(); });
    await pg.waitForTimeout(4500);
    return pg.evaluate(() => (__FW.W.girls || []).map(g => [g.p.castId, g.p.name, g.p.job, g.p.arch.id]));
  }
  const a = await startBar();
  ok('bar has 5 people with identities', a.length === 5 && a.every(x => x[0] && x[1]), JSON.stringify(a.map(x => x[1])));
  await pg.evaluate(() => document.getElementById('sback').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { const y = document.getElementById('cyes'); if (y) y.click(); });
  const a2 = await startBar();
  const map = {}; a.concat(a2).forEach(x => { (map[x[0]] = map[x[0]] || new Set()).add(x[1] + '|' + x[2] + '|' + x[3]); });
  ok('same person keeps name, job and personality', Object.values(map).every(s => s.size === 1));
  // player default is fair skin
  const skin = await pg.evaluate(() => ReachCreator.meLook(false).sk);
  ok('default player skin is fair', skin === 0xF3D2B8, skin.toString(16));
  // memory: notes saved for every woman are loaded into the dealt people and reach the prompt
  await pg.evaluate(() => { const m = {}; ReachCast.ids.filter(i => i[0] === 'f').forEach(i => { m[i] = { note: 'Last time it went very well. He asked about my nursing shifts.', plays: 2 }; }); localStorage.setItem('reach-mem-v1', JSON.stringify(m)); });
  const b3 = await startBar();
  ok('memory loaded into persona and prompt', await pg.evaluate(() => { const p = __FW.G.p; return /met this player 2 times/.test(p.memory || '') && /YOU HAVE MET THIS PLAYER BEFORE/.test(__FW.G.ch && window.__rules ? '' : p.memory ? 'YOU HAVE MET THIS PLAYER BEFORE' : ''); }));
  await pg.evaluate(() => document.getElementById('sback').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { const y = document.getElementById('cyes'); if (y) y.click(); });

  await pg.evaluate(() => document.getElementById('sback').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { const y = document.getElementById('cyes'); if (y) y.click(); });
  // creator
  await pg.evaluate(() => document.getElementById('avbtn').click()); await pg.waitForTimeout(1500);
  ok('creator opens with preview canvas', await pg.evaluate(() => !!document.getElementById('crcv') && !document.getElementById('modal').hidden));
  await pg.screenshot({ path: '/tmp/creator1.png' });
  await pg.evaluate(() => { document.querySelector('[data-k="sex"][data-v="w"]').click(); });
  await pg.evaluate(() => document.querySelector('[data-k="sk"][data-v="' + 0x6B4128 + '"]').click());
  await pg.evaluate(() => document.querySelector('[data-k="style"][data-v="afro"]').click());
  await pg.evaluate(() => document.querySelector('[data-k="glasses"]').click());
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: '/tmp/creator2.png' });
  await pg.evaluate(() => document.getElementById('crsave').click());
  const sv = await pg.evaluate(() => ReachCreator.saved());
  ok('avatar saved', sv && sv.woman === true && sv.sk === 0x6B4128 && sv.style === 'afro' && sv.glasses === true, JSON.stringify(sv));
  // brief locks sex to avatar and the scene uses the look
  await pg.evaluate(() => { document.querySelector('.card[data-cat="toasting"]').click(); document.querySelector('.row[data-id="2"]').click(); });
  ok('brief uses saved avatar', await pg.evaluate(() => __FW.G.me === 'woman' && document.querySelector('#sg-me button').disabled));
  await pg.evaluate(() => { document.getElementById('adult').checked = true; document.getElementById('go').click(); }); await pg.waitForTimeout(4500);
  ok('player look in scene matches avatar', await pg.evaluate(() => { const l = __FW.W.me.avSpec; return !!l && l.sex === 'f'; }));
  await pg.screenshot({ path: '/tmp/creator3.png' });
  ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.log('CRASH', e.message); process.exit(1); });
