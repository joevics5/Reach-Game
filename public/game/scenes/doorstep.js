/* Scene: a neighbour's front door (Friendship: New Neighbour). Suburban, sunny, hedges and a path. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x9a9a8a,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}

var RX=7,RZ=6,wife=null;
function build(){var obst=[],sc=new THREE.Scene();ground(sc,RX,RZ,0xc9c3ae,0xcfe0ec);
 // a softer, less green look: pale pavement, two small lawns, muted hedges
 [[-3.2,-RZ+3.2],[3.2,-RZ+3.2]].forEach(function(l){bx(sc,2.8,.02,4.6,0x9db07a,l[0],.015,l[1])});
 bx(sc,3.6,.02,RZ*2,0xd8cfc0,0,.02,0);               // path
 bx(sc,RX*2+8,.02,5,0x5a5a62,0,.012,RZ+2.8);for(var d=-6;d<=6;d+=2)bx(sc,.9,.021,.12,0xe8e2c8,d,.014,RZ+2.8); // the street
 // the house
 bx(sc,8,3.2,.4,0xe8d8b8,0,1.6,-RZ+.4);bx(sc,8.4,.3,1.2,0x8a3a2a,0,3.35,-RZ+.7);bx(sc,1.1,2.2,.12,0x2a5a8a,0,1.1,-RZ+.62);sp(sc,.06,0xd4af37,.35,1.1,-RZ+.7);
 [-2.8,2.8].forEach(function(x){bx(sc,1.3,1.1,.1,0xcfe6f2,x,1.8,-RZ+.62);bx(sc,1.5,.1,.2,0xffffff,x,1.2,-RZ+.7)});
 bx(sc,2,.12,1.2,0xcfc4b0,0,.06,-RZ+1.3);               // step
 bx(sc,.9,.03,.5,0x8a5a3a,0,.14,-RZ+1.8);[-1.2,1.2].forEach(function(x){cy(sc,.22,.4,0xb85a3a,x,.2,-RZ+1.2);sp(sc,.3,0x5a8a56,x,.6,-RZ+1.2)});
 [-4.8,-3.6,3.6,4.8].forEach(function(x){bx(sc,1.1,.8,.8,0x5a7a52,x,.4,-RZ+1.8)});
 for(var f=-6;f<=6;f+=.6)bx(sc,.08,.9,.08,0xffffff,f,.45,RZ-.3);bx(sc,RX*2,.08,.06,0xffffff,0,.7,RZ-.3);
 tree(sc,-6,-2,1.6,0x5f8a58);tree(sc,6.2,-1,1.4,0x68925e);
 // moving day next door: a removals van on the street, with its ramp down, boxes and furniture on the pavement and lawn
 var vx=-4.6,vz=RZ+2.6;
 bx(sc,4.6,2.5,1.9,0xf2efe6,vx,1.75,vz);bx(sc,1.3,1.7,1.85,0x2a6aa8,vx+2.9,1.35,vz);bx(sc,.9,.6,.05,0xcfe6f2,vx+3.3,1.7,vz-.95);bx(sc,3.6,.5,.04,0x2a6aa8,vx-.2,1.9,vz-.96);
 [[-1.6],[1.4]].forEach(function(w){[-.9,.9].forEach(function(zz){cy(sc,.38,.3,0x222222,vx+w[0],.38,vz+zz).rotation.x=Math.PI/2})});
 bx(sc,.2,.06,2.2,0xb8b8b8,vx-2.6,.3,vz+.05).rotation.z=.25;bx(sc,2.2,.04,1.4,0xb8b8b8,vx-3.7,.22,vz+.05).rotation.z=.12;
 obst.push({t:"b",x1:vx-2.4,x2:vx+3.6,z1:vz-1.1,z2:vz+1.1});
 var boxes=[[-6.2,-RZ+4.8,.7,.5,.6,0xb8905a],[-5.4,-RZ+4.8,.6,.5,.5,0xc4a06a],[-5.8,-RZ+4.8,.6,.45,.5,0xb8905a],[-5.8,-RZ+4.8,.5,.4,.45,0xc4a06a],[-4.6,-RZ+5.3,.8,.55,.6,0xb8905a],[-3.7,-RZ+5.4,.6,.5,.5,0xc4a06a]];
 var by=0;boxes.forEach(function(b,i){if(i===3)by=.45;else if(i===2)by=0;bx(sc,b[2],b[3],b[4],b[5],b[0],(i===3?.45:0)+b[3]/2,b[1])});
 bx(sc,1.9,.45,.8,0x7a5a4a,-3.2,.3,-RZ+4.4);bx(sc,1.9,.5,.2,0x7a5a4a,-3.2,.7,-RZ+4.1);[-.9,.9].forEach(function(o){bx(sc,.2,.3,.8,0x7a5a4a,-3.2+o,.5,-RZ+4.4)}); // sofa on the lawn
 cy(sc,.03,1.4,0x444444,-1.9,.7,-RZ+4.6);cy(sc,.2,.3,0xe8dcc0,-1.9,1.5,-RZ+4.6); // lamp
 bx(sc,.9,.04,.9,0x8a5a3a,-2.2,.7,-RZ+5.6);[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]].forEach(function(o){bx(sc,.05,.7,.05,0x8a5a3a,-2.2+o[0],.35,-RZ+5.6+o[1])}); // table
 bx(sc,1.2,.18,.8,0xe8e4da,-7.1,.1,-RZ+3.4);                // mattress on the grass
 obst.push({t:"b",x1:-4,x2:4,z1:-RZ,z2:-RZ+1});
 obst.push({t:"b",x1:-6.7,x2:-2.2,z1:-RZ+4,z2:-RZ+6});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,-RZ+3,0,0);
 if(G.cast[0].look){G.cast[0].look.sh=0x8f3f3a;G.cast[0].look.top=G.cast[0].look.top||"long"}   /* no green shirt */
 K.person(G.cast[0],{x:-.35,y:.12,z:-RZ+1.6,h:Math.PI,seat:0,st:"idle"});
 // his wife stands in the doorway beside him; she lets him do the talking
 var w=makeChar(Object.assign(randLook(true),{lod:"hi",top:"blouse",bottom:"jeans",style:"bob",sh:0xd9a441,pn:0x3a4660}));w.g.position.set(.75,.12,-RZ+1.5);w.g.rotation.y=Math.PI+.15;W.dyn.add(w.g);W.npcs.push({c:w,st:"idle",t0:.6});wife=w;
}
function tick(dt){   /* she turns to you as soon as you step up, but stays out of the conversation */
 if(wife&&G.status!=='explore'){var g=wife.g,a=Math.atan2(W.mePos.x-g.position.x,W.mePos.z-g.position.z);g.rotation.y+=K.wrapA(a-g.rotation.y)*Math.min(1,dt*3);wife.look=K.V(W.mePos.x,1.6,W.mePos.z)}}
K.scenes.reg("doorstep",{open:true,tick:tick,rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,-RZ+2.3,3.4,1.5,1.3,.35),talkLimitZ:-RZ+2.4});
})();
