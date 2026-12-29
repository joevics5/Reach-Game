/* Scene: boardroom (Startup: Board Pitch). Bright corporate room: the presenter stands in front of the big screen, six directors sit at a long table. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);
 bx(g,.52,.09,.5,0x1c1f26,0,.46,0);bx(g,.5,.62,.09,0x1c1f26,0,.82,-.24);bx(g,.05,.2,.4,0x2a2d35,-.29,.62,0);bx(g,.05,.2,.4,0x2a2d35,.29,.62,0);
 cy(g,.035,.4,0x8a8d95,0,.22,0);for(var k=0;k<5;k++){var a=k*1.2566;bx(g,.3,.03,.05,0x555961,Math.cos(a)*.15,.03,Math.sin(a)*.15).rotation.y=-a}return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk"]):"idle",t0:i*1.3})})}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
var RX=7,RZ=6,SP={x:1.7,z:-4.7};
var SEATS_L=[-2.2,0,2.2],SEATS_R=[-2.2,2.2];
function plant(sc,x,z){cy(sc,.28,.45,0xc9c2b4,x,.22,z);sp(sc,.45,0x3a7a48,x,.95,z);sp(sc,.32,0x4a8a54,x+.2,1.35,z+.1)}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xbcd8ee);
 sc.add(new THREE.HemisphereLight(0xffffff,0x8a8a92,.95));var d=new THREE.DirectionalLight(0xfff6e4,.75);d.position.set(8,7,2);sc.add(d);
 [[-3,3.3,-2],[3,3.3,-2],[-3,3.3,3],[3,3.3,3]].forEach(function(p){var l=new THREE.PointLight(0xfff2dc,.35,12);l.position.set(p[0],p[1],p[2]);sc.add(l)});
 // floor: grey carpet with a darker border; walls: warm white with a walnut panel band and skirting
 var cp=tex(128,128,function(x,w,h){x.fillStyle='#8b909c';x.fillRect(0,0,w,h);for(var i=0;i<400;i++){x.fillStyle='rgba('+(i%2?'255,255,255':'0,0,0')+',.035)';x.fillRect(Math.random()*w,Math.random()*h,2,2)}},5,4);
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({map:cp}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 bx(sc,3.6,.01,RZ*2-1,0x5d6270,0,.012,0);
 var wm=M(0xf1ede4),pm=M(0x6a4a30);
 bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,wm);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,wm);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,wm);
 bx(sc,RX*2,.9,.06,0,0,.45,-RZ+.03,pm);bx(sc,.06,.9,RZ*2,0,-RX+.03,.45,0,pm);bx(sc,RX*2,.9,.06,0,0,.45,RZ-.03,pm);
 bx(sc,RX*2,.1,RZ*2,0xfafafa,0,3.62,0);
 [[-3.5,-3],[3.5,-3],[-3.5,2.5],[3.5,2.5]].forEach(function(p){bx(sc,2.2,.04,.5,0xffffff,p[0],3.56,p[1],MB(0xfffaf0))});
 // glass wall on the right, with the city beyond
 bx(sc,.1,2.7,RZ*2-1,0xcfe6f6,RX-.05,1.95,0);for(var m=-4;m<=4;m+=2)bx(sc,.14,2.9,.08,0x3a3d45,RX-.05,1.95,m*1.1);
 bx(sc,.14,.12,RZ*2,0x3a3d45,RX-.05,.55,0);bx(sc,.14,.12,RZ*2,0x3a3d45,RX-.05,3.36,0);
 bx(sc,.3,3.6,RZ*2,0xcfe6f6,RX+.15,1.8,0,MB(0xbcd8ee));
 [[-5,4,9],[-2,7,11],[1,5,10],[4,9,12],[6.5,6,9.5],[-6.5,8,10]].forEach(function(b,i){bx(sc,2+i%2,b[1]+3,2,[0x8fa5bd,0x7b92aa,0xa0b3c6][i%3],RX+b[2],b[1]/2,b[0])});
 // the big screen: slide is drawn in setup() from the case you chose
 bx(sc,5.4,3,.12,0x15171c,0,2.05,-RZ+.1);
 // credenza with a water station, plants, art
 bx(sc,3,.85,.6,0x5a3d27,-3.6,.43,RZ-.6);bx(sc,3.1,.05,.66,0x8a6a4a,-3.6,.87,RZ-.6);cy(sc,.14,.4,0xcfe6f2,-3.1,1.1,RZ-.6);for(var q=0;q<4;q++)cy(sc,.04,.1,0xdde8f0,-4.2+q*.2,.95,RZ-.6);
 plant(sc,-6.2,RZ-1);plant(sc,-6.2,-RZ+1);plant(sc,6.2,RZ-1);plant(sc,6.2,-RZ+1.1);
 bx(sc,1.6,1,.05,0x2a4a6a,-4.8,2.2,RZ-.05);bx(sc,1.4,.8,.03,0xe8c36a,-4.8,2.2,RZ-.09);bx(sc,1.6,1,.05,0x6a2a2a,-2.4,2.2,RZ-.05);bx(sc,1.4,.8,.03,0xf2e6d0,-2.4,2.2,RZ-.09);
 // the long table: walnut top on two pedestals, with laptops, notepads, glasses, name plates
 bx(sc,2.4,.09,7,0x4a2f1e,0,.76,0);bx(sc,2.3,.03,6.9,0x5a3a26,0,.815,0);bx(sc,.5,.72,5.8,0x3a281a,0,.38,0);
 var seats=[];SEATS_L.forEach(function(z){seats.push([-1.55,z,-1])});SEATS_R.concat([0]).forEach(function(z){seats.push([1.55,z,1])});
 seats.forEach(function(s){chair(sc,s[0]*1.25,s[1],s[2]<0?Math.PI/2:-Math.PI/2);
  var tx=s[0]*.62;bx(sc,.34,.02,.24,0xb9bdc6,tx,.84,s[1]);bx(sc,.34,.2,.015,0x252830,tx-s[2]*-.0,1.0,s[1]-.12).rotation.x=-.25;bx(sc,.2,.01,.27,0xffffff,tx+s[2]*-.38,.83,s[1]);cy(sc,.035,.1,0xdde8f0,tx+s[2]*-.42,.88,s[1]+.22);
  bx(sc,.22,.06,.04,0xc8a850,tx+s[2]*-.6,.85,s[1]-.24)});
 [-1.5,1.5].forEach(function(z){cy(sc,.07,.28,0xdde8f0,0,.98,z)});
 obst.push({t:"b",x1:-1.3,x2:1.3,z1:-3.6,z2:3.6});
 return {scene:sc,obst:obst}}
function slide(){var title=(G.caseShow||'Proposal to the board').split('.')[0];
 var t=tex(512,288,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1c3a66');g.addColorStop(1,'#0f2140');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#4aa8ff';x.fillRect(32,40,70,6);x.fillStyle='#fff';x.font='700 22px Arial';x.fillText('BOARD PROPOSAL',32,34);x.font='700 34px Arial';
  var words=title.split(' '),line='',y=110;words.forEach(function(wd){var tt=line?line+' '+wd:wd;if(x.measureText(tt).width>440&&line){x.fillText(line,32,y);y+=44;line=wd}else line=tt});x.fillText(line,32,y);
  x.fillStyle='rgba(255,255,255,.25)';[0,1,2,3,4].forEach(function(i){x.fillRect(340+i*30,230-i*18-10,20,i*18+10)});x.fillStyle='rgba(255,255,255,.7)';x.font='18px Arial';x.fillText('Northwind Group',32,262)},1,1);
 mesh(W.dyn,new THREE.PlaneGeometry(5.2,2.9),new THREE.MeshBasicMaterial({map:t}),0,2.05,-RZ+.2)}
function setup(){
 K.player(SP.x,SP.z,0,0);           // you stand in front of the screen, facing the table; the board is seated
 slide();
 K.person(G.cast[0],{x:1.55,y:-.45,z:0,h:-Math.PI/2-.35,seat:1,st:"idle"});   // the chair, right side, middle seat
 var L=Math.PI/2+.5,R=-Math.PI/2-.5;
 guests([[-1.55,-2.2,L,1],[-1.55,0,L,1,1],[-1.55,2.2,L,1],[1.55,-2.2,R,1,1],[1.55,2.2,R,1]]);
}
K.scenes.reg("boardroom",{start:{x:-5.6,z:-4.7,h:-Math.PI/2},rx:RX,rz:RZ,exit:{x:-RX+.8,z:-4.7},build:build,setup:setup,talkCam:cam(0,-2.6,6.4,2.5,1.3,1.62),talkLimitZ:-2.5});
})();
