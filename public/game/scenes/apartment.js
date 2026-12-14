/* Scene: the couple's apartment, late evening (Rizz Relationship: Calm the Storm). Open-plan: sofa, kitchen island, dropped bag, rain on the window. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,pk=K.pk;
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.2,.3,0,0,1.6,-RZ-.15,w);bx(sc,.3,3.2,RZ*2,0,-RX-.15,1.6,0,w);bx(sc,.3,3.2,RZ*2,0,RX+.15,1.6,0,w);bx(sc,RX*2,3.2,.3,0,0,1.6,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,cc,0,3.25,0)}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
var RX=4.4,RZ=3.8;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x1c1f2a);
 sc.add(new THREE.HemisphereLight(0xe8e8f0,0x5a5048,.7));var l=new THREE.PointLight(0xffd8a8,.75,10);l.position.set(0,2.9,0);sc.add(l);
 room(sc,RX,RZ,0xd4d0c8,0x9a8068,0xf0ece4);
 // big window with a rainy night city behind the sofa area (back wall)
 var city=tex(128,128,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a2038');g.addColorStop(1,'#3a3a58');x.fillStyle=g;x.fillRect(0,0,w,h);for(var i=0;i<26;i++){var bw=8+(i*7)%14,bh=30+(i*29)%60;x.fillStyle='#14182a';x.fillRect(i*5,h-bh,bw,bh);x.fillStyle='rgba(255,220,140,.8)';for(var j=0;j<4;j++)x.fillRect(i*5+2,h-bh+6+j*12,2,3)}for(var d=0;d<40;d++){x.fillStyle='rgba(200,220,255,.35)';x.fillRect((d*37)%w,(d*53)%h,1,6)}},1,1);
 mesh(sc,new THREE.PlaneGeometry(3.6,1.8),new THREE.MeshBasicMaterial({map:city}),0,1.8,-RZ+.02);bx(sc,3.8,.1,.1,0x2a2a30,0,2.75,-RZ+.07);bx(sc,3.8,.1,.1,0x2a2a30,0,.9,-RZ+.07);
 // sofa along the back, low table, TV on the left wall
 var sf=new THREE.Group();sf.position.set(0,0,-RZ+.9);sc.add(sf);bx(sf,2.3,.16,.9,0x4a5a6a,0,.42,0);bx(sf,2.3,.62,.2,0x4a5a6a,0,.78,-.4);bx(sf,.2,.42,.9,0x3e4c5a,-1.1,.55,0);bx(sf,.2,.42,.9,0x3e4c5a,1.1,.55,0);bx(sf,.5,.4,.12,0xd8a050,-.6,.7,-.2);bx(sf,.5,.4,.12,0x8a3a3a,.55,.7,-.2);
 obst.push({t:'b',x1:-1.2,x2:1.2,z1:-RZ,z2:-RZ+1.4});
 bx(sc,1.1,.06,.55,0x5a4228,0,.38,-1.55);obst.push({t:'b',x1:-.6,x2:.6,z1:-1.85,z2:-1.25});
 bx(sc,.12,.7,1.3,0x151515,-RX+.1,1.2,0.4);bx(sc,.3,.5,1.4,0x3a3a40,-RX+.3,.25,.4);obst.push({t:'b',x1:-RX,x2:-RX+.6,z1:-.4,z2:1.2});
 // kitchen island and fridge on the right
 bx(sc,.9,.95,2.2,0xe8e4dc,RX-1.5,.48,.4);bx(sc,1.0,.05,2.3,0x3a3a3e,RX-1.5,.98,.4);cy(sc,.08,.1,0xc8362a,RX-1.5,1.05,.1);bx(sc,.3,.02,.3,0xffffff,RX-1.5,1.02,.9);
 obst.push({t:'b',x1:RX-2.05,x2:RX-.95,z1:-.8,z2:1.6});
 bx(sc,.8,2,.8,0xcfd2d8,RX-.5,1,-RZ+.6);obst.push({t:'b',x1:RX-1,x2:RX,z1:-RZ,z2:-RZ+1.1});
 // the evening's mess: a dropped bag, shoes, a coat on the floor, keys
 bx(sc,.5,.3,.3,0x2a2a34,.2,.15,1.9);bx(sc,.22,.1,.1,0x8a3a2a,-.5,.05,2.2);bx(sc,.22,.1,.1,0x8a3a2a,-.3,.05,2.3);bx(sc,.7,.04,.5,0x6a7a8a,.8,.02,.6);
 cy(sc,.02,1.6,0x333,-2.6,.8,-2.4);K.cn(sc,.24,.36,0xffe8b8,-2.6,1.7,-2.4);sp(sc,.4,0x3e8a4a,3.7,.7,-3.2);cy(sc,.2,.45,0x777,3.7,.22,-3.2);
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,.95,Math.PI,0);
 K.person(G.cast[0],{x:0,y:0,z:-.65,h:.5,st:'idle'});
}
K.scenes.reg('apartment',{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,.15,3.3,1.55,1.25,.5),talkLimitZ:-.3});
})();
