# Reach

A social simulation game. Pick a category (Rizz, Make Friends), choose a challenge, walk into a 3D scene, and talk to a character who has their own personality, mood and limits. You get a review at the end.

Right now: the dashboard, both challenge lists, and challenge 1 of Rizz ("Break the Ice at the Bar", approach a woman or a man). The other 39 challenges are placeholders.

## Stack

- **Next.js 15 (App Router) + TypeScript** for the app shell, the API and deployment
- **Vanilla JavaScript + Three.js r128** for the game itself (`public/game/game.js`): UI flow, procedural 3D bar, animated characters
- **Gemini** for character replies and the review, called from the browser with a key the player saves in Settings (`public/game/ai.js`). Default models: `gemini-3.5-flash-lite` (replies) and `gemini-3.8-flash` (review).
- Without a key the game falls back to `app/api/ai/route.ts` (demo replies, or Gemini if `GEMINI_API_KEY` (and optionally `GEMINI_API_KEY_2`) is set on the server, with 3 models tried in turn, else Anthropic if `ANTHROPIC_API_KEY` is set)
- Installable as a PWA (`public/manifest.webmanifest`, `public/sw.js`)

## Run it

```bash
npm install
cp .env.example .env.local     # add ANTHROPIC_API_KEY
npm run dev                    # http://localhost:3000
```

Without an API key the app runs in **demo mode** with canned replies, so you can try the whole flow.

Production: `npm run build && npm start`, or deploy to Vercel (set `ANTHROPIC_API_KEY` in project settings).

## Layout

```
app/page.tsx            renders the game
app/api/ai/route.ts     server AI proxy (validation, rate limit, model choice, demo mode)
components/markup.ts    static HTML for the game screens
public/game/game.js     the game
public/vendor/three.min.js
lib/                    mock replies, rate limiter
```

## Real character models

Characters are procedural by default. Drop rigged humanoid `.glb` files into `public/models/` and list them in `public/models/manifest.json`:

```json
{ "allowRepeat": false, "models": [ { "file": "ava.glb", "gender": "f" }, { "file": "ben.glb", "gender": "m" } ] }
```

`public/game/people.js` hides the procedural body and drives the model's bones from the same pose system (walk, sit, talk gestures, gaze, blink and mouth morphs when present), so no animation clips are needed. Any Mixamo-style skeleton works (Mixamo, Ready Player Me, and similar bone names). With `allowRepeat: false`, a character only uses a model if there is an unused one for that gender, so you never get a row of clones. Try the two bundled samples with `?models=samples` (they are three.js example models and do not suit the bar).

## Notes

- Voice input uses the browser's speech recognition (best in Chrome and Safari). It needs HTTPS or localhost.
- Progress is saved in the browser (`localStorage`). Accounts and cross-device sync are not built yet.
- The rate limiter is in memory. Swap it for Redis or Upstash before running several instances.
- Next steps: the remaining challenges, Make Friends scenes, recurring characters with memory, accounts, content moderation.

## Accounts, plans and voice
Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (after running `supabase/migrations/*.sql`) to turn on sign-in, monthly play limits and tiers (see `lib/tiers.json`). Set `GROQ_API_KEY` for Pro speech-to-text. See `.env.example` and the "Dec 2026: tiers" section of `CLAUDE.md`.
