-- What each recurring character remembers about each player. One row per (player, character).
create table if not exists public.reach_memory (
  user_id uuid not null references auth.users(id) on delete cascade,
  cast_id text not null,
  note text not null default '',
  plays int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, cast_id)
);
alter table public.reach_memory enable row level security;

create or replace function public.reach_remember(p_user uuid, p_cast text, p_note text)
returns void language sql security definer set search_path = public as $$
  insert into reach_memory (user_id, cast_id, note, plays) values (p_user, p_cast, left(p_note, 400), 1)
  on conflict (user_id, cast_id) do update set note = left(excluded.note, 400), plays = reach_memory.plays + 1, updated_at = now();
$$;
revoke all on function public.reach_remember(uuid, text, text) from public, anon, authenticated;
