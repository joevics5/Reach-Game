/* Scene: gym car park at dusk (Friendship: Asking for a Lift). The gym front along the back wall, bays of parked cars, three people walking to their cars. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=9,RZ=7;
function car(sc,x,z,ry,col,obst){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);
 var gl=MB(0x6f93b0);
 bx(g,4.3,.55,1.8,col,0,.56,0);                                   // lower body
 bx(g,1.2,.12,1.7,col,1.35,.86,0);                                // bonnet
 bx(g,1.0,.12,1.7,col,-1.5,.86,0);                                // boot
 bx(g,2.1,.5,1.62,col,-.15,1.15,0);                               // cabin
 bx(g,.05,.36,1.5,0x9cc4e8,.92,1.17,0,gl).rotation.z=-.5;         // windscreen
 bx(g,.05,.34,1.5,0x9cc4e8,-1.22,1.17,0,gl).rotation.z=.5;        // rear window
 [-.83,.83].forEach(function(zz){bx(g,1.7,.34,.04,0x9cc4e8,-.15,1.19,zz,gl);bx(g,.04,.5,.05,col,-.15,1.15,zz+(zz>0?.01:-.01));bx(g,2.0,.03,.05,0x222,-.15,.78,zz)});   // side windows, door pillar, door line
 bx(g,2.2,.04,1.66,0x22262c,-.15,1.42,0);                         // roof trim
 bx(g,.16,.18,1.8,0x2a2a2e,2.2,.42,0);bx(g,.16,.18,1.8,0x2a2a2e,-2.2,.42,0);   // bumpers
 [[1.4,-.9],[1.4,.9],[-1.4,-.9],[-1.4,.9]].forEach(function(w){var o=cy(g,.36,.24,0x111111,w[0],.36,w[1]);o.rotation.x=Math.PI/2;var h=cy(g,.18,.26,0xc8ccd2,w[0],.36,w[1]);h.rotation.x=Math.PI/2});
 bx(g,.08,.16,.4,0xfff2c0,2.16,.66,-.6,MB(0xfff2c0));bx(g,.08,.16,.4,0xfff2c0,2.16,.66,.6,MB(0xfff2c0));
 bx(g,.08,.16,.4,0xc02020,-2.16,.66,-.6,MB(0xc02020));bx(g,.08,.16,.4,0xc02020,-2.16,.66,.6,MB(0xc02020));
 bx(g,.12,.1,.2,col,.75,.95,-.98);bx(g,.12,.1,.2,col,.75,.95,.98);   // mirrors
 obst.push({t:"b",x1:x-2.3,x2:x+2.3,z1:z-1.05,z2:z+1.05});return g}
function lamp(sc,x,z){cy(sc,.06,3.6,0x444448,x,1.8,z);bx(sc,.7,.12,.3,0xfff0c0,x,3.65,z,MB(0xfff0c0))}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xe9c8a8);
 sc.add(new THREE.HemisphereLight(0xfff0e0,0x6a6a72,.95));var d=new THREE.DirectionalLight(0xffd9a8,.65);d.position.set(-5,6,6);sc.add(d);
 var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:0x4a4c54}));g.rotation.x=-Math.PI/2;sc.add(g);
 // pavement and the gym front
 bx(sc,RX*2+4,.08,3,0xb8b6b0,0,.04,-RZ+1.5);
 bx(sc,RX*2,4.2,.5,0x5a5e68,0,2.1,-RZ-.2);bx(sc,RX*2+.4,.3,1.1,0x2a2c34,0,4.35,-RZ+.2);
 bx(sc,3.6,2.7,.08,0xaad4e6,0,1.45,-RZ+.08,MB(0xaad4e6));bx(sc,.08,2.7,.1,0x222,0,1.45,-RZ+.1);
 [-6.2,-3.6,3.6,6.2].forEach(function(x){bx(sc,1.8,1.6,.08,0xaad4e6,x,2.0,-RZ+.08,MB(0xc2e2f0))});
 var sg=tex(512,96,function(x,w,h){x.fillStyle='#16181f';x.fillRect(0,0,w,h);x.fillStyle='#ffb020';x.font='bold 54px sans-serif';x.textAlign='center';x.fillText('PULSE FITNESS',w/2,66)},1,1);
 mesh(sc,new THREE.PlaneGeometry(6,1.12),new THREE.MeshBasicMaterial({map:sg}),0,4.4,-RZ+.78);
 // the big windows carry gym graphics: a dumbbell, a kettlebell and a runner, plus a slogan
 var gw=tex(512,256,function(x,w,h){x.fillStyle='rgba(22,24,31,.0)';x.clearRect(0,0,w,h);x.strokeStyle='#ff7a1a';x.fillStyle='#ff7a1a';x.lineWidth=14;x.lineCap='round';
  x.beginPath();x.moveTo(60,70);x.lineTo(190,70);x.stroke();x.fillRect(40,40,22,60);x.fillRect(188,40,22,60);x.fillRect(24,52,14,36);x.fillRect(212,52,14,36);   // dumbbell
  x.beginPath();x.arc(350,95,34,0,7);x.fill();x.fillRect(318,58,64,14);x.lineWidth=12;x.beginPath();x.arc(350,50,28,Math.PI,0);x.stroke();     // kettlebell
  x.font='bold 46px sans-serif';x.textAlign='center';x.fillText('TRAIN HARD',256,190);x.font='bold 26px sans-serif';x.fillText('CARDIO  ·  WEIGHTS  ·  CLASSES',256,232)},1,1);
 var gm=new THREE.MeshBasicMaterial({map:gw,transparent:true});mesh(sc,new THREE.PlaneGeometry(3.4,1.7),gm,0,1.7,-RZ+.2);
 [-6.2,-3.6,3.6,6.2].forEach(function(x,i){bx(sc,1.5,.5,.03,0xff7a1a,x,2.5,-RZ+.14,MB(0xff7a1a));var t=tex(256,64,function(c,w,h){c.fillStyle='#ff7a1a';c.fillRect(0,0,w,h);c.fillStyle='#16181f';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText(['SPIN','YOGA','BOXING','HIIT'][i],w/2,44)},1,1);mesh(sc,new THREE.PlaneGeometry(1.5,.5),new THREE.MeshBasicMaterial({map:t}),x,2.5,-RZ+.17)});
 // kerb, bays
 bx(sc,RX*2+4,.14,.2,0xc0c0c0,0,.07,-RZ+3.1);
 for(var i=-4;i<=4;i++){bx(sc,.08,.012,2.6,0xe8e8e8,i*2.4,.02,-.5);bx(sc,.08,.012,2.6,0xe8e8e8,i*2.4,.02,4.9)}
 // fence along the front, lamps, trees, bike rack
 bx(sc,RX*2,.9,.06,0x777780,0,.45,RZ+.3);
 [-7,-2.4,2.4,7].forEach(function(x){lamp(sc,x,-RZ+3.5)});
 [-8.4,8.4].forEach(function(x){cy(sc,.12,1.6,0x6a4a2a,x,.8,-RZ+3.8);sp(sc,.9,0x5f8a58,x,2.1,-RZ+3.8)});
 // parked cars: two rows, people stand beside the first row
 [[-5.6,-.5,0,0x9a2a2a],[1.6,-.5,0,0x2a5a9a],[6.4,-.5,0,0xd8d8d8],[-6,4.9,0,0x2a2a30],[-.8,4.9,0,0x3a7a4a],[4.6,4.9,0,0xc8a02a]].forEach(function(c){car(sc,c[0],c[1],c[2],c[3],obst)});
 obst.push({t:"b",x1:-RX,x2:RX,z1:-RZ-1,z2:-RZ+.6});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,-RZ+3.8,0,0);
 /* three people on their way to their cars, left to right: numbered 1, 2, 3 by the guide arrows */
 var P=[{x:-5.9,z:1.0,h:.6,st:'idle',pos:'standing beside your own red car, loading a gym bag into the boot'},{x:1.4,z:1.0,h:-.7,st:'phone',pos:'standing by the door of your own blue car, checking your phone'},{x:6.2,z:1.0,h:Math.PI*.9,st:'idle',pos:'standing beside your own white car with your keys in your hand'}];
 G.cast.forEach(function(gp,i){var q=P[i%P.length];if(gp.look){gp.look.bottom='shorts';gp.look.top=gp.gender==='woman'?(i%2?'crop':'tank'):(i%2?'tank':'tee')}   /* everyone is in gym kit */
  K.person(gp,{x:q.x,y:0,z:q.z,h:q.h,seat:0,st:q.st,pos:q.pos})});
}
K.scenes.reg('gymlot',{open:true,fill:{n:3,pairs:0,wander:3,look:{bottom:'shorts',top:'tank'},box:{x1:-8,x2:8,z1:-RZ+4,z2:2.6}},start:{x:0,z:-RZ+3.8,h:0},rx:RX,rz:RZ,exit:{x:0,z:RZ+.6},build:build,setup:setup,talkLimitZ:-3.4});
})();
