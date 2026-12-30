/* Scene: wedding reception hall (Best Man Toast). Warm string lights, round tables, head table. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}

var RX=8,RZ=7,MIC={x:-1.3,z:-RZ+1.9};
function wchair(sc,x,z,ry,obst){var g=chair(sc,x,z,ry,0xfaf6f0);bx(g,.5,.07,.05,0xe8a0b4,0,.62,-.23);return g}  // white cover with a pink sash
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a1f2e);
 sc.add(new THREE.HemisphereLight(0xfff0dc,0x6a5058,.95));var l=new THREE.PointLight(0xffd8a0,.9,18);l.position.set(0,3.2,0);sc.add(l);
 room(sc,RX,RZ,0xf6ece2,0x8a5a3a,0xf8f0e8);
 // cream aisle runner with rose petals from the doors to the head of the room
 bx(sc,1.4,.02,RZ*2-2.4,0xf4ecdc,0,.025,1.2);for(var k=0;k<30;k++)bx(sc,.1,.01,.07,k%2?0xe86a8a:0xf8c0cc,(Math.random()-.5)*1.2,.04,-4+k*.3);
 // dance floor, the speaking platform and its gold spot (flat: a raised floor would trigger the seated pose)
 bx(sc,4,.02,3,0xb08050,0,.02,3.2);bx(sc,3.4,.03,2.4,0x6a4a38,MIC.x,.03,MIC.z-.2);cy(sc,.62,.012,0xe8c050,MIC.x,.05,MIC.z+.1);cy(sc,.5,.014,0xfff0c0,MIC.x,.056,MIC.z+.1);
 // microphone on a stand at the spot
 cy(sc,.02,1.4,0x222222,MIC.x,.7,MIC.z-.35);sp(sc,.06,0x333333,MIC.x,1.44,MIC.z-.35);
 // string lights, drapes and the wedding sign
 for(var i=0;i<14;i++){var x=-RX+1+i*(RX*2-2)/13;sp(sc,.07,0xfff0b0,x,3.2-Math.sin(i/13*Math.PI)*.35,-1.2);sp(sc,.07,0xfff0b0,x,3.2-Math.sin(i/13*Math.PI)*.35,3.4)}
 for(var d=-7;d<=7;d+=1.4)bx(sc,.6,2.6,.05,0xfdf6ee,d,1.9,-RZ+.08);   // white drapes on the back wall
 // flower arch behind the couple, the couple's table, and a cake table
 var AX=4.1;bx(sc,.14,3,.14,0xfaf6f0,AX-1.6,1.5,-RZ+.7);bx(sc,.14,3,.14,0xfaf6f0,AX+1.6,1.5,-RZ+.7);bx(sc,3.4,.14,.14,0xfaf6f0,AX,3,-RZ+.7);
 [[-1.6],[1.6],[-.8],[.8],[0]].forEach(function(o,n){sp(sc,.42,[0xe86a8a,0xf8d0d8,0xffffff][n%3],AX+o[0],3.05,-RZ+.7);sp(sc,.3,0x4a8a54,AX+o[0]+.2,3.15,-RZ+.7)});
 [-1.6,1.6].forEach(function(o){for(var q=0;q<5;q++)sp(sc,.3,[0xe86a8a,0xffffff,0xf8d0d8][q%3],AX+o,.4+q*.55,-RZ+.7)});
 bx(sc,3.2,.78,.9,0xfaf6f0,AX,.39,-RZ+1.55);bx(sc,2.8,.4,.04,0xe8a0b4,AX,.55,-RZ+1.1);sp(sc,.16,0xe86a8a,AX-.7,.9,-RZ+1.55);sp(sc,.16,0xe86a8a,AX+.7,.9,-RZ+1.55);
 obst.push({t:"b",x1:AX-1.7,x2:AX+1.7,z1:-RZ,z2:-RZ+2.1});
 var CX=-5.2;bx(sc,1.6,.8,.9,0xfaf6f0,CX,.4,-RZ+1.1);cy(sc,.5,.25,0xffffff,CX,.93,-RZ+1.1);cy(sc,.36,.25,0xf8d0d8,CX,1.18,-RZ+1.1);cy(sc,.24,.22,0xffffff,CX,1.4,-RZ+1.1);sp(sc,.09,0xe86a8a,CX,1.58,-RZ+1.1);
 obst.push({t:"b",x1:CX-.9,x2:CX+.9,z1:-RZ,z2:-RZ+1.7});
 // balloons in white and blush
 [[-7,-4],[-6.6,-4.3],[7,-4],[6.6,-4.4],[-7,2],[7,2]].forEach(function(b,n){cy(sc,.015,1.6,0xdddddd,b[0],.8,b[1]);sp(sc,.28,[0xfaf6f0,0xf8c0cc,0xe8c050][n%3],b[0],1.85+(n%2)*.2,b[1])});
 // round guest tables with cloths, centrepieces, chairs with sashes
 var tabs=[[-5,-.5],[5,-.5],[-5,3.4],[5,3.4],[-2.8,4.8],[2.8,4.8]];
 tabs.forEach(function(p){cy(sc,.95,.76,0xfaf6f0,p[0],.38,p[1]);cy(sc,.1,.76,0x888888,p[0],.38,p[1]);obst.push({t:"b",x1:p[0]-1,x2:p[0]+1,z1:p[1]-1,z2:p[1]+1});cy(sc,.05,.3,0xcfe6f2,p[0],.95,p[1]);sp(sc,.16,0xe86a8a,p[0],1.15,p[1]);sp(sc,.12,0xffffff,p[0]+.12,1.08,p[1]);cy(sc,.03,.04,0xfff0b0,p[0]+.4,.78,p[1]+.3);
  for(var c=0;c<5;c++){var a=c/5*6.28;wchair(sc,p[0]+Math.cos(a)*1.3,p[1]+Math.sin(a)*1.3,Math.atan2(Math.cos(a),Math.sin(a))+Math.PI,obst)}});
 return {scene:sc,obst:obst}}
function couple(){var AX=4.1;
 var g=makeChar(Object.assign(randLook(false),{lod:"hi",top:'suit',bottom:'trousers',style:'short',styleFixed:true}));g.g.position.set(AX-.55,0,-RZ+1.05);g.g.rotation.y=-.5;W.dyn.add(g.g);W.npcs.push({c:g,st:'idle',t0:.2});
 var b=makeChar(Object.assign(randLook(true),{lod:"hi",top:'gownA',sh:0xfdfaf4,style:'bun',styleFixed:true}));b.g.position.set(AX+.55,0,-RZ+1.05);b.g.rotation.y=-.35;W.dyn.add(b.g);W.npcs.push({c:b,st:'idle',t0:.8})}
function setup(){
 K.player(MIC.x,MIC.z-.1,0,0);   // the gold spot beside the couple, facing the guests
 couple();
 K.person(G.cast[0],{x:-3.99,y:-.45,z:.25,h:-2.2,seat:1,st:"idle"});
 var g=[];[[-5,-.5],[5,-.5],[-5,3.4],[5,3.4]].forEach(function(t,k){for(var i=0;i<5;i++){var a=i/5*6.28+k;g.push([t[0]+Math.cos(a)*1.25,t[1]+Math.sin(a)*1.25,Math.atan2(-Math.cos(a),-Math.sin(a)),1])}});
 guests(g);
}
K.scenes.reg("wedding",{rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(1.2,-5.6,7.0,3.2,1.0,1.1),talkLimitZ:-3});
})();
