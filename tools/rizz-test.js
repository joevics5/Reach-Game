/* Rizz pass test: timed ending, crying, coffee contacts and chat layout. node tools/rizz-test.js (dev on 3111, NODE_PATH=$(npm root -g)) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
  const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
  const open = async (cat, words, target) => {
    await pg.goto('http://localhost:3111/?all=1', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
    await pg.evaluate(t => { __FW.G.target = t; __FW.G.me = t === 'man' ? 'woman' : 'man'; }, target);
    await pg.evaluate(c => document.querySelector('.card[data-cat="' + c + '"]').click(), cat); await pg.waitForTimeout(300);
    await pg.evaluate(w => { Array.from(document.querySelectorAll('.row')).find(x => x.textContent.includes(w)).click(); }, words); await pg.waitForTimeout(300);
    await pg.evaluate(() => { const a = document.getElementById('adult'); if (a) a.checked = true; document.getElementById('go').click(); });
    await pg.waitForTimeout(4500);
  };
  const walkTalk = async () => {
    for (let k = 0; k < 40 && (await pg.evaluate(() => __FW.G.status)) === 'explore'; k++) {
      const near = await pg.evaluate(() => { const W = __FW.W, t = document.getElementById('talk'); if (t.classList.contains('on')) return true; const g = W.spot ? W.spot : W.girls[0] && W.girls[0].base; if (!g) return false; W.auto = null; W.tgt = { x: g.x, z: g.z }; return false });
      if (near) { await pg.evaluate(() => document.getElementById('talk').click()); break; }
      await pg.waitForTimeout(500);
    }
    await pg.waitForTimeout(3500);
  };
  // 1. brief wording follows the chosen person; list hides the 8 and numbers 01.. in order
  await pg.goto('http://localhost:3111/', { waitUntil: 'load' }); await pg.waitForTimeout(3000);
  await pg.evaluate(() => document.querySelector('.card[data-cat="toasting"]').click()); await pg.waitForTimeout(300);
  const rows = await pg.evaluate(() => Array.from(document.querySelectorAll('.row')).map(r => r.textContent.replace(/\s+/g, ' ').slice(0, 60)));
  console.log(rows.join('\n'));
  ok(rows.length === 8, 'Rizz shows 8 challenges (got ' + rows.length + ')');
  ok(/^01/.test(rows[0]) && /^08/.test(rows[7]), 'numbers run 01..08');
  await pg.evaluate(() => { __FW.G.target = 'man'; }); await pg.evaluate(() => Array.from(document.querySelectorAll('.row')).find(x => x.textContent.includes('Father')).click()); await pg.waitForTimeout(300);
  ok(/His Father's Approval/.test(await pg.textContent('#b-t')), 'Ask His Father title for a man');
  await pg.evaluate(() => { document.querySelectorAll('#sg-t button')[0].click() }); await pg.waitForTimeout(300);
  console.log('toggle ->', await pg.textContent('#b-t'), '|', await pg.textContent('#b-g'));
  // 2. timed ending: Last Bus clock runs out -> closing reply -> ended
  await open('toasting', 'Bus Stop', 'man'); await walkTalk();
  ok((await pg.textContent('#tmlab')) === '5:00', 'Last Bus clock starts at 5:00');
  await pg.fill('#msg', 'Hi, is this the last bus?'); await pg.click('#send'); await pg.waitForTimeout(4500);
  await pg.evaluate(() => { __FW.G.clk.left = 0.4; }); await pg.waitForTimeout(6000);
  const st = await pg.evaluate(() => ({ s: __FW.G.status, e: __FW.G.end, t: document.getElementById('tmlab').textContent }));
  console.log(JSON.stringify(st)); ok(st.s === 'ended', 'time up ends the chat with a closing reply (' + st.e + ')');
  // 3. cry
  await open('toasting', 'Break Up', 'woman'); await walkTalk();
  await pg.evaluate(() => { __FW.W.her.setCry(true); __FW.W.her.moodT = -1; });
  await pg.waitForTimeout(1200); await pg.screenshot({ path: '/tmp/cry.png' });
  ok(await pg.evaluate(() => __FW.W.her.crying === true && __FW.W.her.tears.length === 2), 'tears attached');
  // 4. coffee by text
  await open('toasting', 'Coffee Date', 'woman');
  const n = await pg.evaluate(() => document.querySelectorAll('#contacts .contact, #contacts button, #contacts > *').length);
  console.log('contacts', n); ok(n >= 12, 'at least 12 contacts');
  await pg.screenshot({ path: '/tmp/coffee1.png' });
  await pg.evaluate(() => { const c = document.querySelector('#contacts .contact, #contacts button'); c.click(); }); await pg.waitForTimeout(1500);
  await pg.screenshot({ path: '/tmp/coffee2.png' });
  const logTxt = await pg.evaluate(() => document.getElementById('log').textContent);
  ok(!/private chat/i.test(logTxt), 'intro line is not inside the chat: [' + logTxt.slice(0, 60) + ']');
  console.log('pgoal:', await pg.textContent('#pgoal'));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
