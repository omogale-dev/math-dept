-- ============================================================
-- MathDept Connect — Step 3+: all remaining features
-- Run this in the Supabase SQL Editor AFTER schema.sql and 02_notices.sql.
-- ============================================================

-- Helper: the current user's role, usable inside policies.
-- SECURITY DEFINER so it can read profiles past RLS without recursion.
create or replace function public.user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

-- ---------- STEP 3: notices become faculty/admin only ----------
drop policy if exists "create notices" on public.notices;
create policy "create notices"
  on public.notices for insert to authenticated
  with check (auth.uid() = author_id and public.user_role() in ('faculty', 'admin'));

drop policy if exists "delete notices" on public.notices;
create policy "delete notices"
  on public.notices for delete to authenticated
  using (author_id = auth.uid() or public.user_role() = 'admin');

-- ---------- ADMIN: let admins update anyone's profile (role) ----------
drop policy if exists "admin updates profiles" on public.profiles;
create policy "admin updates profiles"
  on public.profiles for update to authenticated
  using (public.user_role() = 'admin')
  with check (public.user_role() = 'admin');

-- ---------- TIMETABLE ----------
create table if not exists public.timetable_entries (
  id          uuid primary key default gen_random_uuid(),
  semester    text not null default 'Current',
  day_of_week int  not null check (day_of_week between 1 and 7), -- 1=Mon … 7=Sun
  start_time  time not null,
  end_time    time not null,
  subject     text not null,
  room        text,
  faculty     text,
  created_by  uuid references public.profiles (id),
  created_at  timestamptz not null default now()
);
alter table public.timetable_entries enable row level security;
drop policy if exists "read timetable" on public.timetable_entries;
create policy "read timetable" on public.timetable_entries for select to authenticated using (true);
drop policy if exists "staff manage timetable" on public.timetable_entries;
create policy "staff manage timetable" on public.timetable_entries for all to authenticated
  using (public.user_role() in ('faculty','admin'))
  with check (public.user_role() in ('faculty','admin'));

-- ---------- NOTES & MATERIALS ----------
create table if not exists public.materials (
  id          uuid primary key default gen_random_uuid(),
  subject     text not null,
  category    text not null check (category in ('notes','pyq','reference','syllabus')),
  title       text not null,
  file_path   text not null,            -- path inside the 'materials' storage bucket
  uploaded_by uuid references public.profiles (id),
  created_at  timestamptz not null default now()
);
alter table public.materials enable row level security;
drop policy if exists "read materials" on public.materials;
create policy "read materials" on public.materials for select to authenticated using (true);
drop policy if exists "staff manage materials" on public.materials;
create policy "staff manage materials" on public.materials for all to authenticated
  using (public.user_role() in ('faculty','admin'))
  with check (public.user_role() in ('faculty','admin'));

-- ---------- ASSIGNMENTS + SUBMISSIONS ----------
create table if not exists public.assignments (
  id          uuid primary key default gen_random_uuid(),
  subject     text not null,
  title       text not null,
  description text,
  due_date    timestamptz,
  created_by  uuid references public.profiles (id),
  created_at  timestamptz not null default now()
);
alter table public.assignments enable row level security;
drop policy if exists "read assignments" on public.assignments;
create policy "read assignments" on public.assignments for select to authenticated using (true);
drop policy if exists "staff manage assignments" on public.assignments;
create policy "staff manage assignments" on public.assignments for all to authenticated
  using (public.user_role() in ('faculty','admin'))
  with check (public.user_role() in ('faculty','admin'));

create table if not exists public.submissions (
  id            uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  student_id    uuid not null references public.profiles (id) on delete cascade,
  file_path     text not null,          -- path inside the 'submissions' storage bucket
  submitted_at  timestamptz not null default now(),
  grade         text,
  feedback      text,
  graded_by     uuid references public.profiles (id),
  graded_at     timestamptz,
  unique (assignment_id, student_id)
);
alter table public.submissions enable row level security;
drop policy if exists "read submissions" on public.submissions;
create policy "read submissions" on public.submissions for select to authenticated
  using (student_id = auth.uid() or public.user_role() in ('faculty','admin'));
drop policy if exists "student submits" on public.submissions;
create policy "student submits" on public.submissions for insert to authenticated
  with check (student_id = auth.uid());
drop policy if exists "update submissions" on public.submissions;
create policy "update submissions" on public.submissions for update to authenticated
  using (student_id = auth.uid() or public.user_role() in ('faculty','admin'))
  with check (student_id = auth.uid() or public.user_role() in ('faculty','admin'));

