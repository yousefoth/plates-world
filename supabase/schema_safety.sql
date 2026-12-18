-- البلاغات والحظر وحذف الحساب (متطلبات آبل)

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plate_id uuid references public.plates(id) on delete set null,
  reported_user_id uuid references auth.users(id) on delete set null,
  reason text not null check (length(reason) between 1 and 500),
  created_at timestamptz not null default now()
);

create table if not exists public.blocks (
  blocker_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

alter table public.reports enable row level security;
alter table public.blocks  enable row level security;

create policy "reports insert own" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "blocks read own"    on public.blocks  for select using (auth.uid() = blocker_id);
create policy "blocks insert own"  on public.blocks  for insert with check (auth.uid() = blocker_id);
create policy "blocks delete own"  on public.blocks  for delete using (auth.uid() = blocker_id);

-- حذف حساب المستخدم وكل بياناته (إعلانات، مفضلة، محادثات) بطلب منه
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
