/* Scene: busy city street (Rizz: Urgent Plus One). A wide two-sided street: shop buildings on both sides, pavements, a two-lane road with
   zebra crossings and passing traffic, pedestrians walking past. The three people to talk to stand on both sides of the road. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,cn=K.cn,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,V=K.V;
var RX=20,RZ=12.5,ROAD=3.2,FRONT=9.5;
var cars=[];

function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}
function facadeTex(col,w,h){
 return tex(128,128,function(x,cw,ch){x.fillStyle=col;x.fillRect(0,0,cw,ch);
  for(var i=0;i<2;i++)for(var j=0;j<2;j++){var wx=14+i*58,wy=14+j*58;x.fillStyle='#2a3140';x.fillRect(wx-3,wy-3,46,46);x.fillStyle=(i+j)%2?'#b9d6ea':'#f4dfa0';x.fillRect(wx,wy,40,40);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(wx,wy,40,10);x.fillStyle='#2a3140';x.fillRect(wx+19,wy,2,40)}},w/4,h/4)}
function label(txt,w,fg,bg){return tex(256,64,function(x,cw,ch){x.fillStyle=bg;x.fillRect(0,0,cw,ch);x.fillStyle=fg;x.font='800 34px Syne,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,cw/2,ch/2+2)})}
/* one shopfront. dir=+1: on the north side (front faces +z); dir=-1: south side (front faces -z) */
function shop(sc,x,w,h,dir,col,awn,name,obst){
 var zf=dir*-FRONT,zc=zf-dir*1.5;
 bx(sc,w,h,3,col,x,h/2,zc);
 var up=new THREE.Mesh(new THREE.PlaneGeometry(w,h-3.4),new THREE.MeshLambertMaterial({map:facadeTex('#'+('000000'+col.toString(16)).slice(-6),w,h-3.4)}));
 up.position.set(x,3.4+(h-3.4)/2,zf+dir*.03);if(dir<0)up.rotation.y=Math.PI;sc.add(up);
 bx(sc,w,.25,.3,0x2a2630,x,h+.12,zf+dir*.1);                                               // cornice
 bx(sc,w-3,2,.06,0xcfe6f2,x-.8,1.25,zf+dir*.05,MB(0xbfd8e6));                              // shop window (lit)
 bx(sc,1.1,2.2,.08,0x3a2a1a,x+w/2-1.3,1.1,zf+dir*.06);                                      // door
 bx(sc,w-.4,.14,1.2,awn,x,2.75,zf+dir*.65);                                                 // awning
 var sg=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-1,5),.6),new THREE.MeshBasicMaterial({map:label(name,w,'#fff6e0','#'+('000000'+awn.toString(16)).slice(-6))}));
 sg.position.set(x,3.15,zf+dir*.06);if(dir<0)sg.rotation.y=Math.PI;sc.add(sg);
 obst.push({t:'b',x1:x-w/2,x2:x+w/2,z1:Math.min(zf,zc*2-zf)-.1,z2:Math.max(zf,zc*2-zf)+.1});
}
function carMesh(sc,col,dir){
 var g=new THREE.Group();sc.add(g);
 bx(g,4,.7,1.75,col,0,.58,0);bx(g,2.1,.62,1.55,col,-.2,1.2,0);bx(g,1.9,.45,1.58,0x9cc4e8,-.2,1.22,0,MB(0x8fb4d4));
 bx(g,.1,.22,.3,0xfff0b0,2.02,.65,.55,MB(0xfff0b0));bx(g,.1,.22,.3,0xfff0b0,2.02,.65,-.55,MB(0xfff0b0));bx(g,.08,.2,.3,0xc02020,-2.02,.65,.55,MB(0xc02020));bx(g,.08,.2,.3,0xc02020,-2.02,.65,-.55,MB(0xc02020));
 [[-1.25,.9],[1.25,.9],[-1.25,-.9],[1.25,-.9]].forEach(function(p){cy(g,.34,.22,0x1a1a1a,p[0],.34,p[1]).rotation.x=Math.PI/2});
 if(dir<0)g.rotation.y=Math.PI;
 return g}
