-- Fix 2027-01-01: guest boards broke with "permission denied for table profiles"
-- after profiles anon SELECT was revoked for the profiles security policy.
-- Cause: posts policies referenced public.profiles directly, so evaluating
-- them as anon required SELECT on profiles.
-- Fix: use public.is_admin() (security definer, returns only whether the
-- current user is admin) in posts policies, and allow anon/authenticated
-- to execute that boolean check. profiles itself stays locked:
-- own-or-admin select/update, admin delete, anon blocked. Do NOT grant
-- SELECT on profiles to anon.
-- Run in Supabase SQL Editor (project wgtpxscigblediugqqtq).

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "posts readable" on public.posts;
drop policy if exists "members can post" on public.posts;
drop policy if exists "own posts delete" on public.posts;
drop policy if exists "posts readable except private" on public.posts;
drop policy if exists "members can post except private" on public.posts;
drop policy if exists "own or admin-private update" on public.posts;
drop policy if exists "own or admin-private delete" on public.posts;

create policy "posts readable except private" on public.posts
  for select using (
    category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa')
    or public.is_admin()
  );

create policy "members can post except private" on public.posts
  for insert with check (
    auth.uid() = author_id
    and (
      category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa')
      or public.is_admin()
    )
  );

create policy "own or admin-private update" on public.posts
  for update
  using (
    (category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa') and auth.uid() = author_id)
    or public.is_admin()
  )
  with check (
    (category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa') and auth.uid() = author_id)
    or public.is_admin()
  );

create policy "own or admin-private delete" on public.posts
  for delete using (
    (category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa') and auth.uid() = author_id)
    or public.is_admin()
  );

-- Verification: 4 posts policies, none referencing profiles directly;
-- profiles policies unchanged (own-or-admin, anon blocked).
select tablename, policyname, cmd, qual, with_check
from pg_policies
where schemaname = 'public' and tablename in ('posts','profiles')
order by tablename, policyname;

select has_table_privilege('anon', 'public.profiles', 'select') as anon_can_select_profiles,
       has_function_privilege('anon', 'public.is_admin()', 'execute') as anon_can_execute_is_admin;
