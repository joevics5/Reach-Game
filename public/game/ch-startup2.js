/* More Startup challenges: The Street Pitch, The Influencer Pitch, The Co-founder, The Business Networking Event. Scenes: citystreet, influencerhub, coworking, networkhall. */
(function(){
var R=window.ReachChallenges,H=R.h,C=H.C,biz=H.biz,work=H.work,BIZ_SK=H.BIZ_SK,CI=H.CI;
var CASES_NET={"A freelance graphic design studio": {"show": "You run a freelance graphic design studio and want clients and partners.", "ai": "THE PLAYER'S BUSINESS: a small freelance graphic design studio (logos, packaging, websites) that wants new clients and referral partners. Link your own work to it only if there is a natural fit."}, "An organic skincare brand": {"show": "You run an organic skincare brand and want stockists and investors.", "ai": "THE PLAYER'S BUSINESS: a small organic skincare brand selling online that wants retail stockists, marketing help and maybe investors. Link your own work to it only if there is a natural fit."}, "A tutoring app for students": {"show": "You are building a tutoring app and want advisers and early customers.", "ai": "THE PLAYER'S BUSINESS: an early-stage app that matches students with tutors, looking for advisers, schools as customers and seed funding. Link your own work to it only if there is a natural fit."}, "A local catering company": {"show": "You run a catering company and want corporate clients.", "ai": "THE PLAYER'S BUSINESS: a local catering company that wants corporate clients and event planners as customers. Link your own work to it only if there is a natural fit."}, "A solar-panel installation startup": {"show": "You run a solar installation startup and want partners and funding.", "ai": "THE PLAYER'S BUSINESS: a solar-panel installation startup that wants property developers as partners and funding to hire crews. Link your own work to it only if there is a natural fit."}, "A mobile car-wash service": {"show": "You run a mobile car-wash service and want office and fleet clients.", "ai": "THE PLAYER'S BUSINESS: a mobile car-wash service that wants office-park and fleet clients. Link your own work to it only if there is a natural fit."}};
var HOW={won:'the player won the decision',declined:'the player did not win the decision',left:'the other side ended the meeting',timeout:'the meeting ran out of time',player_left:'the player walked away'};
function T(n){return function(T0){return 'Each player message is marked with its turn number out of '+T0+'. '+n+' At turn '+T0+' you must end it.'}}

/* 1. The Street Pitch */
R.add('startup',C('The Street Pitch','City street',3,'Approach an influential person to pitch your idea (on the street).',{hide:true,scene:'citystreet',mode:'seated',picker:{me:true,target:false},maxT:8,skills:BIZ_SK,
 ai:biz({
  who:'Naledi Khumalo, a famous business leader walking between meetings on a city street',
  scene:'SCENE: A busy city street, late morning. You are walking to a car in about three minutes and are on your phone. You are recognised everywhere and get pitched constantly, so you are polite but guarded. A stranger stops you to pitch an idea.',
  feel:'interest is how interested you are in the idea and the person (0-100). comfort is how much you trust them. patience is how many minutes you can spare before your car arrives.',
  win:'Set "won" only if you ask to hear more: you take their card or contact details, or agree to a proper meeting, because the idea was clear in a sentence or two and the player was credible. Never in the first 3 exchanges. Set "declined" if you politely say you cannot help. Set "left" only if the player is pushy or blocks your way and you walk off.',
  wrap:T('You have about three minutes before your car arrives, roughly eight exchanges.'),
  review:'a street pitch to a famous business leader',how:HOW,
  hidden:function(p){return 'Hidden facts about '+p.name+': she starts every pitch with the question "what is it in one sentence and why you?". She respects short, concrete pitches, evidence the player has already started, and a clear ask. She is put off by long preambles, flattery about her fame and vague "partnership" language. The player needed her to ask to hear more.'}}),
 persona:{name:'Ms Naledi Khumalo',gender:'woman',age:52,job:'founder of a payments group and an investor',label:'The famous, guarded business leader',interest:25,comfort:35,patience:45,mood:'purposeful and a little rushed',
  bio:'Founder and chair of a pan-African payments company valued at $3 billion, net worth about $1.8 billion, and an angel investor in around 25 start-ups. You started with one point-of-sale terminal. You are pitched on the street weekly. You want one clear sentence, proof the person has already acted, and a specific ask.',
  look:{top:'suit',bottom:'pencil',sh:0x7a2a4a,pn:0x1B1B1B,style:'afro',glasses:false}},
 situation:'You recognise a well-known business leader on a city street, walking between meetings. You have a few minutes at most. Walk up, introduce yourself and pitch your idea.',
 chat:{name:'City street',sub:'Late morning. Traffic and passers-by.',who:'Business leader'},
 pre:'You spot her on the pavement across the road, phone in hand. Cross over and tap Talk when you are close. You will not get long.',
 walkTitle:'Cross the street',walk:'Cross the road and tap Talk when you are next to her.',
 hint:'One sentence on what it is, one on why you, then a specific ask. Do not flatter her.',
 openCue:function(p){return p.name.replace('Ms ','Ms ')+' looks up from her phone, polite and watchful.'},
 timeoutCue:function(p){return 'A car pulls up at the kerb and her driver opens the door.'},
 cast:{n:1},go:'Cross the street',placeholder:'Pitch her in a few words',leave:'Step aside'}));

/* 2. The Influencer Pitch */
R.add('startup',C('The Influencer Pitch','Creator studio',2,'Approach an influential person and convince them to support or promote your business idea.',{hide:true,scene:'influencerhub',mode:'seated',picker:{me:true,target:false},maxT:10,skills:BIZ_SK,
 ai:biz({
  who:'Amara Quinn, a popular content creator and small-business advocate',
  scene:'SCENE: A creator studio on launch day for a new product line, mid-afternoon. You are between filming slots, checking comments on your phone. You promote only things you believe in, because your audience trusts you. A founder has come to ask you to support or promote their business idea.',
  feel:'interest is how much you believe in the idea and want to back it (0-100). comfort is how much you trust the founder. patience is how much time you can give before your next slot.',
  win:'Set "won" only if you agree to support or promote it, with a concrete next step (try the product, feature it, a trial post or a call with your team), because it fits your audience, the founder was honest and the offer is fair. Never agree in the first 4 exchanges. Set "declined" if you politely pass. Set "left" only if the player is pushy or insulting and you end the meeting.',
  wrap:T('Roughly ten exchanges before your next filming slot.'),
  review:'a pitch to a content creator',how:HOW,
  hidden:function(p){return 'Hidden facts about '+p.name+': Amara has 3.4 million followers and turns down most paid requests. She wants a product she can actually try, real numbers (customers, reviews), and a fair deal rather than a free post. She dislikes being told what she will get "exposure" for and respects founders who ask what her audience needs. The player needed her to agree to promote or support it.'}}),
 persona:{name:'Amara Quinn',gender:'woman',age:29,job:'creator and small-business advocate',label:'The trusted creator',interest:35,comfort:40,patience:55,mood:'friendly but protective of her audience',
  bio:'Content creator with 3.4 million followers and a weekly series that features small businesses; she runs a small production company with six staff and earns mostly from brand partnerships. She turned down 40 offers this year. You back products you have tried, with honest numbers and fair terms.',
  look:{top:'blouse',bottom:'jeans',sh:0xe86a9a,pn:0x2a3a5a,style:'ponytail',glasses:false}},
 situation:'You are at a launch-day creator studio, face to face with an influencer your customers trust. Convince them to support or promote your business idea.',
 chat:{name:'The Studio',sub:'Launch day. Ring lights and product boxes.',who:'Influencer'},
 pre:'You are shown into the studio. She is on her phone beside the ring light. Walk over and tap Talk when you are close.',
 walkTitle:'Take the seat',walk:'Walk to the armchair across from her and tap Talk.',
 hint:'Ask what her audience needs, show real customers, and offer something fair, not just exposure.',
 openCue:function(p){return p.name+' puts her phone down and smiles, curious.'},
 timeoutCue:function(p){return 'A producer pokes their head in: her next filming slot is ready.'},
 cast:{n:1},go:'Enter the studio',placeholder:'Pitch her your idea',leave:'Leave the studio'}));

/* 3. The Co-founder */
R.add('startup',C('The Co-founder','Co-working cafe',3,'Convince a potential co-founder to join your startup.',{hide:true,scene:'coworking',mode:'seated',picker:{me:true,target:false},maxT:12,skills:BIZ_SK,
 ai:biz({
  who:'Idris Okonkwo, a senior engineer and former start-up CTO who is considering an offer to join your start-up as co-founder',
  scene:'SCENE: A co-working cafe, mid-morning. You agreed to meet a founder for a coffee about joining their start-up as technical co-founder. You have eight months of savings and a stable job offer in your pocket. You are interested but careful: a co-founder is like a marriage.',
  feel:'interest is how much you want to join (0-100). comfort is how much you trust the founder. patience is how long you will keep discussing before you need to leave for another call.',
  win:'Set "won" only if you say you are in, or you commit to a concrete next step (start part-time, a trial month, sign a founder agreement), because the founder gave a clear market and plan, was honest about risk and equity, and you trust them. Never agree in the first 5 exchanges. Set "declined" if you politely say you will take the stable offer. Set "left" only if the player lies or is pushy and you end the coffee.',
  wrap:T('Roughly twelve exchanges before your next call.'),
  review:'a conversation convincing a potential co-founder',how:HOW,
  hidden:function(p){return 'Hidden facts about '+p.name+': Idris wants clarity on equity (a fair split with vesting), the size of the market, what the player has already built or sold, and how many months of runway they have. He distrusts big visions without a plan and warms to honesty about weaknesses. The player needed him to commit or agree a concrete next step.'}}),
 persona:{name:'Idris Okonkwo',gender:'man',age:34,job:'senior engineer and former start-up CTO',label:'The careful, experienced engineer',interest:40,comfort:40,patience:65,mood:'open but weighing it carefully',
  bio:'Nine years at a payments company, the last three as CTO of a start-up that was acquired; you led 14 engineers. You have eight months of savings and a salaried offer from a large firm. You want equity clarity, a real market, and a founder you trust, not a visionary without a plan.',
  look:{top:'tee',bottom:'jeans',sh:0x3a5a6a,pn:0x2a2a32,style:'short',glasses:true,beard:true}},
 situation:'You have arranged a coffee with a talented engineer you want as your co-founder. He has a stable alternative. Convince him to join your start-up.',
 chat:{name:'Co-working cafe',sub:'Mid-morning. Laptops and coffee.',who:'Potential co-founder'},
 pre:'He is already at a table by the whiteboard wall with a laptop. Walk over and tap Talk to sit down.',
 walkTitle:'Take the seat',walk:'Walk to the table and tap Talk to sit opposite him.',
 hint:'Be honest about risk, explain the market and the equity, and ask what he needs to say yes.',
 openCue:function(p){return p.name+' closes his laptop and looks up.'},
 timeoutCue:function(p){return p.name+' checks the time: his next call is starting.'},
 cast:{n:1},go:'Go to the table',placeholder:'Make your case to Idris',leave:'End the coffee'}));

/* 4. The Business Networking Event */
var NET_SK=[['approach','Approach'],['curiosity','Curiosity'],['value','Offering value'],['listening','Listening'],['concise','Concise intro'],['followup','The follow-up ask'],['composure','Composure']];
var NET={
 intro:'The player is a guest at a business networking event, introducing themselves to you.',
 scene:function(p,approach){return 'SCENE: A business networking mixer in a hotel conference hall, early evening. You are '+p.circ+'. '+approach+' You are here to find useful contacts and you meet many people, so you only offer a real follow-up (contact details, an intro, a coffee) to someone you would genuinely want to know.'},
 style:'Talk like a busy professional at a mixer',
 who:function(p,me){return 'WHO YOU ARE: '+p.job+'. '+p.arch.d+' Stay in this role. The player is a '+me+'. You judge this connection on your own, independently of how anyone else at the event would.'},
 win:'Set "won" only when ALL of this has happened: the player asked what you do and listened, they linked it to their own business in a way that makes sense to you, and you willingly exchange contact details (you say you will share your card, email or handle, or accept theirs; never write digits that look like a phone number). Never in the first 3 exchanges. Set "declined" if the chat ends politely without a real follow-up. Set "left" only if the player is pushy, self-centred or hands out their card like a flyer, and you excuse yourself.',
 wrap:T('Each conversation is short, about eight exchanges.'),
 feel:'interest is how much you want to know this person professionally (0-100). comfort is how relaxed you are. patience is how long before you want to circulate.',
 review:'a conversation at a business networking event',how:HOW,
 hidden:function(p){return 'Hidden facts about '+p.name+': a '+p.job+'. '+(p.bio||'')+' The player needed a genuine follow-up.'},
 extra:'This is a business networking conversation. Speak like this professional would at a mixer: friendly, plain, no flirting. Never give a follow-up for politeness alone.'};
R.add('startup',C('Network at a Business Event','Networking event',3,'Meet at least three people at the event: find out what each one does, show how it links to your business, and exchange contact details with all three.',{scene:'networkhall',mode:'approach',picker:{me:true,target:false},mixed:true,cases:CASES_NET,inputs:[CI('Your business','Pick the business you will talk about, or write your own. It is what you link to what each person does.',CASES_NET)],caseLead:'Your business:',cast:{n:8},maxT:8,mins:3,multi:{need:3,total:3,label:'Connections'},skills:NET_SK,ai:NET,
 situation:'You are at an evening business mixer with eight professionals, men and women, each standing near a high table. Talk to them one at a time. A connection counts when you have learned what the person does, linked it to your business and exchanged contact details. You need three.',
 chat:{name:'Networking event',sub:'Early evening. Name badges and canapes.',who:'Fellow guest'},
 pre:'Look around the hall. Eight professionals are circulating. Choose who to meet, walk over, then tap Talk. After each chat you can pick someone else.',
 circs:['looking over the programme','refilling a drink','checking messages between talks','waiting for a colleague','nibbling a canape'],
 hint:'Ask what they are working on, offer something useful, and only suggest a follow-up once there is real rapport.',
 cast:{n:8},go:'Enter the hall',placeholder:'Introduce yourself',leave:'Excuse yourself'}));
})();
