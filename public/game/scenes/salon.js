/* Scene: hair saloon (Friendship: Saloon). Waiting chairs in a row, two styling stations with mirrors, a reception desk. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
var RX=7,RZ=6;
function station(sc,x,z){ // mirror on the far wall, a styling chair, a trolley
 bx(sc,1.8,1.5,.06,0xdfeaf2,x,1.7,-RZ+.1);bx(sc,2,.1,.1,0x2a2a30,x,2.5,-RZ+.12);bx(sc,1.8,.9,.3,0x3a3a44,x,.45,-RZ+.3);
 cy(sc,.3,.1,0x222222,x,.08,z);cy(sc,.07,.4,0x888888,x,.3,z);bx(sc,.6,.14,.55,0xc03a4a,x,.58,z);bx(sc,.6,.7,.12,0xc03a4a,x,.95,z+.28);
 bx(sc,.5,.8,.4,0x8a8e98,x+1,.4,z-.9)}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2a30);
 sc.add(new THREE.HemisphereLight(0xffffff,0x8a8a90,.95));var l=new THREE.PointLight(0xfff0e0,.8,18);l.position.set(0,3.2,0);sc.add(l);
 room(sc,RX,RZ,0xe8d8cc,0x4a4a54,0xffffff);
 bx(sc,RX*2,.9,.1,0x8a5a3a,0,.45,RZ-.05);
 station(sc,-3.5,-3.9);station(sc,0,-3.9);station(sc,3.5,-3.9);
 [-3.5,0,3.5].forEach(function(x){obst.push({t:"b",x1:x-.6,x2:x+.6,z1:-4.5,z2:-3.2})});
 // waiting chairs in a row facing the stations, a low table with magazines
 [-1.6,-.8,0,.8,1.6].forEach(function(x,i){chair(sc,x,1.4,Math.PI,[0x3a5a8a,0x3a5a8a,0x3a5a8a,0x3a5a8a,0x3a5a8a][i])});
 bx(sc,1.1,.05,.6,0xc9a46a,3.6,.38,1.4);cy(sc,.05,.36,0x333,3.6,.19,1.4);obst.push({t:"b",x1:3,x2:4.2,z1:1.1,z2:1.7});
 // reception desk by the door, price board, plant
 bx(sc,3,1.05,.8,0x6a4a3a,-4.8,.52,4.2);bx(sc,3.2,.08,.95,0xe8e0d0,-4.8,1.08,4.2);obst.push({t:"b",x1:-6.4,x2:-3.2,z1:3.7,z2:4.7});
 bx(sc,2.4,1.4,.05,0x1a2a3a,-RX+.2,2.2,3);bx(sc,2.1,1,.03,0xffe8a0,-RX+.25,2.2,3);
 cy(sc,.3,.5,0x8a4a2a,5.2,.25,4.6);sp(sc,.5,0x3f8a46,5.2,.95,4.6);
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,1.4,Math.PI,-.45);
 K.person(G.cast[0],{x:.8,y:-.45,z:1.4,h:Math.PI,seat:1,st:"idle"});
 // two stylists with clients, one more person waiting at the end
 guests([[-3.5,-3.4,Math.PI,1,0],[0,-3.4,Math.PI,1,1],[-3.5,-4.4,0,0,1],[0,-4.4,0,0,0],[-1.6,1.4,Math.PI,1,1],[-5.2,4.9,Math.PI,0,0]]);
}
K.scenes.reg("salon",{side:true,fill:{n:1,wander:0},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(.4,1.4,3,1.4,1.0,-1.2),talkLimitZ:-1});
})();
