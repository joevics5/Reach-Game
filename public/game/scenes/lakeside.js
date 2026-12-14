/* Scene: lakeside promenade at dusk (Rizz Relationship: The Breakup). Benches, lamp posts, still water, a few walkers. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,pk=K.pk;
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x5a3e22,x,.8*s,z);sp(sc,.8*s,c||0x2f6a3a,x,2.0*s,z);sp(sc,.6*s,c||0x3a7a44,x+.4*s,1.7*s,z+.2)}
function bench(sc,x,z,ry){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,1.8,.07,.45,0x7a5030,0,.44,0);bx(g,1.8,.4,.05,0x7a5030,0,.72,-.22);[-.8,.8].forEach(function(p){bx(g,.07,.44,.4,0x2a2a30,p,.22,0)})}
function lamp(sc,x,z){cy(sc,.05,2.6,0x2a2a30,x,1.3,z);sp(sc,.2,0xffe6a8,x,2.7,z,K.MB(0xffe6a8))}
var RX=9,RZ=7;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xe8a880);
 sc.add(new THREE.HemisphereLight(0xffd8b8,0x586a7a,.85));var d=new THREE.DirectionalLight(0xffc088,.55);d.position.set(-6,4,-5);sc.add(d);
 var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+30,RZ*2+30),new THREE.MeshLambertMaterial({color:0x4a6a44}));g.rotation.x=-Math.PI/2;sc.add(g);
 // promenade (stone path along the z axis near the front), the lake behind it
 bx(sc,RX*2,.03,5,0xb0a898,0,.02,1.2);
 var lake=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+30,12),new THREE.MeshLambertMaterial({color:0x6a8aa8}));lake.rotation.x=-Math.PI/2;lake.position.set(0,.01,-9.2);sc.add(lake);
 bx(sc,RX*2,.35,.2,0x8a8478,0,.18,-3.2);obst.push({t:'b',x1:-RX,x2:RX,z1:-3.6,z2:-2.9});
 // far shore and hills
 [-12,-6,0,7,13].forEach(function(x,i){sp(sc,3+((i*2)%3),0x3a5a48,x,.2,-16+i%2*2)});
 for(var k=0;k<10;k++)bx(sc,.9,1.5+((k*7)%3),.9,0x4a4a58,-12+k*2.6,1.2,-17.5);
 bench(sc,-5,2.5,Math.PI);bench(sc,5.2,-1.8,0);bench(sc,2,-2.6,0);
 obst.push({t:'b',x1:-6,x2:-4,z1:2.1,z2:2.9},{t:'b',x1:4.2,x2:6.2,z1:-2.2,z2:-1.4},{t:'b',x1:1,x2:3,z1:-3,z2:-2.2});
 [-7,-2.5,3.5,7.5].forEach(function(x){lamp(sc,x,-2.6)});
 tree(sc,-7.5,-1.2,1.8,0x2f6a3a);tree(sc,7.8,3.5,2,0x356e3e);tree(sc,-8,5.5,1.6,0x3a7a44);tree(sc,6,6,1.5,0x2f6a3a);tree(sc,0,6.2,1.7,0x356e3e);
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,.9,Math.PI,0);
 K.person(G.cast[0],{x:0,y:0,z:-.7,h:.4,st:'idle'});
}
K.scenes.reg('lakeside',{open:true,fill:{n:4,pairs:2,wander:2},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,.1,3.4,1.5,1.25,.5),talkLimitZ:-1.2});
})();
