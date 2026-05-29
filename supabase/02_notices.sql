-- ============================================================
-- MathDept Connect — Step 2: Notices board
-- Run this in the Supabase SQL Editor AFTER schema.sql.
-- ============================================================

-- 1) Notices table. author_id points at profiles so we can show who posted.
create table if not exists public.notices (
  id          uuid primary key default gen_random_uuid(),
  author_id   uuid not null references public.profiles (id) on delete cascade,
  title       text not null,
  body        text not null,
  created_at  timestamptz not null default now()
);

create index if not exists notices_created_at_idx
  on public.notices (created_at desc);

-- 2) Row-level security.
alter table public.notices enable row level security;

-- Everyone signed in can read every notice.
drop policy if exists "read notices" on public.notices;
create policy "read notices"
  on public.notices for select
  to authenticated
  using (true);

-- Step 2 rule: anyone signed in can post (must post as themselves).
-- In Step 3 we'll tighten this to faculty/admin only.
drop policy if exists "create notices" on public.notices;
create policy "create notices"
  on public.notices for insert
  to authenticated
  with check (auth.uid() = author_id);

-- 3) Let signed-in users read everyone's profile (needed to show author
--    names on notices, and later in discussions, assignments, etc.).
--    This replaces the Step 1 "read own profile only" rule.
drop policy if exists "read own profile" on public.profiles;
drop policy if exists "read all profiles" on public.profiles;
create policy "read all profiles"
  on public.profiles for select
  to authenticated
  using (true);
