/* node tools/overview.js <cat> <title words> <out.png> [px py pz tx ty tz]  : opens a challenge and takes an overview shot with a free camera (dev helper) */
const { chromium } = require('playwright');
(async () => {
  const [cat, idArg, out] = process.argv.slice(2, 5); const cam = process.argv.slice(5, 11).map(Number);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1000, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await pg.goto('http://localhost:3111/?all=1', { waitUntil: 'load' }); await pg.waitForTimeout(3500);
  await pg.evaluate(c => document.querySelector('.card[data-cat="' + c + '"]').click(), cat); await pg.waitForTimeout(300);
  await pg.evaluate(i => { const rows = Array.from(document.querySelectorAll('.row')); rows.find(x => x.textContent.toLowerCase().includes(i.toLowerCase())).click(); }, idArg); await pg.waitForTimeout(500);
  await pg.evaluate(() => { const a = document.getElementById('adult'); if (a) a.checked = true; document.getElementById('go').click(); });
  await pg.waitForTimeout(5000);
  const c = cam.length === 6 ? cam : [0, 30, 24, 0, 0, 0];
  await pg.evaluate(c => { __FW.G.status = 'talk'; __FW.W.S.talkCam = () => ({ px: c[0], py: c[1], pz: c[2], tx: c[3], ty: c[4], tz: c[5] }); }, c);
  await pg.waitForTimeout(2500);
  await pg.screenshot({ path: out }); console.log(JSON.stringify(errs)); await b.close();
})();
