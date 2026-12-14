/* Scene: independent bookshop (Friendship: Shopping). Wall shelves, a centre display table of books, a till. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}

var RX=7,RZ=6;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2a30);
 sc.add(new THREE.HemisphereLight(0xffffff,0x8a8a90,.95));var l=new THREE.PointLight(0xfff0d8,.8,18);l.position.set(0,3.2,0);sc.add(l);
 room(sc,RX,RZ,0xd8c6a8,0x8a6a4a,0xfff4e0);
 var cols=[0xb03a3a,0x2f5f9a,0x3a8a5a,0xd0a030,0x7a3a8a,0xe8e0d0];
 function shelf(x,z,w,d,ry){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;sc.add(g);bx(g,w,2.4,d,0x6a4a2a,0,1.2,0);for(var r=0;r<5;r++)for(var k=0;k<Math.floor(w/.22);k++)bx(g,.16,.26,.04,cols[(r*3+k)%6],-w/2+.2+k*.22,.35+r*.45,d/2+.01);return g}
 shelf(0,-RZ+.35,RX*2-.6,.5);shelf(-RX+.35,0,RZ*2-.6,.5,Math.PI/2);shelf(RX-.35,-1,RZ*2-2.4,.5,-Math.PI/2);
 obst.push({t:"b",x1:-RX,x2:RX,z1:-RZ,z2:-RZ+.8},{t:"b",x1:-RX,x2:-RX+.8,z1:-RZ,z2:RZ},{t:"b",x1:RX-.8,x2:RX,z1:-RZ,z2:RZ-1.4});
 // centre display table piled with books (about waist height)
 bx(sc,3.4,.9,1.1,0x7a5a3a,0,.45,-1.9);for(var i=0;i<8;i++)bx(sc,.3,.1,.4,cols[i%6],-1.4+i*.4,.96,-1.9+(i%2?.18:-.18));obst.push({t:"b",x1:-1.8,x2:1.8,z1:-2.5,z2:-1.3});
 // till counter by the door, reading armchair
 bx(sc,2.6,1.05,.8,0x5a3a2a,-4.2,.52,3.9);bx(sc,2.8,.07,.95,0xe8dcc8,-4.2,1.08,3.9);obst.push({t:"b",x1:-5.6,x2:-2.8,z1:3.4,z2:4.4});
 bx(sc,.9,.5,.9,0x8a3a3a,4.8,.25,3.8);bx(sc,.9,.7,.2,0x8a3a3a,4.8,.65,4.2);obst.push({t:"b",x1:4.3,x2:5.3,z1:3.3,z2:4.4});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-.5,-.75,Math.PI,0);
 K.person(G.cast[0],{x:.45,y:0,z:-.75,h:Math.PI,seat:0,st:"idle"});
 guests([[-4.2,4.5,0,0,1],[4,2,Math.PI/2,0,0],[-5.6,-1.5,-Math.PI/2,0,1]]);
}
K.scenes.reg("bookshop",{side:true,fill:{n:2,wander:2},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,-.75,3,1.5,1.2,-1.1),talkLimitZ:-.2});
})();
