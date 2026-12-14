/* Scene: rooftop terrace restaurant at dusk (Rizz: The Double Date). Round table for five: you, the second woman, your friend's date, your friend, and a quiet guest. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,cn=K.cn,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,haloTex=K.haloTex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,V=K.V;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}
var RX=7,RZ=6,T={x:0,z:-1.2},R0=1.05;
function seatPos(deg){var a=deg*Math.PI/180;return {x:T.x+Math.cos(a)*R0,z:T.z+Math.sin(a)*R0}}
var SEAT={me:90,her:162,date:234,friend:306,quiet:18};
function faceT(x,z){return Math.atan2(T.x-x,T.z-z)}
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2448);
 sc.add(new THREE.HemisphereLight(0xffc8a0,0x2a2038,.7));
 [[0,3.6,-1.2,0xffb070,.9,12],[-4,3.4,2,0xffa860,.5,10],[4.5,3.4,1.5,0xffa860,.5,10]].forEach(function(l){var p=new THREE.PointLight(l[3],l[4],l[5]);p.position.set(l[0],l[1],l[2]);sc.add(p)});
 // deck
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:0x7a5a3c}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 for(var i=-6;i<=6;i++)bx(sc,.03,.02,RZ*2,0x5a4028,i*1.1,.03,0);
 // low glass railing and skyline beyond
 bx(sc,RX*2,.9,.08,0x9cc4e8,0,.5,-RZ,MB(0x7aa0c8));bx(sc,RX*2,.06,.12,0x2a2a30,0,.98,-RZ);bx(sc,.08,.9,RZ*2,0x9cc4e8,-RX,.5,0,MB(0x7aa0c8));bx(sc,.08,.9,RZ*2,0x9cc4e8,RX,.5,0,MB(0x7aa0c8));
 var sky=new THREE.Mesh(new THREE.PlaneGeometry(60,16),new THREE.MeshBasicMaterial({map:tex(256,64,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a2858');g.addColorStop(.7,'#d8708a');g.addColorStop(1,'#f0a860');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#14122a';for(var b=0;b<26;b++){var bw=7+(b*7)%11,bh=14+(b*19)%34;x.fillRect(b*10,h-bh,bw,bh);x.fillStyle='#ffd98a';for(var k=0;k<5;k++)x.fillRect(b*10+1+(k*3)%bw,h-bh+3+(k*7)%bh,1,1);x.fillStyle='#14122a'}},1,1)}));sky.position.set(0,6,-RZ-9);sc.add(sky);
 // string lights over the table
 var halo=new THREE.SpriteMaterial({map:haloTex(),transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending});
 for(var s=0;s<2;s++){for(var j=0;j<14;j++){var x=-6.4+j*.98,y=3.4-Math.sin(j/13*Math.PI)*.5;sp(sc,.06,0xffe0a0,x,y,-3.4+s*5.2,MB(0xffe7b0));if(j%3===0){var h=new THREE.Sprite(halo);h.scale.set(1.2,1.2,1);h.position.set(x,y,-3.4+s*5.2);sc.add(h)}}}
 [-6.4,6.4].forEach(function(x){[-3.4,1.8].forEach(function(z){cy(sc,.05,3.5,0x2a2a30,x,1.75,z)})});
 // our table, set for five
 var cloth=M(0xf6f0e4);cy(sc,1.1,.05,0xf6f0e4,T.x,.76,T.z,cloth);cy(sc,.09,.74,0x333333,T.x,.38,T.z);cy(sc,.45,.04,0x333333,T.x,.03,T.z);
 cy(sc,.03,.14,0xf5e6c8,T.x,.86,T.z);sp(sc,.025,0xffd27a,T.x,.95,T.z,MB(0xffd27a));
 Object.keys(SEAT).forEach(function(k){var p=seatPos(SEAT[k]);cy(sc,.14,.012,0xffffff,T.x+(p.x-T.x)*.62,.8,T.z+(p.z-T.z)*.62);sp(sc,.03,0xb8323f,T.x+(p.x-T.x)*.7+.1,.85,T.z+(p.z-T.z)*.7,MB(0xcf4f5f));chair(sc,T.x+(p.x-T.x)*1.32,T.z+(p.z-T.z)*1.32,Math.atan2(T.x-p.x,T.z-p.z)+Math.PI,0x3a3a44)});
 obst.push({t:'c',x:T.x,z:T.z,r:1.15});
 // other tables far away, planters, a bar
 [[-4.6,-3.4],[4.6,-3.6],[-4.8,1.8],[5,2]].forEach(function(p){cy(sc,.55,.04,0xf6f0e4,p[0],.76,p[1],cloth);cy(sc,.06,.74,0x333,p[0],.38,p[1]);obst.push({t:'c',x:p[0],z:p[1],r:.9})});
 [[-6.3,4.6],[6.3,4.6],[-6.3,-5.2],[6.3,-5.2]].forEach(function(p){bx(sc,.8,.5,.8,0x5a3a22,p[0],.25,p[1]);sp(sc,.5,0x2f7a3a,p[0],.85,p[1]);obst.push({t:'b',x1:p[0]-.45,x2:p[0]+.45,z1:p[1]-.45,z2:p[1]+.45})});
 bx(sc,3.4,1.1,.7,0x3a2a22,0,.55,-RZ+.9);bx(sc,3.6,.08,.8,0xd9b45a,0,1.13,-RZ+.9);obst.push({t:'b',x1:-1.8,x2:1.8,z1:-RZ+.5,z2:-RZ+1.3});
 bx(sc,2,.02,1.4,0x7a2a2a,0,.03,RZ-.7);
 return {scene:sc,obst:obst}}
function sitter(deg,woman,st,t0){var p=seatPos(deg),c=makeChar(Object.assign(randLook(woman),{lod:'lo'}));c.seat=true;c.g.position.set(p.x,-.45,p.z);c.g.rotation.y=faceT(p.x,p.z);W.dyn.add(c.g);W.npcs.push({c:c,st:st,t0:t0});return c}
function setup(){
 var me=seatPos(SEAT.me),her=seatPos(SEAT.her);
 K.player(me.x,me.z,faceT(me.x,me.z),-.45);
 K.person(G.cast[0],{x:her.x,y:-.45,z:her.z,h:faceT(her.x,her.z),seat:1,st:'idle'});
 sitter(SEAT.date,true,'talk',0);sitter(SEAT.friend,false,'idle',1.4);sitter(SEAT.quiet,false,'phone',2.2);
 guests([[-4.6,-4.4,0,1,0],[-3.7,-3.4,Math.PI*1.5,1,1],[4.6,-4.6,0,1,1],[5.5,-3.6,Math.PI*1.5,1,0],[-4.8,.8,0,1,0],[-4.8,2.8,Math.PI,1,1]]);
}
K.scenes.reg('doubledate',{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(-.55,-.55,3.4,1.55,1.0,1.9),talkLimitZ:-3});
})();
