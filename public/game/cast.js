/* Reach cast bank: 15 women + 15 men, each a fixed look (face, build, hair, skin, outfit).
   Challenges ask for a person by id, or deal distinct people. Background people reuse the
   same bank with a fresh outfit. window.ReachCast = {F,M,get,deal,crowd,ids} */
(function(){
var SK=[0xF3D2B8,0xE8BE98,0xD9A87C,0xC68A5E,0xA9704A,0x8D5A3B,0x6B4128,0x4A2C1A];  // fair to deep, spread evenly
var HC=[0x15100d,0x2a1a10,0x5a3a22,0x8a5a2b,0x0d0d0d,0x3b2a1a];
var TC=[0xE74C3C,0x3498DB,0xF1C40F,0x2ECC71,0xECF0F1,0x9B59B6,0xE67E22,0x1ABC9C,0xFF6FB5,0x34495E,0x2f6f4f,0xb03060];
var BC=[0x2C3E50,0x34495E,0x1B1B1B,0x7F8C8D,0x3E5C76,0x5C4033];
function pk(a){return a[Math.floor(Math.random()*a.length)]}
// [face 0-9, build idx 0-3, skin idx, hair colour idx, hair style, top, bottom, top colour idx, bottom colour idx, glasses]
var F=[
 ['f01',0,1,2,0,'long','blouse','pencil',8,2,0],
 ['f02',1,1,6,0,'afro','tee','jeans',6,4,0],
 ['f03',2,2,0,3,'bob','polo','trousers',3,1,1],
 ['f04',3,1,4,0,'ponytail','tank','shorts',2,4,0],
 ['f05',4,2,1,1,'bun','long','aline',5,2,0],
 ['f06',5,0,0,5,'long','crop','jeans',0,0,0],
 ['f07',6,1,3,2,'bob','blouse','trousers',7,2,1],
 ['f08',7,3,7,0,'afro','tee','jeans',4,1,0],
 ['f09',8,1,1,4,'long','gownA','jeans',11,2,0],
 ['f10',9,2,5,1,'bun','polo','aline',9,3,0],
 ['f11',0,1,2,5,'ponytail','tank','jeans',1,0,0],
 ['f12',3,0,3,2,'bob','long','pencil',10,2,1],
 ['f13',5,2,5,0,'afro','blouse','trousers',2,1,0],
 ['f14',7,1,4,3,'long','gownB','jeans',5,2,0],
 ['f15',1,3,0,5,'bun','tee','shorts',8,4,0]];
var M=[
 ['m01',0,1,3,4,'lowcut','tee','jeans',1,1,0,0],
 ['m02',1,1,0,0,'bald','polo','trousers',9,2,1,0],
 ['m03',2,2,1,1,'quiff','suit','trousers',9,2,0,0],
 ['m04',3,1,6,0,'afro','long','jeans',3,1,0,0],
 ['m05',4,2,2,1,'spiky','tee','shorts',0,5,0,0],
 ['m06',5,0,4,2,'short','polo','jeans',7,4,0,1],
 ['m07',6,1,0,4,'lowcut','dress','trousers',4,2,1,1],
 ['m08',7,3,5,0,'bald','tee','jeans',11,1,0,1],
 ['m09',8,1,1,4,'short','long','trousers',10,3,0,0],
 ['m10',9,2,3,5,'quiff','polo','jeans',2,1,0,0],
 ['m11',0,1,7,0,'lowcut','suit','trousers',9,2,0,1],
 ['m12',2,0,2,3,'mohawk','tee','shorts',6,5,0,0],
 ['m13',4,2,0,1,'short','dress','trousers',4,0,1,0],
 ['m14',6,1,5,2,'afro','tee','jeans',8,1,0,0],
 ['m15',3,3,4,4,'bald','long','jeans',0,1,0,1]];
function mk(r,woman){var o=r,l={id:o[0],woman:woman,face:o[1],build:[.92,1,1.2,1.42][o[2]],sk:SK[o[3]],hair:HC[o[4]],style:o[5],styleFixed:true,top:o[6],bottom:o[7],sh:TC[o[8]],pn:BC[o[9]],glasses:!!o[10],dress:false};
  if(!woman)l.beard=!!o[11];return l}
var LF=F.map(function(r){return mk(r,true)}),LM=M.map(function(r){return mk(r,false)});
function copy(l){var c={};for(var k in l)c[k]=l[k];return c}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* Permanent identities: every look in the bank is one person with a fixed name, age, job, personality, interests and life.
   Mood, circumstances and openness are still rolled each play, so replays differ but people stay recognisable.
   arch = id from ARCH in game.js; status: 'single' | 'taken' | 'notlooking'. */
var ID={
 f01:{n:'Sofia',a:29,j:'an interior designer',arch:'socialite',h:['salsa dancing','travelling','cooking'],l:['confidence without arrogance','honesty'],o:['generic compliments about looks','phones out mid-conversation'],st:'single',b:'Grew up between Madrid and Mexico City and still hosts loud family dinners. Takes on design jobs for restaurants and hotels.'},
 f02:{n:'Amara',a:26,j:'a paediatric nurse',arch:'warm',h:['baking','karaoke','running'],l:['people who listen','being asked real questions'],o:['bragging','pushiness after a no'],st:'single',b:'Works night shifts on a children\'s ward and decompresses by baking for the whole floor. Close to her two younger brothers.'},
 f03:{n:'Hannah',a:31,j:'a data analyst',arch:'intellectual',h:['board games','hiking','comic books'],l:['curiosity about her or his actual life','dry humour'],o:['people who only talk about themselves','generic compliments about looks'],st:'single',b:'Loves odd facts and has a standing Thursday board-game night. Moved cities two years ago for work and is still building her circle.'},
 f04:{n:'Priya',a:27,j:'a physiotherapist',arch:'teaser',h:['running','football','cycling'],l:['dry humour','confidence without arrogance'],o:['being interrupted','bragging'],st:'single',b:'Plays Sunday league football and treats banter as a love language. Her family runs a pharmacy and keeps asking when she will settle down.'},
 f05:{n:'Mei',a:25,j:'a graphic designer',arch:'shy',h:['pottery','vinyl records','comic books'],l:['people who listen','honesty'],o:['being asked for a number straight away','pushiness after a no'],st:'single',b:'Freelances from a shared studio and draws constantly. Quiet in groups, funny one to one once she trusts you.'},
 f06:{n:'Ingrid',a:28,j:'a civil engineer',arch:'independent',h:['climbing','hiking','cycling'],l:['honesty','confidence without arrogance'],o:['being interrupted','pushiness after a no'],st:'taken',b:'Works on bridge projects and spends weekends on rock walls. In a steady relationship with a partner who is travelling this month.'},
 f07:{n:'Leila',a:33,j:'an architect',arch:'hard',h:['vinyl records','travelling','board games'],l:['curiosity about her or his actual life','honesty'],o:['generic compliments about looks','bragging'],st:'single',b:'Runs a small practice and has heard every line. Warms up fast when someone is actually curious about her work.'},
 f08:{n:'Nia',a:30,j:'a chef',arch:'dry',h:['cooking','karaoke','travelling'],l:['dry humour','people who listen'],o:['phones out mid-conversation','being interrupted'],st:'single',b:'Sous chef at a busy restaurant, off tonight for the first time in weeks. Deadpan, generous, remembers everything people say.'},
 f09:{n:'Camila',a:27,j:'a photographer',arch:'teaser',h:['photography','salsa dancing','travelling'],l:['dry humour','being asked real questions'],o:['bragging','generic compliments about looks'],st:'single',b:'Shoots weddings on weekends and street photography for herself. Teases people to see how they respond.'},
 f10:{n:'Fatima',a:32,j:'a product manager',arch:'busy',h:['running','cooking','board games'],l:['honesty','confidence without arrogance'],o:['phones out mid-conversation','being interrupted'],st:'notlooking',b:'Leads a product team and rarely sits still. Not looking to date right now after a demanding year, but enjoys good conversation.'},
 f11:{n:'Zoe',a:25,j:'a paramedic',arch:'warm',h:['football','hiking','karaoke'],l:['people who listen','honesty'],o:['bragging','pushiness after a no'],st:'single',b:'Calm under pressure, chatty off shift. Kind to everyone, which people sometimes mistake for interest.'},
 f12:{n:'Yuki',a:34,j:'a data analyst',arch:'introvert',h:['pottery','vinyl records','hiking'],l:['people who listen','curiosity about her or his actual life'],o:['being interrupted','being asked for a number straight away'],st:'single',b:'Prefers small rooms and long conversations. Collects records and ceramics and is slow to open up but loyal.'},
 f13:{n:'Grace',a:35,j:'a product manager',arch:'independent',h:['cooking','travelling','cycling'],l:['honesty','confidence without arrogance'],o:['pushiness after a no','generic compliments about looks'],st:'taken',b:'Settled and direct. In a long relationship and happy to chat, but clear about where things stand.'},
 f14:{n:'Elena',a:30,j:'an event planner',arch:'socialite',h:['salsa dancing','travelling','karaoke'],l:['confidence without arrogance','dry humour'],o:['bragging','phones out mid-conversation'],st:'single',b:'Plans weddings and corporate galas, so she reads rooms fast. Enjoys people who are genuine rather than polished.'},
 f15:{n:'Lucy',a:26,j:'a baker',arch:'shy',h:['baking','comic books','board games'],l:['honesty','people who listen'],o:['being interrupted','bragging'],st:'single',b:'Opens a bakery stall at 5am and goes home early. Shy at first, kind and funny once comfortable.'},
 m01:{n:'Marcus',a:28,j:'a paramedic',arch:'teaser',h:['football','cooking','karaoke'],l:['dry humour','being asked real questions'],o:['bragging','pushiness after a no'],st:'single',b:'Quick with a joke and steady in a crisis. Big on family barbecues and his five-a-side team.'},
 m02:{n:'Liam',a:33,j:'a data analyst',arch:'intellectual',h:['board games','hiking','comic books'],l:['curiosity about her or his actual life','dry humour'],o:['people who only talk about themselves','generic compliments about looks'],st:'single',b:'Reads far too much and loves a strange question. Rebuilding his social life after moving for work.'},
 m03:{n:'Adrian',a:31,j:'a financial analyst',arch:'socialite',h:['travelling','cycling','cooking'],l:['confidence without arrogance','honesty'],o:['bragging','phones out mid-conversation'],st:'single',b:'Comfortable in any room, a little too used to being listened to. Respects people who push back with humour.'},
 m04:{n:'Kwame',a:27,j:'a primary school teacher',arch:'warm',h:['football','karaoke','cooking'],l:['people who listen','honesty'],o:['bragging','being interrupted'],st:'single',b:'Teaches nine-year-olds and coaches the school team. Friendly to everyone and very hard to rattle.'},
 m05:{n:'Mateo',a:26,j:'a climbing instructor',arch:'teaser',h:['climbing','hiking','karaoke'],l:['dry humour','confidence without arrogance'],o:['phones out mid-conversation','generic compliments about looks'],st:'single',b:'Spends weekends on cliffs and likes people who will try things. Teases to see if you can take it.'},
 m06:{n:'Ravi',a:30,j:'a civil engineer',arch:'dry',h:['cycling','vinyl records','board games'],l:['dry humour','honesty'],o:['bragging','being interrupted'],st:'single',b:'Deadpan and reliable. Builds drainage systems and takes quiet pride in work nobody notices.'},
 m07:{n:'Lars',a:32,j:'an architect',arch:'introvert',h:['photography','hiking','vinyl records'],l:['people who listen','curiosity about her or his actual life'],o:['being asked for a number straight away','people who only talk about themselves'],st:'single',b:'Reserved and observant, happiest in a quiet corner with a sketchbook. Warms up slowly to people who do not push.'},
 m08:{n:'Omar',a:35,j:'a restaurant owner',arch:'independent',h:['cooking','football','travelling'],l:['honesty','confidence without arrogance'],o:['pushiness after a no','bragging'],st:'taken',b:'Owns two restaurants and knows everyone in the neighbourhood. Happily in a relationship and just here for a drink with friends.'},
 m09:{n:'Felix',a:25,j:'a photographer',arch:'shy',h:['photography','vinyl records','cycling'],l:['people who listen','honesty'],o:['being interrupted','generic compliments about looks'],st:'single',b:'Assists on fashion shoots and photographs everything else for fun. Awkward at first, sincere and funny once relaxed.'},
 m10:{n:'Andre',a:34,j:'a product manager',arch:'busy',h:['running','cooking','board games'],l:['honesty','confidence without arrogance'],o:['phones out mid-conversation','being interrupted'],st:'single',b:'Always checking the time and always late for the next thing. Appreciates people who say what they mean.'},
 m11:{n:'Idris',a:33,j:'a corporate lawyer',arch:'hard',h:['travelling','vinyl records','cooking'],l:['curiosity about her or his actual life','honesty'],o:['generic compliments about looks','bragging'],st:'notlooking',b:'Sceptical and sharp. Not looking to date right now after a gruelling year, but will talk if you are interesting.'},
 m12:{n:'Leo',a:24,j:'a bike courier and part-time musician',arch:'dry',h:['cycling','vinyl records','karaoke'],l:['dry humour','being asked real questions'],o:['bragging','being interrupted'],st:'single',b:'Delivers by day, plays small gigs at night. Understated, funny, and remembers the details of what you say.'},
 m13:{n:'Noah',a:29,j:'a software engineer',arch:'intellectual',h:['board games','hiking','comic books'],l:['curiosity about her or his actual life','dry humour'],o:['people who only talk about themselves','pushiness after a no'],st:'taken',b:'Builds apps for a logistics company and loves tinkering. In a relationship, happy to chat about almost anything.'},
 m14:{n:'Tariq',a:29,j:'a physiotherapist',arch:'warm',h:['football','running','cooking'],l:['people who listen','honesty'],o:['bragging','pushiness after a no'],st:'single',b:'Treats athletes all day and plays five-a-side at night. Naturally friendly, does not mean more by it unless he says so.'},
 m15:{n:'Sam',a:36,j:'a chef',arch:'dry',h:['cooking','football','travelling'],l:['dry humour','honesty'],o:['phones out mid-conversation','being interrupted'],st:'single',b:'Runs a busy kitchen and has an easy, unhurried way of talking. Generous, a little guarded about his past.'}
};
var ByID={};LF.concat(LM).forEach(function(l){ByID[l.id]=l});
window.ReachCast={F:LF,M:LM,ids:Object.keys(ByID),ident:function(id){return ID[id]||null},

 get:function(id,over){var l=copy(ByID[id]);if(over)for(var k in over)l[k]=over[k];return l},
 /* n distinct people of one sex ('f'|'m') */
 deal:function(sex,n){return shuf(sex==='f'?LF:LM).slice(0,n).map(copy)},
 /* background person: a cast face and body in a fresh outfit and colours */
 crowd:function(woman){var b=copy(pk(woman?LF:LM));delete b.id;
  var tops=woman?['tee','long','polo','blouse','tank','crop','gownA']:['tee','long','polo','dress','suit'];
  var bots=woman?['jeans','trousers','pencil','aline','shorts']:['jeans','trousers','shorts'];
  b.top=pk(tops);b.bottom=(b.top==='gownA'?'jeans':pk(bots));b.sh=pk(TC);b.pn=pk(BC);return b}};
})();
