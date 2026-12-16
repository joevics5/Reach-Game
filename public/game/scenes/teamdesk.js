/* Scene: Crestview Solutions open-plan office (Career: The Delegation Challenge). Jessica at her desk. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
var RX=5.5,RZ=4.5;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.5,.07,.48,c,0,.44,0);bx(g,.48,.6,.06,c,0,.76,-.23);cy(g,.04,.42,0x333333,0,.22,0)}
function desk(sc,obst,x,z,ry,mon){ // desk with the person's seat on the -z side of the desk when ry=0
 var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,1.5,.06,.75,0xd8d2c6,0,.74,0);bx(g,.06,.72,.7,0x777777,-.7,.37,0);bx(g,.06,.72,.7,0x777777,.7,.37,0);
 if(mon){bx(g,.5,.32,.03,0x141418,0,1.0,.1);bx(g,.05,.2,.05,0x333,0,.86,.1);bx(g,.35,.01,.12,0x222,0,.78,-.18)}
 var a=Math.abs(Math.sin(ry))>.5;obst.push({t:'b',x1:x-(a?.45:.85),x2:x+(a?.45:.85),z1:z-(a?.85:.45),z2:z+(a?.85:.45)});
}
function build(){
 var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2c3038);
 sc.add(new THREE.HemisphereLight(0xffffff,0x707078,.95));var l=new THREE.PointLight(0xfff4e0,.5,14);l.position.set(0,3,-1);sc.add(l);
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:0x7d8794}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 var wc=M(0xeceae4);bx(sc,RX*2,3.4,.3,0,0,1.7,-RZ-.15,wc);bx(sc,.3,3.4,RZ*2,0,-RX-.15,1.7,0,wc);bx(sc,.3,3.4,RZ*2,0,RX+.15,1.7,0,wc);bx(sc,RX*2,3.4,.3,0,0,1.7,RZ+.15,wc);bx(sc,RX*2,.2,RZ*2,0,0,3.45,0,M(0xf4f2ec));
 // windows on the left wall, whiteboard with the report plan on the back wall
 var out=tex(64,64,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a4d2f2');g.addColorStop(1,'#f0f2f4');x.fillStyle=g;x.fillRect(0,0,w,h)},1,1);
 mesh(sc,new THREE.PlaneGeometry(6,1.6),new THREE.MeshBasicMaterial({map:out}),-RX+.02,1.9,0).rotation.y=Math.PI/2;
 bx(sc,2.4,1.2,.05,0xfafafa,2.8,1.9,-RZ+.06);for(var i=0;i<4;i++)bx(sc,1.6-i*.25,.05,.02,[0x3a6ac8,0xc8363a,0x2a8a4a,0x222][i],2.6,2.25-i*.22,-RZ+.1);
 bx(sc,1.1,.8,.04,0x1f6fb5,-1.8,2.4,-RZ+.06);
 // Jessica's desk (centre) and neighbours
 desk(sc,obst,0,-2.3,0,true);chair(sc,0,-2.95,0,0x3a3f4a);
 [[-3.3,-2.3],[3.4,-2.3],[-3.3,.6],[3.4,.6],[0,1.8]].forEach(function(p,i){desk(sc,obst,p[0],p[1],i<2?0:Math.PI,true);chair(sc,p[0],p[1]+(i<2?-.65:.65),i<2?0:Math.PI,0x3a3f4a)});
 // printed report and a mug on Jessica's desk, plant, printer
 bx(sc,.28,.02,.2,0xffffff,.45,.78,-2.3);bx(sc,.28,.02,.2,0xf0f0f0,.5,.8,-2.27);cy(sc,.04,.09,0xc8362a,-.5,.83,-2.3);
 sp(sc,.45,0x3e8a4a,RX-.6,.8,RZ-.8);cy(sc,.24,.5,0x777,RX-.6,.25,RZ-.8);bx(sc,.8,.6,.6,0xb8bcc2,-RX+.7,.3,-RZ+.6);obst.push({t:'b',x1:-RX,x2:-RX+1.2,z1:-RZ,z2:-RZ+1});
 return {scene:sc,obst:obst};
}
function setup(){
 K.player(1.35,-1.45,-.8,0);
 K.person(G.cast[0],{x:0,y:-.45,z:-2.95,h:0,seat:1,st:'work'});
 [[-3.3,-2.95,0,1],[3.4,-2.95,0,1],[-3.3,1.25,Math.PI,1],[3.4,1.25,Math.PI,1]].forEach(function(p,i){var c=makeChar(Object.assign(randLook(i%2===0),{lod:'lo'}));c.seat=true;c.g.position.set(p[0],-.45,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:i%2?'work':'phone',t0:i})});
}
function cam(){var a=1.8+W.orb*.5,r=3.7;return {px:.45+Math.cos(a)*r,py:1.7,pz:-1.8+Math.sin(a)*r*.9,tx:.45,ty:1.2,tz:-1.9}}
K.scenes.reg('teamdesk',{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam,talkLimitZ:-1.2});
})();
