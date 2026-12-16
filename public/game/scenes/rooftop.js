/* Scene: hotel rooftop reception (Career: Networking Event). Deck, glass railing, skyline, bar, high tables, string lights. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,V=K.V,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,shuffle=K.shuffle;
var RX=10,RZ=7.5;
var SLOTS=[{x:-6.5,z:3.2,h:1.2,st:'idle'},{x:-3.2,z:4.6,h:-2.4,st:'phone'},{x:1.8,z:4.8,h:2.2,st:'drink'},{x:6.4,z:3.4,h:-1.0,st:'idle'},{x:-7.2,z:-1.2,h:.6,st:'drink'},{x:-.6,z:1.4,h:3.0,st:'idle'},{x:4.6,z:-1.6,h:-.4,st:'phone'},{x:8.2,z:-3.6,h:-1.8,st:'idle'},{x:-4.2,z:-3.6,h:.5,st:'drink'},{x:2.4,z:-4.0,h:2.6,st:'idle'}];
function build(){
 var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x14183a);
 sc.add(new THREE.HemisphereLight(0xaab4ff,0x3a3040,.8));var d=new THREE.DirectionalLight(0xffd8b0,.45);d.position.set(-5,7,4);sc.add(d);
 var deck=tex(64,64,function(x,w,h){x.fillStyle='#8a6a48';x.fillRect(0,0,w,h);for(var i=0;i<8;i++){x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,i*8,w,1)}},8,6);
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({map:deck}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 // skyline backdrop on three sides
 var sky=tex(256,64,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1c2350');g.addColorStop(1,'#e8905a');x.fillStyle=g;x.fillRect(0,0,w,h);for(var i=0;i<30;i++){var bw=6+(i*7)%10,bh=14+(i*13)%34;x.fillStyle='#151a38';x.fillRect(i*9,h-bh,bw,bh);x.fillStyle='#ffd080';for(var j=0;j<3;j++)x.fillRect(i*9+2,h-bh+4+j*8,2,2)}},1,1);
 var sm=new THREE.MeshBasicMaterial({map:sky,side:THREE.DoubleSide});
 [[0,-RZ-.4,0,RX*2+6],[0,RZ+.4,Math.PI,RX*2+6]].forEach(function(p){var m=mesh(sc,new THREE.PlaneGeometry(p[3],9),sm,p[0],4,p[1]);m.rotation.y=p[2]});
 [[-RX-.4,Math.PI/2],[RX+.4,-Math.PI/2]].forEach(function(p){var m=mesh(sc,new THREE.PlaneGeometry(RZ*2+6,9),sm,p[0],4,0);m.rotation.y=p[1]});
 // glass railing
 var gm=new THREE.MeshLambertMaterial({color:0xbfe4ff,transparent:true,opacity:.18});
 bx(sc,RX*2,1.1,.04,0,0,.55,-RZ,gm);bx(sc,RX*2,1.1,.04,0,0,.55,RZ,gm);bx(sc,.04,1.1,RZ*2,0,-RX,.55,0,gm);bx(sc,.04,1.1,RZ*2,0,RX,.55,0,gm);
 bx(sc,RX*2,.05,.07,0x888890,0,1.1,-RZ);bx(sc,RX*2,.05,.07,0x888890,0,1.1,RZ);bx(sc,.07,.05,RZ*2,0x888890,-RX,1.1,0);bx(sc,.07,.05,RZ*2,0x888890,RX,1.1,0);
 // bar counter (back right) with bottles
 bx(sc,5,1.05,.8,0x2a2f3a,5.5,.52,-6.2);bx(sc,5.2,.06,.95,0xc8b898,5.5,1.07,-6.2);bx(sc,5,.07,.35,0x3a2a1a,5.5,1.5,-6.9);
 for(var i=0;i<10;i++)cy(sc,.05,.28,[0x2a6a3a,0x8a2a2a,0xc8a02a,0x3a5a8a][i%4],3.5+i*.45,1.7,-6.9);
 obst.push({t:'b',x1:3,x2:8,z1:-6.7,z2:-5.7});
 // high cocktail tables and lounge corner
 [[-5,2.2],[-.5,3.4],[4.2,3.0],[-8,-3],[0,-2.6],[7.5,-1],[-3,-5.2]].forEach(function(p){cy(sc,.45,.04,0xf2f0ea,p[0],1.0,p[1]);cy(sc,.05,.98,0x555,p[0],.5,p[1]);cy(sc,.26,.03,0x333,p[0],.02,p[1]);obst.push({t:'b',x1:p[0]-.45,x2:p[0]+.45,z1:p[1]-.45,z2:p[1]+.45})});
 bx(sc,2.4,.4,.9,0x3a4a6a,-6.8,.25,-5.6);bx(sc,2.4,.6,.2,0x3a4a6a,-6.8,.6,-6.0);obst.push({t:'b',x1:-8.1,x2:-5.5,z1:-6.3,z2:-5.1});
 // planters and a banner
 [[-9,5],[9,5],[9,-5.2],[-9.1,1.6]].forEach(function(p){bx(sc,.8,.5,.8,0x5a4a3a,p[0],.25,p[1]);sp(sc,.55,0x3e8a4a,p[0],.95,p[1]);obst.push({t:'b',x1:p[0]-.5,x2:p[0]+.5,z1:p[1]-.5,z2:p[1]+.5})});
 var ban=tex(256,64,function(x,w,h){x.fillStyle='#16203e';x.fillRect(0,0,w,h);x.fillStyle='#ffc866';x.font='bold 26px sans-serif';x.textAlign='center';x.fillText('Skyline Business Mixer',w/2,40)},1,1);
 mesh(sc,new THREE.PlaneGeometry(5,1.25),new THREE.MeshBasicMaterial({map:ban}),-2.5,2.6,-RZ+.2);
 // string lights
 for(var k=0;k<22;k++)sp(sc,.07,0xffe2a0,-9.5+k*.9,2.7+Math.sin(k*.9)*.12,0,MB(0xffe2a0));
 return {scene:sc,obst:obst};
}
function setup(){
 var slots=shuffle(SLOTS.slice());
 K.player(0,RZ-1.2,Math.PI);
 G.cast.forEach(function(gp,i){K.person(gp,Object.assign({y:0},slots[i%slots.length]))});
 var bt=makeChar(Object.assign(randLook(Math.random()<.5),{lod:'lo'}));bt.g.position.set(5.5,0,-7.0);bt.g.rotation.y=0;W.dyn.add(bt.g);W.npcs.push({c:bt,st:'work',t0:0});
}
K.scenes.reg('rooftop',{open:false,fill:{n:5,pairs:2,wander:2},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkLimitZ:-5});
})();
