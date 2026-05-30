-- ============================================================
-- Mini-CRM — Postgres schema for Supabase
-- Run this in the Supabase SQL Editor (one project = one database).
-- Row Level Security ensures each user only sees their own data.
-- ============================================================

-- --- Contacts (leads & customers) -----------------------------
create table if not exists public.contacts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  email       text,
  phone       text,
  company     text,
  type        text not null default 'lead' check (type in ('lead', 'customer')),
  created_at  timestamptz not null default now()
);

create index if not exists contacts_user_id_idx on public.contacts (user_id);
create index if not exists contacts_name_idx on public.contacts (name);

-- --- Deals (sales pipeline) -----------------------------------
create table if not exists public.deals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  contact_id  uuid references public.contacts (id) on delete set null,
  title       text not null,
  value       numeric(12, 2) not null default 0,
  stage       text not null default 'lead'
              check (stage in ('lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists deals_user_id_idx on public.deals (user_id);
create index if not exists deals_stage_idx on public.deals (stage);

-- keep updated_at fresh on every change
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists deals_set_updated_at on public.deals;
create trigger deals_set_updated_at
  before update on public.deals
  for each row execute function public.set_updated_at();

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.contacts enable row level security;
alter table public.deals    enable row level security;

drop policy if exists "own contacts" on public.contacts;
create policy "own contacts" on public.contacts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own deals" on public.deals;
create policy "own deals" on public.deals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
