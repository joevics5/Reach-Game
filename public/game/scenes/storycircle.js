/* Scene: campfire circle at dusk (Public Speaking: The Storyteller). Fire, log benches in an arc, tents, trees, stars. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,cn=K.cn,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x4a3320,x,.8*s,z);sp(sc,.8*s,c||0x1f4a34,x,2.0*s,z);sp(sc,.6*s,c||0x255a3c,x+.4*s,1.7*s,z+.2)}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
var RX=9,RZ=8,F={x:0,z:-1.6},ANG=[-88,-72,-56,-40,-24,24,40,56,72];
function seatPos(a){var r=a*Math.PI/180;return {x:F.x+Math.sin(r)*3.4,z:F.z+Math.cos(r)*3.4}}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x141b30);
 sc.add(new THREE.HemisphereLight(0x8aa0d8,0x1c2a1c,.75));var fl=new THREE.PointLight(0xff9a40,1.1,14);fl.position.set(F.x,1.2,F.z);sc.add(fl);
 var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:0x2a3d28}));g.rotation.x=-Math.PI/2;sc.add(g);
 // fire pit: stones, logs, flames
 for(var i=0;i<10;i++){var a=i/10*6.283;sp(sc,.16,0x777777,F.x+Math.cos(a)*.65,.1,F.z+Math.sin(a)*.65)}
 bx(sc,.9,.12,.12,0x4a2e18,F.x,.14,F.z).rotation.y=.5;bx(sc,.9,.12,.12,0x4a2e18,F.x,.14,F.z).rotation.y=-.6;
 cn(sc,.35,.9,0xff7a1a,F.x,.6,F.z,MB(0xff7a1a));cn(sc,.22,.7,0xffd24a,F.x+.05,.55,F.z,MB(0xffd24a));
 obst.push({t:"b",x1:F.x-.8,x2:F.x+.8,z1:F.z-.8,z2:F.z+.8});
 // log benches in an arc, facing the fire
 ANG.forEach(function(a){var p=seatPos(a),h=Math.atan2(F.x-p.x,F.z-p.z);var b=bx(sc,1.1,.44,.4,0x6a4a2a,p.x,.22,p.z);b.rotation.y=h});
 // tents, trees, stars
 [[-7,-5.5,.4],[6.8,-5.2,-.5]].forEach(function(t){var c=cn(sc,1.5,1.6,0xd88a3a,t[0],.8,t[1]);c.rotation.y=t[2];obst.push({t:"b",x1:t[0]-1.3,x2:t[0]+1.3,z1:t[1]-1.3,z2:t[1]+1.3})});
 [[-8,-1,1.9],[-7.5,4,1.6],[8,-1,2],[7.5,4.5,1.7],[-4,-7,1.8],[3,-7.2,2],[8.4,-6.5,1.6],[-8.2,-7,1.7],[0,-8.2,2.2]].forEach(function(t){tree(sc,t[0],t[1],t[2])});
 for(var s=0;s<40;s++)sp(sc,.07,0xffffff,-22+Math.random()*44,9+Math.random()*8,-12-Math.random()*6,MB(0xffffff));
 return {scene:sc,obst:obst}}
function setup(){
 K.player(1.7,-3.3,-.35,0);
 var lp=seatPos(ANG[0]);K.person(G.cast[0],{x:lp.x,y:-.45,z:lp.z,h:Math.atan2(F.x-lp.x,F.z-lp.z)-.5,seat:1,st:"idle"});
 ANG.slice(1).forEach(function(a,i){var p=seatPos(a),c=makeChar(Object.assign(randLook((i+1)%2===0),{lod:"lo"}));c.seat=true;c.g.position.set(p.x,-.45,p.z);c.g.rotation.y=Math.atan2(F.x-p.x,F.z-p.z);W.dyn.add(c.g);W.npcs.push({c:c,st:pk(["idle","talk","idle"]),t0:i*1.3})});
}
K.scenes.reg("storycircle",{open:true,rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(.8,-2.8,3.8,1.9,1.2,-1.1),talkLimitZ:-3});
})();
