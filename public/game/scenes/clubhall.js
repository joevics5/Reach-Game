/* Scene: university main hall on club-fair day (Friendship: Club President). Approach mode: nine students standing alone near stalls and boards. */
(function(){
var K=window.ReachKit,W=K.W,G=K.G,bx=K.bx,cy=K.cy,sp=K.sp,mesh=K.mesh,M=K.M,MB=K.MB,tex=K.tex,V=K.V,makeChar=K.makeChar,randLook=K.randLook,pk=K.pk,shuffle=K.shuffle;
function chair(sc,x,z,ry,c){var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bx(g,.46,.07,.44,c,0,.44,0);bx(g,.44,.5,.06,c,0,.72,-.2);cy(g,.03,.42,0x333333,0,.22,0);return g}
function guests(list){list.forEach(function(p,i){var c=makeChar(Object.assign(randLook((i+(p[4]||0))%2===0),{lod:"lo"}));c.seat=!!p[3];c.g.position.set(p[0],p[3]?-.45:0,p[1]);c.g.rotation.y=p[2];W.dyn.add(c.g);W.npcs.push({c:c,st:p[3]?pk(["idle","talk","phone"]):pk(["idle","talk"]),t0:i*1.3})})}
function room(sc,RX,RZ,wc,fc,cc){var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({color:fc}));fl.rotation.x=-Math.PI/2;sc.add(fl);var w=M(wc);bx(sc,RX*2,3.6,.3,0,0,1.8,-RZ-.15,w);bx(sc,.3,3.6,RZ*2,0,-RX-.15,1.8,0,w);bx(sc,.3,3.6,RZ*2,0,RX+.15,1.8,0,w);bx(sc,RX*2,3.6,.3,0,0,1.8,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,3.65,0,M(cc))}
function cam(cx,cz,r,py,ty,a0){return function(){var a=(a0||0)+W.orb*.5;return {px:cx+Math.cos(a)*r,py:py,pz:cz+Math.sin(a)*r*.9,tx:cx,ty:ty||1.25,tz:cz}}}
function ground(sc,RX,RZ,col,sky){sc.background=new THREE.Color(sky);sc.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));var d=new THREE.DirectionalLight(0xfff4d8,.6);d.position.set(4,8,3);sc.add(d);var g=new THREE.Mesh(new THREE.PlaneGeometry(RX*2+20,RZ*2+20),new THREE.MeshLambertMaterial({color:col}));g.rotation.x=-Math.PI/2;sc.add(g)}
function tree(sc,x,z,s,c){cy(sc,.12*s,1.6*s,0x6a4a2a,x,.8*s,z);sp(sc,.8*s,c||0x3f8a46,x,2.0*s,z);sp(sc,.6*s,c||0x4a9a50,x+.4*s,1.7*s,z+.2)}

