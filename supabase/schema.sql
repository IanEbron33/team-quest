-- Team Quest Progress Board — Supabase Schema & Seed Script
-- Paste and run this entire script in your Supabase Dashboard -> SQL Editor.

-- 1. Quest settings (single row id = 1)
create table if not exists public.quest_settings (
  id integer primary key default 1 check (id = 1),
  title text not null default 'TEAM QUEST',
  subtitle text not null default 'Progress Board',
  deadline timestamptz not null default '2026-12-07T18:00:00+08:00',
  start_date date not null default '2026-11-27',
  updated_at timestamptz not null default now()
);

-- 2. Fixed team members
create table if not exists public.team_members (
  id integer primary key,
  name text not null,
  current_count integer not null default 0 check (current_count >= 0),
  target_count integer not null default 50 check (target_count > 0),
  sort_order integer not null,
  updated_at timestamptz not null default now()
);

-- 3. Seed initial quest & fixed 5 members (safe to re-run)
insert into public.quest_settings (id, title, subtitle, deadline, start_date)
values (1, 'TEAM QUEST', 'Progress Board', '2026-12-07T18:00:00+08:00', '2026-11-27')
on conflict (id) do nothing;

insert into public.team_members (id, name, current_count, target_count, sort_order)
values
  (1, 'Ebron', 10, 50, 1),
  (2, 'Regato', 7, 50, 2),
  (3, 'Labaclado', 7, 50, 3),
  (4, 'Alisna', 7, 50, 4),
  (5, 'Castino', 7, 50, 5)
on conflict (id) do nothing;

-- 4. Enable Row Level Security (RLS)
alter table public.quest_settings enable row level security;
alter table public.team_members enable row level security;

-- Policies (public read & /admin write without auth, as configured for internal team use)
drop policy if exists "Allow public read quest_settings" on public.quest_settings;
create policy "Allow public read quest_settings"
  on public.quest_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public write quest_settings" on public.quest_settings;
create policy "Allow public write quest_settings"
  on public.quest_settings for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public read team_members" on public.team_members;
create policy "Allow public read team_members"
  on public.team_members for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public update team_members" on public.team_members;
create policy "Allow public update team_members"
  on public.team_members for update
  to anon, authenticated
  using (true)
  with check (true);

-- 5. Enable Supabase Realtime so the team board updates live
do $$
begin
  alter publication supabase_realtime add table public.quest_settings;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.team_members;
exception
  when duplicate_object then null;
end $$;
