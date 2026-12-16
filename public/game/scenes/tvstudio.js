/* Scene: TV talk-show studio (Public Speaking: The TV Interview). Dark floor, lit city backdrop, two armchairs, sofa, cameras, studio audience. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=7,RZ=6,C={x:0,z:-2.4};
function arm(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.8,.1,.7,c,0,.42,0);bx(g,.8,.6,.12,c,0,.75,-.32);bx(g,.1,.3,.7,c,-.4,.6,0);bx(g,.1,.3,.7,c,.4,.6,0)}
function camera(sc,x,z,ry){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);cy(g,.04,1.2,0x222222,0,.6,0);bx(g,.4,.35,.7,0x2a2a30,0,1.4,0);cy(g,.12,.3,0x111111,0,1.4,.45).rotation.x=Math.PI/2;bx(g,.12,.12,.1,0xd22,0,1.6,-.2,MB(0xdd2222))}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x0b0c12);
 sc.add(new THREE.HemisphereLight(0xcfd8ff,0x222030,.8));[[C.x,3.4,C.z,0xfff0dc,.9,14],[4.5,3.4,1,0xdfe8ff,.5,10]].forEach(function(l){var p=new THREE.PointLight(l[3],l[4],l[5]);p.position.set(l[0],l[1],l[2]);sc.add(p)});
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:0x1b1d27}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 var wall=M(0x262836);bx(sc,RX*2,4.2,.3,0,0,2.1,-RZ-.15,wall);bx(sc,.3,4.2,RZ*2,0,-RX-.15,2.1,0,wall);bx(sc,.3,4.2,RZ*2,0,RX+.15,2.1,0,wall);bx(sc,RX*2,4.2,.3,0,0,2.1,RZ+.15,wall);bx(sc,RX*2,.2,RZ*2,0,0,4.25,0,M(0x15161e));
 // lit city skyline backdrop
 var sky=tex(256,128,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1c2a5a');g.addColorStop(1,'#e88a5a');x.fillStyle=g;x.fillRect(0,0,w,h);for(var i=0;i<14;i++){var bw=12+(i*7)%14,bh=30+(i*37)%60;x.fillStyle='#0f1424';x.fillRect(i*19,h-bh,bw,bh);x.fillStyle='#ffd27a';for(var k=0;k<6;k++)x.fillRect(i*19+2+(k%3)*4,h-bh+4+Math.floor(k/3)*9,2,3)}},1,1);
 mesh(sc,new THREE.PlaneGeometry(9,3.4),new THREE.MeshBasicMaterial({map:sky}),0,2.0,-RZ+.04);bx(sc,9.2,.12,.1,0x333,0,3.75,-RZ+.08);
 // the set: rug, armchairs facing each other, small table, sofa
 var rug=new THREE.Mesh(new THREE.CircleGeometry(2.6,32),new THREE.MeshLambertMaterial({color:0x7a2a3a}));rug.rotation.x=-Math.PI/2;rug.position.set(C.x,.02,C.z);sc.add(rug);
 arm(sc,C.x-.95,C.z,Math.PI/2,0xd8d0c0);arm(sc,C.x+.95,C.z,-Math.PI/2,0xd8d0c0);
 cy(sc,.3,.45,0x3a2a1c,C.x,.22,C.z);cy(sc,.05,.12,0xbfd8e8,C.x,.5,C.z);
 bx(sc,1.6,.1,.7,0x4a5a7a,C.x-2.3,.42,C.z);bx(sc,1.6,.6,.12,0x4a5a7a,C.x-2.6,.75,C.z).rotation.y=Math.PI/2;
 obst.push({t:"b",x1:C.x-3.2,x2:C.x-1.4,z1:C.z-.6,z2:C.z+.6});
 // ON AIR sign, light bar, cameras
 bx(sc,1.2,.35,.1,0x400,-4.5,3.4,-RZ+.15);bx(sc,1,.25,.05,0xff2a2a,-4.5,3.4,-RZ+.2,MB(0xff2a2a));
 bx(sc,10,.08,.08,0x333,0,3.9,-1);[-4,-2,0,2,4].forEach(function(x){sp(sc,.12,0xfff4d0,x,3.8,-1,MB(0xfff4d0))});
 camera(sc,-2.6,2.6,Math.PI);camera(sc,2.2,3.0,Math.PI*1.05);obst.push({t:"b",x1:-3,x2:-2.2,z1:2.2,z2:3},{t:"b",x1:1.8,x2:2.6,z1:2.6,z2:3.4});
 // audience bleachers on the right
 for(var r=0;r<2;r++){bx(sc,1.2,.3+r*.4,4.4,0x2e3040,4.6+r*1.2,(.3+r*.4)/2,1.2);}
 obst.push({t:"b",x1:3.9,x2:6.9,z1:-1.2,z2:3.6});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(C.x+.95,C.z,-Math.PI/2,-.45);
 K.person(G.cast[0],{x:C.x-.95,y:-.45,z:C.z,h:Math.PI/2,seat:1,st:"idle"});
 // the co-host on the sofa (first, so he becomes the second questioner), then six studio audience members
 var co=makeChar(Object.assign(randLook(false),{lod:"hi"}));co.seat=true;co.g.position.set(C.x-2.3,-.45,C.z);co.g.rotation.y=Math.PI/2;W.dyn.add(co.g);W.npcs.push({c:co,st:"idle",t0:1});
 for(var i=0;i<6;i++){var r=i%2,z=-.6+Math.floor(i/2)*1.4,a=makeChar(Object.assign(randLook(i%2===0),{lod:"lo"}));a.seat=true;a.g.position.set(4.6+r*1.2,.3+r*.4-.45+.1,z+(r?.2:0));a.g.rotation.y=-Math.PI/2;W.dyn.add(a.g);W.npcs.push({c:a,st:pk(["idle","talk","idle"]),t0:i*1.1})}
}
function talkCam(){var a=1.25+W.orb*.5,r=4.2;return {px:C.x+Math.cos(a)*r,py:1.6,pz:C.z+Math.sin(a)*r*.9,tx:C.x,ty:1.15,tz:C.z}}
K.scenes.reg("tvstudio",{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:talkCam});
})();
