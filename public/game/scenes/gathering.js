/* Scene: rooftop terrace party at dusk (Rizz: The Friend Group Invitation). String lights, lounge sofas; her friends wait near the stairs. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
var RX=8,RZ=6.5;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x3a3050);
 sc.add(new THREE.HemisphereLight(0xc8b8e8,0x5a4a60,.8));var l=new THREE.PointLight(0xffd8a0,.8,16);l.position.set(0,3.2,0);sc.add(l);
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:0x8a6a48}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 for(var i=-7;i<=7;i++)bx(sc,.04,.02,RZ*2,0x6a4a2c,i*1.1,.02,0);
 var g=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshLambertMaterial({color:0x2a2438}));g.rotation.x=-Math.PI/2;g.position.y=-8;sc.add(g);
 // railing around the terrace, a skyline of lit windows beyond
 [[0,-RZ-.1,RX*2,.1],[0,RZ+.1,RX*2,.1]].forEach(function(r){bx(sc,r[2],.08,r[3],0x333344,r[0],1.1,r[1]);bx(sc,r[2],.5,.03,0x8a9ac0,r[0],.8,r[1])});
 [[-RX-.1],[RX+.1]].forEach(function(r){bx(sc,.1,.08,RZ*2,0x333344,r[0],1.1,0);bx(sc,.03,.5,RZ*2,0x8a9ac0,r[0],.8,0)});
 for(var b=0;b<14;b++){var bh=3+Math.random()*7,bxx=-26+b*4;bx(sc,3,bh,3,0x2c2a44,bxx,bh/2-8,-RZ-9);for(var w=0;w<6;w++)bx(sc,.35,.3,.05,0xffd890,bxx-1+(w%3)*.9,bh*.3+(w>2?1.2:0)-8,-RZ-7.45)}
 // string lights on poles
 [[-6,-4],[6,-4],[-6,3.5],[6,3.5]].forEach(function(p){cy(sc,.05,3,0x333,p[0],1.5,p[1])});
 for(var s=0;s<12;s++){sp(sc,.08,0xfff0b8,-6+s*1.09,3.0-Math.sin(s/11*Math.PI)*.3,-4);sp(sc,.08,0xfff0b8,-6+s*1.09,3.0-Math.sin(s/11*Math.PI)*.3,3.5)}
 // lounge sofas with a low table, planters, a stair door on the right
 bx(sc,2.4,.45,.9,0x6a4a7a,-4.5,.23,-2.6);bx(sc,2.4,.5,.2,0x6a4a7a,-4.5,.6,-3);bx(sc,1.2,.3,.7,0x4a3a2a,-4.5,.15,-1.5);
 bx(sc,.9,.45,2.2,0x5a7a8a,-6.6,.23,.4);bx(sc,.2,.5,2.2,0x5a7a8a,-6.95,.6,.4);
 [[3,-5.6],[-2.5,-5.6],[7,-3.2]].forEach(function(p){bx(sc,.7,.5,.7,0x6a4a38,p[0],.25,p[1]);sp(sc,.45,0x3f8a46,p[0],.8,p[1])});
 bx(sc,1.6,2.4,.3,0x4a4a58,5.6,1.2,-RZ+.2);bx(sc,1.3,2.1,.05,0x8a7a58,5.6,1.1,-RZ+.38);
 obst.push({t:"b",x1:-5.8,x2:-3.2,z1:-3.2,z2:-2.2},{t:"b",x1:-5.2,x2:-3.8,z1:-1.9,z2:-1.1},{t:"b",x1:-7.2,x2:-6.1,z1:-.8,z2:1.6});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-1.5,.2,Math.PI,0);
 K.person(G.cast[0],{x:-1.5,y:0,z:-1.2,h:.3,seat:0,st:"idle"});
 // her three friends wait near the stairs, one checking the time
 [[3.8,-4.3,Math.PI*.8],[4.9,-4.1,-Math.PI*.7],[4.3,-3.2,Math.PI]].forEach(function(f,i){var c=makeChar(Object.assign(randLook(true),{lod:"lo"}));c.g.position.set(f[0],0,f[1]);c.g.rotation.y=f[2];W.dyn.add(c.g);W.npcs.push({c:c,st:pk(["phone","talk","idle"]),t0:i*1.7})});
}
K.scenes.reg("gathering",{fill:{n:4,pairs:2,wander:2,avoid:[{x:4.3,z:-3.8,r:2.2}]},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(-1.5,-.5,3.1,1.55,1.3,.15),talkLimitZ:0});
})();
