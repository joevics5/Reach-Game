/* Scene: dog-walk path by a lake (Friendship: Pet Lover). Gravel path, lake, benches, a golden retriever at its owner's feet. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}

var RX=10,RZ=8;
function dog(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);
 bx(g,.34,.3,.7,c,0,.5,0);sp(g,.2,c,0,.72,.42);bx(g,.16,.14,.18,0xc8a060,0,.66,.62);sp(g,.03,0x111111,0,.7,.72);bx(g,.07,.2,.05,0x8a5a22,-.14,.72,.4);bx(g,.07,.2,.05,0x8a5a22,.14,.72,.4);
 [[-.11,.25],[.11,.25],[-.11,-.25],[.11,-.25]].forEach(function(l){cy(g,.04,.38,c,l[0],.19,l[1])});bx(g,.07,.07,.4,c,0,.62,-.5);return g}
function build(){var obst=[],sc=new THREE.Scene();ground(sc,RX,RZ,0x6fb552,0xa8d8f0);
 bx(sc,RX*2,.02,2.4,0xd8c8a8,0,.02,-1.2);bx(sc,2,.02,9,0xd8c8a8,5.5,.02,3);
 var p=new THREE.Mesh(new THREE.CircleGeometry(4.2,32),new THREE.MeshLambertMaterial({color:0x5aa8d8}));p.rotation.x=-Math.PI/2;p.position.set(-2,.03,-6);sc.add(p);
 bx(sc,2,.08,.5,0x8a5a32,-6.5,.44,-2.7);bx(sc,2,.5,.06,0x8a5a32,-6.5,.75,-2.95);obst.push({t:"b",x1:-7.6,x2:-5.4,z1:-3.1,z2:-2.4});
 tree(sc,-8,3,1.8);tree(sc,8,-5,1.7,0x4a9a3a);tree(sc,-6,6,1.5);tree(sc,8.5,5,1.9);tree(sc,2,-7.6,1.6);
 cy(sc,.05,2.6,0x333,2.8,1.3,-2.6);sp(sc,.2,0xfff0b0,2.8,2.7,-2.6);bx(sc,.5,.8,.5,0x2a6a3a,3.4,.4,.2);obst.push({t:"b",x1:3.1,x2:3.7,z1:-.1,z2:.5});
 dog(sc,1.6,-1.9,.3,0xd9a441);obst.push({t:"b",x1:1.3,x2:1.9,z1:-2.4,z2:-1.4});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-.6,-.9,0,0);
 K.person(G.cast[0],{x:1.2,y:0,z:-.9,h:Math.PI,seat:0,st:"idle"});
 var g=dog(W.dyn,-5,1.6,2.2,0x3a2a22);
 guests([[6,-2.4,1.2,0,1],[-6.8,4,2,0,0],[7.5,1,0,0,1]]);
}
K.scenes.reg("petpark",{open:true,fill:{n:3,pairs:2,wander:3},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(.3,-.9,3.2,1.4,1.1,.9),talkLimitZ:-3});
})();
