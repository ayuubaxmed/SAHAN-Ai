create table if not exists public.translations (
  lang text primary key,
  dict jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.translations enable row level security;

create table if not exists public.stops (
  assistant_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null default 'stop',
  at timestamptz not null default now()
);
alter table public.stops enable row level security;
drop policy if exists "own stops" on public.stops;
create policy "own stops" on public.stops for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
