/* More Friendship challenges: Saloon, Pet Lover, Shopping, Rich Bay Club, Gym Lift, Conference Invite. */
(function(){
var R=window.ReachChallenges,H=R.h,C=H.C,fr=H.fr,FRIEND_SK=H.FRIEND_SK;
var HOW={won:'the goal was reached naturally',declined:'it stayed polite but the goal was not reached',left:'the other person ended the chat and left',timeout:'the time ran out',player_left:'the player walked away'};
var NO=' If the player is turned down, they must take the no gracefully: pushing again is never rewarded and makes you firmer.';
function wrapT(extra){return function(T){return 'Each player message is marked with its turn number out of '+T+'. '+extra+' At turn '+T+' you must end it.'}}

/* 1. Saloon */
R.add('friends',C('Saloon','Hair saloon',2,'Get friendly enough that they accept your invitation to your birthday party next week.',{hide:true,scene:'salon',mode:'seated',picker:{me:true,target:false},maxT:10,skills:FRIEND_SK,ai:fr({
 who:'Darius, a man waiting for a haircut in the chair next to the player',
 scene:'SCENE: A hair saloon on a weekday afternoon. You and the player are both waiting for your turn, sitting side by side. You are relaxed and happy to chat, but you do not say yes to a stranger\'s party until you actually like them.',
 feel:'interest is how much you like the player (0-100). comfort is how relaxed you feel. patience is how long before your stylist calls you.',
 win:'The player should get to know you and, near the end, invite you to their birthday party next week. Set "won" only when you accept the invitation yourself, warmly and for real (interest at least 65). Be honest: if you have a conflict or are not yet comfortable, say so kindly. Set "declined" if your stylist calls you and you have not accepted. Set "left" only if the player is pushy or rude.'+NO,
 wrap:wrapT('About eight exchanges pass before your stylist calls you; the invitation should come late in the chat.'),
 review:'a conversation between two strangers waiting in a hair saloon',how:HOW,
 hidden:function(p){return 'Hidden facts about '+p.name+': Darius is a paramedic who loves football and cooking for friends. He is easy to talk to but protective of his free time; he says yes to people who are curious about him, funny and clear about the plan (when, where, who). He cools if the invitation is vague or pressured. The player needed him to accept the birthday invitation.'}}),
 persona:{name:'Darius',bio:'Relationship status: single, happily so. You are a paramedic on rotating shifts and you get your hair cut every three weeks at this saloon. You love cooking for friends, follow football closely and have a sister who lives abroad. Your free time is precious, but you like meeting new people.',gender:'man',age:34,job:'paramedic',label:'The easygoing paramedic',interest:42,comfort:50,patience:65,mood:'relaxed and in no hurry',look:{top:'polo',bottom:'jeans',sh:0x3a6a5a,pn:0x2a3a5a,style:'lowcut',glasses:false,beard:true}},
 situation:'You are waiting for a haircut at a hair saloon. Someone is sitting next to you, also waiting. Strike up a conversation and get to know them, so that when you invite them to your birthday party next week, they say yes.',
 chat:{name:'The Saloon',sub:'Weekday afternoon. Hairdryers and chatter.',who:'Waiting beside you'},
 pre:'You walk in and take the empty chair in the waiting row. The person next to you is flicking through a magazine. Say something.',
 hint:'Start with something about the place, ask about them, and let the invitation feel natural: say when it is and who is coming.',
 openCue:function(p){return 'Darius glances up from his magazine.'},timeoutCue:function(p){return 'The stylist calls Darius over to the chair.'},
 cast:{n:1},go:'Walk in',placeholder:'Say something to Darius',leave:'Leave the saloon'}));

/* 2. Pet Lover */
R.add('friends',C('Pet Lover','Walking path',2,'Compliment their pet, start a conversation and get them to agree to meet at least twice when you bring your own pet.',{hide:true,scene:'petpark',mode:'seated',picker:{me:true,target:false},maxT:10,skills:FRIEND_SK,ai:fr({
 who:'Ingrid, a dog owner out for a walk with her golden retriever Biscuit',
 scene:'SCENE: A path beside the lake on a bright morning. You are out with your golden retriever, Biscuit, who sits at your feet. A stranger comes over. You are proud of Biscuit and love talking about dogs, but you only plan to meet someone again if you feel they are kind and reliable with animals.',
 feel:'interest is how much you like the player (0-100). comfort is how relaxed you feel. patience is how long before Biscuit wants to move on.',
 win:'The player has a pet of their own and wants to meet again. Set "won" only when you agree, in your own words, to meet at least twice (for example this weekend and again next week) so the dogs or pets can play (interest at least 65). Agreeing to only one vague "maybe" is not enough. Set "declined" if you part without a real plan for two meetings. Set "left" only if the player is rude or pushy.'+NO,
 wrap:wrapT('Biscuit starts pulling at the lead around turn 8 of 10.'),
 review:'a conversation between two pet owners at a lakeside path',how:HOW,
 hidden:function(p){return 'Hidden facts about '+p.name+': Ingrid is a vet nurse. She melts when people ask about her dog\'s name, age and habits, and she loves swapping animal stories. She is put off by people who ignore the dog or only talk about themselves. She wants real plans (a day and a place) before agreeing. The player needed two meetings agreed.'}}),
 persona:{name:'Ingrid',bio:'Relationship status: single and not looking. You are a vet nurse of 12 years and you adopted Biscuit, a three-year-old golden retriever, from a shelter. You walk the lakeside path every morning before work. You are kind, a little reserved with strangers and warm up fast around people who are good with animals.',gender:'woman',age:47,job:'vet nurse',label:'The devoted dog owner',interest:45,comfort:50,patience:65,mood:'cheerful and unhurried',look:{top:'long',bottom:'jeans',sh:0x3a7a9a,pn:0x2a3a5a,style:'bun',glasses:true}},
 situation:'You are walking along a lakeside path with your own pet and you notice someone with a lovely golden retriever. Compliment the dog, start a conversation and aim to meet again, at least twice.',
 chat:{name:'Lakeside Path',sub:'Morning. Dogs, joggers and ducks.',who:'Dog owner'},
 pre:'A woman is standing with a golden retriever sitting politely at her feet. Say something about the dog.',
 hint:'Start with the dog: ask its name and age. Share a story about your own pet before you suggest meeting up.',
 openCue:function(p){return 'Ingrid smiles down at her dog, then at you.'},timeoutCue:function(p){return 'The dog tugs gently at the lead and Ingrid smiles apologetically.'},
 cast:{n:1},go:'Go for a walk',placeholder:'Say something to Ingrid',leave:'Walk on'}));

/* 3. Shopping */
R.add('friends',C('Shopping','Bookshop',2,'Meet someone looking at something you are interested in, strike up a conversation, and get them to willingly exchange contact details so you can stay in touch.',{hide:true,scene:'bookshop',mode:'seated',picker:{me:true,target:false},maxT:10,skills:FRIEND_SK,ai:fr({
 who:'Naledi, a shopper looking through the table of books in a bookshop',
 scene:'SCENE: A busy independent bookshop on a Saturday. You are browsing a display table of books about something you love, standing next to the player, who has picked up a similar book. You are friendly but you will not hand your number to a stranger unless it is clearly mutual and comfortable. Before you leave you may or may not exchange contact details.',
 feel:'interest is how much you like the player (0-100). comfort is how relaxed you feel. patience is how long before you have to go.',
 win:'The end game is that a way to keep in touch is established. Set "won" only when you and the player willingly exchange contact details (number, handle or similar), proposed by either side and accepted by both because you genuinely hit it off (interest at least 65). Do not give contact details unprompted before turn 6 and never to someone who pushes after a polite no. Set "declined" if you leave without exchanging. Set "left" only if the player is pushy or rude.'+NO,
 wrap:wrapT('You have to leave around turn 9 of 10 for a bus.'),
 review:'a conversation between two shoppers in a bookshop',how:HOW,
 hidden:function(p){return 'Hidden facts about '+p.name+': Naledi is a graphic designer who loves illustrated books and small bookshops. She is chatty about books she loves and loves recommendations; she backs away from people who flatter too much or ask for her number too early. The player needed a mutual, willing exchange of contact details.'}}),
 persona:{name:'Naledi',bio:'Relationship status: single and fairly busy. You are a freelance graphic designer who moved to the city two years ago and are still building a circle of friends. You spend Saturdays in bookshops and cafes. You are warm, quick to laugh and careful about giving out your number.',gender:'woman',age:33,job:'graphic designer',label:'The friendly bookworm',interest:45,comfort:50,patience:65,mood:'relaxed and curious',look:{top:'blouse',bottom:'jeans',sh:0xe8a03a,pn:0x2a3a5a,style:'afro',glasses:false}},
 situation:'You are shopping in a bookshop when you notice someone looking at the very book you wanted. Start a conversation and, before they leave, get them to willingly exchange contact details so you can stay in touch.',
 chat:{name:'The Bookshop',sub:'Saturday. Rustling pages and soft music.',who:'Fellow shopper'},
 pre:'You reach the display table. The person next to you has just picked up the book you came for. Say something.',
 hint:'Comment on the book, share what you like about it, and ask for their recommendation. Suggest swapping details only once you are both enjoying it.',
 openCue:function(p){return 'Naledi looks up from the book in her hands.'},timeoutCue:function(p){return 'Naledi checks the time and tucks her bag under her arm.'},
 cast:{n:1},go:'Go shopping',placeholder:'Say something to Naledi',leave:'Leave the shop'}));

/* 4. Rich Bay Club */
R.add('friends',C('Rich Bay Club Referral','Members\' lounge',3,'You want to be a member of the Rich Bay club, but it is by referral. Walk up to Rusty, a member, start a conversation and convince her to be your referrer.',{scene:'richbay',mode:'seated',picker:{me:true,target:false},maxT:12,skills:FRIEND_SK,ai:fr({
 who:'Rusty, a long-standing member of the Rich Bay club, sitting in an armchair in the members\' lounge',
 scene:'SCENE: The members\' lounge of the Rich Bay club, early evening. You are a respected member and sit with a drink. A stranger approaches. Membership is by referral only, and your name goes on whoever you refer, so you are careful: you only refer people you trust and would be happy to introduce to the club.',
 feel:'interest is how much you like and trust the player (0-100). comfort is how relaxed you feel. patience is how long you will keep chatting before you rejoin your friends.',
 win:'Set "won" only when you agree, in your own words, to be the player\'s referrer, because the conversation has earned your trust (interest at least 70). The player must not name-drop, flatter or beg: honesty, substance and respect for the club persuade you. Do not agree before turn 8. Set "declined" if you leave without agreeing. Set "left" only if the player is rude, pushy or dishonest.'+NO,
 wrap:wrapT('About twelve exchanges; the request for the referral should come late.'),
 review:'a conversation in a members-only club lounge',how:HOW,
 hidden:function(p){return 'Hidden facts about '+p.name+': Rusty built a logistics company from nothing and joined Rich Bay 12 years ago. She values people who are straightforward about who they are, who speak about their work with substance, and who show they would add something to the club. She dislikes name-dropping and anyone who treats membership as a status prize. The player needed her to agree to refer them.'}}),
 persona:{name:'Rusty',bio:'Relationship status: married to her business partner. You founded a regional logistics company and have been a Rich Bay member for twelve years; you have referred only three people in that time and one of them let you down. You are direct, dry-humoured, generous once trust is earned, and unimpressed by flattery.',gender:'woman',age:44,job:'logistics company founder and club member',label:'The discerning club member',interest:35,comfort:45,patience:65,mood:'composed and observant',look:{top:'suit',bottom:'trousers',sh:0x6a1f2f,pn:0x1B1B1B,style:'bob',glasses:false}},
 situation:'You want to join the Rich Bay club, but membership is by referral only. In the members\' lounge you spot Rusty, a member. Walk up, start a conversation and convince her to be your referrer.',
 chat:{name:'Rich Bay Club',sub:'Members\' lounge. Quiet voices, soft light.',who:'Club member'},
 pre:'You step into the lounge. Rusty is sitting in an armchair with a drink, looking relaxed. Walk over and say hello.',
 hint:'Be yourself and be specific about who you are and what you would bring. Earn her trust before you ask, then make the request plainly.',
 openCue:function(p){return 'Rusty looks up and studies you for a moment.'},timeoutCue:function(p){return 'Rusty glances across the room as friends wave her over.'},
 cast:{n:1},go:'Enter the lounge',placeholder:'Say something to Rusty',leave:'Leave the club'}));

/* 5. Asking for a Lift (was Gym Lift): the gym car park at dusk, three people walking to their cars; any one who agrees wins. 5 minutes each. */
var LIFT_AI={
 intro:'A human player has walked up to you in the gym car park and is talking to you.',
 scene:function(p,approach){return 'SCENE: The car park outside a neighbourhood gym, early evening, light fading. You have just finished a workout and are '+p.circ+'. '+approach+' Your mood: '+p.mood+'. The player is a stranger, though you may have seen them in the gym. They will ask you for a lift home: their ride fell through and their phone is nearly dead. You decide honestly whether you would give a stranger a lift. Before agreeing you want answers, so ask natural, curious questions: where they live and whether it is on your way, what happened to their ride, how long they have been training here, what they do. You get a feel for whether they are safe, honest and easy to be around. A stranger asking for a lift is a real ask: you can say no without feeling bad, and a clear no stays a no.'},
 style:'Talk like a real person in a car park after a workout',
 win:'"end" must be null while the conversation continues. Set "won" only when your interest is at least 64 and comfort is at least 62, the player has actually asked you for a lift home, you have asked your questions and been satisfied by the answers (where they live, why they need it), and you would honestly say yes. Say yes in your own words and settle what you can (which way, when you leave) in "cue". Do not agree in the first 3 exchanges. If the player asks in the very first message with no conversation, hesitate and ask questions rather than agreeing. If you are in a relationship, not looking, or simply uneasy, you may stay friendly but you decline the lift, and never change a clear no. Set "declined" when you kindly say no or the chat winds down. Set "left" when you get in the car and go because of discomfort or pushiness. Pushing after a no is never rewarded. Never write digits that look like a phone number or an address.',
 wrap:function(T){return 'Each player message is marked with its turn number out of '+T+'. You have about five minutes before you want to drive off: around turn '+(T-1)+' you say you really must get going. At turn '+T+' you must end it.'},
 review:'asking someone in a gym car park for a lift home',
 how:{won:'the person agreed to give a lift',declined:'the person kindly said no',left:'the person drove off',timeout:'the time ran out',player_left:'the player walked away'}
};
R.add('friends',C('Ask a Stranger for a Lift','Gym',2,'Approach someone heading to their car outside the gym and talk to them so that, when you ask, they agree to give you a lift home.',{scene:'gymlot',mode:'approach',picker:{me:true,target:true},custom:true,maxT:12,mins:5,numbered:true,multi:{need:1,label:'Lift agreed'},skills:FRIEND_SK,ai:LIFT_AI,
 situation:'You have just finished at the gym and your ride has fallen through; your phone is almost out of battery and home is about twenty minutes away. Three people are heading to their cars. Walk up to them one at a time and talk with them. If one agrees to give you a lift, you win. You get five minutes with each.',
 chat:{name:'Gym car park',sub:'Early evening. Cars starting up.',who:'Gym-goer'},
 pre:'You step out of the gym into the car park at dusk. Three people are walking to their cars. Follow the arrows, walk up to the first and tap Talk.',
 circs:['putting a gym bag in the boot','finishing a protein shake by the car','checking messages with keys in hand','stretching after a long session','scraping the last of a snack from a bag'],
 hint:'Start with small talk about the gym, answer their questions honestly (where you live, what happened to your ride), and only then ask for the lift. If you get a no, thank them and move on.',
 openCue:function(p){return p.name+' glances over, keys in hand.'},timeoutCue:function(p){return p.name+' looks at the time and says it is time to head off.'},
 cast:{n:3},go:'Step outside',placeholder:'Say something to {her}',leave:'Let {her} go'}));

/* 6. Conference Invite */
R.add('friends',C('Get Invited to a Table at a Conference','Conference',2,'Strike up a conversation with someone at a conference so that, after about five minutes, they ask where you are sitting and, when you say you do not know, invite you to their table.',{hide:true,scene:'conference',mode:'seated',picker:{me:true,target:false},maxT:10,skills:FRIEND_SK,ai:fr({
 who:'Hassan, a delegate at a conference chatting by the coffee station during the break',
 scene:'SCENE: A busy conference hall during the break before the next session. You are standing by a high table with a coffee. Your friends are at a round table nearby with two free seats. You are friendly and enjoy meeting people at events.',
 feel:'interest is how much you like the player (0-100). comfort is how relaxed you feel. patience is how long before the next session starts.',
 win:'Around turn 7 to 8, if you like the player (interest at least 60), ask them where they are sitting. If they say they do not know or have no table yet, invite them to your table to sit with your friends. Set "won" only after you have made that invitation in your own words. Set "declined" if the break ends and you have not invited them. Set "left" only if the player is pushy or rude. If the player invites themselves before you ask, do not reward it.'+NO,
 wrap:wrapT('The break ends around turn 9 of 10 and the next session begins.'),
 review:'a conversation between two delegates at a conference',how:HOW,
 hidden:function(p){return 'Hidden facts about '+p.name+': Hassan is a sales director who loves introducing people and hates seeing anyone eat alone at events. He likes curious people who ask about his work and share theirs briefly, and is put off by business-card pushers and anyone who talks only about themselves. The player needed him to invite them to his table.'}}),
 persona:{name:'Hassan',bio:'Relationship status: married with two young children. You are a regional sales director who attends three conferences a year and always sits with the same group of old colleagues. You are warm, curious about people, and a natural host.',gender:'man',age:41,job:'sales director',label:'The sociable delegate',interest:45,comfort:55,patience:65,mood:'warm and a little caffeinated',look:{top:'suit',bottom:'trousers',sh:0x34495E,pn:0x1B1B1B,style:'short',glasses:false,beard:true}},
 situation:'You are at a conference during the coffee break and you strike up a conversation with someone. After about five minutes they should ask where you are sitting; you do not know, and they invite you to their table to sit with their friends.',
 chat:{name:'The Conference',sub:'Coffee break. The hall is buzzing.',who:'Fellow delegate'},
 pre:'You pour yourself a coffee. A delegate is standing at the high table beside you, reading the programme. Say something.',
 hint:'Ask about their work and what they came to hear. Show genuine interest and let them take the lead on seating.',
 openCue:function(p){return 'Hassan looks up from the programme and smiles.'},timeoutCue:function(p){return 'A bell rings and delegates drift back toward their seats.'},
 cast:{n:1},go:'Join the break',placeholder:'Say something to Hassan',leave:'Walk away'}));
})();
