-- =====================================================================
-- Firebirds AZ — Supabase database setup
-- Run this once: Supabase dashboard → SQL Editor → New query → paste → Run.
--
-- BEFORE RUNNING: change the email on the last line to the email of the
-- first admin (the person who will log in to admin.html first).
-- Running it again is safe; it won't duplicate anything.
-- =====================================================================

-- ---------- Admin list: only these emails can use admin.html ----------
create table if not exists public.admins (
  email      text primary key,
  added_at   timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ---------- Messages from the website forms ----------
create table if not exists public.submissions (
  id          bigint generated always as identity primary key,
  kind        text not null check (kind in ('contact', 'tryout', 'subscribe')),
  name        text,
  email       text,
  phone       text,
  message     text,
  details     jsonb not null default '{}'::jsonb,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ---------- Schedule (games, tournaments, clinics, tryouts) ----------
create table if not exists public.events (
  id          bigint generated always as identity primary key,
  start_at    timestamptz not null,
  title       text not null,
  kind        text not null default 'Game',
  team        text not null default 'All',
  location    text,
  created_at  timestamptz not null default now()
);

-- ---------- Coaches ----------
create table if not exists public.coaches (
  id          bigint generated always as identity primary key,
  name        text not null,
  role        text,
  bio         text,
  photo_url   text,
  sort_order  int not null default 0
);
-- Which pages a coach shows on, and private lessons (added later; safe to re-run)
alter table public.coaches add column if not exists groups text[] not null default '{}';
alter table public.coaches add column if not exists offers_lessons boolean not null default false;
alter table public.coaches add column if not exists specialties text;

-- ---------- Site settings (announcement banner) ----------
create table if not exists public.settings (
  key    text primary key,
  value  jsonb not null
);

-- ---------- Security rules ----------
alter table public.admins      enable row level security;
alter table public.submissions enable row level security;
alter table public.events      enable row level security;
alter table public.coaches     enable row level security;
alter table public.settings    enable row level security;

-- Admin list: only admins can see or change it
drop policy if exists "admins manage admins" on public.admins;
create policy "admins manage admins" on public.admins
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Form messages: anyone can send one; only admins can read/change/delete
drop policy if exists "public can send" on public.submissions;
create policy "public can send" on public.submissions
  for insert to anon, authenticated
  with check (is_read = false
              and char_length(coalesce(message, '')) <= 5000
              and char_length(coalesce(name, '')) <= 200
              and char_length(coalesce(email, '')) <= 200);
drop policy if exists "admins read messages" on public.submissions;
create policy "admins read messages" on public.submissions
  for select to authenticated using (public.is_admin());
drop policy if exists "admins update messages" on public.submissions;
create policy "admins update messages" on public.submissions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins delete messages" on public.submissions;
create policy "admins delete messages" on public.submissions
  for delete to authenticated using (public.is_admin());

-- Events, coaches, settings: everyone can read; only admins can change
do $$
declare t text;
begin
  foreach t in array array['events', 'coaches', 'settings'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists "admins write" on public.%I', t);
    execute format('create policy "admins write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

grant select, insert, update, delete on public.admins, public.submissions, public.events, public.coaches, public.settings to authenticated;
grant insert on public.submissions to anon;
grant select on public.events, public.coaches, public.settings to anon;

-- ---------- Starting content ----------
insert into public.settings (key, value) values
  ('announcement', '{"show": true, "text": "Firebirds are having tryouts! 10U-18U. New dates coming soon.", "linkText": "Click to Tryout", "link": "tryouts.html"}')
on conflict (key) do nothing;

-- ---------- First admin: CHANGE THIS EMAIL before running ----------
insert into public.admins (email) values ('you@example.com') on conflict do nothing;
