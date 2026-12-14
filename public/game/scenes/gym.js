/* Scene: neighbourhood gym (Friendship: Gym Lift). Treadmills, weight racks, a mirror wall, a bench by the lockers. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}

var RX=8,RZ=6.5;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x202228);
 sc.add(new THREE.HemisphereLight(0xffffff,0x6a6a72,.95));var l=new THREE.PointLight(0xffffff,.7,20);l.position.set(0,3.2,0);sc.add(l);
 room(sc,RX,RZ,0xcfd4dc,0x2a2c32,0xf2f2f2);
 bx(sc,RX*2,.04,RZ*2,0x2a2c32,0,.02,0);bx(sc,8,.03,4.5,0x3a6a9a,-2,.04,-2.2);
 bx(sc,RX*2-1,1.8,.05,0xcfe6f2,0,1.6,-RZ+.05);bx(sc,RX*2-1,.12,.15,0xd03a3a,0,.75,-RZ+.1);
 // treadmills on the left, weight racks on the right
 for(var t=0;t<3;t++){var x=-6.2+t*1.5;bx(sc,.8,.2,1.8,0x2a2a30,x,.1,-3.6);bx(sc,.8,1,.1,0x555a66,x,1.2,-4.5);bx(sc,.5,.3,.08,0x000,x,1.55,-4.42)}
 obst.push({t:"b",x1:-7,x2:-2.4,z1:-4.6,z2:-2.6});
 bx(sc,3,1.8,.4,0x8a8e98,5.2,.9,-RZ+.5);for(var d=0;d<6;d++)cy(sc,.14,.06,0x111,4.2+d*.4,1.05+(d%2)*.4,-RZ+.9);obst.push({t:"b",x1:3.5,x2:7,z1:-RZ,z2:-RZ+1.1});
 bx(sc,1.6,.35,.5,0x3a3a42,2.5,.35,-3.5);bx(sc,.3,1.2,.3,0x888,1.8,.6,-3.5);bx(sc,.3,1.2,.3,0x888,3.2,.6,-3.5);obst.push({t:"b",x1:1.4,x2:3.4,z1:-3.9,z2:-3.1});
 // lockers on the right wall, a bench in front of them
 for(var q=0;q<6;q++)bx(sc,.5,1.9,.6,[0x3a6a9a,0x2a4a7a][q%2],RX-.5,.95,1.3+q*.6);obst.push({t:"b",x1:RX-.9,x2:RX,z1:1,z2:5});
 bx(sc,.9,.9,.3,0x333,-4,.45,RZ-.4);bx(sc,.9,.06,1,0x444,-4,.9,RZ-.4);
 // the bench the two of you share, with a gym bag and a water bottle
 bx(sc,2.4,.1,.5,0x5a5a66,0,.4,1.4);[-1,1].forEach(function(x){bx(sc,.1,.4,.45,0x2a2a30,x,.2,1.4)});
 bx(sc,.5,.3,.3,0xd03a3a,1.6,.15,1.5);cy(sc,.05,.25,0x3a9ad0,-1.35,.5,1.4);obst.push({t:"b",x1:-1.3,x2:1.3,z1:1.05,z2:1.75});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-.4,1.4,Math.PI,-.5);
 K.person(G.cast[0],{x:.4,y:-.5,z:1.4,h:Math.PI,seat:1,st:"idle"});
 guests([[-6.2,-3.6,Math.PI,0,0],[-4.7,-3.6,Math.PI,0,1],[2.5,-4.4,0,0,0],[5.2,-4.5,Math.PI,0,1],[-3.5,-1,Math.PI/2,0,0]]);
}
K.scenes.reg("gym",{side:true,fill:{n:2,wander:2},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,1.4,3,1.4,1.0,-1.2),talkLimitZ:-1});
})();
