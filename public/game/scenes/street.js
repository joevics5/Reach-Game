/* Scene: busy city street (Rizz: Urgent Plus One). Shopfronts, a wide pavement, kerb and road. The three women walk up one at a time. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,cn=K.cn,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,haloTex=K.haloTex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,V=K.V;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}
var RX=8,RZ=7;
function build(){var obst=[],sc=new THREE.Scene();ground(sc,RX,RZ,0x8a8d94,0xbfdcf2);
 // road in front, kerb, wide pavement
 bx(sc,RX*2+20,.03,5,0x3a3c44,0,.015,RZ-1.5);bx(sc,RX*2+20,.14,.3,0xb8b8b8,0,.07,2.3);
 for(var d=-8;d<=8;d+=2.5)bx(sc,1,.01,.12,0xeeeeee,d,.035,RZ-1.5);
 // shopfronts along the back, with awnings and lit windows
 var cols=[0x6a4a3a,0x3a5a6a,0x7a5a3a,0x4a4a6a,0x5a6a4a],aw=[0xd8362a,0x2a6ac8,0xe8c040,0x2aa86a,0xc84aa8],names=['CAFE','BOOKS','FLORIST','BAKERY','SHOES'];
 for(var i=0;i<5;i++){var x=-6.4+i*3.2;bx(sc,3.1,6.5,1,cols[i],x,3.25,-RZ+.2);bx(sc,2.3,1.6,.06,0xffe8b8,x,1.3,-RZ+.75,MB(0xf2d89a));bx(sc,.9,2.1,.06,0x2a1a10,x+1,1.05,-RZ+.75);
  bx(sc,3,.12,1.1,aw[i],x,2.55,-RZ+1.2);bx(sc,2,.5,.05,0xfff6e0,x,2.95,-RZ+.72);
  for(var w=0;w<2;w++)for(var f=0;f<3;f++)bx(sc,.8,1,.05,0x9cc4e8,x-.75+w*1.5,3.8+f*1.1,-RZ+.72)}
 obst.push({t:'b',x1:-8.2,x2:8.2,z1:-RZ-.4,z2:-RZ+1.4});
 // street furniture: lamps, bench, bin, planters, a parked car and a bike rack
 [-2.8,2.2,6.6].forEach(function(x){cy(sc,.06,4,0x2a2a30,x,2,2.1);sp(sc,.22,0xfff0c0,x,4.1,2.1,MB(0xfff0c0))});
 bx(sc,1.8,.08,.5,0x8a5a32,-3.6,.46,-4.6);bx(sc,1.8,.5,.06,0x8a5a32,-3.6,.78,-4.85);bx(sc,.08,.44,.4,0x333,-4.4,.22,-4.6);bx(sc,.08,.44,.4,0x333,-2.8,.22,-4.6);obst.push({t:'b',x1:-4.6,x2:-2.6,z1:-5.1,z2:-4.3});
 cy(sc,.22,.8,0x2a6a3a,5.2,.4,-4.8);obst.push({t:'c',x:5.2,z:-4.8,r:.35});
 [[3.2,-5.2],[-1.2,-5.4]].forEach(function(p){tree(sc,p[0],p[1],1.1);obst.push({t:'c',x:p[0],z:p[1],r:.45})});
 var car=new THREE.Group();car.position.set(3.5,0,RZ-2.6);sc.add(car);bx(car,3.6,.7,1.6,0xc84a3a,0,.55,0);bx(car,2,.55,1.4,0xc84a3a,-.2,1.12,0);bx(car,1.8,.4,1.42,0x9cc4e8,-.2,1.14,0);cy(car,.3,.2,0x222,-1.1,.3,.8).rotation.x=Math.PI/2;cy(car,.3,.2,0x222,1.1,.3,.8).rotation.x=Math.PI/2;
 obst.push({t:'b',x1:1.6,x2:5.4,z1:RZ-3.6,z2:RZ-1.6});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-6.6,.4,Math.PI/2,0);
 /* three people on the pavement, left to right: numbered 1, 2, 3 by the guide arrows */
 var P=[{x:-3.4,z:.9,h:.5,st:'idle',pos:'standing on the pavement with shopping bags'},{x:1.0,z:-1.0,h:-Math.PI/2+.4,st:'phone',pos:'standing on the pavement, looking at a phone'},{x:4.6,z:.3,h:Math.PI*.8,st:'idle',pos:'standing on the pavement, waiting for someone'}];
 G.cast.forEach(function(gp,i){var q=P[i%P.length];K.person(gp,{x:q.x,y:0,z:q.z,h:q.h,seat:0,st:q.st,pos:q.pos})});
 guests([[-4.6,-4.1,1.2,0],[-3.7,-4.2,-1.2,0,1]]);
}
K.scenes.reg('street',{open:true,fill:{n:5,pairs:2,wander:3},start:{x:-6.6,z:.4,h:Math.PI/2},rx:RX,rz:RZ,exit:{x:7.6,z:.2},build:build,setup:setup,talkLimitZ:-3});
})();
