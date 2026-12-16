/* Scene: a co-working cafe (Startup: The Co-founder). Brick, string lights, laptop tables, a coffee bar. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,V=K.V,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,shuffle=K.shuffle;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}

var RX=7,RZ=5.5;
function table(sc,x,z,w,d,obst){bx(sc,w,.06,d,0xd8b88a,x,.74,z);cy(sc,.05,.7,0x333,x-w/2+.15,.37,z-d/2+.15);cy(sc,.05,.7,0x333,x+w/2-.15,.37,z+d/2-.15);if(obst)obst.push({t:'b',x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2})}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2220);
 sc.add(new THREE.HemisphereLight(0xfff0dc,0x6a5848,.95));var l=new THREE.PointLight(0xffd8a0,.6,14);l.position.set(0,3,0);sc.add(l);
 room(sc,RX,RZ,0xb8714f,0x9a7a58,0xf0e6d8);
 // string lights across the ceiling
 for(var i=-5;i<=5;i++)sp(sc,.07,0xffe0a0,i*1.2,3.3-Math.abs(i)*.02,-1+Math.sin(i)*.3,MB(0xffe0a0));
 // coffee bar at the back, shelves, a neon cup
 bx(sc,5,1,.9,0x3a2a22,-1.5,.5,-RZ+.9);bx(sc,5.2,.08,1.1,0xd8c8b0,-1.5,1.04,-RZ+.9);obst.push({t:'b',x1:-4.1,x2:1.1,z1:-RZ+.4,z2:-RZ+1.4});
 bx(sc,4.6,.08,.3,0x6a4a30,-1.5,2.0,-RZ+.25);for(var k=0;k<8;k++)bx(sc,.28,.4,.22,[0xe8d8b8,0x5a8aa8,0xd89a5a,0x7ac07a][k%4],-3.4+k*.55,2.25,-RZ+.25);
 bx(sc,.9,.5,.04,0x6af0c0,3.8,2.4,-RZ+.2,MB(0x6af0c0));
 // work tables with laptops, plants, a whiteboard wall
 table(sc,-4.2,1.5,2.2,1,obst);table(sc,4.4,-.8,2.2,1,obst);table(sc,4.2,3,2,1,obst);
 [[-4.2,1.5],[4.4,-.8],[4.2,3]].forEach(function(p){bx(sc,.5,.03,.35,0xcfd2d8,p[0],.79,p[1]);bx(sc,.5,.32,.03,0x333,p[0],.97,p[1]-.2)});
 bx(sc,3,1.5,.06,0xf6f6f6,4.2,1.8,-RZ+.1);bx(sc,2.6,.06,.04,0x3a8ad8,4.2,2.2,-RZ+.16);bx(sc,1.8,.06,.04,0xd8362a,3.8,1.9,-RZ+.16);
 cy(sc,.3,.5,0x8a4a2a,-6.2,.25,-4);sp(sc,.55,0x3a9a5a,-6.2,.95,-4);obst.push({t:'c',x:-6.2,z:-4,r:.45});
 // our table: two chairs and a table between
 table(sc,0,-1.6,1.5,.8);bx(sc,.28,.04,.2,0xcfd2d8,-.3,.79,-1.6);bx(sc,.1,.1,.1,0xf0f0f0,.35,.8,-1.5);obst.push({t:'b',x1:-.8,x2:.8,z1:-2,z2:-1.2});
 chair(sc,0,-2.6,0,0x4a6a58);chair(sc,0,-.6,Math.PI,0x4a6a58);
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,-.62,Math.PI,-.45);
 K.person(G.cast[0],{x:0,y:-.45,z:-2.6,h:0,seat:1,st:"phone"});
}
K.scenes.reg("coworking",{fill:{n:4,pairs:1,wander:1,box:{x1:-RX+1,x2:RX-1,z1:-RZ+1.8,z2:RZ-1.6}},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,-1.6,3.8,1.5,1.15,1.45),talkLimitZ:-.2});
})();
