/* Scene: used car lot (Career: The Car Negotiation). Asphalt, rows of cars, bunting, sales booth, a silver Camry with a price sticker. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=10,RZ=7,C={x:-1.2,z:-2.6};
function car(sc,x,z,ry,col,obst){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);
 bx(g,4.2,.6,1.8,col,0,.55,0);bx(g,2.2,.55,1.6,col,-.2,1.1,0);bx(g,2.0,.4,1.62,0x1a2430,-.2,1.12,0);
 [[-1.4,-.9],[-1.4,.9],[1.4,-.9],[1.4,.9]].forEach(function(w){var o=cy(g,.38,.25,0x111111,w[0],.38,w[1]);o.rotation.z=Math.PI/2});
 bx(g,.1,.16,.4,0xfff2c0,2.1,.6,-.6,MB(0xfff2c0));bx(g,.1,.16,.4,0xfff2c0,2.1,.6,.6,MB(0xfff2c0));
 var cs=Math.abs(Math.sin(ry))>.5;obst.push({t:"b",x1:x-(cs?1:2.2),x2:x+(cs?1:2.2),z1:z-(cs?2.2:1),z2:z+(cs?2.2:1)});return g}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xa8d0ee);
 sc.add(new THREE.HemisphereLight(0xffffff,0x707078,.95));var d=new THREE.DirectionalLight(0xfff4d8,.7);d.position.set(5,9,4);sc.add(d);
 var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:0x4b4d54}));g.rotation.x=-Math.PI/2;sc.add(g);
 for(var i=-4;i<=4;i++)bx(sc,.08,.01,2.4,0xe8e8e8,i*2.2,.015,5.2);
 // fence, sign, bunting
 bx(sc,RX*2,1.2,.08,0x8a8a92,0,.6,-RZ-.3);bx(sc,.08,1.2,RZ*2,0x8a8a92,-RX-.3,.6,0);bx(sc,.08,1.2,RZ*2,0x8a8a92,RX+.3,.6,0);
 var sg=tex(256,80,function(x,w,h){x.fillStyle='#c8362a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 40px sans-serif';x.textAlign='center';x.fillText('USED CARS',w/2,52)},1,1);
 mesh(sc,new THREE.PlaneGeometry(4,1.25),new THREE.MeshBasicMaterial({map:sg}),0,3.2,-RZ-.2);cy(sc,.06,3,0x666,-2.2,1.5,-RZ-.2);cy(sc,.06,3,0x666,2.2,1.5,-RZ-.2);
 for(var k=0;k<20;k++)bx(sc,.3,.4,.02,[0xd94a3a,0xf4c542,0x2a7ad0,0xffffff][k%4],-9+k*.95,3.6-Math.sin(k/19*Math.PI)*.4,-1.2);
 cy(sc,.05,3.6,0x777,-9.5,1.8,-1.2);cy(sc,.05,3.6,0x777,9.5,1.8,-1.2);
 // sales booth
 bx(sc,3,2.4,2.2,0xd8d2c4,7.2,1.2,-4.6);bx(sc,3.4,.15,2.6,0x8a3a2a,7.2,2.5,-4.6);bx(sc,1.4,.9,.05,0x6aa0c8,7.2,1.5,-3.47);obst.push({t:"b",x1:5.6,x2:8.8,z1:-5.8,z2:-3.4});
 // the featured silver Camry (long axis along x), price sticker on the windscreen
 var cm=car(sc,C.x+3.0,C.z+.5,0,0xaeb7c4,obst);
 var pr=tex(128,64,function(x,w,h){x.fillStyle='#ffe34a';x.fillRect(0,0,w,h);x.fillStyle='#111';x.font='bold 36px sans-serif';x.textAlign='center';x.fillText('$5,000',w/2,44)},1,1);
 var st=mesh(cm,new THREE.PlaneGeometry(.55,.28),new THREE.MeshBasicMaterial({map:pr}),.85,1.1,.84);st.rotation.y=0;
 // other cars, away from the walking line
 [[-6.5,3.4,0,0x9a2a2a],[-3.4,3.4,0,0x2a5a9a],[4.6,3.4,0,0x2a2a30],[7.6,3.2,0,0xe8e8e8],[-7,-5.4,0,0x3a7a4a],[-3.4,-5.6,0,0xc8a02a],[1.6,-5.6,0,0x6a3a8a]].forEach(function(c){car(sc,c[0],c[1],c[2],c[3],obst)});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(C.x,C.z-.9,0,0);
 K.person(G.cast[0],{x:C.x,y:0,z:C.z+.9,h:Math.PI,seat:0,st:"idle"});
}
function talkCam(){var a=3.3+W.orb*.5,r=4.4;return {px:C.x+Math.cos(a)*r,py:1.6,pz:C.z+Math.sin(a)*r*.9,tx:C.x,ty:1.2,tz:C.z}}
K.scenes.reg("carlot",{open:true,fill:{n:2,pairs:1},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:talkCam});
})();
