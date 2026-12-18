-- صفحة الإدارة: مشرفين + صلاحيات على البلاغات

alter table public.reports add column if not exists handled boolean not null default false;
alter table public.reports add column if not exists note text;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
create policy "admins read self" on public.admins for select using (auth.uid() = user_id);

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create policy "reports admin read"   on public.reports for select using (public.is_admin());
create policy "reports admin update" on public.reports for update using (public.is_admin());
create policy "plates admin delete"  on public.plates  for delete using (public.is_admin());

-- المشرف الأول = أول حساب تم إنشاؤه (صاحب المشروع)
insert into public.admins (user_id)
select id from auth.users order by created_at asc limit 1
on conflict do nothing;
