/* Scene: car shop (Career: The Car Negotiation). Lot with rows of cars and a showroom building; the manager's office is inside, you walk in and sit at his desk. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=10,RZ=7,C={x:0,z:-4.9};
function car(sc,x,z,ry,col,obst,tag){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);
 var gl=new THREE.MeshLambertMaterial({color:0x1a2a3a});
 bx(g,4.3,.5,1.8,col,0,.55,0);bx(g,1.3,.12,1.7,col,1.45,.84,0);bx(g,1.0,.12,1.7,col,-1.65,.84,0);   // body, bonnet, boot
 bx(g,2.0,.5,1.6,col,-.15,1.1,0);bx(g,1.9,.42,1.64,0x1a2a3a,-.15,1.12,0,gl);                       // cabin and glass
 bx(g,.06,.45,1.5,col,.9,1.1,0).rotation.z=-.6;bx(g,.06,.45,1.5,col,-1.2,1.1,0).rotation.z=.6;       // pillars
 bx(g,.12,.22,1.8,0x2a2a2e,2.18,.4,0);bx(g,.12,.22,1.8,0x2a2a2e,-2.18,.4,0);                         // bumpers
 [[-1.4,-.9],[-1.4,.9],[1.4,-.9],[1.4,.9]].forEach(function(w){var o=cy(g,.37,.24,0x111111,w[0],.37,w[1]);o.rotation.x=Math.PI/2;var h=cy(g,.2,.26,0xc8ccd2,w[0],.37,w[1]);h.rotation.x=Math.PI/2});
 bx(g,.08,.14,.4,0xfff2c0,2.17,.62,-.6,MB(0xfff2c0));bx(g,.08,.14,.4,0xfff2c0,2.17,.62,.6,MB(0xfff2c0));
 bx(g,.08,.14,.4,0xd02020,-2.17,.62,-.6,MB(0xd02020));bx(g,.08,.14,.4,0xd02020,-2.17,.62,.6,MB(0xd02020));
 bx(g,.12,.1,.2,col,.75,.95,-.97);bx(g,.12,.1,.2,col,.75,.95,.97);                                    // mirrors
 var cs=Math.abs(Math.sin(ry))>.5;obst.push({t:"b",x1:x-(cs?1:2.3),x2:x+(cs?1:2.3),z1:z-(cs?2.3:1),z2:z+(cs?2.3:1)});return g}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xa8d0ee);
 sc.add(new THREE.HemisphereLight(0xffffff,0x707078,.95));var d=new THREE.DirectionalLight(0xfff4d8,.7);d.position.set(5,9,4);sc.add(d);
 var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:0x4b4d54}));g.rotation.x=-Math.PI/2;sc.add(g);
 for(var i=-4;i<=4;i++)bx(sc,.08,.01,2.4,0xe8e8e8,i*2.2,.015,5.2);
 // fence, sign, bunting
 bx(sc,RX*2,1.2,.08,0x8a8a92,0,.6,-RZ-.3);bx(sc,.08,1.2,RZ*2,0x8a8a92,-RX-.3,.6,0);bx(sc,.08,1.2,RZ*2,0x8a8a92,RX+.3,.6,0);
 for(var k=0;k<20;k++)bx(sc,.3,.4,.02,[0xd94a3a,0xf4c542,0x2a7ad0,0xffffff][k%4],-9+k*.95,3.6-Math.sin(k/19*Math.PI)*.4,-1.2);
 cy(sc,.05,3.6,0x777,-9.5,1.8,-1.2);cy(sc,.05,3.6,0x777,9.5,1.8,-1.2);
 // showroom building at the back: glass front with a door gap, the manager's office inside
 var BX1=-3.6,BX2=3.6,BZ1=-RZ+.1,BZ2=-2.6,wl=M(0xe8e2d4),gls=new THREE.MeshLambertMaterial({color:0xbfe4f4,transparent:true,opacity:.3});
 bx(sc,BX2-BX1,.04,BZ2-BZ1,0xb9a98c,0,.03,(BZ1+BZ2)/2);                                      // floor tiles
 bx(sc,BX2-BX1,3.2,.2,0,0,1.6,BZ1,wl);bx(sc,.2,3.2,BZ2-BZ1,0,BX1,1.6,(BZ1+BZ2)/2,wl);bx(sc,.2,3.2,BZ2-BZ1,0,BX2,1.6,(BZ1+BZ2)/2,wl);
 bx(sc,BX2-BX1+.6,.25,BZ2-BZ1+.6,0x8a2a2a,0,3.3,(BZ1+BZ2)/2);                               // roof slab
 bx(sc,2.8,2.4,.08,0,-2.2,1.5,BZ2,gls);bx(sc,2.8,2.4,.08,0,2.2,1.5,BZ2,gls);                  // glass either side of the door
 bx(sc,.1,2.8,.2,0x555,-.7,1.4,BZ2);bx(sc,.1,2.8,.2,0x555,.7,1.4,BZ2);bx(sc,1.5,.15,.2,0x555,0,2.75,BZ2);
 obst.push({t:"b",x1:BX1,x2:-.7,z1:BZ2-.15,z2:BZ2+.15},{t:"b",x1:.7,x2:BX2,z1:BZ2-.15,z2:BZ2+.15},{t:"b",x1:BX1-.2,x2:BX1+.2,z1:BZ1,z2:BZ2},{t:"b",x1:BX2-.2,x2:BX2+.2,z1:BZ1,z2:BZ2},{t:"b",x1:BX1,x2:BX2,z1:BZ1-.2,z2:BZ1+.2});
 var shop=tex(256,64,function(x,w,h){x.fillStyle='#8a2a2a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 34px sans-serif';x.textAlign='center';x.fillText('SHOWROOM',w/2,44)},1,1);
 mesh(sc,new THREE.PlaneGeometry(3,.75),new THREE.MeshBasicMaterial({map:shop}),0,3.3,BZ2+.2);
 // the manager's desk, his chair, the visitor chair, shelves, a plant and a framed poster
 bx(sc,1.9,.08,.9,0x6b4a2e,C.x,.75,C.z-.1);bx(sc,.08,.72,.8,0x4a3320,C.x-.85,.37,C.z-.1);bx(sc,.08,.72,.8,0x4a3320,C.x+.85,.37,C.z-.1);
 bx(sc,.4,.28,.04,0x222,C.x+.4,.95,C.z-.3);bx(sc,.3,.015,.22,0xf2f2e6,C.x-.3,.8,C.z);bx(sc,.2,.06,.1,0xc8362a,C.x-.7,.82,C.z-.35);
 obst.push({t:"b",x1:C.x-1,x2:C.x+1,z1:C.z-.6,z2:C.z+.4});
 function chr(x,z,ry,c){var q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=ry;sc.add(q);bx(q,.55,.08,.55,c,0,.44,0);bx(q,.55,.65,.07,c,0,.8,-.27);cy(q,.04,.42,0x444,0,.22,0)}
 chr(C.x,C.z-.95,0,0x222a33);chr(C.x,C.z+1.0,Math.PI,0x7a2a2a);
 bx(sc,2.2,1.8,.4,0x6b4a2e,-2.6,.9,BZ1+.4);for(var sh=0;sh<3;sh++)for(var q=0;q<6;q++)bx(sc,.22,.3,.3,[0xc8362a,0x2a5a9a,0xe8c21c,0xeeeeee][(q+sh)%4],-3.4+q*.32,.5+sh*.55,BZ1+.4);
 obst.push({t:"b",x1:-3.8,x2:-1.4,z1:BZ1,z2:BZ1+.7});
 cy(sc,.3,.5,0xdddddd,3,.25,BZ1+.7);sp(sc,.5,0x3e9a4a,3,.9,BZ1+.7);obst.push({t:"c",x:3,z:BZ1+.7,r:.5});
 var pst=tex(128,96,function(x,w,h){var g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#2a5a9a');g.addColorStop(1,'#c8d8e8');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 22px sans-serif';x.textAlign='center';x.fillText('DRIVE',w/2,46);x.fillText('HOME TODAY',w/2,72)},1,1);
 mesh(sc,new THREE.PlaneGeometry(1.4,1.05),new THREE.MeshBasicMaterial({map:pst}),1.4,1.9,BZ1+.12);
 // the featured silver 2020 Camry out on the lot, price sticker on the windscreen
 var cm=car(sc,-6.2,1.0,0,0xaeb7c4,obst);
 var pr=tex(128,64,function(x,w,h){x.fillStyle='#ffe34a';x.fillRect(0,0,w,h);x.fillStyle='#111';x.font='bold 32px sans-serif';x.textAlign='center';x.fillText('$12,000',w/2,44)},1,1);
 var st=mesh(cm,new THREE.PlaneGeometry(.6,.3),new THREE.MeshBasicMaterial({map:pr}),.85,1.12,.86);
 // other cars, away from the walking line
 [[-6.5,4.6,0,0x9a2a2a],[-3.2,3.6,0,0x2a5a9a],[4.4,3.6,0,0x2a2a30],[7.2,2.4,0,0xe8e8e8],[7.4,-1.4,Math.PI/2,0x3a7a4a],[-7.2,-3.4,Math.PI/2,0xc8a02a]].forEach(function(c){car(sc,c[0],c[1],c[2],c[3],obst)});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(C.x,C.z+1.0,Math.PI,-.45);
 K.person(G.cast[0],{x:C.x,y:-.45,z:C.z-.95,h:0,seat:1,st:"idle"});
}
function talkCam(){var a=.6+W.orb*.4,r=2.7;return {px:C.x+Math.cos(a)*r,py:1.6,pz:C.z+Math.sin(a)*r,tx:C.x,ty:1.15,tz:C.z-.2}}
K.scenes.reg("carlot",{open:true,fill:{n:2,pairs:1,avoid:[{x:0,z:-3,r:4}]},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:talkCam});
})();
