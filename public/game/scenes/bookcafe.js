/* Scene: quiet bookshop cafe lounge (Rizz: Tell Me Your Story). Two armchairs, a low table, shelves to the ceiling, warm lamps. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,pk=K.pk;
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.4,.3,0,0,1.7,-RZ-.15,w);bx(sc,.3,3.4,RZ*2,0,-RX-.15,1.7,0,w);bx(sc,.3,3.4,RZ*2,0,RX+.15,1.7,0,w);bx(sc,RX*2,3.4,.3,0,0,1.7,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,cc,0,3.45,0)}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function armchair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.8,.12,.78,c,0,.4,0);bx(g,.8,.62,.14,c,0,.78,-.36);bx(g,.14,.38,.7,c,-.4,.6,0);bx(g,.14,.38,.7,c,.4,.6,0);[[-.34,-.3],[.34,-.3],[-.34,.3],[.34,.3]].forEach(function(p){cy(g,.03,.2,0x3a2a1a,p[0],.1,p[1])})}
var RX=5,RZ=4.5;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2420);
 sc.add(new THREE.HemisphereLight(0xfff0d8,0x6a5440,.8));var l=new THREE.PointLight(0xffd8a0,.8,12);l.position.set(0,3,0);sc.add(l);
 room(sc,RX,RZ,0xd8c4a4,0x8a5e3c,0xf4ead8);
 // rug
 var rug=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.6),new THREE.MeshLambertMaterial({color:0x7a2f2f}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.02,0);sc.add(rug);bx(sc,3.0,.01,2.2,0xc8a068,0,.03,0);
 // shelves floor to ceiling on the back and left walls, books in colours
 bx(sc,RX*2-.4,3.2,.5,0x4a2f1c,0,1.6,-RZ+.25);
 for(var r=0;r<7;r++)for(var k=0;k<22;k++)bx(sc,.28,.38,.1,[0x9a2a2a,0x2a5a9a,0x2a7a4a,0xc8a02a,0x6a2a8a,0xd8d0c0,0x2a2a2a][(r*3+k)%7],-4.3+k*.4,.35+r*.42,-RZ+.55);
 obst.push({t:'b',x1:-RX,x2:RX,z1:-RZ,z2:-RZ+.7});
 bx(sc,.5,3.2,RZ*2-1,0x4a2f1c,-RX+.25,1.6,0);
 for(var r2=0;r2<7;r2++)for(var k2=0;k2<10;k2++)bx(sc,.1,.38,.28,[0x6a2a8a,0xc8a02a,0x2a5a9a,0xd8d0c0,0x9a2a2a][(r2+k2)%5],-RX+.55,.35+r2*.42,-3.6+k2*.7);
 obst.push({t:'b',x1:-RX,x2:-RX+.7,z1:-RZ,z2:RZ-.5});
 // counter and espresso machine on the right
 bx(sc,.8,1.05,3.2,0x6a4a2a,RX-.5,.52,-1.4);bx(sc,.9,.06,3.3,0xe8e0d0,RX-.5,1.08,-1.4);bx(sc,.4,.35,.4,0xcfcfd4,RX-.45,1.28,-2.2);
 obst.push({t:'b',x1:RX-1,x2:RX,z1:-3.1,z2:.2});
 // armchairs, low table with two cups and a stack of books
 armchair(sc,0,-.95,0,0x3a6a5a);armchair(sc,0,.95,Math.PI,0x8a4a3a);
 cy(sc,.5,.05,0x3a2a1a,0,.42,0);cy(sc,.05,.4,0x3a2a1a,0,.2,0);cy(sc,.06,.07,0xffffff,-.18,.48,.05);cy(sc,.06,.07,0xffffff,.2,.48,-.08);bx(sc,.22,.07,.16,0x9a2a2a,.02,.48,.14);
 obst.push({t:'b',x1:-.65,x2:.65,z1:-.5,z2:.5},{t:'b',x1:-.45,x2:.45,z1:-1.4,z2:-.5});
 // floor lamp, plants, window
 cy(sc,.03,1.6,0x333,2.4,.8,-.4);cn(sc,.28,.4,0xfff0c8,2.4,1.7,-.4);sp(sc,.45,0x3e8a4a,-3.7,.8,3.4);cy(sc,.22,.5,0x777,-3.7,.25,3.4);sp(sc,.4,0x4a9a4a,3.9,.7,3.5);cy(sc,.2,.45,0x777,3.9,.22,3.5);
 bx(sc,2,1.4,.06,0x86b6d8,2.8,1.9,RZ-.02);bx(sc,2.2,.1,.08,0x4a2f1c,2.8,2.65,RZ-.04);
 return {scene:sc,obst:obst}}
function cn(p,r,h,c,x,y,z){return K.cn(p,r,h,c,x,y,z)}
function setup(){
 K.player(0,.95,Math.PI,-.45);
 K.person(G.cast[0],{x:0,y:-.45,z:-.95,h:0,seat:1,st:'idle'});
}
K.scenes.reg('bookcafe',{fill:{n:2},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,0,3.3,1.5,1.1,.45),talkLimitZ:-.4});
})();
