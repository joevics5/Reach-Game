/* Scene: hotel conference hall at a business mixer (Startup: The Business Networking Event). Approach mode: 8 professionals at high tables. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,V=K.V,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,shuffle=K.shuffle;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}

var RX=11,RZ=8;
var SLOTS=[[-7.5,-4.6,.4],[-2.5,-5,-.3],[2.5,-5.2,.2],[7.5,-4.4,-.5],[-8,.8,1.2],[-3,1.2,-1],[2,.9,.8],[7,1.4,-1.3]];
var PROS=[
 {job:'a startup founder (food-delivery app)',bio:'Founder of a seed-stage food-delivery app with 40 staff, looking for investors and a head of operations. You talk fast and pitch everyone, but you warm to people who ask about your problem first.'},
 {job:'a venture investor',bio:'Partner at a $300 million early-stage fund, 11 years investing in fintech and health. You meet fifty founders a month, so you only follow up with people who are concrete, honest and brief.'},
 {job:'a recruiter',bio:'Senior technical recruiter at a global talent firm who places engineers and product leads. You are friendly and curious about everyone, and you remember people who are clear about what they want.'},
 {job:'a product designer',bio:'Lead designer at a mid-size software company who freelances on the side and wants better clients. You dislike buzzwords and like people who show real thinking.'},
 {job:'a corporate lawyer',bio:'Partner at a business law firm advising start-ups on contracts and funding. You are precise and a little reserved, and you open up to people who respect your time.'},
 {job:'a marketing director',bio:'Marketing director at a consumer-goods company with a large annual budget, scouting small brands to work with. You enjoy a good story and test it with questions.'},
 {job:'a logistics company owner',bio:'Owner of a regional logistics company with 120 trucks, expanding into e-commerce delivery. You are blunt, practical and value people who do what they say.'},
 {job:'a bank relationship manager',bio:'Relationship manager at a commercial bank who finances small and medium businesses. You are warm and methodical, and you like founders who understand their numbers.'}
];
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x1a1a24);
 sc.add(new THREE.HemisphereLight(0xfff4e6,0x606070,.9));[[-6,3.4,-3],[6,3.4,-3],[-6,3.4,3],[6,3.4,3],[0,3.4,0]].forEach(function(p){var l=new THREE.PointLight(0xfff0d8,.5,16);l.position.set(p[0],p[1],p[2]);sc.add(l)});
 var cp=tex(128,128,function(x,w,h){x.fillStyle='#3a4258';x.fillRect(0,0,w,h);for(var i=0;i<16;i++){x.fillStyle='rgba(255,255,255,.04)';x.fillRect(i*8,0,4,h)}},3,2);
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({map:cp}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 var w=M(0xe6e0d6);bx(sc,RX*2,4.6,.3,0,0,2.3,-RZ-.15,w);bx(sc,.3,4.6,RZ*2,0,-RX-.15,2.3,0,w);bx(sc,.3,4.6,RZ*2,0,RX+.15,2.3,0,w);bx(sc,RX*2,4.6,.3,0,0,2.3,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,4.65,0,M(0xf4f4f4));
 // banner screen, sponsor boards, registration desk near the entrance, refreshment table
 bx(sc,8,2.4,.1,0x1d2a4a,0,2.6,-RZ+.1);bx(sc,6.4,.5,.04,0x4aa8ff,0,3.1,-RZ+.17,MB(0x4aa8ff));bx(sc,4.4,.3,.04,0xffffff,0,2.3,-RZ+.17,MB(0xffffff));
 [-9.5,9.5].forEach(function(x){bx(sc,1.6,2.2,.1,0xf0f0f0,x,1.3,-RZ+.2);bx(sc,1.2,.3,.04,0x3a8ad8,x,1.9,-RZ+.26)});
 bx(sc,3,.95,.8,0x2a2a34,-8,.48,RZ-1.2);bx(sc,3.2,.06,1,0xdddddd,-8,.98,RZ-1.2);obst.push({t:'b',x1:-9.6,x2:-6.4,z1:RZ-1.7,z2:RZ-.7});
 bx(sc,5,.95,.9,0xf2ede0,8.5,.48,-.4);for(var k=0;k<6;k++)cy(sc,.12,.3,[0xd8362a,0x3a8ad8,0xe8c040][k%3],6.6+k*.7,1.15,-.4);obst.push({t:'b',x1:6,x2:11,z1:-.9,z2:.1});
 // high cocktail tables beside each person, plus a few empty ones
 SLOTS.forEach(function(s){cy(sc,.5,.08,0x222,s[0]+.9,1.08,s[1]);cy(sc,.05,1.05,0x333,s[0]+.9,.53,s[1]);cy(sc,.32,.04,0x333,s[0]+.9,.02,s[1]);obst.push({t:'c',x:s[0]+.9,z:s[1],r:.55})});
 [[0,5],[-5,4.6],[5,4.8]].forEach(function(p){cy(sc,.5,.08,0x222,p[0],1.08,p[1]);cy(sc,.05,1.05,0x333,p[0],.53,p[1]);obst.push({t:'c',x:p[0],z:p[1],r:.55})});
 [[-10,-7],[10,-7],[-10,7],[10,7]].forEach(function(p){cy(sc,.3,.5,0x8a4a2a,p[0],.25,p[1]);sp(sc,.5,0x3a9a5a,p[0],.95,p[1]);obst.push({t:'c',x:p[0],z:p[1],r:.45})});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,RZ-1.1,Math.PI);
 var order=shuffle(SLOTS.slice()),pros=shuffle(PROS.slice());
 G.cast.forEach(function(p,i){var s=order[i%order.length],pro=pros[i%pros.length];
  p.job=pro.job;p.bio=pro.bio;p.notInto=false;p.notReason='';p.interest=Math.max(p.interest,36);p.comfort=Math.max(p.comfort,42);p.i0=p.interest;
  K.person(p,{x:s[0],y:0,z:s[1],h:s[2],seat:0,st:pk(['drink','idle','phone'])})});
 // the rest of the room: pairs and wanderers, kept clear of the people to approach
}
K.scenes.reg("networkhall",{fill:{n:4,pairs:3,wander:3},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup});
})();
