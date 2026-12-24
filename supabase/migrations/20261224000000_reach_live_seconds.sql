-- Reach: connected seconds of live voice per play (written by the Cloudflare relay in worker/relay.ts).
alter table public.reach_plays add column if not exists live_seconds int not null default 0;