-- ---------- DISCUSSIONS (Q&A) ----------
create table if not exists public.discussions (
  id                 uuid primary key default gen_random_uuid(),
  title              text not null,
  body               text not null,
  author_id          uuid references public.profiles (id),
  accepted_answer_id uuid,
  created_at         timestamptz not null default now()
);
alter table public.discussions enable row level security;
drop policy if exists "read discussions" on public.discussions;
create policy "read discussions" on public.discussions for select to authenticated using (true);
drop policy if exists "create discussions" on public.discussions;
create policy "create discussions" on public.discussions for insert to authenticated
  with check (author_id = auth.uid());
drop policy if exists "update discussions" on public.discussions;
create policy "update discussions" on public.discussions for update to authenticated
  using (author_id = auth.uid() or public.user_role() in ('faculty','admin'))
  with check (author_id = auth.uid() or public.user_role() in ('faculty','admin'));

create table if not exists public.replies (
  id            uuid primary key default gen_random_uuid(),
  discussion_id uuid not null references public.discussions (id) on delete cascade,
  body          text not null,
  author_id     uuid references public.profiles (id),
  created_at    timestamptz not null default now()
);
alter table public.replies enable row level security;
drop policy if exists "read replies" on public.replies;
create policy "read replies" on public.replies for select to authenticated using (true);
drop policy if exists "create replies" on public.replies;
create policy "create replies" on public.replies for insert to authenticated
  with check (author_id = auth.uid());

-- ---------- ATTENDANCE ----------
create table if not exists public.attendance (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  subject    text not null,
  attended   int  not null default 0 check (attended >= 0),
  total      int  not null default 0 check (total >= 0),
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now(),
  unique (student_id, subject)
);
alter table public.attendance enable row level security;
drop policy if exists "read attendance" on public.attendance;
create policy "read attendance" on public.attendance for select to authenticated
  using (student_id = auth.uid() or public.user_role() in ('faculty','admin'));
drop policy if exists "staff manage attendance" on public.attendance;
create policy "staff manage attendance" on public.attendance for all to authenticated
  using (public.user_role() in ('faculty','admin'))
  with check (public.user_role() in ('faculty','admin'));

-- ---------- EVENTS ----------
create table if not exists public.events (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text,
  event_date       timestamptz,
  location         text,
  banner_path      text,                -- path inside the 'banners' storage bucket
  registration_url text,
  created_by       uuid references public.profiles (id),
  created_at       timestamptz not null default now()
);
alter table public.events enable row level security;
drop policy if exists "read events" on public.events;
create policy "read events" on public.events for select to authenticated using (true);
drop policy if exists "staff manage events" on public.events;
create policy "staff manage events" on public.events for all to authenticated
  using (public.user_role() in ('faculty','admin'))
  with check (public.user_role() in ('faculty','admin'));

-- ============================================================
-- STORAGE POLICIES
-- First create three buckets in the dashboard (Storage → New bucket):
--   • materials   (Public)
--   • banners     (Public)
--   • submissions (Private)
-- Then this section wires up who can upload/read.
-- ============================================================

-- materials: staff upload/manage; reading is public (bucket is public).
drop policy if exists "materials staff write" on storage.objects;
create policy "materials staff write" on storage.objects for insert to authenticated
  with check (bucket_id = 'materials' and public.user_role() in ('faculty','admin'));
drop policy if exists "materials staff modify" on storage.objects;
create policy "materials staff modify" on storage.objects for update to authenticated
  using (bucket_id = 'materials' and public.user_role() in ('faculty','admin'));
drop policy if exists "materials staff remove" on storage.objects;
create policy "materials staff remove" on storage.objects for delete to authenticated
  using (bucket_id = 'materials' and public.user_role() in ('faculty','admin'));

-- banners: staff upload; reading is public (bucket is public).
drop policy if exists "banners staff write" on storage.objects;
create policy "banners staff write" on storage.objects for insert to authenticated
  with check (bucket_id = 'banners' and public.user_role() in ('faculty','admin'));

-- submissions: a student uploads into a folder named after their own user id;
-- the student can read their own files, staff can read all of them.
drop policy if exists "submission upload own" on storage.objects;
create policy "submission upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "submission read own or staff" on storage.objects;
create policy "submission read own or staff" on storage.objects for select to authenticated
  using (
    bucket_id = 'submissions'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.user_role() in ('faculty','admin'))
  );
