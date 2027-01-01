/* Scene: her family living room (Rizz Relationship: Ask Her Father). Sofa, armchair, family photos, a clock, tea on the table. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,pk=K.pk;
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.4,.3,0,0,1.7,-RZ-.15,w);bx(sc,.3,3.4,RZ*2,0,-RX-.15,1.7,0,w);bx(sc,.3,3.4,RZ*2,0,RX+.15,1.7,0,w);bx(sc,RX*2,3.4,.3,0,0,1.7,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,cc,0,3.45,0)}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
var RX=4.6,RZ=4;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x26241f);
 sc.add(new THREE.HemisphereLight(0xfff4e0,0x7a6a58,.85));var l=new THREE.PointLight(0xffe2b0,.7,11);l.position.set(0,3,0);sc.add(l);
 room(sc,RX,RZ,0xe6dcc8,0xb08a60,0xfaf4ea);
 var rug=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.8),new THREE.MeshLambertMaterial({color:0x5a6e8a}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.02,0);sc.add(rug);bx(sc,3.2,.01,2.4,0xd8cdb0,0,.03,0);
 // family photos and a clock on the back wall, a display cabinet, a window with curtains
 [[-2.4,1.9],[-1.8,2.1],[-1.2,1.85],[1.4,2.0],[2.0,1.8]].forEach(function(p,i){bx(sc,.4,.5,.04,0x5a3a22,p[0],p[1],-RZ+.06);bx(sc,.32,.42,.02,[0xc8b090,0x8aa0b8,0xd8c0a0][i%3],p[0],p[1],-RZ+.09)});
 cy(sc,.22,.06,0xfffff4,.1,2.4,-RZ+.08).rotation.x=Math.PI/2;
 bx(sc,1.5,2.1,.5,0x6a4426,-RX+.9,1.05,-RZ+.5);bx(sc,1.3,1.6,.04,0x9ac0d8,-RX+.9,1.25,-RZ+.76);for(var s=0;s<4;s++)bx(sc,1.3,.03,.4,0x4a2f1c,-RX+.9,.5+s*.45,-RZ+.55);
 obst.push({t:'b',x1:-RX,x2:-RX+1.7,z1:-RZ,z2:-RZ+.8});
 bx(sc,2.2,1.6,.06,0x9ac8e8,RX-.02,1.9,.2).rotation.y=Math.PI/2;bx(sc,.1,2,.5,0xa04a3a,RX-.12,1.5,-1.1);bx(sc,.1,2,.5,0xa04a3a,RX-.12,1.5,1.5);
 // sofa (player) near the front, armchair (father) across a coffee table
 var sf=new THREE.Group();sf.position.set(0,0,1.45);sf.rotation.y=Math.PI;sc.add(sf);bx(sf,2.1,.15,.85,0x7a3a3a,0,.42,0);bx(sf,2.1,.6,.18,0x7a3a3a,0,.75,-.4);bx(sf,.18,.4,.85,0x6a2e2e,-1,.55,0);bx(sf,.18,.4,.85,0x6a2e2e,1,.55,0);
 var ac=new THREE.Group();ac.position.set(0,0,-1.05);sc.add(ac);bx(ac,.9,.14,.85,0x4a3a2a,0,.4,0);bx(ac,.9,.7,.16,0x4a3a2a,0,.82,-.4);bx(ac,.15,.42,.8,0x3a2e22,-.45,.6,0);bx(ac,.15,.42,.8,0x3a2e22,.45,.6,0);
 bx(sc,1.1,.05,.6,0x6a4426,0,.42,.2);[[-.5,-.25],[.5,-.25],[-.5,.25],[.5,.25]].forEach(function(p){bx(sc,.05,.4,.05,0x4a2f1c,p[0]*1.0,.2,.2+p[1])});
 cy(sc,.08,.1,0xffffff,-.2,.5,.2);cy(sc,.08,.1,0xffffff,.25,.5,.15);cy(sc,.12,.14,0xd8d0c0,0,.55,.22);
 obst.push({t:'b',x1:-.75,x2:.75,z1:-.2,z2:.7},{t:'b',x1:-.6,x2:.6,z1:-1.55,z2:-.5});
 // lamp, plant, side table
 cy(sc,.03,1.5,0x333,-2.6,.75,.2);K.cn(sc,.26,.4,0xfff0c8,-2.6,1.6,.2);sp(sc,.45,0x3e8a4a,3.6,.8,-3);cy(sc,.22,.5,0x777,3.6,.25,-3);
 bx(sc,.6,.5,.5,0x6a4426,2.6,.25,.2);obst.push({t:'b',x1:2.3,x2:2.9,z1:-.05,z2:.45});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,1.45,Math.PI,-.45);
 W.spot.via=[{x:1.6,z:2.5},{x:1.6,z:.9},{x:.5,z:.95}];   /* walk round the sofa and sit down from the front */
 K.person(G.cast[0],{x:0,y:-.45,z:-1.05,h:0,seat:1,st:'idle'});
}
K.scenes.reg('familyhome',{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,.2,3.4,1.5,1.15,.45),talkLimitZ:-.4});
})();
