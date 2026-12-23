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

## Steps
1. Cloudflare account. Use the **Workers Paid plan ($5/month)**: the Free plan allows only 10 ms CPU per request, which a Next.js server render can exceed; Durable Objects (needed later for live voice) also need Paid.
2. `npx wrangler login`.
3. Set secrets (once; each prompts for the value):
   `npx wrangler secret put GEMINI_API_KEY` (and `GEMINI_API_KEY_2`, ...), `GROQ_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_PLAN_PRO`, `PAYSTACK_PLAN_PREMIUM`, optional `PAYSTACK_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY` if used.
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
