/* Scene: conference hall at a break (Friendship: Conference Invite). Round tables, a stage screen, a coffee station with high tables. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}

var RX=9,RZ=7;
function table(sc,x,z,obst){cy(sc,1.05,.06,0xf4f0e8,x,.76,z);cy(sc,.12,.7,0x333,x,.38,z);obst.push({t:"b",x1:x-1.2,x2:x+1.2,z1:z-1.2,z2:z+1.2})}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x24262c);
 sc.add(new THREE.HemisphereLight(0xffffff,0x8a8a94,.95));var l=new THREE.PointLight(0xffffff,.7,22);l.position.set(0,3.2,0);sc.add(l);
 room(sc,RX,RZ,0xd4d8e0,0x5a606c,0xffffff);
 bx(sc,6,2.4,.1,0x14182a,0,2,-RZ+.2);bx(sc,5.6,2,.04,0x2a6ad0,0,2,-RZ+.27);bx(sc,7,.3,2,0x3a3a44,0,.15,-RZ+1.2);
 [[-4.5,-1],[-1.5,-3.4],[4.5,-3.2],[-5,3.4],[0,.8]].forEach(function(p){table(sc,p[0],p[1],obst);for(var a=0;a<6;a++){var an=a/6*6.283;chair(sc,p[0]+Math.cos(an)*1.5,p[1]+Math.sin(an)*1.5,-an-Math.PI/2,0x3a4a6a)}});
 // coffee station on the right with two high tables
 bx(sc,.8,1.05,4,0x5a5a66,RX-.7,.52,1.5);bx(sc,.9,.07,4.2,0xe8e0d0,RX-.7,1.08,1.5);for(var k=0;k<4;k++)cy(sc,.12,.26,0xd8d8e0,RX-.7,1.25,.2+k*.9);obst.push({t:"b",x1:RX-1.2,x2:RX,z1:-.7,z2:3.7});
 [[3.6,2.2],[5.3,4.2]].forEach(function(p){cy(sc,.4,.05,0x2a2a32,p[0],1.1,p[1]);cy(sc,.06,1.08,0x888,p[0],.55,p[1]);obst.push({t:"b",x1:p[0]-.5,x2:p[0]+.5,z1:p[1]-.5,z2:p[1]+.5})});
 bx(sc,1.4,2,.12,0x1a1a22,-RX+.3,1,5.2);bx(sc,1.2,1.6,.05,0xffe8a0,-RX+.35,1.1,5.2);
 return {scene:sc,obst:obst}}
function setup(){
 K.player(3.1,2.2,-Math.PI/2,0);
 K.person(G.cast[0],{x:4.1,y:0,z:2.2,h:Math.PI/2,seat:0,st:"idle"});
 // their friends at the round table near the stage: three seated, two chairs empty
 var T=[-1.5,-3.4],seats=[0,1,3].map(function(a){var an=a/6*6.283,x=T[0]+Math.cos(an)*1.5,z=T[1]+Math.sin(an)*1.5;return [x,z,Math.atan2(T[0]-x,T[1]-z),1,a]});
 guests(seats);
 var T2=[-4.5,-1];guests([0,2,4,5].map(function(a){var an=a/6*6.283,x=T2[0]+Math.cos(an)*1.5,z=T2[1]+Math.sin(an)*1.5;return [x,z,Math.atan2(T2[0]-x,T2[1]-z),1,a+1]}));
 guests([[0,.8+1.5,Math.PI,1,1],[-1.5,.8,Math.PI/2,1,0],[1.5,.8,-Math.PI/2,1,1]]);
}
K.scenes.reg("conference",{fill:{n:3,pairs:2,wander:2},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(3.6,2.2,3.4,1.5,1.2,2.2),talkLimitZ:-1});
})();
