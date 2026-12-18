-- العمولة 1%: تعهد عند النشر + تسجيل البيع + دفع بالتحويل البنكي (بذمة البائع)

alter table public.plates add column if not exists commission_accepted_at timestamptz;

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  plate_id uuid references public.plates(id) on delete set null,
  seller_id uuid not null references auth.users(id) on delete cascade,
  plate_note text not null,
  sale_price integer not null check (sale_price > 0),
  commission integer not null check (commission >= 0),
  status text not null default 'due' check (status in ('due','paid_claimed','confirmed')),
  created_at timestamptz not null default now(),
  paid_claimed_at timestamptz,
  confirmed_at timestamptz
);

create table if not exists public.app_settings (
  key text primary key,
  value text not null default ''
);

alter table public.sales enable row level security;
alter table public.app_settings enable row level security;

create policy "sales read own or admin" on public.sales for select using (auth.uid() = seller_id or public.is_admin());
create policy "sales admin update" on public.sales for update using (public.is_admin());
create policy "settings read" on public.app_settings for select using (auth.role() = 'authenticated');
create policy "settings admin write" on public.app_settings for all using (public.is_admin()) with check (public.is_admin());

insert into public.app_settings (key, value) values
  ('bank_name', ''), ('bank_holder', ''), ('bank_iban', '')
on conflict do nothing;

-- تسجيل البيع: يحسب العمولة 1% من الخادم (ما يقدر العميل يغيّرها) ويحذف الإعلان
create or replace function public.record_sale(p_plate_id uuid, p_price integer)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.plates%rowtype;
  sid uuid;
begin
  select * into p from public.plates where id = p_plate_id and seller_id = auth.uid();
  if not found then raise exception 'not your plate'; end if;
  if p_price is null or p_price <= 0 then raise exception 'bad price'; end if;
  insert into public.sales (plate_id, seller_id, plate_note, sale_price, commission)
  values (p.id, auth.uid(), p.digits || ' ' || p.letters || ' - ' || p.city, p_price, round(p_price * 0.01))
  returning id into sid;
  delete from public.plates where id = p.id;
  return sid;
end;
$$;

-- البائع يعلن أنه دفع (يتأكد المشرف بعدها)
create or replace function public.claim_paid(p_sale_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.sales
     set status = 'paid_claimed', paid_claimed_at = now()
   where id = p_sale_id and seller_id = auth.uid() and status = 'due';
end;
$$;

revoke all on function public.record_sale(uuid, integer) from public, anon;
revoke all on function public.claim_paid(uuid) from public, anon;
grant execute on function public.record_sale(uuid, integer) to authenticated;
grant execute on function public.claim_paid(uuid) to authenticated;
