-- Reach: tiers and monthly play counting. Run once in the Supabase SQL editor (or `supabase db push`).
-- Server routes use the service role key; RLS is on with no policies so the anon key cannot read or write these tables.

create table if not exists public.reach_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tier text not null default 'free' check (tier in ('free','pro','premium')),
  tier_until timestamptz,            -- null = no expiry; the payment webhook sets this to the period end
  created_at timestamptz not null default now()
);

create table if not exists public.reach_plays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge text not null,           -- e.g. 'toasting:1'
  pool text not null check (pool in ('browser','stt','live')),
  status text not null default 'active' check (status in ('active','done','abandoned')),
  ai_calls int not null default 0,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);
create index if not exists reach_plays_user_month on public.reach_plays (user_id, pool, started_at);

alter table public.reach_profiles enable row level security;
alter table public.reach_plays enable row level security;

-- Atomic start: counts this calendar month (UTC) per pool under a per-user lock, then inserts.
create or replace function public.reach_start_play(p_user uuid, p_challenge text, p_pool text, p_limit int)
returns table (ok boolean, play_id uuid, used int)
language plpgsql security definer set search_path = public as $$
declare
  n int;
  pid uuid;
  month_start timestamptz := date_trunc('month', now() at time zone 'utc') at time zone 'utc';
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text));
  select count(*) into n from reach_plays where user_id = p_user and pool = p_pool and started_at >= month_start;
  if n >= p_limit then
    return query select false, null::uuid, n;
    return;
  end if;
  insert into reach_plays (user_id, challenge, pool) values (p_user, p_challenge, p_pool) returning id into pid;
  return query select true, pid, n + 1;
end $$;

-- Counts one AI call against a play the user owns and that is still active. Returns the new count, or -1 if not valid.
create or replace function public.reach_bump_calls(p_user uuid, p_play uuid)
returns int language plpgsql security definer set search_path = public as $$
declare c int;
begin
  update reach_plays set ai_calls = ai_calls + 1 where id = p_play and user_id = p_user and status = 'active' returning ai_calls into c;
  return coalesce(c, -1);
end $$;

revoke all on function public.reach_start_play(uuid, text, text, int) from public, anon, authenticated;
revoke all on function public.reach_bump_calls(uuid, uuid) from public, anon, authenticated;
