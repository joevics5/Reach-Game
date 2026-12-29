/* Scene: gym car park at dusk (Friendship: Asking for a Lift). The gym front along the back wall, bays of parked cars, three people walking to their cars. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=9,RZ=7;
function car(sc,x,z,ry,col,obst){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);
 bx(g,4.2,.6,1.8,col,0,.55,0);bx(g,2.2,.55,1.6,col,-.2,1.1,0);bx(g,2.0,.4,1.62,0x1a2430,-.2,1.12,0);
 [[-1.4,-.9],[-1.4,.9],[1.4,-.9],[1.4,.9]].forEach(function(w){var o=cy(g,.38,.25,0x111111,w[0],.38,w[1]);o.rotation.z=Math.PI/2});
 bx(g,.1,.16,.4,0xfff2c0,2.1,.6,-.6,MB(0xfff2c0));bx(g,.1,.16,.4,0xfff2c0,2.1,.6,.6,MB(0xfff2c0));
 obst.push({t:"b",x1:x-2.2,x2:x+2.2,z1:z-1,z2:z+1});return g}
function lamp(sc,x,z){cy(sc,.06,3.6,0x444448,x,1.8,z);bx(sc,.7,.12,.3,0xfff0c0,x,3.65,z,MB(0xfff0c0))}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xe9c8a8);
 sc.add(new THREE.HemisphereLight(0xfff0e0,0x6a6a72,.95));var d=new THREE.DirectionalLight(0xffd9a8,.65);d.position.set(-5,6,6);sc.add(d);
 var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:0x4a4c54}));g.rotation.x=-Math.PI/2;sc.add(g);
 // pavement and the gym front
 bx(sc,RX*2+4,.08,3,0xb8b6b0,0,.04,-RZ+1.5);
 bx(sc,RX*2,4.2,.5,0x5a5e68,0,2.1,-RZ-.2);bx(sc,RX*2+.4,.3,1.1,0x2a2c34,0,4.35,-RZ+.2);
 bx(sc,3.6,2.7,.08,0xaad4e6,0,1.45,-RZ+.08,MB(0xaad4e6));bx(sc,.08,2.7,.1,0x222,0,1.45,-RZ+.1);
 [-6.2,-3.6,3.6,6.2].forEach(function(x){bx(sc,1.8,1.6,.08,0xaad4e6,x,2.0,-RZ+.08,MB(0xc2e2f0))});
 var sg=tex(512,96,function(x,w,h){x.fillStyle='#16181f';x.fillRect(0,0,w,h);x.fillStyle='#ffb020';x.font='bold 54px sans-serif';x.textAlign='center';x.fillText('IRON WORKS GYM',w/2,66)},1,1);
 mesh(sc,new THREE.PlaneGeometry(6,1.12),new THREE.MeshBasicMaterial({map:sg}),0,4.4,-RZ+.78);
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
 var P=[{x:-4.2,z:1.1,h:.6,st:'idle',pos:'standing beside your car, loading a gym bag'},{x:3.4,z:1.1,h:-.7,st:'phone',pos:'standing by your car door, checking your phone'},{x:7.6,z:1.2,h:Math.PI*.9,st:'idle',pos:'standing beside your car with your keys in your hand'}];
 G.cast.forEach(function(gp,i){var q=P[i%P.length];K.person(gp,{x:q.x,y:0,z:q.z,h:q.h,seat:0,st:q.st,pos:q.pos})});
}
K.scenes.reg('gymlot',{open:true,fill:{n:3,pairs:0,wander:3,box:{x1:-8,x2:8,z1:-RZ+4,z2:2.6}},start:{x:0,z:-RZ+3.8,h:0},rx:RX,rz:RZ,exit:{x:0,z:RZ+.6},build:build,setup:setup,talkLimitZ:-3.4});
})();
