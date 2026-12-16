/* Scene: meeting room (Career: The Workplace Disagreement). Long table, Daniel and Michael on opposite sides, the player at the head. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=5,RZ=4,TC={x:0,z:-.3};
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.5,.07,.48,c,0,.44,0);bx(g,.48,.6,.06,c,0,.76,-.23);cy(g,.04,.42,0x333333,0,.22,0)}
function build(){
 var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x24262c);
 sc.add(new THREE.HemisphereLight(0xffffff,0x6a6a72,.9));var l=new THREE.PointLight(0xfff0dc,.6,12);l.position.set(0,3,0);sc.add(l);
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:0x5b6472}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 var wc=M(0xe4e1da);bx(sc,RX*2,3.3,.3,0,0,1.65,-RZ-.15,wc);bx(sc,.3,3.3,RZ*2,0,-RX-.15,1.65,0,wc);bx(sc,.3,3.3,RZ*2,0,RX+.15,1.65,0,wc);bx(sc,RX*2,3.3,.3,0,0,1.65,RZ+.15,wc);bx(sc,RX*2,.2,RZ*2,0,0,3.35,0,M(0xf2f0ea));
 // glass wall with city view (back)
 var out=tex(128,64,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9fcff0');g.addColorStop(1,'#e8eef4');x.fillStyle=g;x.fillRect(0,0,w,h);for(var i=0;i<12;i++){x.fillStyle='hsl(215,12%,'+(48+i%4*6)+'%)';x.fillRect(i*11,h-12-((i*17)%30),9,60)}},1,1);
 mesh(sc,new THREE.PlaneGeometry(6.4,1.9),new THREE.MeshBasicMaterial({map:out}),0,1.85,-RZ+.02);
 // whiteboard with "Launch" plan, screen
 bx(sc,2.2,1.1,.05,0xfafafa,-3.2,1.8,-RZ+.06);bx(sc,.9,.04,.02,0x3a6ac8,-3.5,2.1,-RZ+.1);bx(sc,1.2,.04,.02,0xc8363a,-3.3,1.9,-RZ+.1);bx(sc,.7,.04,.02,0x2a8a4a,-3.6,1.7,-RZ+.1);
 // table
 bx(sc,3.6,.07,1.1,0x7a5632,TC.x,.76,TC.z);bx(sc,.14,.72,.9,0x3a3a40,TC.x-1.5,.38,TC.z);bx(sc,.14,.72,.9,0x3a3a40,TC.x+1.5,.38,TC.z);
 [[-1.1,.2],[-.3,.1],[.5,-.1],[1.0,.2]].forEach(function(p,i){bx(sc,.28,.01,.2,0xfafafa,p[0],.8,TC.z+p[1]-.1+(i%2?.2:-.2))});
 cy(sc,.05,.16,0x2a7ac8,.2,.86,TC.z);cy(sc,.05,.16,0xc8362a,-.7,.86,TC.z+.1);bx(sc,.5,.01,.35,0x15151a,0,.8,TC.z);
 obst.push({t:'b',x1:TC.x-1.9,x2:TC.x+1.9,z1:TC.z-.65,z2:TC.z+.65});
 var cc=0x2d3340;
 [-1.55,-.55,.55,1.55].forEach(function(x){chair(sc,x,TC.z-1.2,0,cc);chair(sc,x,TC.z+1.2,Math.PI,cc)});chair(sc,TC.x-2.35,TC.z,Math.PI/2,cc);chair(sc,TC.x+2.45,TC.z,-Math.PI/2,0x6a7a8a);
 obst.push({t:'b',x1:-1.5,x2:1.5,z1:TC.z-1.5,z2:TC.z-.65},{t:'b',x1:-1.5,x2:1.5,z1:TC.z+.65,z2:TC.z+1.5});
 sp(sc,.4,0x3e8a4a,RX-.6,.7,-RZ+.6);cy(sc,.22,.45,0x777,RX-.6,.22,-RZ+.6);
 return {scene:sc,obst:obst};
}
function setup(){
 K.player(TC.x+2.45,TC.z,-Math.PI/2,-.45);
 K.person(G.cast[0],{x:-.55,y:-.45,z:TC.z-1.2,h:0,seat:1,st:'idle'});
 var c=makeChar(Object.assign(randLook(false),{lod:'lo',top:'polo',bottom:'trousers'}));c.seat=true;c.g.position.set(-.55,-.45,TC.z+1.2);c.g.rotation.y=Math.PI;W.dyn.add(c.g);W.npcs.push({c:c,st:'idle',t0:1});
}
function cam(){var a=.95+W.orb*.5,r=4.5;return {px:TC.x+Math.cos(a)*r,py:1.95,pz:TC.z+Math.sin(a)*r*.9,tx:-.4,ty:1.15,tz:TC.z}}
K.scenes.reg('meetingroom',{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam});
})();
