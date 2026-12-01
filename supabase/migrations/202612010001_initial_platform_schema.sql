-- JLPT N3 platform: initial schema
-- Apply to a fresh Supabase project/self-hosted instance as the database owner.
-- This migration deliberately does NOT modify or import any existing question JSON.

begin;

create extension if not exists pgcrypto;

-- Profiles are created automatically when a Supabase Auth user signs up.
-- Users cannot assign themselves admin/owner roles.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user', 'admin', 'owner')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Helper avoids recursive RLS policies on profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('admin', 'owner')
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'owner'
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_owner() from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_owner() to authenticated;

-- One row per user and logical learning area/file.
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  progress_key text not null,
  progress_data jsonb not null default '{}'::jsonb,
  schema_version integer not null default 1,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, progress_key)
);

create index if not exists user_progress_user_updated_idx
  on public.user_progress (user_id, updated_at desc);

drop trigger if exists user_progress_set_updated_at on public.user_progress;
create trigger user_progress_set_updated_at
before update on public.user_progress
for each row execute function public.set_updated_at();

-- Reports store a snapshot of the context at submission time.
-- content_snapshot is intentionally JSONB so the frontend can send the full
-- question object without changing the source JSON files.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  report_type text not null check (report_type in ('general', 'question', 'vocabulary', 'other')),
  page_url text,
  location text,
  file_name text,
  grammar_id text,
  grammar_name text,
  question_id text,
  content_snapshot jsonb,
  message text,
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'in_progress', 'fixed', 'rejected', 'closed')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reports_user_created_idx
  on public.reports (user_id, created_at desc);
create index if not exists reports_status_created_idx
  on public.reports (status, created_at desc);

drop trigger if exists reports_set_updated_at on public.reports;
create trigger reports_set_updated_at
before update on public.reports
for each row execute function public.set_updated_at();

create table if not exists public.report_replies (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete restrict,
  message text not null check (length(trim(message)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists report_replies_report_created_idx
  on public.report_replies (report_id, created_at asc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  report_id uuid references public.reports(id) on delete set null,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

-- Enable RLS everywhere exposed to the API.
alter table public.profiles enable row level security;
alter table public.user_progress enable row level security;
alter table public.reports enable row level security;
alter table public.report_replies enable row level security;
alter table public.notifications enable row level security;

-- Profiles: user can read self; admins can read all.
drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

-- No general UPDATE policy. Only display_name is granted for authenticated users.
-- Role changes are performed by the database owner through a trusted SQL session.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "profiles_update_display_name" on public.profiles;
create policy "profiles_update_display_name"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Progress: each user owns their rows. Admins may inspect for support purposes.
drop policy if exists "progress_select_own_or_admin" on public.user_progress;
create policy "progress_select_own_or_admin"
on public.user_progress for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "progress_insert_own" on public.user_progress;
create policy "progress_insert_own"
on public.user_progress for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "progress_update_own" on public.user_progress;
create policy "progress_update_own"
on public.user_progress for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "progress_delete_own" on public.user_progress;
create policy "progress_delete_own"
on public.user_progress for delete to authenticated
using (user_id = (select auth.uid()));

-- Reports: users submit and read only their own reports.
-- Admins can read and update all reports.
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
on public.reports for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "reports_select_own_or_admin" on public.reports;
create policy "reports_select_own_or_admin"
on public.reports for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "reports_update_admin" on public.reports;
create policy "reports_update_admin"
on public.reports for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- No user-facing delete policy for reports: audit history is retained.

-- Replies: report owner can read replies on their own report; admins can read all.
drop policy if exists "replies_select_report_owner_or_admin" on public.report_replies;
create policy "replies_select_report_owner_or_admin"
on public.report_replies for select to authenticated
using (
  (select public.is_admin())
  or exists (
    select 1 from public.reports r
    where r.id = report_id and r.user_id = (select auth.uid())
  )
);

drop policy if exists "replies_insert_admin" on public.report_replies;
create policy "replies_insert_admin"
on public.report_replies for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and (select public.is_admin())
);

-- Notifications: users can read and mark their own notifications as read.
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
on public.notifications for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "notifications_update_own_read" on public.notifications;
create policy "notifications_update_own_read"
on public.notifications for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "notifications_insert_admin" on public.notifications;
create policy "notifications_insert_admin"
on public.notifications for insert to authenticated
with check ((select public.is_admin()));

-- API grants. RLS remains the row-level boundary.
grant select, insert, update, delete on public.user_progress to authenticated;
revoke all on public.reports from anon, authenticated;
grant select on public.reports to authenticated;
grant insert (
  user_id, report_type, page_url, location, file_name,
  grammar_id, grammar_name, question_id, content_snapshot, message
) on public.reports to authenticated;
grant update on public.reports to authenticated;
grant select, insert on public.report_replies to authenticated;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (is_read, read_at) on public.notifications to authenticated;
grant insert on public.notifications to authenticated;

commit;
