# Moving Reach from Vercel to Cloudflare

The site is prepared: it builds with the OpenNext Cloudflare adapter (`@opennextjs/cloudflare`) and runs on the Workers runtime (`nodejs_compat`). Vercel keeps working unchanged until you switch the domain. Nothing here deploys by itself.

## What was changed
- `wrangler.jsonc` (Worker name `reach`, assets, `nodejs_compat`), `open-next.config.ts` (default config, no cache bindings needed: the app has no ISR).
- `package.json` scripts: `npm run preview` (build + local Workers runtime), `npm run deploy` (build + deploy), `npm run cf-typegen`.
- `.gitignore`: `.open-next`, `.wrangler`, `.dev.vars`.
- `/api/ai` rate limit reads `cf-connecting-ip` first (Cloudflare does not set `x-forwarded-for` the way Vercel does).
- `export const maxDuration` lines are Vercel-only and are ignored on Cloudflare (harmless).

## Checked locally in the Workers runtime (wrangler dev)
Page, game assets and service worker are served; `/api/config` works; the Paystack webhook accepts a correctly signed event and rejects a forged one (HMAC via Workers crypto); `/api/ai` and `/api/stt` require sign-in. NOT checked: a real deploy, real Gemini/Groq/Supabase/Paystack calls from Cloudflare.

