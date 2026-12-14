/* Scene: town hall campaign meeting (Public Speaking: Campaign Speech). Wood floor, bunting, banner, rows of folding chairs. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.8,.3,0,0,1.9,-RZ-.15,w);bx(sc,.3,3.8,RZ*2,0,-RX-.15,1.9,0,w);bx(sc,.3,3.8,RZ*2,0,RX+.15,1.9,0,w);bx(sc,RX*2,3.8,.3,0,0,1.9,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.85,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}

var RX=9,RZ=8;
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2620);
 sc.add(new THREE.HemisphereLight(0xfff3dc,0x5a4a38,.95));var l=new THREE.PointLight(0xffe8c0,.7,20);l.position.set(0,3.5,-1);sc.add(l);
 room(sc,RX,RZ,0xe6dcc4,0x9a7a52,0xf3efe6);
 // low stage platform (flat decor), banner and bunting
 bx(sc,12,.03,3.6,0x7a5a3a,0,.03,-RZ+1.9);
 var ban=tex(512,128,function(x,w,h){x.fillStyle='#1d4e89';x.fillRect(0,0,w,h);x.fillStyle='#f4c542';x.fillRect(0,h-14,w,14);x.fillStyle='#ffffff';x.font='bold 46px sans-serif';x.textAlign='center';x.fillText('TOWN HALL EVENING',w/2,62);x.font='28px sans-serif';x.fillStyle='#f4c542';x.fillText('Your project. Your vote.',w/2,100)},1,1);
 mesh(sc,new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:ban}),0,2.7,-RZ+.04);
 for(var i=0;i<16;i++){var f=bx(sc,.32,.42,.02,[0xd94a3a,0x1d4e89,0xf4c542,0xffffff][i%4],-6+i*.8,3.3-Math.sin(i/15*Math.PI)*.25,-RZ+.3);f.rotation.z=.15*(i%2?1:-1)}
 // podium and water table
 bx(sc,.9,1.1,.55,0x4a3220,0,.58,-6.15);bx(sc,.8,.05,.5,0x6a4a30,0,1.15,-6.15);bx(sc,.5,.3,.03,0x1d4e89,0,.7,-5.86);
 bx(sc,1.2,.75,.5,0x8a6a48,3.4,.38,-6.5);cy(sc,.06,.25,0xbfd8e8,3.2,.88,-6.5);
 obst.push({t:"b",x1:-.5,x2:.5,z1:-6.5,z2:-5.8},{t:"b",x1:2.7,x2:4.1,z1:-6.9,z2:-6.1});
 // posters on the side walls, flags
 [-4,0,4].forEach(function(z,i){bx(sc,.04,1.1,.8,[0xcfe8d0,0xf2d6c0,0xd0dcf2][i],-RX+.03,1.9,z)});
 [-5.8,5.8].forEach(function(x){cy(sc,.03,3,0x777777,x,1.5,-RZ+3.2);bx(sc,.8,.5,.02,x<0?0xd94a3a:0x1d4e89,x+.4,2.7,-RZ+3.2)});
 // the lead's chair, beside the stage
 chair(sc,-3.9,-5.6,Math.PI/2,0x5a4a3a);
 // folding chairs in rows
 for(var r=0;r<5;r++)for(var c=-4;c<=4;c++)chair(sc,c*1.05,1+r*1.3,Math.PI,0x40485a);
 obst.push({t:"b",x1:-5,x2:5,z1:.4,z2:6.6});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,-5.3,0,0);
 K.person(G.cast[0],{x:-3.9,y:-.45,z:-5.6,h:Math.PI/2,seat:1,st:"idle"});
 var g=[];for(var r=0;r<4;r++)for(var c=-4;c<=4;c++)if(Math.random()<.72)g.push([c*1.05,1+r*1.3,Math.PI,1,r]);
 guests(g);
}
K.scenes.reg("campaignhall",{start:{x:6.8,z:7,h:Math.PI},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup,talkCam:cam(0,-3.2,3.6,2.0,1.3,-1.1),talkLimitZ:-2.5});
})();
