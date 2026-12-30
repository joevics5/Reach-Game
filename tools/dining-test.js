const { chromium } = require('playwright');
(async()=>{
 const scene=process.argv[2]||'Second Date';
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:900,height:700}});
 const errs=[];pg.on('pageerror',e=>errs.push('pageerror: '+e.message));
 await pg.goto('http://localhost:3111/?all=1',{waitUntil:'load'});await pg.waitForTimeout(4000);
 await pg.evaluate(()=>document.querySelector('.card[data-cat="toasting"]').click());await pg.waitForTimeout(300);
 await pg.evaluate(i=>{Array.from(document.querySelectorAll('.row')).find(x=>x.textContent.toLowerCase().includes(i.toLowerCase())).click()},scene);await pg.waitForTimeout(500);
 await pg.evaluate(()=>{const a=document.getElementById('adult');if(a)a.checked=true;document.getElementById('go').click()});await pg.waitForTimeout(5000);
 for(let k=0;k<40&&(await pg.evaluate(()=>__FW.G.status))==='explore';k++){
  const near=await pg.evaluate(()=>{const W=__FW.W;const t=document.getElementById('talk');if(t.classList.contains('on'))return true;const g=W.spot?W.spot:W.girls[0]&&W.girls[0].base;if(g)W.tgt={x:g.x,z:g.z};return false});
  if(near){await pg.evaluate(()=>document.getElementById('talk').click());break}await pg.waitForTimeout(500)}
 await pg.waitForTimeout(3000);
 await pg.fill('#msg','Hi, nice place.');await pg.click('#send');
 const out='/tmp/dn-'+scene.replace(/\W/g,'');
 for(const [n,sec] of [[1,20],[2,80]]){
  await pg.waitForTimeout(sec*1000/ (n===1?1:2)); 
  await pg.screenshot({path:out+'-'+n+'.png'});
  console.log(n,JSON.stringify(await pg.evaluate(()=>{const log=Array.from(document.querySelectorAll('#log .m')).slice(-3).map(e=>e.textContent.slice(0,80));return {status:__FW.G.status,log}})));
 }
 console.log('errors',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
