-- Update for an existing Firebirds database: coach groups, lessons and specialties.
-- (Already included in setup.sql for new projects.)
alter table public.coaches add column if not exists groups text[] not null default '{}';
alter table public.coaches add column if not exists offers_lessons boolean not null default false;
alter table public.coaches add column if not exists specialties text;
