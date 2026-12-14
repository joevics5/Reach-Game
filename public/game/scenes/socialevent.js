/* Scene: gallery opening party (Rizz: Meet My Friend). Paintings, a drinks table, high tables; Grace stands near the middle. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
var RX=9,RZ=7;
function art(sc,x,y,z,w,h,c,ry){var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;sc.add(g);bx(g,w+.1,h+.1,.05,0x2a2a2a,0,0,0);bx(g,w,h,.06,c,0,0,.02);bx(g,w*.5,h*.4,.07,0xffffff,w*.1,h*.1,.03);return g}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2a30);
 sc.add(new THREE.HemisphereLight(0xffffff,0xa09a90,.95));var l=new THREE.PointLight(0xfff2dc,.7,18);l.position.set(0,3.2,0);sc.add(l);
 room(sc,RX,RZ,0xf2eee6,0xb8b0a0,0xffffff);
 // paintings on the back and side walls
 [[-6.5,0xc84a3a],[-3.2,0x3a6ac8],[0,0xe8b83a],[3.2,0x4aa878],[6.5,0x8a4ac8]].forEach(function(p){art(sc,p[0],1.9,-RZ+.1,2,1.4,p[1])});
 [-3,2.5].forEach(function(z,i){art(sc,-RX+.1,1.9,z,1.6,1.2,[0xd86a8a,0x3aa8c8][i],Math.PI/2);art(sc,RX-.1,1.9,z,1.6,1.2,[0xe88a3a,0x5a5ac8][i],-Math.PI/2)});
 // drinks table with glasses
 bx(sc,3,.9,.8,0xf4f0e8,5.8,.45,-5.8);for(var i=0;i<8;i++)cy(sc,.05,.16,0xdde8f0,4.6+i*.33,1.0,-5.8);
 // two sculptures on plinths and a few high tables
 bx(sc,.7,1,.7,0xeeeeee,-6,.5,2.5);sp(sc,.35,0xb87a4a,-6,1.35,2.5);bx(sc,.7,1,.7,0xeeeeee,6.5,.5,3);sp(sc,.3,0x6a8ab8,6.5,1.3,3);
 [[-4.5,-2],[4.8,-1.5],[-3,3.6],[3.4,4]].forEach(function(t){cy(sc,.45,.04,0x333333,t[0],1.05,t[1]);cy(sc,.04,1,0x333333,t[0],.5,t[1])});
 obst.push({t:"b",x1:4.2,x2:7.4,z1:-6.3,z2:-5.3},{t:"b",x1:-6.4,x2:-5.6,z1:2.1,z2:2.9},{t:"b",x1:6.1,x2:6.9,z1:2.6,z2:3.4});
 [[-4.5,-2],[4.8,-1.5],[-3,3.6],[3.4,4]].forEach(function(t){obst.push({t:"b",x1:t[0]-.5,x2:t[0]+.5,z1:t[1]-.5,z2:t[1]+.5})});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,.2,Math.PI,0);
 K.person(G.cast[0],{x:0,y:0,z:-1.3,h:.4,seat:0,st:"idle"});
}
K.scenes.reg("socialevent",{fill:{n:7,pairs:3,wander:3},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,-.55,3.1,1.55,1.3,.15),talkLimitZ:0});
})();
