/* Scene: graduation hall. Navy and gold, stage with podium, rows of gowned graduates. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,tex=K.tex,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty){return function(){var a=W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}

var RX=9,RZ=8,LOW=-.6,SPOT={x:0,z:-RZ+1.7};
var COL=[0xe8484a,0xf5b82e,0x3aa0e8,0x4cc07a,0xb05ad8,0xff8a3c];
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0xbfd8f0);
 sc.add(new THREE.HemisphereLight(0xffffff,0xb8a890,1.0));var l=new THREE.PointLight(0xfff2d0,.7,22);l.position.set(0,3.4,-2);sc.add(l);var l2=new THREE.PointLight(0xffffff,.5,20);l2.position.set(0,3.2,4);sc.add(l2);
 // hall shell: cream walls with school-colour stripes; the audience floor sits 0.6 below the stage
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:0xc9a878}));fl.rotation.x=-Math.PI/2;fl.position.y=LOW;sc.add(fl);
 var wm=M(0xf6ecd8);bx(sc,RX*2,3.6-LOW,.3,0,0,(3.6+LOW)/2,-RZ-.15,wm);bx(sc,.3,3.6-LOW,RZ*2,0,-RX-.15,(3.6+LOW)/2,0,wm);bx(sc,.3,3.6-LOW,RZ*2,0,RX+.15,(3.6+LOW)/2,0,wm);bx(sc,RX*2,3.6-LOW,.3,0,0,(3.6+LOW)/2,RZ+.15,wm);bx(sc,RX*2,.1,RZ*2,0xffffff,0,3.62,0);
 for(var w=-7;w<=7;w+=3.5){bx(sc,.5,3.6,.04,0x24408a,w,1.8,RZ-.02);bx(sc,.14,3.6,.05,0xf5b82e,w+.4,1.8,RZ-.03);bx(sc,.04,3.6,.5,0x24408a,-RX+.02,1.8,w);bx(sc,.05,3.6,.14,0xf5b82e,-RX+.03,1.8,w+.4);bx(sc,.04,3.6,.5,0x24408a,RX-.02,1.8,w);bx(sc,.05,3.6,.14,0xf5b82e,RX-.03,1.8,w+.4)}
 // the stage: a raised platform across the front with steps, a gold edge and a colourful backdrop
 bx(sc,RX*2,-LOW,3.6,0x7a5a3a,0,LOW/2,-RZ+1.8);bx(sc,RX*2,.04,3.6,0xb88a58,0,.01,-RZ+1.8);bx(sc,RX*2,.06,.1,0xf2d060,0,.02,-RZ+3.62);
 [-2.2,2.2].forEach(function(x){for(var st=0;st<3;st++)bx(sc,1.6,.2,.4,0xd8c098,x,LOW+.1+st*.2,-RZ+3.8+(2-st)*.4)});
 bx(sc,RX*2-.6,2.9,.12,0x24408a,0,1.7,-RZ+.1);for(var q=0;q<COL.length*2;q++)bx(sc,1.4,2.9,.06,COL[q%COL.length],-8+q*1.45,1.7,-RZ+.2);
 bx(sc,3.6,1.5,.06,0xffffff,0,2.5,-RZ+.3);bx(sc,3.4,1.3,.06,0x24408a,0,2.5,-RZ+.34);sp(sc,.42,0xf2d060,0,2.5,-RZ+.4);
 // lectern with a microphone, and the gold speaking spot
 bx(sc,.9,1,.6,0x5a3a22,0,.5,-RZ+2.3);bx(sc,.9,.06,.7,0xd8a860,0,1.03,-RZ+2.3).rotation.x=.25;cy(sc,.015,.4,0x222222,0,1.3,-RZ+2.18);sp(sc,.05,0x222222,0,1.5,-RZ+2.14);
 cy(sc,.6,.012,0xe8c050,SPOT.x,.03,SPOT.z);cy(sc,.48,.014,0xfff0c0,SPOT.x,.036,SPOT.z);
 // faculty chairs on the stage
 [-4,-3,3,4].forEach(function(x){chair(sc,x,-RZ+1.7,0,0x24408a).position.y=0});
 // flags, pennants, balloon clusters and confetti: bright school colours
 [-6.5,6.5].forEach(function(x){cy(sc,.03,3,0x777777,x,1.5,-RZ+3.2);bx(sc,.8,.5,.02,x<0?0xf5b82e:0x24408a,x+.4,2.7,-RZ+3.2)});
 for(var s2=-8;s2<=8;s2+=1){bx(sc,.35,.42,.03,COL[(s2+8)%COL.length],s2,3.15-Math.sin((s2+8)/16*Math.PI)*.4,-RZ+.9);bx(sc,.35,.42,.03,COL[(s2+9)%COL.length],s2,3.2-Math.sin((s2+8)/16*Math.PI)*.4,2.5)}
 [[-8,-5],[8,-5],[-8.2,3],[8.2,3],[-3.6,-RZ+3.3],[3.6,-RZ+3.3]].forEach(function(b){for(var k=0;k<7;k++)sp(sc,.2,COL[k%COL.length],b[0]+Math.cos(k*1.3)*.3,1.4+k*.18,b[1]+Math.sin(k*1.3)*.25);cy(sc,.01,1.5,0xdddddd,b[0],.7,b[1])});
 for(var cf=0;cf<80;cf++)bx(sc,.08,.01,.05,COL[cf%COL.length],(Math.random()-.5)*14,.001+(cf%3===0?LOW:0)+.01,-RZ+4+Math.random()*10).rotation.y=Math.random()*3;
 // rows of seats on the lower floor
 for(var r=0;r<5;r++)for(var c=-4;c<=4;c++){var ch=chair(sc,c*1.05,2+r*1.3,Math.PI,[0x24408a,0xb02a3a][r%2]);ch.position.y=LOW}
 obst.push({t:"b",x1:-RX,x2:RX,z1:-RZ+3.7,z2:RZ});     // the stage is where you can walk
 obst.push({t:"b",x1:-.5,x2:.5,z1:-RZ+2,z2:-RZ+2.6});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(SPOT.x,SPOT.z,0,0);
 K.person(G.cast[0],{x:-3,y:-.45,z:-RZ+1.7,h:.15,seat:1,st:"idle"});       // the dean sits on the stage, facing the hall
 var n0=W.npcs.length;guests([[-4,-RZ+1.7,0,1],[3,-RZ+1.7,0,1,1],[4,-RZ+1.7,0,1]]);          // faculty
 var g=[];for(var r=0;r<3;r++)for(var c=-4;c<=4;c++)if(Math.random()<.75)g.push([c*1.05,2+r*1.3,Math.PI,1,r]);
 var n1=W.npcs.length;guests(g);for(var i=n1;i<W.npcs.length;i++)W.npcs[i].c.g.position.y+=LOW;
}
K.scenes.reg("graduation",{side:true,start:{x:7.4,z:-6.3,h:-Math.PI/2},rx:RX,rz:RZ,exit:{x:7.8,z:-6.3},build:build,setup:setup,talkCam:cam(0,-5.2,6.6,2.3,1.4,1.5),talkLimitZ:-2});
})();
