/* Scene: riverside park path (Rizz: Make Her Ask for Your Number). A bench facing a path, the river behind, willows and lamps. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}
var RX=9,RZ=7;
function build(){var obst=[],sc=new THREE.Scene();ground(sc,RX,RZ,0x78b85a,0xbfe0f2);
 // river behind the bench, with a stone edge
 var r=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,4.5),new THREE.MeshLambertMaterial({color:0x5a9ed0}));r.rotation.x=-Math.PI/2;r.position.set(0,.03,-7.7);sc.add(r);
 bx(sc,RX*2+20,.5,.5,0x9a9a92,0,.25,-5.45);
 // gravel path along the river and a path leading in
 bx(sc,RX*2+20,.02,2.2,0xd8c8a8,0,.03,-3.2);bx(sc,2.2,.02,RZ*2,0xd8c8a8,0,.03,0);
 // bench with the backrest toward the river
 bx(sc,2,.08,.5,0x8a5a32,0,.44,-4.2);bx(sc,2,.5,.06,0x8a5a32,0,.75,-4.46);[-.85,.85].forEach(function(x){bx(sc,.08,.44,.4,0x3a3a40,x,.22,-4.2)});
 // willows by the water, lamps, a bin, a flower bed
 [[-6,-5],[6.4,-5.1],[-8,-1],[8,2]].forEach(function(p,i){tree(sc,p[0],p[1],1.9,i%2?0x5aa060:0x3f8a46)});
 [[-3,-2.1],[3.2,-2.1]].forEach(function(p){cy(sc,.05,2.6,0x333,p[0],1.3,p[1]);sp(sc,.2,0xfff0b0,p[0],2.7,p[1])});
 cy(sc,.18,.7,0x2a6a3a,1.8,.35,-4.3);
 bx(sc,3,.25,.9,0x6b4a2a,-5,.13,3);for(var i=0;i<6;i++)sp(sc,.18,[0xe8508a,0xf2c040,0xffffff][i%3],-6.2+i*.5,.42,3);
 obst.push({t:"b",x1:-1.1,x2:1.1,z1:-4.5,z2:-3.9},{t:"b",x1:-RX-3,x2:RX+3,z1:-9.9,z2:-5.4},{t:"b",x1:-6.6,x2:-3.4,z1:2.5,z2:3.5});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(-.5,-4.1,0,-.45);
 K.person(G.cast[0],{x:.5,y:-.45,z:-4.1,h:0,seat:1,st:"idle"});
}
K.scenes.reg("riverpark",{open:true,fill:{n:5,pairs:2,wander:3},side:true,rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,-4.1,3.2,1.3,1.0,1.1),talkLimitZ:-3.6});
})();
