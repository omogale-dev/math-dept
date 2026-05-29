-- ============================================================
-- MathDept Connect — Step 1 schema (profiles + roles)
-- Paste this whole file into the Supabase SQL Editor and run it.
-- ============================================================

-- 1) Profiles table: one row per auth user, holds name + role.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  role        text not null default 'student'
              check (role in ('student', 'faculty', 'admin')),
  created_at  timestamptz not null default now()
);

-- 2) Auto-create a profile whenever a new user signs up.
--    SECURITY DEFINER lets the trigger insert past row-level security.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) Row-level security: a user can read and update only their own profile.
--    (Admin-wide visibility comes in a later step.)
alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Note: inserts are handled by the trigger above (security definer),
-- so no public INSERT policy is needed.
