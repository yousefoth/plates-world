-- رقم الواتساب (اختياري) + سجل التواصل (leads) لإثبات أن الصفقة بدأت من التطبيق

alter table public.profiles add column if not exists whatsapp text
  check (whatsapp is null or whatsapp ~ '^9665[0-9]{8}$');

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  plate_id uuid references public.plates(id) on delete set null,
  buyer_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  seller_id uuid not null references auth.users(id) on delete cascade,
  channel text not null check (channel in ('whatsapp','chat')),
  plate_note text,
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;
create policy "leads insert own" on public.leads for insert with check (auth.uid() = buyer_id);
create policy "leads read parties" on public.leads for select using (auth.uid() in (buyer_id, seller_id) or public.is_admin());
