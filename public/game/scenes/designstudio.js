/* Scene: web design studio (Career: The Difficult Client, website). Bright, modern: moodboard wall, big monitor with a mockup, sofa, plants, meeting table. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=5,RZ=4.2,C={x:0,z:-.3};
function plant(sc,x,z){cy(sc,.22,.4,0xc8b8a0,x,.2,z);sp(sc,.4,0x3e8a4a,x,.85,z);sp(sc,.28,0x4a9a55,x+.18,1.15,z+.05)}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xdfe6ee);
 sc.add(new THREE.HemisphereLight(0xffffff,0xb8b0a0,.95));var l=new THREE.PointLight(0xfff6e8,.6,12);l.position.set(0,3,0);sc.add(l);
 var wood=tex(64,64,function(x,w,h){x.fillStyle='#c9a77c';x.fillRect(0,0,w,h);for(var i=0;i<8;i++){x.fillStyle='rgba(0,0,0,.06)';x.fillRect(0,i*8,w,1)}},6,5);
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({map:wood}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 var wall=M(0xf2efe8);bx(sc,RX*2,3.2,.3,0,0,1.6,-RZ-.15,wall);bx(sc,.3,3.2,RZ*2,0,-RX-.15,1.6,0,wall);bx(sc,.3,3.2,RZ*2,0,RX+.15,1.6,0,wall);bx(sc,RX*2,3.2,.3,0,0,1.6,RZ+.15,wall);bx(sc,RX*2,.2,RZ*2,0,0,3.25,0,M(0xffffff));
 // moodboard wall (back): coloured cards
 for(var i=0;i<14;i++)bx(sc,.45+(i%3)*.12,.55,.03,[0xf2a65a,0x5a9ad8,0xe86a8a,0x6acba0,0xf4d35e,0x9a7ad8][i%6],-2.6+(i%7)*.85,1.5+Math.floor(i/7)*.8,-RZ+.04);
 // desk with a big monitor showing a mockup, left side
 var mock=tex(128,80,function(x,w,h){x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#2a5ad8';x.fillRect(0,0,w,12);x.fillStyle='#f4d35e';x.fillRect(8,20,60,36);x.fillStyle='#ddd';for(var k=0;k<4;k++)x.fillRect(76,22+k*10,44,5)},1,1);
 bx(sc,1.6,.06,.8,0xe8e0d0,-3.4,.74,-2.8);bx(sc,.06,.72,.7,0xb8b0a0,-4.15,.37,-2.8);bx(sc,.06,.72,.7,0xb8b0a0,-2.65,.37,-2.8);
 bx(sc,.9,.55,.04,0x111,-3.4,1.15,-3.0);mesh(sc,new THREE.PlaneGeometry(.84,.5),new THREE.MeshBasicMaterial({map:mock}),-3.4,1.15,-2.97);obst.push({t:"b",x1:-4.3,x2:-2.5,z1:-3.3,z2:-2.3});
 // sofa on the right wall, plants
 bx(sc,.9,.4,2.2,0x6a7a9a,RX-.6,.25,1.6);bx(sc,.25,.7,2.2,0x6a7a9a,RX-.2,.55,1.6);obst.push({t:"b",x1:RX-1.1,x2:RX,z1:.4,z2:2.8});
 plant(sc,-RX+.6,RZ-.6);plant(sc,RX-.6,-RZ+.6);plant(sc,-RX+.6,-RZ+.6);
 // meeting table with a laptop and sketches, two chairs
 bx(sc,1.7,.07,.9,0xf6f2ea,C.x,.74,C.z);cy(sc,.05,.72,0x666,C.x-.7,.37,C.z);cy(sc,.05,.72,0x666,C.x+.7,.37,C.z);
 bx(sc,.36,.02,.26,0x8a8a92,C.x+.4,.79,C.z+.1);bx(sc,.36,.24,.02,0x222,C.x+.4,.92,C.z-.04);
 bx(sc,.3,.01,.22,0xfffbe8,C.x-.4,.785,C.z+.1);bx(sc,.3,.01,.22,0xe8f0ff,C.x-.35,.79,C.z-.12);cy(sc,.04,.09,0x2a7a5a,C.x,.82,C.z);
 obst.push({t:"b",x1:C.x-.9,x2:C.x+.9,z1:C.z-.5,z2:C.z+.5});
 function chair(x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.54,.08,.52,c,0,.44,0);bx(g,.52,.65,.07,c,0,.8,-.25);cy(g,.04,.42,0x333,0,.22,0)}
 chair(C.x,C.z-.95,0,0xf08a4a);chair(C.x,C.z+.95,Math.PI,0x4a7ac8);
 return {scene:sc,obst:obst}}
function setup(){
 K.player(C.x,C.z+.95,Math.PI,-.45);
 K.person(G.cast[0],{x:C.x,y:-.45,z:C.z-.95,h:0,seat:1,st:"idle"});
 // a colleague working at the desk
 var c=makeChar(Object.assign(randLook(true),{lod:"lo"}));c.seat=true;c.g.position.set(-3.4,-.45,-2.2);c.g.rotation.y=Math.PI;W.dyn.add(c.g);W.npcs.push({c:c,st:"phone",t0:1});
}
function talkCam(){var a=.9+W.orb*.5,r=3.6;return {px:C.x+Math.cos(a)*r,py:1.6,pz:C.z+Math.sin(a)*r*.9,tx:C.x,ty:1.15,tz:C.z}}
K.scenes.reg("designstudio",{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:talkCam});
})();
