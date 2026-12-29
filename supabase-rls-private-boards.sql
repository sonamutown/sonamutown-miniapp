-- 자기관리(selfcare-qa)·계정관리(accounts-qa)·인맥관리(contacts-qa)·회의록(meetingnotes-qa)·읽은책(readbooks-qa/readbooks-edit-qa): 글쓰기·글읽기 모두 관리자만
-- Supabase Dashboard > SQL Editor에서 실행 (2026-12-28 사용자 지시)
-- 공개 게시판(community, books-qa 등)은 기존 동작 유지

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
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

create policy "members can post except private" on public.posts
  for insert with check (
    auth.uid() = author_id
    and (
      category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa')
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
    )
  );

create policy "own or admin-private update" on public.posts
  for update
  using (
    (category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa') and auth.uid() = author_id)
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  )
  with check (
    (category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa') and auth.uid() = author_id)
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

create policy "own or admin-private delete" on public.posts
  for delete using (
    (category not in ('selfcare-qa','accounts-qa','contacts-qa','meetingnotes-qa','readbooks-qa','readbooks-edit-qa') and auth.uid() = author_id)
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );
