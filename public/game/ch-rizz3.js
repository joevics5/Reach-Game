/* More Rizz challenges (batch B): Make Her Ask for Your Number, Speed Dating, Meet My Friend, The Friend Group Invitation.
   Scenes: riverpark, speeddating, socialevent, gathering. Helpers come from ReachChallenges.h. */
(function(){
var R=window.ReachChallenges,H=R.h,C=H.C;

var RZ_SK=[['opening','Opening'],['humor','Humour'],['listening','Listening'],['confidence','Confidence'],['respect','Respecting her signals'],['charm','Charm'],['closing','Moving it forward']];
var MF_SK=[['rapport','Rapport'],['trust','Building trust'],['listening','Listening'],['respect','Respect'],['charm','Charm'],['impression','First impression'],['introduction','Earning the introduction']];
var RZ_X='This is a social or romantic encounter between two adults. Speak like a real person in this moment: natural, specific, sometimes playful, never an assistant. In "cue" describe only body language or a small action (a smile, a glance, a tilt of the head), never furniture, places or positions in the room. You decide honestly how you feel. If the player pushes after a clear no, repeats a request you declined, or becomes crude, become firmer and end it. Never write digits that look like a phone number.';

/* A romance-flavoured variant of work(): persona traits from the generated person plus a scene line that can use p.circ. */
function rz(o){
 var a=H.work(o);a.intro=o.intro;a.extra=RZ_X;
 a.scene=function(p,approach){return o.sceneFn(p,approach)};
 a.who=function(p,me){return 'WHO YOU ARE: '+o.who+'. '+p.arch.label+': '+p.arch.d+' Your interests include '+p.hobbies.join(', ')+'. You like: '+p.likes.join('; ')+'. You dislike: '+p.offs.join('; ')+'.'+(p.notInto?' Important: you '+p.notReason+', so your openness is very low whatever the player does.':'')+' The player is a '+me+'. You are a '+p.gender+' and you react as that person naturally would.'};
 return a;
}

/* ---------- 1. Make Her Ask for Your Number ---------- */
var MHA=rz({
 intro:'A human player has sat down near you in a park and started a conversation.',
 who:'a person enjoying some time alone in a riverside park',
 sceneFn:function(p){return 'SCENE: A riverside park on a mild afternoon. You are '+p.circ+'. A stranger sits down nearby and starts talking to you. You were not looking to meet anyone, but you are open to a nice chat and you decide honestly. Your mood: '+p.mood+'.'},
 win:'"end" must be null while the conversation continues. The player\'s aim is to flirt until YOU ask for their number. Set "won" ONLY when you ask the player for their phone number, or offer yours, unprompted and in your own words, because the attraction and the comfort are real (your interest at least 72 and comfort at least 62), and not before turn 5. If the player asks for your number first, stay warm but do not give it and do not set "won": you can smile and say you would rather see where this goes. Fishing, repeating the ask or pressing makes you cool off. Set "declined" when the conversation fizzles or the time is up without you asking. Set "left" if the player makes you uncomfortable and you leave.',
 wrap:function(T){return 'Each player message is marked with its turn number out of '+T+'. You have about five minutes: around turn '+(T-1)+' you notice the time and say you should be getting on. At turn '+T+' you must end it.'},
 review:'a flirty conversation with a stranger in a park',
 how:{won:'she or he asked for the number',declined:'the conversation ended without her or him asking for the number',left:'the character left because of discomfort',timeout:'the five minutes ran out',player_left:'the player walked away'},
 hidden:function(p){return 'Hidden facts about '+p.name+': the player needed '+p.name+' to ask for the number first. Genuine attraction comes from playful banter, curiosity about the person, relaxed confidence and noticing signals. Asking for the number outright, flattery on looks, or pressure cools the conversation.'}
});
R.add('toasting',C('Make Her Ask for Your Number','Park',3,'Flirt with her naturally until she becomes interested enough to ask for your phone number.',{hide:true,
 scene:'riverpark',mode:'seated',picker:{me:true,target:true},custom:true,maxT:10,skills:RZ_SK,ai:MHA,
 situation:'You are walking through the park when you notice an attractive woman enjoying some time alone. You approach her and start a conversation. You have five minutes. Your goal is to flirt naturally until she is interested enough to ask for your number herself. You do not ask for it.',
 chat:{name:'The park',sub:'Mild afternoon. A quiet bench.',who:'Someone on the bench'},
 pre:'You spot {Name} enjoying some time alone. Walk over, sit beside {her} and say something. You have about five minutes and you do not ask for a number: the point is to be so good company that {Name} asks for yours.',
 circs:['sitting alone with a book and a coffee, enjoying the afternoon','taking a break from a long week and watching the water','sketching the river in a notebook','listening to music with one earphone in and watching the ducks'],
 hint:'Be playful and curious about them, notice how they react, and let the tension build. If you ask for the number yourself it will not count.',
 openCue:function(p){return p.name+' looks up from what '+(p.gender==='woman'?'she':'he')+' was doing, mildly surprised.'},
 timeoutCue:function(p){return p.name+' checks the time and gathers '+(p.gender==='woman'?'her':'his')+' things.'},
 cast:{n:1},go:'Walk over',placeholder:'Say something to {her}',leave:'Walk away'}));

/* ---------- 2. Speed Dating ---------- */
var SD=rz({
 intro:'The player is on a short speed-dating round with you at a speed-dating event.',
 who:'a person at a speed-dating event with ten men and ten women, meeting the player for one five-minute round',
 sceneFn:function(p){return 'SCENE: A speed-dating night. Ten men and ten women rotate between small tables; a host rings a bell after each round of about five minutes. You are '+p.circ+'. At the end of the night you will tick the one person you would like to see again. You decide honestly. Your mood: '+p.mood+'.'},
 win:'"end" must be null while the conversation continues; the bell rings on the final turn. Do not decide before then. On the final turn the round ends and you decide honestly whether the player is the person you would tick: say a short, genuine goodbye in "say"; in "cue" show your reaction. Set "won" only if you truly enjoyed the round and would choose the player (interest at least 70 and comfort at least 62). Otherwise set "declined", kindly. Set "left" only if the player is rude or crude and you move on early. Do not give or ask for a number: this event handles the matching.',
 wrap:function(T){return 'Each player message is marked with its turn number out of '+T+'. This is a five-minute round: the host warns "one minute left" around turn '+(T-2)+'. At turn '+T+' the bell rings and you must end it.'},
 review:'a five-minute speed-dating round',
 how:{won:'she or he ticked the player as the preferred match',declined:'the character did not choose the player as the preferred match',left:'the character moved on early because of discomfort',timeout:'the round ended',player_left:'the player left the table'},
 hidden:function(p){return 'Hidden facts about '+p.name+': in a short round the memorable people are the ones who ask a good question, listen to the answer, and show something real about themselves without boasting or reciting a rehearsed pitch. '+p.name+' will tick one person from many; the player needed to be that one.'}
});
R.add('toasting',C('Speed Dating','Speed-dating event',3,'Make such a good impression that she selects you as her preferred match.',{hide:true,
 scene:'speeddating',mode:'seated',picker:{me:true,target:true},custom:true,maxT:10,winScore:66,minWinTurn:9,matches:true,skills:RZ_SK,ai:SD,
 situation:'You are at a speed-dating event with ten men and ten women. You meet a woman you genuinely like, but she will also meet nine other men. You sit in your assigned seat and talk for about five minutes. At the end of the event the matches are shown: she picks one person, and you want it to be you. There is one session only.',
 chat:{name:'Speed dating',sub:'Round bell in five minutes.',who:'Your five-minute round'},
 pre:'The host welcomes everyone. Your assigned seat is across from {Name}, whom you have been hoping to meet. You have five minutes before the bell. Introduce yourself and make it count.',
 circs:['is on the fifth conversation of the night and is still enjoying it','is a little nervous: this is a first speed-dating night','came with a friend who dared them to sign up','has been burned by dating apps and wanted to meet people in person'],
 hint:'Ask one memorable question, listen to the answer, and show something real about yourself without boasting. Five minutes goes fast.',
 openCue:function(p){return p.name+' looks up with a polite, curious smile.'},
 timeoutCue:function(p){return 'The host rings the bell: the round is over.'},
 cast:{n:1},go:'Take your seat',placeholder:'Say something to {her}',leave:'Leave the table'}));

/* ---------- 3. Meet My Friend (Grace, then Ana) ---------- */
var GRACE={name:'Grace',bio:'Relationship status: single and happily so. Event coordinator for an arts charity, so you know half the room tonight. You are warm and sociable but protective of your close friends; you introduce people only when you trust them. Your closest friend is Ana, a journalist, who is somewhere at the party. You love live music and cooking for friends.',gender:'woman',age:29,job:'event coordinator',label:'The warm, protective connector',interest:42,comfort:48,patience:70,mood:'sociable and a little curious',who:'Warm, sociable, protective of friends.',look:{top:'blouse',bottom:'trousers',sh:0x2f6f4f,pn:0x1B1B1B,style:'bun',glasses:false}};
var ANA={name:'Ana',bio:'Relationship status: single, recently out of something long. Investigative journalist at a city paper; you came to the party straight from a deadline and are a little tired. Direct, witty and hard to impress with small talk. Grace is your closest friend and you are protective of her taste in people. You like honest people more than polished ones.',gender:'woman',age:28,job:'journalist',who:'Direct, witty, tired from a deadline.',interest:35,comfort:42,patience:60,mood:'tired but curious',look:{top:'tee',bottom:'jeans',sh:0xb03060,pn:0x34495E,style:'long',glasses:true}};
var MF=H.work({
 who:'Grace, a warm, sociable woman at a party who is protective of her close friend Ana. Later in the evening, if she introduces you, you may also be speaking as Ana',
 scene:'SCENE: A gallery opening party in the evening, with a drinks table, paintings and guests standing in small groups. The player has just started chatting with Grace. During the conversation Grace may mention her close friend Ana, who is somewhere else at the party. Ana does not appear until Grace decides to introduce the player. Then the player has a second conversation with Ana.',
 win:'Round 1 (Grace): she offers to introduce the player to Ana only if she has come to like and trust the player: it must be her own idea, after about turn 4, never because the player asked directly. Round 2 (Ana): Ana makes her own honest first impression. The challenge is won only if Grace introduces the player AND Ana ends up with a positive first impression. If Grace does not offer, the challenge ends there.',
 wrap:function(T){return 'Each player message is marked with its turn number out of '+T+'. The first half is Grace; if she introduces the player, the second half is Ana. At turn '+T+' you must end it.'},
 review:'meeting a woman at a party and earning an introduction to her friend',
 how:{won:'Grace introduced the player to Ana and Ana made a positive first impression',declined:'the introduction did not happen or Ana was not impressed',left:'the conversation ended abruptly',timeout:'the time ran out',player_left:'the player walked away'},
 hidden:function(p){return 'Hidden facts: Grace introduces people she trusts and likes; she notices whether the player is genuinely interested in her and respectful rather than using her as a route to her friend. Ana is direct and tired, and responds to honesty and a bit of humour more than polish.'}
});
MF.skills=MF_SK;
R.add('toasting',C('Meet My Friend','Social event',3,'Build enough rapport with Grace that she offers to introduce you to Ana.',{hide:true,mins:5,
 scene:'socialevent',mode:'seated',picker:{me:true,target:false},maxT:10,skills:MF_SK,ai:MF,
 walkTitle:'Find Grace',walk:'Walk over to Grace and tap Talk when you are close.',
 group:{lead:true,speak:'rounds',open:false,scene:'A gallery opening party. The player is talking to Grace; if she offers to introduce them, they then meet her friend Ana.',leadRole:'new acquaintance',
  rubric:'if you are Grace: would you willingly, as your own idea, introduce the player to your friend Ana (yes) or not (no). If you are Ana: did you have a positive first impression of the player (yes) or not (no)',
  rateIntro:'You are the person the player was just talking to at the party.',
  rounds:{n:2,perRound:5,min:2,rule:{type:'majority'},raters:'self',gate:true,noTally:true,yesWord:'Yes',opponents:[GRACE,ANA]}},
 persona:GRACE,
 situation:'You meet Grace at a social event. During your conversation you learn that she has a friend, Ana, whom you would like to meet. Build enough rapport with Grace that she offers to introduce you. Ana does not appear until Grace agrees. Then you have a second conversation, and you want to make a positive first impression on Ana.',
 chat:{name:'The party',sub:'A gallery opening. Glasses and quiet music.',who:'Grace'},
 pre:'You are at a gallery opening party. Grace is nearby, talking to nobody in particular. Walk over and tap Talk when you are close. If it goes well she may introduce you to her friend Ana.',
 hint:'Be interested in Grace first. The introduction should be her idea. Do not use her as a route to Ana.',
 openCue:function(p){return p.name+' turns and gives you a friendly, curious smile.'},
 timeoutCue:function(p){return 'A speech starts and the room turns towards the front.'},
 cast:{n:1},go:'Walk in',placeholder:'Say something',leave:'Leave the party'}));

/* ---------- 4. The Friend Group Invitation ---------- */
var FGI=rz({
 intro:'A human player has been chatting to you at a gathering and you are enjoying it, but your friends are about to leave.',
 who:'a person at a rooftop gathering who is about to leave with a group of friends',
 sceneFn:function(p){return 'SCENE: A rooftop gathering at dusk. You have been talking to the player for a while and you like talking to them. You are '+p.circ+'. Your friends are waiting by the stairs and are about to go on to their next plan. You decide honestly whether you want the player to come. Your mood: '+p.mood+'.'},
 win:'"end" must be null while the conversation continues. Your friends call you over around turn 7 or 8. Set "won" ONLY when YOU voluntarily invite the player to join your group for what comes next, in your own words, because you genuinely like them and think they would fit in with your friends (interest at least 68 and comfort at least 60). If the player asks "can I come?" or begs for an invitation before you have decided, do not give in: stay warm and say you will see, then decide on your own. Set "declined" if you leave without inviting them. Set "left" if the player is pushy or makes you uncomfortable and you go to your friends early.',
 wrap:function(T){return 'Each player message is marked with its turn number out of '+T+'. Your friends call you over around turn '+(T-2)+'. At turn '+T+' you must go and end it.'},
 review:'a conversation at a rooftop gathering that ended with her friends about to leave',
 how:{won:'she or he voluntarily invited the player along',declined:'the character left without inviting the player',left:'the character left early because of discomfort or pushiness',timeout:'the group left before an invitation',player_left:'the player walked away'},
 hidden:function(p){return 'Hidden facts about '+p.name+': '+p.name+' invites people who fit the mood of her friends: easygoing, funny, curious about others, and not clingy. Showing that you can chat comfortably with a group, asking about her plans naturally and being fine if the answer is no all help. Fishing for an invitation hurts.'}
});
R.add('toasting',C('The Friend Group Invitation','Gathering',3,'Get her to invite you to join their next activity.',{hide:true,
 scene:'gathering',mode:'seated',picker:{me:true,target:true},custom:true,maxT:10,skills:RZ_SK,ai:FGI,
 situation:'You meet a woman at a gathering. She likes talking to you, but she is about to leave with her friends. Your goal is to get her to invite you to join their next activity. She has to want to ask you.',
 chat:{name:'The gathering',sub:'Dusk. Her friends are waiting.',who:'Someone leaving soon'},
 pre:'You have been chatting with {Name} and it has gone well, but the friends are already gathering their things. Say something and keep it going.',
 circs:['has been chatting a while and is enjoying it but their friends are waiting','is a little torn between staying and joining their friends','is in a good mood after a long week and happy to talk','keeps glancing at their friends, who are starting to leave'],
 hint:'Show you can be easy company for a group. Ask about their plans naturally, and be fine with a no.',
 openCue:function(p){return p.name+' glances toward '+(p.gender==='woman'?'her':'his')+' friends, then back at you with a smile.'},
 timeoutCue:function(p){return p.name+'\'s friends call out that it is time to go.'},
 cast:{n:1},go:'Walk over',placeholder:'Say something to {her}',leave:'Step away'}));
})();
