-- Practice-JLPT: feedback support, indexes and timestamp maintenance.
-- Apply AFTER 202612010001_initial_platform_schema.sql.
-- Safe to prepare on Machine B; do not run against the live DB until backup/review.

begin;

create table if not exists public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  category text not null default 'general'
    check (category in ('general', 'suggestion', 'support', 'other')),
  subject text,
  message text not null check (length(trim(message)) between 5 and 5000),
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'in_progress', 'resolved', 'rejected', 'closed')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists feedbacks_user_created_idx
  on public.feedbacks (user_id, created_at desc);
create index if not exists feedbacks_status_created_idx
  on public.feedbacks (status, created_at desc);

drop trigger if exists feedbacks_set_updated_at on public.feedbacks;
create trigger feedbacks_set_updated_at
before update on public.feedbacks
for each row execute function public.set_updated_at();

alter table public.feedbacks enable row level security;

drop policy if exists "feedbacks_insert_own" on public.feedbacks;
create policy "feedbacks_insert_own"
on public.feedbacks for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "feedbacks_select_own_or_admin" on public.feedbacks;
create policy "feedbacks_select_own_or_admin"
on public.feedbacks for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "feedbacks_update_admin" on public.feedbacks;
create policy "feedbacks_update_admin"
on public.feedbacks for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

revoke all on public.feedbacks from anon, authenticated;
grant select on public.feedbacks to authenticated;
grant insert (user_id, category, subject, message) on public.feedbacks to authenticated;
grant update (status, admin_note) on public.feedbacks to authenticated;

commit;
