-- Paystack billing: one row per player with their subscription, and an audit trail of payments.
create table if not exists public.reach_billing (
  user_id uuid primary key references auth.users(id) on delete cascade,
  customer_code text,
  subscription_code text,
  email_token text,
  plan text check (plan in ('pro','premium')),
  status text not null default 'active' check (status in ('active','cancelled')),
  updated_at timestamptz not null default now()
);
create index if not exists reach_billing_customer on public.reach_billing (customer_code);

create table if not exists public.reach_payments (
  reference text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null,
  amount int not null,
  currency text not null,
  paid_at timestamptz not null default now()
);

alter table public.reach_billing enable row level security;
alter table public.reach_payments enable row level security;
