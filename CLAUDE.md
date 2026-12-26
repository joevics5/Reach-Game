# Reach: notes for Claude sessions

Reach is an AI social-simulation game (categories: Rizz, Make Friends). Next.js 15 shell (`app/`, `components/Game.tsx`) plus a vanilla JS / Three.js r128 game in `public/game/`. Gemini is called client-side (key entered in Settings). Deployed on Vercel from `main`. Playable: The Copper Lantern bar and The Date.

## Script load order (components/Game.tsx SCRIPTS)
three.min.js, GLTFLoader, SkeletonUtils, ai.js, people.js, **avatar.js**, **cast.js**, **challenges.js**, **group.js**, game.js. Scene files in `public/game/scenes/` load on demand when a challenge starts. Add any new script before game.js. When adding or changing a game file, bump `CACHE` in `public/sw.js` (currently reach-v19) and list new files in its ASSETS.

## Challenge engine (data-driven)
- **`public/game/challenges.js`** is the registry: 5 categories (toasting=Rizz, friends, startup, speaking, career), 5 challenges each (25). An entry with no `scene` shows as "coming soon". To make one playable give it: `scene` (file name in scenes/), `mode` ('approach' = walk around and choose someone, like the bar; 'seated' = start already talking), `cast:{n}`, `maxT` (turns), `ai` (intro, scene text, win rule, wrap-up, review wording; see BAR_AI / DATE_AI), `situation`, `pre`, `chat`, `circs`, `hint`, `openCue`, optional `winScore`/`minWinTurn` (hidden score decides the ending at the last turn, as in The Date), `custom` (optional name box).
- **Every scene is its own place** (decided with the user): one file per scene in `public/game/scenes/<name>.js`, registered with `ReachKit.scenes.reg(name,{rx,rz,exit,build,setup,talkCam?,talkLimitZ?})`. `build(K)` returns `{scene,obst}` and is cached; `setup(K)` places `K.player(x,z,heading,seatY?)`, `K.person(persona,slot)` for the people you talk to, and extras in `W.npcs`. Only the characters are shared between scenes (cast bank). `window.ReachKit` exposes the helpers (bx, cy, cn, sp, mesh, M, MB, tex, haloTex, makeChar, randLook, pk, shuffle, V ...).
- Built so far: Rizz 1 The Copper Lantern (`bar`), Rizz 2 The Blind Date (goal: second date) (`restaurant`, Rosa's). Chat-only challenges (coffee by text) will need a chat UI path with no 3D scene.
- The demo replies used when no API key is set are still bar-flavoured.

## Characters (the important part)
- **Do not use the old ellipsoid characters.** `makeChar(o)` in game.js delegates to `ReachAvatar.make(look)` (public/game/avatar.js). Set `window.__OLDCHARS=1` before load only to compare with the old ones.
- avatar.js is generated from the avatar lab: source of truth is `lab/avatars/lab/avatar-lab.tpl.html` (faces, builds, hair, wardrobe, 5 dance styles). `lab/avatars/tools/gen_avatar.py` extracts it into avatar.js. **Edits made by hand to avatar.js (LOD `LQ/NOOL/HSEG`, `bakeStatic`, `GSCALE`, hand/eye/nose tweaks) are not in the lab or generator**, so regenerating would lose them. Prefer editing avatar.js directly, or port the changes to the template.
- `ReachAvatar.spec(look)` maps a look to sex, face (0-9), build (.92/1/1.2/1.42), top, bottom, hair. Fixed fields are honoured: `face, build, top, bottom, style (+styleFixed:true), sk, hair, sh, pn, beard, glasses, woman`. Missing fields are randomised.
- Tops: tee, long, polo, blouse, tank, crop, dress (men: collar button-down), suit, gownA, gownB. Bottoms: jeans, trousers, shorts, pencil, aline, skirt. Hair (men): short, lowcut, bald, spiky, quiff, mohawk, buzz, afro, curly. Hair (women): long, bob, bun, ponytail, afro.
- **Cast bank** (`public/game/cast.js`, `window.ReachCast`): 15 women (f01-f15) + 15 men (m01-m15), each a fixed look. API: `get(id, overrides)`, `deal('f'|'m', n)` for n distinct people, `crowd(woman)` for a background person (cast face/body, fresh outfit and colours). Challenges should ask for people from the bank, not build random looks. Personas (name, personality) are separate from looks; no permanent id-to-name binding yet (add one for recurring characters).
- **Performance:** characters carry `look.lod`: `'hi'` for the player and the people you talk to (outlines, full face animation), `'lo'` for the crowd (no outlines, lower detail, no blinking). `bakeStatic` merges static meshes per joint to cut draw calls. Budget check done in a software renderer: about 0.73M triangles and about 1,100 meshes in the bar scene. Big crowd scenes (wedding, nightclub) are the risk on phones. Test on a real phone.
- Rig: group hierarchy b > P (pelvis) / C (spine) > H (head); arms and legs have `.p` and `.k` (knee/elbow); `pose(c,st,dt,dist,t)` in game.js drives it. Face animation goes through `c.avFace(dt,mood,mo,bl)`; arms use `c.armAb`. Dance pose states `dance1`..`dance5` (Club, Sway, Pump, Disco, Groove) exist in game.js `pose()` but no challenge uses them yet.
- Untested: seated skirts and gowns, heavy builds with dance.

## Product decisions
- Rizz list is 18 challenges plus a relationship section (see the build plan). Goals must vary beyond "number" and "date". Scoring reflects interaction quality; pushing after a firm no is never rewarded. No "she is not interested" challenge. Do not build new challenges until aesthetics and personality are acceptable, then build in agreed order.
- Chat and expression text must not reference place or position (for example "leans across the bar"); use body movement only. NOT implemented yet.
- Optional custom name replaces one of the five women's names per challenge (re-entered each time).
- Win-rate and personality calibration still wanted.
- Next: first new challenge (the date), recurring characters with memory and a fixed id-to-name binding.

## Process
- Avatar design is done in the lab pages first (`lab/avatars/lab/avatar-male.html`, `avatar-female.html`), then ported.
- The user may revoke GitHub access between sessions. Push needs the repo attached to the session (`joevics5/Reach-Game`; the proxy blocks unattached repos).

## Career batch (5 challenges, each its own scene)
- Scenes: interview (BrightWave), electronics (VoltBox, standing), beverage (Zest Corner), office (Mr Roberts), bank (Sterling). Challenges use `work(o)` in challenges.js to build the career `ai`.
- Career challenges use a fixed persona (no target picker) and custom skill schema (WORK_SK) shown as dashboard cards on the review screen.
- Untested with a real Gemini key; demo replies are still bar-flavoured.

## Public Speaking batch (5 challenges, each its own scene)
- Scenes: wedding (Best Man Toast), graduation, debate (1 vs 5), qa (Difficult Question), press (Press Conference). Built with a shared helper block at the top of each file (chair, guests, room, cam); audience are `lod:'lo'` crowd.
- Player stands on the floor (seatY 0; a nonzero seatY triggers the seated pose, so stages are flat decor). One persona reacts as "the room" (grandmother, dean, opponent, questioner, reporter) using `spk()` (a `work()` variant with a speech-specific `extra`) and SPEAK_SK skills.
- 1 vs 5 Debate: one visible opponent; the AI names a new opponent every 3 turns and tallies rounds. Real multi-opponent visuals are a later upgrade.
- Untested with a real Gemini key.

## Friendship batch (5 challenges, each its own scene)
- Scenes: doorstep (New Neighbour), stadium, park (bench), cafeteria (university), club (debate club room). `fr()` in challenges.js = `work()` variant with a friendly, non-romantic `extra`; skills FRIEND_SK. Personas are adults (19+).
- Club President mirrors the debate: one visible prospect, the AI voices five students in turn and tallies joiners (need 3).
- Outdoor scenes use `ground()` + `tree()` helpers at the top of the file (copy them; there is no shared module).
- Untested with a real Gemini key.

## Startup batch (5 challenges, each its own scene)
- Scenes: boardroom (Board Pitch), sharktank (investor studio, five seated investors), shop (The First Client), clientoffice (Difficult Client), loan (branch loan desk; distinct from the Career `bank` scene). `biz()` = `work()` variant with a business-pitch `extra`; skills BIZ_SK.
- Shark Tank mirrors the debate pattern: one persona object, the AI voices the five investors by name.
- Camera tip: `cam(cx,cz,r,py,ty,a0)` orbits the midpoint; use a0 around 0.5-1.0 so the player does not block the other person.
- Untested with a real Gemini key.

## Rizz additions
- The Last Bus (scene `busstop`, uses `BUS_AI`, same target-picker flow as The Date; win needs a day AND a time) and Table for More (scene `cafe`, fixed persona Jade voicing three friends, `work()` ai with its own skills). Rizz now has 4 playable; Coffee by Text still needs a chat-only UI (no 3D scene).
- Untested with a real Gemini key.
- Coffee by Text (scene `phonechat`, `TEXT_AI`): no chat-only mode was added. The scene is a living room with the group chat on a wall screen and the contact standing on a lit plinth, so the standard seated engine works unchanged. All 25 starter challenges are now playable. A true chat-only mode (no 3D) would be an engine change if ever wanted.

## Walk-in flow, chat mode, global cast (Nov 2026 revision)
- ALL scenes are walk-in: `mode:'seated'` challenges start the player at the entrance (`scene.start` or (0, rz-1.1)), the person is placed with a pre-talk heading that does NOT face the player, and tapping Talk auto-walks to the seat/spot given in `setup()` via `K.player(x,z,h,y)` (that call now just records `W.spot`). Scenes whose start collides with obstacles need a `start:{x,z,h}` in `reg()` (stadium, graduation, debate do).
- `side:true` in `reg()` = people sit/stand side by side facing forward (stadium, park, bus stop): bodies do not pivot to face each other, only heads turn.
- `mode:'chat'` (Coffee by Text) = no 3D at all: `#s-play.phonemode` shows only a phone-styled chat; goal in `#pgoal`.
- Goals/titles/places of the 25 challenges are the user's wording and must not be reworded (Cafeteria = "School cafeteria ... name and class"; Table for More = "Restaurant").
- Names are global (no region-specific cluster) and skin tones in `cast.js` SK run fair to deep, spread evenly across the 30. Keep both when adding characters.
- Brief page has an explicit "Back to <category>" button.

## Group engine (`public/game/group.js`, `window.ReachGroup`)
Copied in spirit from Courtroom Quest (`src/lib/ai/trialAI.ts`): every agent is its own AI call over a shared transcript (`G.grp.gh`); concurrency 4, retries 2s/6s, quorum, optional deliberation round, no invented votes for absent agents.
- Add `group:{...}` to a challenge: `lead`, `speak:'lead'|'rotate'|'rounds'`, `chime`, `open`, `scene`, `rubric`, `rateIntro`, `agents:[{name,gender,age,job,role,who,where}]`, `audience:{n,talkers,role,jobs,where}`, `rule:{type:'share'|'any'|'majority',min}`; `rounds:{n,perRound,min,raters:'judges'|'self',opponents:[...]}` for debate/club (lead is swapped each round).
- game.js glue: `buildGroup`, `bindAgents` (adopts static scene NPCs as named agents; scenes need enough NPCs), `groupStart/groupTurn/groupRoundEnd/groupFinish`, `groupReviewPrompt`, `panelHtml` (per-agent ratings on the end screen).
- Used by: Best Man, Graduation, Difficult Question, Press, Shark Tank, Board Pitch, Table for More, 1 vs 5 Debate, Club President. Other challenges stay 1:1.
- Only tested on the demo path (no key); verify with a live Gemini key.
- **Structured flow** (`group.flow`, `speak:'flow'`): intro (player's one long turn) -> panelists ask in random order, one question + one follow-up each, either may be forfeited (forfeited question skips the follow-up) -> optional closing (Skip button) -> every panelist votes with a 0-100 score; `labels` rename yes/no (Invest/Out). Used by Shark Tank and Board Pitch; other panel-style challenges (Press, Q&A) can adopt it by adding `flow`, `labels`, `scoreHelp` to their group config. Code: `flowTurn/flowNext/flowAsk` in game.js, kinds `question`/`followup` in group.js.

## Nov 2026 polish pass
- **First message turns the person.** After the player walks up and taps Talk, the person keeps its pre-talk heading and does not look over (`G.engaged=false`). Sending the first message sets `G.engaged=true`; `updHer` then turns them and the scene's `openCue` is shown as the reaction. Group scenes where the lead speaks first (`group.open`, not flow) engage immediately.
- **Speech scenes:** the lead (grandmother, questioner, reporter) sits/stands off to the side among the audience, never between the speaker and the room. Challenges with `walkTitle`, `walk`, `talkLabel` show a podium-style prompt and the Talk button appears at the speaking spot (`W.spot`) rather than near the lead.
- **`K.fill(o)`** (game.js): scatter background people over free floor (`n`, `pairs`, `wander`, `box`, `avoid`); it keeps clear of obstacles, the entrance, the walk to the spot, the people you talk to and the talk camera sightline. Scenes opt in with `fill:{...}` in `reg()`. Do not add it to scenes whose crowd is already placed (wedding, graduation, qa, press, debate, stadium, restaurant, bar) or where it blocks the shot (sharktank).
- Debate has a sofa with four waiting opponents (`W.sofa`); `swapLead` sends the next opponent up from the sofa and seats the one who just spoke.
- Coffee by Text shows a group-chat contact picker (8 people) before the chat opens (`showContacts`).
- Explore camera rises when the player is against a wall, so the head does not fill the screen.
- Shark Tank and Board Pitch: the lead is one of the five panelists (4 named agents + lead; `leadRates:true`) and also asks in the flow.
- Source of truth for goals/setups: the user's original document (attachment 68cc7ac7). Debate = player seated at a table opposite one opponent, four wait on the sofa, rounds judged silently (`rounds.hidden`), result only after all five. Career goals use the document's own "Goal:" lines. Coffee by Text offers 10 contacts.
- **Flow options** (`group.flow`): `skipIntro` + `total` + `followUp:false` = panel asks in rotation (Job Interview: 3 interviewers, 12 questions, kind `interview`, `rule:{type:'avg',min:75}`); `ask:false` + `parts` = a speech the room rates (Graduation: up to 3 parts, 10 audience + dean rate). Challenge `inputs:[{id,label,def,area,opt}]` renders extra fields on the brief page into `G.inputs`; the interview uses `role` and `cv`, appended to the scene text for every agent.
- **Speech help:** challenges with `speech:{parts:[...]}` (Best Man, Graduation) let the player use the provided speech (shown part by part with a "Say this part" button) or paste their own (split into up to 3 parts by `splitSpeech`), or type freely. Both are `ask:false` flows rated by the audience.
- **Interview roles:** `inputs` entry with `options`+`other` renders a select (default + 10 common roles + Other). Blank Other with a pasted CV = interviewers infer the role from the CV; CV is optional.
- Phone chat (`mode:'chat'`): CSS-only 3D phone in `app/globals.css` (`#s-play.phonemode`): frame, island, status bar, light messaging theme, contact list (`#contacts`). No body-language cues in chat mode. Table for More's spot is on the near side of the table (the old spot was behind it and unreachable). The explore camera must stay below the ceiling (py cap 3.3).
- ARCH now has 10 archetypes (needed for the 10-contact chat).
- Play screen: goal text sits under the 3D view (`#goal` in `.goalbar`, inside `.stagecol`); an in-stage "Back" button (`#sback`, `leavePlay()` with confirm once talking) replaces the header Back on 3D scenes; the header Back stays on phone-chat. Outdoor scenes set `open:true` in `reg()` so the explore camera may leave the bounds. The "You" tag hides when the camera is close.

## NPC personas (Nov 2026)
- Every person you can talk to has a **life**: `ReachGroup.life()` (group.js) returns relationship status, a work note and a personal detail; `p.bio` / `a.bio` holds it. `makePersona` rolls ~12% in a relationship, ~8% not looking, the rest single in varied ways (the Blind Date never rolls "taken"). `rules()` adds a "YOUR LIFE" block; `ReachGroup.profile` and the review prompts include `bio`; `crowdAgent` gives audience members a life too.
- Fixed personas (`persona:{...}`), group agents and debate/club opponents carry hand-written `bio` strings in challenges.js: sharks are magnates in different fields (retail/logistics, real estate/hospitality, tech, consumer brands, venture) with net worth and style; directors, interviewers, judges, reporter, dean etc. have careers and stances. Add a `bio` to any new character. The chat header shows role (job) only; status stays hidden.
- sw.js cache is reach-v25.

## Dec 2026: the remaining 31 challenges (all 56 now playable)
- Extra challenges live in `public/game/ch-*.js` (rizz2, rizz3, rel, friends2, startup2, speaking2, career2, career3), loaded after challenges.js (Game.tsx SCRIPTS, sw.js ASSETS). Register with `ReachChallenges.add(cat, C(...))`; helpers are in `ReachChallenges.h`. Each has its own scene file in `scenes/`.
- New engine bits (game.js): `hide:true` on an entry keeps it out of the lists (open with `?all=1` or localStorage `reach-showall=1` to see hidden ones); `section:'Relationship'` groups rows; `multi:{need,label}` (approach scenes: talk to several people, goal bar shows progress, "Talk to someone else" / "Stop here"; used by both Networking Events); `danceOnWin:n` (Wedding Ex); `matchIntro(p)` (Dating App Match card); `matches:true` (Speed Dating results list); `group.rounds` options `gate`, `stopOnMin`, `noTally`, `yesWord`, `yesCue`/`noCue` (Urgent Plus One, Meet My Friend).
- Rizz now: Urgent Plus One, Double Date, Wedding Ex, Dating App Match, Make Her Ask, Speed Dating, Meet My Friend, Friend Group Invitation, Tell Me Your Story + Relationship section (Ask Her Father with a goal select, Calm the Storm, The Breakup). Friends: Saloon, Pet Lover, Shopping, Rich Bay Club, Gym Lift, Conference Invite. Startup: Street Pitch, Influencer Pitch, Co-founder, Business Networking Event. Speaking: Campaign Speech, TV Interview, Storyteller. Career: Workplace Disagreement, Delegation, Networking Event, Car Negotiation, Difficult Client (website).
- `tools/smoke.js <cat> <title words>` opens a challenge on the demo path, walks to the person, sends two messages and screenshots (needs the dev server on 3111 and Playwright). All 30 3D challenges pass it; the multi flow and Speed Dating results were checked separately.
- Some goal wordings were written as sentences from the user's notes (Friendship six, Campaign Speech, TV Interview); review them. Demo replies are still bar-flavoured; nothing here has been run with a live Gemini key.
- sw.js cache is reach-v26.

## Dec 2026: tiers, play counting, pause, voice
- **Tiers** (`lib/tiers.json`, single source for server and client via `/api/config`): Free = 10 browser-voice plays a month on a hand-picked set of 10 challenges (`free` list of `cat:id` keys); Pro $5.99 = + 50 Whisper (`stt`) plays and every challenge; Elite (key `premium`) $12.99 = + 50 `live` plays (and `stt` too, a stand-in until live voice exists). Pools reset on the 1st (UTC).
- **Accounts are on only when `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` are set** (otherwise the game is open as before, which keeps dev and the smoke tests working). They are also off while the player uses their own Gemini key in Settings. Migration: `supabase/migrations/20261222000000_reach_plays.sql` (tables `reach_profiles`, `reach_plays`, RPC `reach_start_play` with a per-user lock, `reach_bump_calls`). Auth is email code (6 digits) through Supabase Auth REST, no SDK.
- **A play is counted on the first message or first Whisper recording**, not on opening a challenge (`ensurePlay()` in game.js -> `ReachAccount.beginPlay`, single-flight). It ends `done` after the review or `abandoned` on leave, new challenge or page close. `/api/ai` and `/api/stt` require the bearer token plus `x-play-id` of an active play and cap calls per play (`maxAiCallsPerPlay`, 120).
- `lib/sb.ts` holds the Supabase helpers and `guardPlay`; routes: `/api/config`, `/api/play` (GET status, POST start/end), `/api/stt` (Groq Whisper, key server-side).
- Client: `public/game/account.js` (`ReachAccount`: sign-in modal, plans modal, pool choice, locks) and `public/game/voice.js` (`ReachVoice`: browser TTS with a stable voice per name and gender, MediaRecorder for Whisper). TTS is a "Voice" toggle in the chat header, spoken from `addMsg`/`addMsgN` for `her` lines.
- **Pause** (`#pause` in the top bar, `pauseGame/resumeGame` in game.js): stops rendering, mic and TTS, shows `#pausescr`, and `waitResume()` in `SAMPLE.json` holds AI replies until resume. Auto-pauses when the tab is hidden. Live voice sessions must close on pause (Muse bills per connected second); not built yet.
- Tests: `tools/mock-supabase.js` (in-memory Supabase) + `tools/accounts-test.js` (e2e: sign-in, locks, counting, pause, abandon). Start a second dev server on 3112 with the three SUPABASE_* vars pointing at the mock (see the test header).
- sw.js cache is reach-v28.

## Dec 2026: fixed identities, memory, avatar creator
- **Every look in the cast bank is one permanent person** (`ID` table in `cast.js`, `ReachCast.ident(id)`): name, age, job, archetype (`arch` = id from ARCH), hobbies, likes, dislikes, bio, relationship status (`single|taken|notlooking`; 4 taken, 2 not looking). `applyIdentity()` in game.js applies it in `makeCast`; only mood, circumstance and openness are rolled per play. The Blind Date (`restaurant`) deals only `single` people. Fixed personas (`persona:{}`, debate opponents) get a look pinned by name hash (`pinnedLook`), so the same name always has the same face. Custom-name box still overrides one name for a play. **Names and bios are a draft for the user to review.**
- **Memory**: characters with an identity remember the player. After a 1:1 review `rememberPlay()` stores "Last time it went ..." plus the review's `herView` (400 chars max) via `ReachAccount.memPut` (server `/api/memory` -> table `reach_memory`, RPC `reach_remember`, when signed in; otherwise localStorage `reach-mem-v1`). `loadMemory()` fills `p.memory` at challenge start and `rules()` adds a "YOU HAVE MET THIS PLAYER BEFORE" block. Not stored for group, multi-conversation or fixed-persona challenges. Migration `20261222010000_reach_memory.sql` (applied to the Reach Supabase project).
- **Avatar creator** (`public/game/creator.js`, `ReachCreator`, "Avatar" button in the top bar): optional; saved in localStorage `reach-avatar-v1` (not on the account yet). `meLook(woman)` builds the player's look in scenes; with nothing saved the player is a default character with FAIR skin (0xF3D2B8), yellow tee, navy jeans. A saved avatar locks "You are" on the brief to its body. Only tested options are offered: no skirts or gowns (player may sit), builds slim/average/broad (not the heaviest, untested with dance).
- Tests: `tools/identity-test.js` (identities, memory load, creator save, brief lock; dev server on 3111).
- sw.js cache is reach-v28.

## Dec 2026: Paystack billing
- Monthly subscriptions through Paystack plans (`PAYSTACK_PLAN_PRO`, `PAYSTACK_PLAN_PREMIUM`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_CURRENCY` default USD; `tools/paystack-setup.js` creates the plans). Billing is on only when the key and both plan codes are set (`publicConfig().billing`); until then the plan buttons fall back to `NEXT_PUBLIC_UPGRADE_URL` or "Payments open soon".
- Routes under `app/api/billing/`: `checkout` (initialize transaction with plan code and `metadata.user_id`; stops the old subscription when switching plans), `webhook` (HMAC-SHA512 verified: `Paystack-Signature` with `PAYSTACK_WEBHOOK_SECRET`, else `X-Paystack-Signature` with the secret key; handles `charge.success`, `subscription.create`, `subscription.disable`, `subscription.not_renew`), `verify` (called when the player returns from checkout so the plan updates without waiting for the webhook; refuses another player's reference), `cancel` (disables the subscription, access stays to `tier_until`).
- Logic in `lib/paystack.ts`: `applyCharge` is idempotent (`reach_payments` keyed by reference), sets `reach_profiles.tier` and `tier_until` = now + 31 days + 3 days grace. A failed renewal needs no handler: `tier_until` passes and `profileOf` returns free. Renewal charges carry no metadata, so the player is found by `customer_code` in `reach_billing`. Tables `reach_billing`, `reach_payments` (migration `20261222020000_reach_billing.sql`, applied to the Reach project).
- Client: `ReachAccount.buy(plan)` redirects to checkout; `afterCheckout()` handles `?paid=1&reference=...` (verify, poll up to ~24s); the account panel shows renewal date and "Cancel renewal". Elite's (internal key premium) live-voice line says "coming soon" until `window.ReachLive` exists.
- Tests: `tools/mock-paystack.js` + the extended `tools/mock-supabase.js`; run dev on 3112 with `PAYSTACK_API_URL=http://localhost:4020 PAYSTACK_SECRET_KEY=sk_test_abc PAYSTACK_PLAN_PRO=PLN_pro PAYSTACK_PLAN_PREMIUM=PLN_prem`.
- Not yet: refunds/chargebacks handling, receipts, tax (Paystack is the merchant of record for neither), proration when switching mid-month (the new plan simply starts a new month).
- sw.js cache is reach-v29.
- `tools/stt-test.js`: Pro Whisper flow in Chromium with a fake microphone and a stubbed `/api/stt` (needs mock-supabase on 4010 and dev on 3112 with the SUPABASE_* vars). Only a real Groq call with real speech is still untested.

## Dec 2026: loading screen and start guards
- Brief button is always "Take the challenge". `startChallenge` wraps `startChallenge0(tok)`: `G.tok`/`G.starting` stop double starts and stale async starts (token checked after `loadMemory`/`loadScene`). `#loading` overlay (`showLoading` after 120 ms, `hideLoading`, Cancel `#ldc`) blocks taps while a scene loads; `loadScene` times out after 25 s and drops failed script tags; a failure returns to the brief with a note.
- `askYesNo(msg,yes,no)` is an in-game modal replacing `window.confirm` (blocked in some in-app browsers, which made Back do nothing). Used by `leavePlay` (`#cyes`/`#cno`) and Cancel renewal.
- Test: `tools/loading-test.js` (dev on 3111, slows scene files). sw.js cache is reach-v30.

## Dec 2026: Cloudflare prepared (not deployed)
- OpenNext Cloudflare adapter set up: `wrangler.jsonc`, `open-next.config.ts`, scripts `preview`/`deploy`; guide in `CLOUDFLARE.md`. Vercel still works. Runs in `wrangler dev`: page, assets, config, webhook HMAC, sign-in gates verified; real deploy and live services untested. `/api/ai` rate-limit IP prefers `cf-connecting-ip`. Env is read at request time (secrets via `wrangler secret put`). Live voice relay for Muse would be a Worker/Durable Object (needs Workers Paid).

## Dec 2026: live voice (Elite) via the Cloudflare relay
- `worker/index.ts` (wrangler main) wraps the OpenNext worker and serves the WebSocket `/live` with `worker/relay.ts` (excluded from tsconfig). First client frame `{reach:'auth',token,playId,name,gender}`; the relay checks Supabase user, Elite tier, an active `live` play and quotas (`lib/tiers.json` `live`), opens Meta's socket (`MUSE_API_KEY`, handshake in `handshake()`), forwards only allow-listed frames, saves `reach_plays.live_seconds` every 10 s, closes with codes 4001 sign-in, 4002 no play, 4003 not Elite, 4004 quota, 4005 upstream. Migration `20261224000000_reach_live_seconds.sql` is applied.
- Client `public/game/live.js` (`ReachLive`): AudioWorklet mic at 24 kHz PCM16, playback queue, half duplex (silence while the character speaks). Muse only hears and speaks: the engine reply is sent with `say()` as a developer `SAY:` instruction + `response.create`; unwanted automatic Muse replies are cancelled. game.js: `liveMic`, `speakHer`; the voice is fixed per Muse connection, so when another character speaks `ReachLive` closes the socket (relay saves seconds first), reopens with that character's voice (`switchVoice`, about a second) and continues the queued lines; if reconnecting fails the lines use browser TTS (`onFallback`), pause closes the session and resume reconnects. `A.liveOff` falls back to Whisper after a relay failure.
- Tests: `tools/mock-muse.js`, `tools/live-test.js` (see CLOUDFLARE.md). All pass against mocks; real Meta server untested (turn_detection shape, developer item shape, voice IDs unverified). sw.js cache is reach-v33.

## Dec 2026: second live-voice provider (Qwen)
- `LIVE_PROVIDER=muse|qwen` (default muse) picks the provider in `worker/relay.ts` (`providerName`, `providerKey`, `qwenUrl`, `qwenSessionUpdate`, `allowFrame(raw, provider)`). `/api/config` has `live` (key of the chosen provider set) and `liveProvider`. The relay's `ready` message carries `provider`; `public/game/live.js` switches frame format (Muse wraps in `message`, Qwen is flat), mic rate (Muse 24 kHz/100 ms, Qwen 16 kHz/40 ms), the start event (Muse `session.created`, Qwen `session.updated`) and the audio event (`response.output_audio.delta` vs `response.audio.delta`).
- Qwen = Alibaba `qwen-audio-3.1-realtime-flash`, push-to-talk: browser energy VAD (`ReachLive.vad`, `qwenMic`) sends only speech then commits; SAY goes in as a `user` item (Qwen has no developer role); instructions say to speak only SAY lines. Auth is the Bearer header on the upgrade request. Voice is first-`session.update` only, so reconnect per speaker stays.
- Cost notes (250 min a month of live voice per heavy Elite player): Muse $5.00 flat. Qwen about $0.5 base (audio 12.5 tokens/s is a third-party figure) up to about $2.3 with history re-billing; audio cache is listed at the normal input price so do not expect a cache discount. Billing is per token for Qwen, so `live_seconds` is only a usage cap there.
- Tests: `tools/mock-qwen.js` (4040), `PROVIDER=qwen node tools/live-test.js` (30 PASS), Muse run unchanged (30 PASS), `npx tsx tools/relay-test.ts` (14 PASS). Real Alibaba server untested (endpoint, commit-only transcription, verbatim SAY, voice IDs, VAD thresholds on real mics).
- sw.js cache is reach-v34.