## Live voice (Elite) on Cloudflare
`worker/index.ts` is the Worker entry (wrangler `main`): it serves the whole Next.js app through OpenNext and handles the WebSocket at `/live` itself (`worker/relay.ts`). The browser connects to `/live`, the Worker checks the Supabase sign-in, the Elite plan and an active live play, opens the Meta Muse Realtime Voice socket with your key, and forwards only allowed frames. Connected seconds are saved to `reach_plays.live_seconds` every 10 s; limits come from `lib/tiers.json` `live` (600 s per play, 300 min per month).
Two providers, chosen by the `LIVE_PROVIDER` setting (`muse` is the default, `qwen` is the trial): see "Choosing the live voice provider" below. Extra secrets for Muse: `MUSE_API_KEY` (Meta Model API key; live voice is off without it), optional `MUSE_VOICES_F` and `MUSE_VOICES_M` (comma lists of voice IDs from Meta's voice table; a character name always maps to the same voice), optional `MUSE_SESSION_JSON` (JSON merged into the handshake `session`, for example turn detection once confirmed), `MUSE_WS_URL` (only for tests).
Database: run `supabase/migrations/20261224000000_reach_live_seconds.sql` (already applied to the Reach project).
When another character speaks (group scenes) the browser closes the session and opens a new one with that character's voice, about a second of delay; billing is per connected second so it costs nothing extra.
Muse only hears and speaks. The character's words still come from the game's own text engine, which the browser hands to Muse as `SAY:` instructions. The microphone is muted while the character speaks (half duplex), so headphones are not required.
Unverified against Meta's real server (built from its published event names): the exact shape of `session.audio.input.turn_detection`, of the `conversation.item.create` developer item, and the voice IDs. The first real session with the key shows any mismatch as an `error` event; fix in `worker/relay.ts` (`handshake`) or `public/game/live.js` (`next`).

### Choosing the live voice provider
Set `LIVE_PROVIDER` (a plain variable or secret) to `muse` or `qwen`, plus the key of the one you use. Everything else (accounts, Elite gate, the 600 s per play and 300 min per month caps, pause, reconnect per speaker, browser-voice fallback) is identical.
- **Muse (default)**: Meta, billed $0.02 per connected minute (silence included). Secret `MUSE_API_KEY`. Server-side turn detection.
- **Qwen** (Alibaba `qwen-audio-3.1-realtime-flash`): billed per token, so much cheaper per hour (see the cost notes in CLAUDE.md). Secret `QWEN_API_KEY` (`DASHSCOPE_API_KEY` also works). Endpoint: `QWEN_WS_URL`, else `wss://<QWEN_WORKSPACE_ID>.ap-southeast-1.maas.aliyuncs.com/api-ws/v1/realtime`, else `wss://dashscope-intl.aliyuncs.com/api-ws/v1/realtime` (the `?model=` part is added for you). Optional `QWEN_VOICES_F` / `QWEN_VOICES_M` (comma lists of voice IDs, from the Qwen TTS voice lists; the default is `longanqian_v3.1`, the one ID Alibaba's page names), `QWEN_MODEL`, `QWEN_SESSION_JSON` (merged into the first `session.update`).
- How Qwen is driven: push-to-talk (`turn_detection: null`). The browser detects the end of the player's speech (energy based, `ReachLive.vad`), sends only the speech frames (16 kHz PCM, 40 ms), then `input_audio_buffer.commit`; Qwen returns the transcript; the game's engine writes the reply; the browser sends it as a user text item `SAY: "..."` plus `response.create`. Qwen never replies on its own. Voice is fixed per connection (Alibaba ignores later changes), so the reconnect-per-speaker approach is the same as for Muse.
- The seconds counter (`live_seconds`) and its caps still run for Qwen as a usage limit, even though Alibaba bills tokens. Cost per play is not recorded; compare real spend in each provider's console after a trial. Earlier turns are re-billed as input (Alibaba keeps up to 50 turns / 300 s of audio history), so long plays cost a bit more than the base token rate.
- Unverified against Alibaba's real server (built from its client/server event pages): the endpoint for this model, that a commit alone produces a transcription event, that a user text item `SAY:` is spoken verbatim, the voice IDs and the VAD thresholds on real microphones. A mismatch shows as an `error` event; fix in `worker/relay.ts` (`qwenSessionUpdate`) or `public/game/live.js` (`qwenMic`, `next`).
- Data note: Qwen audio goes to Alibaba Cloud (Singapore); mention it in your privacy page if you switch.

### Testing live voice locally
Terminal 1: `node tools/mock-supabase.js`. Terminal 2: `node tools/mock-muse.js`. Create `.dev.vars` with `SUPABASE_URL=http://localhost:4010`, `SUPABASE_ANON_KEY=anon`, `SUPABASE_SERVICE_ROLE_KEY=svc`, `MUSE_API_KEY=mock-key`, `MUSE_WS_URL=ws://localhost:4030`. Then `npx opennextjs-cloudflare build && npx wrangler dev --port 8788` and `NODE_PATH=$(npm root -g) node tools/live-test.js`.
For Qwen: `node tools/mock-qwen.js` (port 4040), add `LIVE_PROVIDER=qwen`, `QWEN_API_KEY=mock-qwen-key`, `QWEN_WS_URL=ws://localhost:4040/api-ws/v1/realtime` (and `QWEN_VOICES_F=vf1,vf2,vf3`, `QWEN_VOICES_M=vm1,vm2,vm3`) to `.dev.vars`, restart wrangler, and run `PROVIDER=qwen NODE_PATH=$(npm root -g) node tools/live-test.js`. Use fresh `mock-supabase` and mock servers for each run. `npx tsx tools/relay-test.ts` checks the frame allow-list.

## Steps
1. Cloudflare account. Use the **Workers Paid plan ($5/month)**: the Free plan allows only 10 ms CPU per request, which a Next.js server render can exceed; Durable Objects (needed later for live voice) also need Paid.
2. `npx wrangler login`.
3. Set secrets (once; each prompts for the value):
   `npx wrangler secret put GEMINI_API_KEY` (and `GEMINI_API_KEY_2`, ...), `GROQ_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_PLAN_PRO`, `PAYSTACK_PLAN_PREMIUM`, optional `PAYSTACK_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY` if used, `LIVE_PROVIDER` and `MUSE_API_KEY` or `QWEN_API_KEY` for live voice.
   Plain settings (models, `AI_RATE_LIMIT`, `PAYSTACK_CURRENCY`, `NEXT_PUBLIC_UPGRADE_URL`) can be secrets too, or added under `"vars"` in `wrangler.jsonc`. The Supabase service-role key must stay a secret, never a `NEXT_PUBLIC_` name. All env values are read at request time on the server, so nothing needs to exist at build time.
4. `npm run deploy`. You get `https://reach.<your-subdomain>.workers.dev`. Test sign-in, a challenge with your Gemini key, Whisper recording, and a Paystack test payment there first.
5. Update outside services for the new address (or the final domain):
   - Paystack: webhook URL `https://YOUR-DOMAIN/api/billing/webhook`; checkout return URLs are built from the request origin, so check one test payment.
   - Supabase Auth: Site URL and redirect URLs.
6. Custom domain: add the domain to Cloudflare, then in the Worker's Settings add a Custom Domain. If the domain is on Vercel DNS today, lower the TTL a day ahead.
7. Cutover: point the domain at the Worker. Keep the Vercel project for a week as rollback (point the domain back). Then remove it.
8. Optional: connect the GitHub repo in Workers Builds (build command `npx opennextjs-cloudflare build`, deploy command `npx wrangler deploy`) so pushes to `main` deploy.

## Notes
- The in-memory rate limiter is per Worker instance (same weakness as on Vercel). The per-play call cap in Supabase is the real limit.
- Service worker cache (`public/sw.js`) is unaffected.
- Live voice relay (Muse) can be added later as a Worker/Durable Object in the same account; see CLAUDE.md.
- `vinext` is Cloudflare's newer Next.js route; OpenNext is the adapter used here because it is the established path for an existing app.
