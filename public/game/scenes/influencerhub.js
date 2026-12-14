/* Scene: a creator studio at a product launch (Startup: The Influencer Pitch). Backdrop, ring light, product shelves. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,V=K.V,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,shuffle=K.shuffle;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}

var RX=6,RZ=5;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2430);
 sc.add(new THREE.HemisphereLight(0xfff4f8,0x9a8aa0,1));var l=new THREE.PointLight(0xffe8f0,.6,14);l.position.set(0,3,0);sc.add(l);
 room(sc,RX,RZ,0xf3e8ee,0xcdbfb0,0xffffff);
 // pink backdrop panel with a neon sign, a rolled paper sweep
 bx(sc,6,2.7,.06,0xe9a8c0,0,1.5,-RZ+.08);bx(sc,2.6,.42,.04,0xff6fb5,0,2.5,-RZ+.14,MB(0xff6fb5));bx(sc,2.2,.3,.03,0xffffff,0,2.5,-RZ+.17,MB(0xffffff));
 // ring light on a tripod, camera on a tripod, softbox
 var rg=new THREE.Mesh(new THREE.TorusGeometry(.38,.05,8,24),new THREE.MeshBasicMaterial({color:0xffffff}));rg.position.set(-3.6,1.7,-1.4);sc.add(rg);cy(sc,.03,1.7,0x222,-3.6,.85,-1.4);obst.push({t:'c',x:-3.6,z:-1.4,r:.5});
 bx(sc,.3,.22,.2,0x222,-2.6,1.45,-3);cy(sc,.025,1.4,0x222,-2.6,.72,-3);obst.push({t:'c',x:-2.6,z:-3,r:.35});
 bx(sc,.9,1.1,.15,0xfff8ee,3.7,1.7,-3.2,MB(0xfff8ee));cy(sc,.03,1.7,0x222,3.7,.85,-3.2);
 // product shelves with boxes along the left wall
 bx(sc,.6,2.4,4.2,0xe8dccb,-RX+.4,1.2,1.2);for(var r=0;r<4;r++)for(var k=0;k<5;k++)bx(sc,.34,.3,.5,[0xff8aa8,0x6ac0e0,0xf5d060,0x8ad08a,0xb08ae0][(r+k)%5],-RX+.62,.35+r*.55,-.5+k*.8);
 obst.push({t:'b',x1:-RX,x2:-RX+.85,z1:-1,z2:3.4});
 // sofa and low table, plants
 bx(sc,2.2,.42,.9,0x5a8a8a,3.8,.22,2.4);bx(sc,2.2,.5,.15,0x5a8a8a,3.8,.6,2.82);bx(sc,.9,.3,.6,0xd8c8a8,2.4,.15,1.2);obst.push({t:'b',x1:2.6,x2:5,z1:1.9,z2:3},{t:'b',x1:1.9,x2:2.9,z1:.85,z2:1.55});
 cy(sc,.3,.5,0xb06a3a,-4.8,.25,-4);sp(sc,.5,0x3a9a5a,-4.8,.95,-4);obst.push({t:'c',x:-4.8,z:-4,r:.4});
 // two armchairs: hers behind a small table, yours in front
 chair(sc,.9,-1.9,0,0xd88aa8);chair(sc,-.7,-.2,2.2,0x7a95b8);bx(sc,.6,.5,.6,0xefe6dc,.1,.25,-1.1);
 obst.push({t:'b',x1:-.2,x2:.4,z1:-1.4,z2:-.8});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-.7,-.2,2.2,-.45);
 K.person(G.cast[0],{x:.9,y:-.45,z:-1.9,h:0,seat:1,st:"phone"});
}
K.scenes.reg("influencerhub",{fill:{n:3,pairs:0,box:{x1:-RX+1.2,x2:RX-1,z1:-RZ+1,z2:RZ-1.8}},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(.1,-1.0,3.5,1.55,1.15,1.15),talkLimitZ:1});
})();
