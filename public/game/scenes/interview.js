/* Scene: BrightWave Media interview hall (Career: The Job Interview). Light, glassy, modern. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,V=K.V,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=8,RZ=6,C={x:2.6,z:-2.4};
function build(){
 var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xcfe3f5);
 sc.add(new THREE.HemisphereLight(0xffffff,0x9aa7b4,.95));var d=new THREE.DirectionalLight(0xfff4e0,.55);d.position.set(3,6,4);sc.add(d);
 var floor=tex(64,64,function(x,w,h){x.fillStyle='#c9b79c';x.fillRect(0,0,w,h);x.fillStyle='#b8a68a';x.fillRect(0,0,w/2,h/2);x.fillRect(w/2,h/2,w/2,h/2)},8,6);
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({map:floor}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 var white=M(0xf4f6f8),warm=M(0xe9dcc6);bx(sc,.3,4,RZ*2,0,-RX-.15,2,0,warm);bx(sc,.3,4,RZ*2,0,RX+.15,2,0,white);bx(sc,RX*2,4,.3,0,0,2,RZ+.15,white);bx(sc,RX*2,.2,RZ*2,0,0,4.05,0,M(0xe8ecef));
 // back wall: big windows onto a daytime skyline
 var sky=tex(256,128,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5fa8e8');g.addColorStop(1,'#cfe6f7');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(var i=0;i<14;i++){var bw=16+((i*7)%18),bh=30+((i*37)%70);x.fillStyle='hsl(210,'+(10+i%4*6)+'%,'+(48+i%5*6)+'%)';x.fillRect(i*19,h-bh,bw,bh)}});
 bx(sc,RX*2,4,.3,0,0,2,-RZ-.15,white);
 mesh(sc,new THREE.PlaneGeometry(RX*2-.8,3.1),new THREE.MeshBasicMaterial({map:sky}),0,2.1,-RZ+.02);
 [-6,-3,0,3,6].forEach(function(x){bx(sc,.08,3.2,.12,0x9aa4ae,x,2.1,-RZ+.06)});bx(sc,RX*2,.1,.12,0x9aa4ae,0,3.7,-RZ+.06);bx(sc,RX*2,.1,.12,0x9aa4ae,0,.5,-RZ+.06);
 // blue brand band and sign on the left wall
 bx(sc,.06,.7,RZ*2-1,0x2a66d9,-RX+.04,2.3,0);
 var sg=tex(256,64,function(x,w,h){x.fillStyle='#2a66d9';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='800 28px Arial';x.textAlign='center';x.fillText('BRIGHTWAVE  INTERVIEWS',w/2,42)});
 var sm=mesh(sc,new THREE.PlaneGeometry(3.2,.8),new THREE.MeshBasicMaterial({map:sg}),-RX+.09,3.3,-1);sm.rotation.y=Math.PI/2;
 // reception desk, front left
 bx(sc,2.6,1,.7,0x6b4a2e,-4.8,.5,RZ-1);bx(sc,2.6,.08,.9,0xe8d8b8,-4.8,1.02,RZ-1);bx(sc,.45,.3,.04,0x222,-4.4,1.2,RZ-1.1);obst.push({t:'b',x1:-6.2,x2:-3.4,z1:RZ-1.4,z2:RZ-.6});
 // waiting area: a row of chairs along the left wall, coffee table, magazines
 function chair(g0,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g0.add(g);bx(g,.52,.07,.5,c,0,.44,0);bx(g,.5,.6,.06,c,0,.78,-.24);cy(g,.04,.42,0x555,0,.22,0)}
 for(var i=0;i<5;i++)chair(sc,-RX+.9,-4+i*.95,Math.PI/2,0x2a66d9);
 bx(sc,.8,.4,1.4,0x8a6a48,-RX+2.3,.2,-2.1);bx(sc,.3,.02,.22,0xe0663a,-RX+2.3,.42,-2.3);obst.push({t:'b',x1:-RX+1.8,x2:-RX+2.8,z1:-2.8,z2:-1.4});
 // the interview table at the right: three interviewers across, one empty chair for you
 bx(sc,2.8,.08,1.1,0xcaa078,C.x,.75,C.z);bx(sc,.08,.72,.9,0x777f88,C.x-1.2,.37,C.z);bx(sc,.08,.72,.9,0x777f88,C.x+1.2,.37,C.z);obst.push({t:'b',x1:C.x-1.5,x2:C.x+1.5,z1:C.z-.6,z2:C.z+.6});
 chair(sc,C.x,C.z+.95,Math.PI,0x2c3e50);chair(sc,C.x-.8,C.z-.95,0,0x2c3e50);chair(sc,C.x,C.z-.95,0,0x2c3e50);chair(sc,C.x+.8,C.z-.95,0,0x2c3e50);
 bx(sc,.3,.015,.22,0xe0663a,C.x-.1,.8,C.z-.1);cy(sc,.04,.1,0xddeeff,C.x+.6,.84,C.z);cy(sc,.04,.1,0xddeeff,C.x-.6,.84,C.z+.1);
 // rug under the table, plants, a water cooler
 bx(sc,4.4,.02,3.4,0x2a3f5f,C.x,.012,C.z+.3);
 [[-RX+.8,RZ-.8],[RX-.8,-RZ+.8],[0,-RZ+.8],[RX-.8,RZ-.8]].forEach(function(p){cy(sc,.3,.5,0xdddddd,p[0],.25,p[1]);sp(sc,.5,0x3e9a4a,p[0],.9,p[1]);obst.push({t:'c',x:p[0],z:p[1],r:.5})});
 cy(sc,.2,1,0xcfe3f5,RX-2.2,.5,RZ-.7);obst.push({t:'c',x:RX-2.2,z:RZ-.7,r:.35});
 [[-4,-2],[0,-2],[4,-2],[-4,2],[0,2],[4,2]].forEach(function(p){bx(sc,1.6,.04,.5,0xffffff,p[0],3.95,p[1],MB(0xffffff))});
 return {scene:sc,obst:obst};
}
function setup(){
 K.player(C.x,C.z+.95,Math.PI,-.45);
 K.person(G.cast[0],{x:C.x,y:-.45,z:C.z-.95,h:0,seat:1,st:'drink'});
 // two more interviewers beside her (placed first so they become the named panel agents)
 [[-.8,-.95,0],[.8,-.95,0]].forEach(function(p,i){var c=makeChar(Object.assign(randLook(i===1),{lod:'hi'}));c.seat=true;c.g.position.set(C.x+p[0],-.45,C.z+p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:'idle',t0:i});});
 // waiting applicants in the row of chairs, dressed for an interview
 [0,1,3,4].forEach(function(k,i){var c=makeChar(Object.assign(randLook(i%2===0),{lod:'lo',top:'suit',bottom:'trousers'}));c.seat=true;c.g.position.set(-RX+.9,-.45,-4+k*.95);c.g.rotation.y=Math.PI/2;W.dyn.add(c.g);W.npcs.push({c:c,st:pk(['idle','idle','talk']),t0:i});});
}
function talkCam(){var a=1.25+W.orb*.5,r=4.2;return {px:C.x+Math.cos(a)*r,py:1.65,pz:C.z+.95+Math.sin(a)*r*.9,tx:C.x,ty:1.2,tz:C.z}}
K.scenes.reg('interview',{rx:RX,rz:RZ,start:{x:C.x,z:C.z+2.3,h:Math.PI},exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:talkCam});
})();
