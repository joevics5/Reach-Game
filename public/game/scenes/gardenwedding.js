/* Scene: garden wedding reception (Rizz: The Wedding Ex). Lawn, dance floor with dancers, round tables, a dessert table, an arbour, and your ex with her friends near the cake. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,cn=K.cn,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,haloTex=K.haloTex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,V=K.V;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}
var RX=11,RZ=9;
var TA={x:-6,z:-1.5},TB={x:-2.6,z:-4.4},COCK={x:3.2,z:-5.2},DANCE={x:4.4,z:-.6},EXG={x:-8,z:-6.2};
function ring(c,n,r,rot){var o=[];for(var i=0;i<n;i++){var a=rot+i/n*Math.PI*2;o.push({x:c.x+Math.cos(a)*r,z:c.z+Math.sin(a)*r,h:Math.atan2(c.x-(c.x+Math.cos(a)*r),c.z-(c.z+Math.sin(a)*r))})}return o}
var SA=ring(TA,4,1.0,.6),SB=ring(TB,4,1.0,2.2);
var SLOTS=[
 {x:-4.7,y:0,z:-.7,seat:0,st:'drink',h:-1.9},
 {x:-7.4,y:0,z:-2.4,seat:0,st:'idle',h:1.2},
 {x:-1.0,y:0,z:-3.4,seat:0,st:'phone',h:-.6},
 {x:COCK.x-.9,y:0,z:COCK.z+.3,seat:0,st:'drink',h:-1.3},
 {x:0,y:0,z:-7,seat:0,st:'idle',h:0},
 {x:7.2,y:0,z:-4.4,seat:0,st:'drink',h:2.4},
 {x:7.6,y:0,z:3.6,seat:0,st:'phone',h:-1.5},
 {x:-.4,y:0,z:-1.4,seat:0,st:'talk',h:.9}
];
function label(g,txt,y){var t=tex(256,64,function(x,w,h){x.clearRect(0,0,w,h);x.fillStyle='rgba(20,16,24,.78)';x.fillRect(0,8,w,48);x.font='700 28px Arial';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd9a0';x.fillText(txt,w/2,32)});var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.scale.set(1.2,.3,1);s.position.set(0,y,0);s.renderOrder=20;g.add(s)}
function build(){var obst=[],sc=new THREE.Scene();ground(sc,RX,RZ,0x6fb552,0xb8dcf4);
 // gravel path from the entrance to the dance floor
 bx(sc,2.2,.02,RZ*2,0xd8c8a8,0,.02,0);
 // dance floor with lights
 bx(sc,5,.06,4.4,0x9a7a52,DANCE.x,.05,DANCE.z);for(var i=-2;i<=2;i++)bx(sc,.03,.02,4.4,0x7a5a3a,DANCE.x+i,.09,DANCE.z);
 var halo=new THREE.SpriteMaterial({map:haloTex(),transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending});
 [[DANCE.x-2.5,DANCE.z-2.2],[DANCE.x+2.5,DANCE.z-2.2],[DANCE.x-2.5,DANCE.z+2.2],[DANCE.x+2.5,DANCE.z+2.2]].forEach(function(p){cy(sc,.05,3.2,0x3a2a1a,p[0],1.6,p[1])});
 for(var s=0;s<2;s++)for(var j=0;j<10;j++){var x=DANCE.x-2.5+j*.55,z=DANCE.z+(s?2.2:-2.2),y=3.1-Math.sin(j/9*Math.PI)*.35;sp(sc,.05,0xffe0a0,x,y,z,MB(0xffe7b0));if(j%3===0){var h=new THREE.Sprite(halo);h.scale.set(1.1,1.1,1);h.position.set(x,y,z);sc.add(h)}}
 // round tables with white cloths and chairs
 function table(c,chairs){cy(sc,.8,.04,0xffffff,c.x,.76,c.z);cy(sc,.84,.3,0xffffff,c.x,.6,c.z);cy(sc,.07,.5,0x888,c.x,.25,c.z);sp(sc,.08,0xe86a8a,c.x,.88,c.z);cy(sc,.03,.12,0x3b6e3f,c.x,.82,c.z);obst.push({t:'c',x:c.x,z:c.z,r:.95});chairs.forEach(function(s){var ch=chair(sc,s.x+(s.x-c.x)*.28,s.z+(s.z-c.z)*.28,s.h+Math.PI,0xf4efe4)})}
 table(TA,SA);table(TB,SB);
 // cocktail table, dessert table with cake, bar cart
 cy(sc,.4,.04,0xffffff,COCK.x,1.05,COCK.z);cy(sc,.05,1,0x888,COCK.x,.5,COCK.z);obst.push({t:'c',x:COCK.x,z:COCK.z,r:.55});
 bx(sc,3.2,.8,.9,0xffffff,7.2,.4,-6.2);cy(sc,.35,.5,0xfff3f3,7.2,1.05,-6.2);cy(sc,.25,.35,0xfff3f3,7.2,1.45,-6.2);sp(sc,.07,0xd8363a,7.2,1.7,-6.2);obst.push({t:'b',x1:5.5,x2:8.9,z1:-6.7,z2:-5.7});
 bx(sc,2.2,.8,.7,0x6a4a2a,-1.4,.4,6);bx(sc,2.4,.06,.8,0xd9b45a,-1.4,.83,6);obst.push({t:'b',x1:-2.6,x2:-.2,z1:5.6,z2:6.4});
 // flower arbour at the back and hedges
 bx(sc,.2,3.2,.2,0xffffff,-1.6,1.6,-8.2);bx(sc,.2,3.2,.2,0xffffff,1.6,1.6,-8.2);bx(sc,3.6,.2,.3,0xffffff,0,3.2,-8.2);
 for(var f=0;f<16;f++)sp(sc,.16,[0xe86a8a,0xffffff,0xf4b8c8][f%3],-1.6+f*.21,3.15+((f%2)*.1),-8.1);
 bx(sc,RX*2,1,.8,0x2f6a36,0,.5,-RZ-.4);bx(sc,.8,1,RZ*2,0x2f6a36,-RX-.4,.5,0);bx(sc,.8,1,RZ*2,0x2f6a36,RX+.4,.5,0);
 [[-9.5,6],[9.5,6],[-9.8,-2],[9.8,-3]].forEach(function(p){tree(sc,p[0],p[1],1.5);obst.push({t:'c',x:p[0],z:p[1],r:.5})});
 // bench on the right
 bx(sc,.5,.08,2,0x8a5a32,9,.44,3.2);bx(sc,.06,.5,2,0x8a5a32,9.28,.72,3.2);obst.push({t:'b',x1:8.6,x2:9.4,z1:2.1,z2:4.3});
 return {scene:sc,obst:obst}}
function dancers(){[[DANCE.x-1.2,DANCE.z-.4,'dance2','dance2'],[DANCE.x+1.1,DANCE.z+.5,'dance3','dance3'],[DANCE.x,DANCE.z-1.3,'dance1','dance1']].forEach(function(d,i){
  var a=makeChar(Object.assign(randLook(true),{lod:'lo'})),b=makeChar(Object.assign(randLook(false),{lod:'lo'}));
  a.g.position.set(d[0]-.35,0,d[1]);b.g.position.set(d[0]+.35,0,d[1]);a.g.rotation.y=Math.PI/2;b.g.rotation.y=-Math.PI/2;W.dyn.add(a.g);W.dyn.add(b.g);W.npcs.push({c:a,st:d[2],t0:i});W.npcs.push({c:b,st:d[3],t0:i+.5})})}
function setup(){
 var slots=K.shuffle(SLOTS.slice());G.cast.forEach(function(gp,i){gp.slot=slots[i%slots.length]});
 K.player(0,RZ-1.2,Math.PI);
 G.cast.forEach(function(gp){K.person(gp,gp.slot)});
 dancers();
 // your ex and her friends by the cake
 var ex=makeChar(Object.assign(randLook(true),{lod:'lo',dress:true,top:'dress',sh:0xc01030}));ex.g.position.set(EXG.x,0,EXG.z);ex.g.rotation.y=Math.atan2(1,1);W.dyn.add(ex.g);W.npcs.push({c:ex,st:'talk',t0:0});label(ex.g,'Your ex',2.35);
 [[-1,.9],[1,.9],[0,-1.2]].forEach(function(o,i){var c=makeChar(Object.assign(randLook(true),{lod:'lo'}));c.g.position.set(EXG.x+o[0]*1.2,0,EXG.z+o[1]*1.1);c.g.rotation.y=Math.atan2(EXG.x-c.g.position.x,EXG.z-c.g.position.z);W.dyn.add(c.g);W.npcs.push({c:c,st:pk(['talk','idle','drink']),t0:i+1})});
 // other guests: a few pairs, a standing group near the bar cart
 guests([[-4.2,5.6,0,0,0],[-3.4,5.7,Math.PI,0,1],[5.6,5,Math.PI,0,1],[6.4,5.1,Math.PI*1.1,0,0],[-9,2.5,1.5,0,0],[-8.2,2.7,-1.6,0,1]]);
}
K.scenes.reg('gardenwedding',{open:true,rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkLimitZ:-7.5});
})();