function build(){
 cars=[];var obst=[],sc=new THREE.Scene();
 sc.background=new THREE.Color(0xbfdcf2);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a8a,1.0));var dl=new THREE.DirectionalLight(0xfff4d8,.65);dl.position.set(-6,14,5);sc.add(dl);
 var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+40,RZ*2+40),new THREE.MeshLambertMaterial({color:0x9a9ca4}));g.rotation.x=-Math.PI/2;sc.add(g);
 bx(sc,RX*2+40,.03,ROAD*2,0x3a3c44,0,.015,0);                                                    // road
 bx(sc,RX*2+40,.14,.3,0xc2c2c2,0,.07,-ROAD-.15);bx(sc,RX*2+40,.14,.3,0xc2c2c2,0,.07,ROAD+.15);  // kerbs
 for(var d=-RX-8;d<=RX+8;d+=3)bx(sc,1.4,.01,.14,0xf2e6a0,d,.035,0);                                // centre line
 [-3,11].forEach(function(cx){for(var z=-ROAD+.5;z<=ROAD-.4;z+=.95)bx(sc,3.2,.012,.5,0xf4f4f4,cx,.04,z)});   // zebra crossings
 // buildings on both sides
 var N=[['CAFE',0xd8d0c0,0xd8362a],['BOOKS',0xc0b4a0,0x2a6ac8],['BRIDAL & SUITS',0xe0cfc8,0xb04a7a],['BAKERY',0xcfc0a8,0xe8a030],['SHOES',0xbfc4cc,0x2aa86a]],
     S=[['DELI',0xd4c4b0,0x2aa86a],['PIZZA',0xc8b8a8,0xd8362a],['MARKET',0xd8d4c0,0x4a8ad0],['SALON',0xcfc0d0,0x8a4ab0],['PHARMACY',0xc4cfc8,0x2a9a8a]];
 var hs=[9,12,10,13,9.5];
 for(var i=0;i<5;i++){var x=-16+i*8;shop(sc,x,8,hs[i],1,N[i][1],N[i][2],N[i][0],obst);shop(sc,x,8,hs[(i+2)%5],-1,S[i][1],S[i][2],S[i][0],obst)}
 // street furniture: lamps at the kerb, trees and benches along the shopfronts
 [-15,-8.5,4,16].forEach(function(x){[-1,1].forEach(function(s){cy(sc,.07,4.4,0x2a2a30,x,2.2,s*(ROAD+.6));sp(sc,.24,0xfff0c0,x,4.5,s*(ROAD+.6),MB(0xfff0c0));obst.push({t:'c',x:x,z:s*(ROAD+.6),r:.25})})});
 [-14,-4,6,16].forEach(function(x){tree(sc,x,-FRONT+.8,1.15);tree(sc,x+2,FRONT-.8,1.15);obst.push({t:'c',x:x,z:-FRONT+.8,r:.45},{t:'c',x:x+2,z:FRONT-.8,r:.45})});
 [[-10,-1],[8,1],[-12,1],[14,-1]].forEach(function(p){var z=p[1]*(FRONT-.9);bx(sc,1.8,.08,.5,0x8a5a32,p[0],.46,z);bx(sc,1.8,.5,.06,0x8a5a32,p[0],.78,z+p[1]*.25);bx(sc,.08,.44,.4,0x333,p[0]-.8,.22,z);bx(sc,.08,.44,.4,0x333,p[0]+.8,.22,z);obst.push({t:'b',x1:p[0]-1,x2:p[0]+1,z1:z-.35,z2:z+.35})});
 [[-6,-1],[5,1],[18,-1],[-18,1]].forEach(function(p){var z=p[1]*(ROAD+1.1);cy(sc,.24,.85,0x2a6a3a,p[0],.42,z);obst.push({t:'c',x:p[0],z:z,r:.35})});
 // traffic: three cars each way, driven by tick() below
 var CC=[0xc84a3a,0x3a6ac8,0xe8c040,0xf0f0f0,0x2a2a30,0x3aa86a];
 for(var k=0;k<6;k++){var dir=k<3?1:-1,m=carMesh(sc,CC[k],dir);var L=RX*2+30;
  cars.push({g:m,dir:dir,z:dir>0?-ROAD/2:ROAD/2,x:-RX-15+((k%3)*L/3)+Math.random()*6,v:5+Math.random()*3,vNow:0,L:L});m.position.set(cars[k].x,0,cars[k].z)}
 return {scene:sc,obst:obst}}
function person(x,z,h,sts,wp,spd,cross){
 var c=makeChar(Object.assign(randLook(Math.random()<.5),{lod:'lo'}));c.g.position.set(x,0,z);c.g.rotation.y=h;W.dyn.add(c.g);
 var n={c:c,st:pk(sts||['idle','talk','phone']),t0:Math.random()*10};
 if(wp){n.wander=true;n.wp=wp.map(function(p){return V(p[0],0,p[1])});n.wi=0;n.pause=0;n.nop=true;n.spd=spd||1.2;n.cross=!!cross}
 W.npcs.push(n);return n}
