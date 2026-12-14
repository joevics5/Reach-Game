/* Scene: speed-dating night (Rizz: Speed Dating). Ten small tables, a host desk and a bell; your seat is across from the person you like. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function pairs(list){list.forEach(function(p,i){[[p[0],p[1]-.65,0,0],[p[0],p[1]+.65,Math.PI,1]].forEach(function(s,k){var c=makeChar(Object.assign(randLook(k===0),{lod:"lo"}));c.seat=true;c.g.position.set(s[0],-.45,s[1]);c.g.rotation.y=s[2];W.dyn.add(c.g);W.npcs.push({c:c,st:pk(["idle","talk","talk"]),t0:(i*2+k)*1.1})})})}
function tableAt(sc,x,z){bx(sc,1.1,.06,.8,0x7a5230,x,.74,z);cy(sc,.05,.72,0x333333,x,.36,z);bx(sc,.2,.12,.01,0xffffff,x,.82,z);chair(sc,x,z-.65,Math.PI,0x2a2a3a);chair(sc,x,z+.65,0,0x2a2a3a)}
var RX=9,RZ=7;
var T=[[-4,0],[4,0],[-7,0],[7,0],[-6,-3.4],[-3,-3.4],[0,-3.4],[3,-3.4],[6,-3.4]];
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x1c1620);
 sc.add(new THREE.HemisphereLight(0xffffff,0x8a6a60,.85));var l=new THREE.PointLight(0xffd8a8,.7,18);l.position.set(0,3.2,0);sc.add(l);var l2=new THREE.PointLight(0xff9ab8,.35,14);l2.position.set(-5,2.8,-3);sc.add(l2);
 room(sc,RX,RZ,0x5a3a48,0x6a4a38,0x2a2230);
 // banner and heart garlands on the back wall, host desk with a bell, drinks table
 bx(sc,5,.8,.05,0xd8506a,0,2.6,-RZ+.08);bx(sc,4.6,.5,.02,0xfff0f4,0,2.6,-RZ+.12);for(var h=-4;h<=4;h++)sp(sc,.12,0xff6a8a,h*.55,3.2-Math.abs(h)*.03,-RZ+.2);
 bx(sc,2.4,.9,.7,0x3a2a30,6,.45,-6.1);bx(sc,.3,.1,.3,0xd8b040,5.4,1.0,-6.1);cy(sc,.12,.12,0xd8b040,5.6,1.05,-6.1);
 bx(sc,2.6,.9,.7,0x4a3a2a,-6.4,.45,-6.1);[-7.1,-6.4,-5.7].forEach(function(x,i){cy(sc,.07,.2,[0xc8403a,0xe8d8a0,0x6a9a50][i],x,1.0,-6.1)});
 // the ten tables: yours in the centre, nine occupied ones around it
 tableAt(sc,0,0);obst.push({t:"b",x1:-.6,x2:.6,z1:-.45,z2:.45});
 T.forEach(function(t){tableAt(sc,t[0],t[1]);obst.push({t:"b",x1:t[0]-.6,x2:t[0]+.6,z1:t[1]-.45,z2:t[1]+.45})});
 obst.push({t:"b",x1:4.8,x2:7.2,z1:-6.5,z2:-5.7},{t:"b",x1:-7.8,x2:-5,z1:-6.5,z2:-5.7});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,.65,Math.PI,-.45);
 K.person(G.cast[0],{x:0,y:-.45,z:-.65,h:0,seat:1,st:"idle"});
 pairs(T);
}
K.scenes.reg("speeddating",{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,0,2.9,1.5,1.1,.35),talkLimitZ:1});
})();