var RX=11,RZ=8;
var SLOTS=[[-7.6,-4.6,.5],[-2.6,-5,-.3],[2.6,-5.2,.3],[7.6,-4.4,-.5],[-8,.4,1.2],[-4,2.2,-.6],[0,0,.2],[4.4,1.6,.8],[8,.2,-1.3]];
var DOUBTS=[
 {age:19,bio:'A first-year biology student working part-time in a lab. Relationship status: single. Your doubt: you have no time. You will only join if the club clearly fits around a heavy timetable (short sessions, flexible attendance).'},
 {age:21,bio:'A third-year law student who has joined and quit three societies. Relationship status: dating. Your doubt: you are sceptical clubs deliver anything. You want to hear what is actually different here.'},
 {age:18,bio:'A first-year art student who is shy in new groups. Relationship status: single. Your doubt: you are afraid of speaking in front of people. You join when you feel welcome and not pressured, and when you hear beginners are fine.'},
 {age:20,bio:'A second-year engineering student. Relationship status: single. Your doubt: you think debating is just people arguing and showing off. You can be won over by hearing what members really learn.'},
 {age:22,bio:'A final-year business student already in two other societies. Relationship status: in a relationship. Your doubt: you are already stretched across other clubs. You would join only for something clearly worth giving up an evening for.'},
 {age:19,bio:'A second-year medical student who has never heard of the club. Relationship status: single. Your doubt: you do not know what the club does or how it works. You want a clear, honest description.'},
 {age:20,bio:'A second-year computer-science student who likes quiet and online communities. Relationship status: single. Your doubt: you think debate clubs are only for law and politics students. You join if you hear people from every course take part.'},
 {age:21,bio:'A third-year history student who competed in school debates and quit after a bad experience with an aggressive coach. Relationship status: single. Your doubt: you dislike toxic competition. You join if the club is supportive.'},
 {age:18,bio:'A first-year student new to the city who wants friends. Relationship status: single. Your doubt: you are not sure debate is your thing. You will join if you feel the club is friendly and social, not just competitive.'}
];
function build(){var obst=[],sc=new THREE.Scene();sc.background=new THREE.Color(0x20222c);
 sc.add(new THREE.HemisphereLight(0xfff6ea,0x707078,.95));[[-6,3.8,-3],[6,3.8,-3],[-6,3.8,3],[6,3.8,3],[0,3.8,0]].forEach(function(p){var l=new THREE.PointLight(0xfff0d8,.5,16);l.position.set(p[0],p[1],p[2]);sc.add(l)});
 var fl=new THREE.Mesh(new THREE.PlaneGeometry(RX*2,RZ*2),new THREE.MeshLambertMaterial({map:tex(128,128,function(x,w,h){x.fillStyle='#b9a98c';x.fillRect(0,0,w,h);x.strokeStyle='rgba(80,60,40,.18)';for(var i=0;i<=8;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,h);x.stroke();x.beginPath();x.moveTo(0,i*16);x.lineTo(w,i*16);x.stroke()}},4,3)}));fl.rotation.x=-Math.PI/2;sc.add(fl);
 var w=M(0xece6da);bx(sc,RX*2,5,.3,0,0,2.5,-RZ-.15,w);bx(sc,.3,5,RZ*2,0,-RX-.15,2.5,0,w);bx(sc,.3,5,RZ*2,0,RX+.15,2.5,0,w);bx(sc,RX*2,5,.3,0,0,2.5,RZ+.15,w);bx(sc,RX*2,.2,RZ*2,0,0,5.05,0,M(0xf4f4f4));
 // tall windows and a big club-fair banner on the back wall
 for(var i=-3;i<=3;i++)bx(sc,1.4,2.8,.08,0xd2e6f4,i*3,2.4,-RZ+.02);
 // fair stalls along the walls, each a table with a coloured board
 [[-9.2,-6.2,0x3a8ad8],[-4.6,-6.4,0x3aa86a],[4.6,-6.4,0xd8a03a],[9.2,-6.2,0x8a4ac8],[-10,2,0xd8584a],[10,2.4,0x3ab8b8]].forEach(function(p,i){var rot=i>3?(i===4?Math.PI/2:-Math.PI/2):0;var g=new THREE.Group();g.position.set(p[0],0,p[1]);g.rotation.y=rot;sc.add(g);bx(g,2.2,.8,.8,0xf4f0e6,0,.4,0);bx(g,2.2,1.5,.06,p[2],0,1.5,-.4);bx(g,1.5,.3,.04,0xffffff,0,1.9,-.36,MB(0xffffff))});
 obst.push({t:'b',x1:-10.4,x2:-8,z1:-6.7,z2:-5.7},{t:'b',x1:-5.7,x2:-3.5,z1:-6.9,z2:-5.9},{t:'b',x1:3.5,x2:5.7,z1:-6.9,z2:-5.9},{t:'b',x1:8,x2:10.4,z1:-6.7,z2:-5.7},{t:'b',x1:-10.6,x2:-9.4,z1:.8,z2:3.2},{t:'b',x1:9.4,x2:10.6,z1:1.2,z2:3.6});
 // the debate club stand by the entrance: your own table
 bx(sc,2.6,.85,.8,0x5a2a34,6.2,.43,RZ-1.2);bx(sc,2.6,1.4,.06,0x7a2a3a,6.2,1.55,RZ-1.55);bx(sc,1.9,.3,.04,0xf4e6c0,6.2,1.95,RZ-1.51,MB(0xf4e6c0));obst.push({t:'b',x1:4.8,x2:7.6,z1:RZ-1.7,z2:RZ-.7});
 // a few plants and pillars
 [[-10,-7],[10,-7],[-10,7],[10,7]].forEach(function(p){cy(sc,.3,.5,0x8a4a2a,p[0],.25,p[1]);sp(sc,.5,0x4a8a5a,p[0],.95,p[1]);obst.push({t:'c',x:p[0],z:p[1],r:.45})});
 return {scene:sc,obst:obst}}
function setup(){
 K.player(0,RZ-1.1,Math.PI);
 var order=shuffle(SLOTS.slice()),d=shuffle(DOUBTS.slice());
 G.cast.forEach(function(p,i){var s=order[i%order.length],x=d[i%d.length];
  p.job='student';p.age=x.age;p.bio=x.bio;p.notInto=false;p.notReason='';p.interest=Math.max(p.interest,34);p.comfort=Math.max(p.comfort,42);p.i0=p.interest;
  K.person(p,{x:s[0],y:0,z:s[1],h:s[2],seat:0,st:pk(['idle','phone','idle'])})});
}
K.scenes.reg("clubhall",{fill:{n:6,pairs:2,wander:2},rx:RX,rz:RZ,exit:{x:0,z:RZ+.8},build:build,setup:setup});
})();
