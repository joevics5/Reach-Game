/* Restaurant life (window.ReachDining): menus on the table, a waiter who takes the order, brings drinks and food, the occasional dropped glass,
   a flickering candle and laughter from the other tables. start(K,scene) after S.setup; tick(dt,t) every frame. Times count while you talk. */
(function(){
var CFG={
 restaurant:{t:{x:-2.6,z:-3.4},seats:[[0,.42],[0,-.42]],route:[[6.4,-.4],[6.4,-3.3],[-1.6,-3.3]]},
 doubledate:{t:{x:0,z:-1.2},seats:[[0,.57],[-.57,0],[0,-.57],[.57,0]],route:[[5.8,2.6],[1.6,.4]]}
};
var D=null,K=null;
function V(x,y,z){return K.V(x,y,z)}
function start(k,scene){
 D=null;K=k;var c=CFG[scene];if(!c)return;
 var W=K.W,P=W.dyn,T=c.t;
 D={c:c,P:P,E:0,ph:0,menus:[],drinks:[],food:[],laugh:8+Math.random()*10,drop:Math.random()<.4,seq:0,tt:0};
 // menus
 c.seats.forEach(function(s){var m=K.bx(P,.2,.016,.28,0x6a1f2a,T.x+s[0]*.55,.8,T.z+s[1]*.55);m.rotation.y=Math.random()*.6-.3;D.menus.push(m)});
 // candle flicker: a warm light over the table
 var L=new THREE.PointLight(0xffb060,.9,3.2);L.position.set(T.x+.1,1.25,T.z);P.add(L);D.light=L;
 // the waiter waits out of sight until he is needed
 var look=Object.assign(K.randLook(false),{top:'dress',bottom:'trousers',sh:0xf1efe8,pn:0x1b1b1f,lod:'lo'});
 var w=K.makeChar(look);w.g.position.set(c.route[0][0],0,c.route[0][1]);w.g.visible=false;P.add(w.g);D.w=w;D.pos=V(c.route[0][0],0,c.route[0][1]);
}
function glass(x,y,z,col){var m=K.cy(D.P,.035,.1,col||0xcfe8f5,x,y,z,new THREE.MeshLambertMaterial({color:col||0xcfe8f5,transparent:true,opacity:.7}));return m}
function say(cue,ev){if(K.cue)K.cue(cue);if(ev)K.G.pendingEvent=ev}
/* walk the waiter along a route (forward or back); returns true on arrival */
function walk(dt,t,path,carry){
 var w=D.w,p=w.g.position;
 if(D.wi==null)D.wi=0;
 var tg=path[D.wi];if(!tg)return true;
 var dx=tg[0]-p.x,dz=tg[1]-p.z,d=Math.hypot(dx,dz);
 if(d<.12){D.wi++;return D.wi>=path.length}
 var s=Math.min(d,1.35*dt);p.x+=dx/d*s;p.z+=dz/d*s;w.g.rotation.y+=K.wrapA(Math.atan2(dx,dz)-w.g.rotation.y)*Math.min(1,dt*6);
 K.pose(w,'walk',dt,s,t);if(carry)w.glass.visible=true;return false;
}
function setPlates(food){
 var T=D.c.t;D.c.seats.forEach(function(s){var x=T.x+s[0]*.8,z=T.z+s[1]*.8;
  if(food){D.food.push(K.sp(D.P,.07,0xc98a4a,x,.86,z),K.sp(D.P,.04,0x3f8a4a,x+.07,.87,z+.03),K.sp(D.P,.035,0xd9556b,x-.06,.87,z-.03))}
  else{D.drinks.push(glass(x+.14,.85,z+.02,0xcfe8f5),glass(x-.12,.85,z-.04,0xa83048))}});
}
function tick(dt,t){
 if(!D||!K)return;var G=K.G;
 if(D.light)D.light.intensity=.7+.28*Math.sin(t*9)*Math.sin(t*5.3)+.12*Math.random();
 if(G.paused||(G.status!=='talk'&&G.status!=='explore'))return;
 // laughter from the other tables
 D.laugh-=dt;if(D.laugh<=0){D.laugh=12+Math.random()*16;if(window.ReachAmbience&&ReachAmbience.sfx)ReachAmbience.react('laugh')}
 if(G.status!=='talk')return;
 D.E+=dt;var w=D.w,c=D.c,T=c.t,stop=c.route[c.route.length-1],P=D.P;
 var fwd=c.route,back=c.route.slice().reverse();
 if(D.ph===0&&D.E>18){D.ph=1;D.wi=0;w.g.visible=true;w.g.position.set(fwd[0][0],0,fwd[0][1])}
 else if(D.ph===1){if(walk(dt,t,fwd)){D.ph=2;D.tt=0}}
 else if(D.ph===2){D.tt+=dt;K.pose(w,'talk',dt,0,t);w.look=V(T.x,1.4,T.z);w.g.rotation.y+=K.wrapA(Math.atan2(T.x-w.g.position.x,T.z-w.g.position.z)-w.g.rotation.y)*Math.min(1,dt*5);
  if(D.tt>5){D.menus.forEach(function(m){m.visible=false});setPlates(false);say('The waiter takes your order, collects the menus and sets down your drinks.','The waiter just came by, took both orders, collected the menus and brought drinks. The conversation was briefly interrupted.');w.look=null;D.ph=3;D.wi=0}}
 else if(D.ph===3){if(walk(dt,t,back)){w.g.visible=false;D.ph=4}}
 else if(D.ph===4&&D.E>75){D.ph=5;D.wi=0;w.g.visible=true;w.g.position.set(fwd[0][0],0,fwd[0][1])}
 else if(D.ph===5){if(walk(dt,t,fwd,true)){D.ph=6;D.tt=0}}
 else if(D.ph===6){D.tt+=dt;K.pose(w,'talk',dt,0,t);w.look=V(T.x,1.4,T.z);
  if(D.tt>4){setPlates(true);say('Your food arrives. The waiter wishes you both a good meal.','The food just arrived and the waiter wished you both a good meal.');w.look=null;D.ph=7;D.wi=0}}
 else if(D.ph===7){
  if(D.drop&&D.wi===1&&!D.dropped){D.dropped=true;D.ph=8;D.tt=0;var p=w.g.position;D.gl=glass(p.x,1.0,p.z,0xcfe8f5);D.glv=0;K.pose(w,'idle',dt,0,t);return}
  if(walk(dt,t,back)){w.g.visible=false;D.ph=10}}
 else if(D.ph===8){D.tt+=dt;K.pose(w,'idle',dt,0,t);
  if(D.gl){D.glv+=dt*5;D.gl.position.y=Math.max(.03,D.gl.position.y-D.glv*dt);
   if(D.gl.position.y<=.035){var p2=D.gl.position;P.remove(D.gl);D.gl=null;for(var i=0;i<9;i++){var sh=K.bx(P,.03+Math.random()*.04,.006,.03+Math.random()*.04,0xcfe8f5,p2.x+(Math.random()-.5)*.5,.01,p2.z+(Math.random()-.5)*.5);sh.rotation.y=Math.random()*3;sh.material=new THREE.MeshLambertMaterial({color:0xdff3ff,transparent:true,opacity:.6})}
    if(window.ReachAmbience&&ReachAmbience.sfx)ReachAmbience.sfx('glass');say('A glass shatters across the room. Heads turn for a moment and the waiter apologises to everyone.','A waiter nearby just dropped a glass; it shattered and people glanced over. It is a small, slightly awkward interruption.')}}
  if(D.tt>3){D.ph=7}}
}
window.ReachDining={start:start,tick:tick,state:function(){return D}};
})();
