/* Scene: a busy city street (Startup: The Street Pitch). Shopfronts, a crossing, parked cars, passers-by. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,V=K.V,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,shuffle=K.shuffle;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}

var RX=9.5,RZ=6;
function window_(sc,x,y,z,w,h,lit){bx(sc,w,h,.06,lit?0xffe6a8:0x3a5a7a,x,y,z,lit?MB(0xffe0a0):null)}
function car(sc,x,z,c,rot){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot||0;sc.add(g);bx(g,2.5,.55,1.15,c,0,.45,0);bx(g,1.3,.45,1.0,0x9fc4dd,-.1,.95,0);cy(g,.26,.12,0x222222,.8,.26,.6);cy(g,.26,.12,0x222222,-.8,.26,.6);cy(g,.26,.12,0x222222,.8,.26,-.6);cy(g,.26,.12,0x222222,-.8,.26,-.6);return g}
function lamp(sc,x,z){cy(sc,.06,3.2,0x333338,x,1.6,z);sp(sc,.2,0xfff0b0,x,3.3,z,MB(0xfff0b0))}
function build(){var obst=[],sc=new THREE.Scene();ground(sc,RX,RZ,0x6e6e74,0xb6d6ee);
 // north pavement and south pavement, road between, crossing stripes
 bx(sc,RX*2,.04,3.2,0xc9c6c0,0,.03,-3.4);bx(sc,RX*2,.04,3.2,0xc9c6c0,0,.03,4.4);
 bx(sc,RX*2,.06,.18,0xa9a6a0,0,.05,-1.78);bx(sc,RX*2,.06,.18,0xa9a6a0,0,.05,2.78);
 for(var i=-4;i<=4;i++)bx(sc,.5,.01,.35,0xf2f2f2,i*3.4,.05,.5);
 for(var s=0;s<5;s++)bx(sc,.35,.02,4.2,0xf2f2f2,-1.2+s*.6,.05,.5);
 // buildings along the north edge
 [[-6.5,6,6.5,0xcdbba4,5.6],[0,6,6,0x9aaabc,7.6],[6.5,6,6.5,0xb89a88,5]].forEach(function(b,k){var x=b[0],w=b[2],h=b[4];bx(sc,w,h,2,b[3],x,h/2,-RZ-.2);
  for(var r=0;r<Math.floor((h-1.6)/1.3);r++)for(var c=0;c<4;c++)window_(sc,x-w/2+.9+c*(w-1.8)/3,2.9+r*1.3,-RZ+.82,.8,.8,(r*3+c+k)%4===0);
  bx(sc,w-.6,2,.08,0xbfe0f0,x,1.1,-RZ+.84)});
 // cafe awning at the centre shopfront, planters, a coffee cart
 bx(sc,4.4,.14,1.1,0xc83a3a,0,2.5,-RZ+1.3);bx(sc,4.4,.4,.05,0xffffff,0,2.4,-RZ+1.86);
 [-2.6,2.6].forEach(function(x){cy(sc,.3,.45,0x7a5a3a,x,.22,-RZ+1.2);sp(sc,.4,0x3f8a46,x,.75,-RZ+1.2);obst.push({t:'c',x:x,z:-RZ+1.2,r:.45})});
 bx(sc,1.5,.9,.8,0xf0d8a0,6,.45,-4.6);bx(sc,1.8,.12,1.1,0x2a8a6a,6,1.8,-4.6);cy(sc,.03,.9,0x555,5.2,1.35,-4.6);cy(sc,.03,.9,0x555,6.8,1.35,-4.6);obst.push({t:'b',x1:5.1,x2:6.9,z1:-5.1,z2:-4.1});
 // lamps, a bench and a bin on the south pavement
 lamp(sc,-4.2,-2.2);lamp(sc,4.2,-2.2);lamp(sc,-7,3.2);lamp(sc,7,3.2);[[-4.2,-2.2],[4.2,-2.2],[-7,3.2],[7,3.2]].forEach(function(p){obst.push({t:'c',x:p[0],z:p[1],r:.25})});
 bx(sc,1.8,.08,.5,0x8a5a32,-3,.44,5.3);bx(sc,1.8,.5,.06,0x8a5a32,-3,.75,5.55);[-3.8,-2.2].forEach(function(x){bx(sc,.08,.44,.4,0x333,x,.22,5.3)});obst.push({t:'b',x1:-4,x2:-2,z1:5,z2:5.7});
 cy(sc,.2,.7,0x2a6a3a,3.6,.35,5.4);obst.push({t:'c',x:3.6,z:5.4,r:.3});
 // parked cars along the road edges
 car(sc,-6.2,1.9,0xc0392b,0);car(sc,6.4,-1,0x2c5aa0,0);obst.push({t:'b',x1:-7.5,x2:-4.9,z1:1.3,z2:2.5},{t:'b',x1:5.1,x2:7.7,z1:-1.6,z2:-.4});
 tree(sc,-8.6,4.6,1.2);tree(sc,8.6,4.8,1.2);obst.push({t:'c',x:-8.6,z:4.6,r:.4},{t:'c',x:8.6,z:4.8,r:.4});
 obst.push({t:'b',x1:-RX,x2:RX,z1:-RZ,z2:-RZ+.9});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-.65,-3.1,Math.PI/2,0);
 K.person(G.cast[0],{x:.65,y:0,z:-3.1,h:Math.PI,seat:0,st:"phone"});
}
K.scenes.reg("citystreet",{open:true,fill:{n:3,pairs:1,wander:3,box:{x1:-8.6,x2:8.6,z1:-4.6,z2:5.4}},rx:RX,rz:RZ,exit:{x:RX+.8,z:-3.1},build:build,setup:setup,talkCam:cam(0,-3.1,3.3,1.55,1.25,1.35)});
})();