function setup(){
 K.player(-17,-6.2,Math.PI/2,0);
 /* the three people to talk to: one on this pavement, two on the far side of the road */
 var P=[{x:-8,z:-7.7,h:-.5,st:'idle',pos:'standing on the pavement with shopping bags'},{x:1.5,z:7.6,h:Math.PI+.5,st:'phone',pos:'standing on the pavement across the road, looking at a phone'},{x:13,z:7.7,h:Math.PI-.4,st:'idle',pos:'standing on the pavement across the road, waiting for someone'}];
 G.cast.forEach(function(gp,i){var q=P[i%P.length];K.person(gp,{x:q.x,y:0,z:q.z,h:q.h,seat:0,st:q.st,pos:q.pos})});
 function far(x,z){for(var i=0;i<P.length;i++)if(Math.hypot(P[i].x-x,P[i].z-z)<3.2)return false;return Math.hypot(x+17,z+6.2)>3.5}
 /* people standing about: singles and pairs on both pavements */
 var tries=0,single=0,pairs=0;
 while((single<7||pairs<4)&&tries++<200){
  var x=-17+Math.random()*34,s=Math.random()<.5?-1:1,z=s*(6.2+Math.random()*2.6);
  if(!far(x,z)||Math.abs(x+3)<2.5||Math.abs(x-11)<2.5)continue;
  if(pairs<4&&Math.random()<.45){var a=Math.random()*6.28,dx=Math.cos(a)*.42,dz=Math.sin(a)*.42;if(!far(x,z))continue;person(x-dx,z-dz,Math.atan2(dx,dz),['talk','idle','talk']);person(x+dx,z+dz,Math.atan2(-dx,-dz),['talk','idle','talk']);pairs++}
  else if(single<7){person(x,z,Math.random()*6.28,['idle','phone','idle']);single++}}
 /* people walking along both pavements, past and around you */
 [[-4.8,1],[-6.1,-1],[4.8,-1],[6.1,1],[-5.4,1],[5.6,-1]].forEach(function(q,i){
  var z=q[0],e=q[1]>0,x0=-17+Math.random()*34;person(x0,z,e?Math.PI/2:-Math.PI/2,['idle'],e?[[17.5,z],[-17.5,z]]:[[-17.5,z],[17.5,z]],1.0+Math.random()*.5)});
 /* people crossing at the zebra crossings */
 [[-3,1],[11,-1],[-3.8,-1],[10.2,1]].forEach(function(q){var zA=-ROAD-1.2,zB=ROAD+1.2,s=q[1]>0;
  person(q[0],s?zA+Math.random()*4:zB-Math.random()*4,s?0:Math.PI,['idle'],s?[[q[0],zB],[q[0],zA]]:[[q[0],zA],[q[0],zB]],1.1,true)});
}
/* traffic: cars drive along the two lanes and slow to a stop for anyone on the road in front of them */
function tick(dt){
 if(!cars.length)return;
 var blockers=[];if(W.mePos&&Math.abs(W.mePos.z)<ROAD+.4)blockers.push({x:W.mePos.x,z:W.mePos.z});
 W.npcs.forEach(function(n){if(n.cross&&Math.abs(n.c.g.position.z)<ROAD+.5)blockers.push({x:n.c.g.position.x,z:n.c.g.position.z})});
 cars.forEach(function(c){
  var stop=false;blockers.forEach(function(b){var ahead=(b.x-c.x)*c.dir;if(ahead>-.5&&ahead<4.8&&Math.abs(b.z-c.z)<1.6)stop=true});
  cars.forEach(function(o){if(o!==c&&o.dir===c.dir){var gap=(o.x-c.x)*c.dir;if(gap>0&&gap<6.5)stop=true}});
  var tv=stop?0:c.v;c.vNow+=(tv-c.vNow)*Math.min(1,dt*(stop?4:1.2));
  c.x+=c.dir*c.vNow*dt;if(c.dir>0&&c.x>RX+16)c.x=-RX-16;if(c.dir<0&&c.x<-RX-16)c.x=RX+16;
  c.g.position.set(c.x,0,c.z)})}
K.scenes.reg('street',{open:true,start:{x:-17,z:-6.2,h:Math.PI/2},rx:RX,rz:RZ,exit:{x:RX-.8,z:-6.4},build:build,setup:setup,tick:tick});
})();
