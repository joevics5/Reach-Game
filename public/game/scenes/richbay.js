/* Scene: Rich Bay members' lounge (Friendship: Rich Bay Club). Dark panelling, chandelier, fireplace, armchairs, a bar. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}

var RX=8,RZ=6.5;
function arm(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.8,.4,.8,c,0,.3,0);bx(g,.8,.6,.2,c,0,.7,-.35);bx(g,.16,.35,.8,c,-.4,.55,0);bx(g,.16,.35,.8,c,.4,.55,0);return g}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x1a1612);
 sc.add(new THREE.HemisphereLight(0xffe8c8,0x4a3a2a,.9));var l=new THREE.PointLight(0xffd8a0,.9,20);l.position.set(0,3,0);sc.add(l);
 room(sc,RX,RZ,0x4a2f22,0x5a1f2a,0x2a1c14);
 bx(sc,RX*2,.04,RZ*2,0x5a1f2a,0,.02,0);bx(sc,10,.03,6,0x8a2a3a,0,.04,-.5);
 // fireplace and bookcases on the far wall
 bx(sc,2.6,1.5,.6,0x6a5a4a,-3.5,.75,-RZ+.4);bx(sc,1.6,1,.1,0x120a06,-3.5,.7,-RZ+.72);bx(sc,.8,.5,.05,0xff8a2a,-3.5,.3,-RZ+.74);obst.push({t:"b",x1:-4.9,x2:-2.1,z1:-RZ,z2:-RZ+.8});
 for(var b=0;b<2;b++){bx(sc,2.4,2.6,.4,0x3a2418,1.2+b*2.6,1.3,-RZ+.2);for(var r=0;r<5;r++)bx(sc,2.1,.3,.05,[0x8a2a2a,0x2a4a6a,0xb08a3a][r%3],1.2+b*2.6,.5+r*.45,-RZ+.42)}
 obst.push({t:"b",x1:0,x2:6.6,z1:-RZ,z2:-RZ+.6});
 // chandelier
 cy(sc,.04,.8,0x333,0,3.2,0);sp(sc,.5,0xffe8a8,0,2.7,0,K.MB(0xffe8a8));
 // bar on the right wall
 bx(sc,.9,1.1,5,0x2a1a10,RX-.9,.55,1.2);bx(sc,1,.07,5.2,0xc9a86a,RX-.9,1.12,1.2);for(var k=0;k<5;k++)cy(sc,.07,.28,[0x3a8a4a,0x8a3a2a,0xc9a030][k%3],RX-1.1,1.3,-.8+k*1);obst.push({t:"b",x1:RX-1.4,x2:RX,z1:-1.4,z2:3.8});
 // two armchairs facing each other across a small table, plus other seating groups
 arm(sc,-1.4,-1.6,Math.PI/2,0x7a2a2a);arm(sc,1.4,-1.6,-Math.PI/2,0x7a2a2a);bx(sc,.7,.04,.7,0xc9a86a,0,.5,-1.6);cy(sc,.05,.48,0x333,0,.25,-1.6);
 obst.push({t:"b",x1:-.45,x2:.45,z1:-2.05,z2:-1.15});
 [[-5,2.5],[3.5,3.4],[-5.5,-.3]].forEach(function(p,i){arm(sc,p[0]-.9,p[1],Math.PI/2,0x2a4a3a);arm(sc,p[0]+.9,p[1],-Math.PI/2,0x2a4a3a);bx(sc,.6,.04,.6,0xc9a86a,p[0],.5,p[1]);obst.push({t:"b",x1:p[0]-1.4,x2:p[0]+1.4,z1:p[1]-.5,z2:p[1]+.5})});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-1.4,-1.6,Math.PI/2,-.45);
 K.person(G.cast[0],{x:1.4,y:-.45,z:-1.6,h:Math.PI/2+.0,seat:1,st:"idle"});
 var seats=[[-5.9,2.5,Math.PI/2],[-4.1,2.5,-Math.PI/2],[2.6,3.4,Math.PI/2],[4.4,3.4,-Math.PI/2],[-6.4,-.3,Math.PI/2]];
 guests(seats.map(function(s,i){return [s[0],s[1],s[2],1,i]}));
 guests([[6.2,-1,Math.PI/2,0,0],[6.3,1.4,Math.PI/2,0,1],[-3,-4.6,0,0,1]]);
}
K.scenes.reg("richbay",{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,-1.6,3.4,1.5,1.1,1.57),talkLimitZ:-3.6});
})();
