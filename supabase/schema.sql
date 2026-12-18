-- عالم اللوحات: جداول قاعدة البيانات

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.plates (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  type text not null default 'private' check (type in ('private','public','transport')),
  digits text not null check (digits ~ '^[0-9]{1,4}$'),
  letters text not null,
  price integer not null check (price > 0),
  city text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plate_id uuid not null references public.plates(id) on delete cascade,
  primary key (user_id, plate_id)
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  plate_id uuid not null references public.plates(id) on delete cascade,
  buyer_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  seller_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (plate_id, buyer_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.profiles  enable row level security;
alter table public.plates    enable row level security;
alter table public.favorites enable row level security;
alter table public.chats     enable row level security;
alter table public.messages  enable row level security;

-- الملفات الشخصية: الكل يشوف الاسم، وكل شخص يعدل ملفه فقط
create policy "profiles read" on public.profiles for select using (true);
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles update own" on public.profiles for update using (auth.uid() = id);

-- الإعلانات: الكل يتصفح، والبائع فقط يضيف ويعدل ويحذف إعلاناته
create policy "plates read" on public.plates for select using (true);
create policy "plates insert own" on public.plates for insert with check (auth.uid() = seller_id);
create policy "plates update own" on public.plates for update using (auth.uid() = seller_id);
create policy "plates delete own" on public.plates for delete using (auth.uid() = seller_id);

-- المفضلة: خاصة بصاحبها
create policy "fav read own" on public.favorites for select using (auth.uid() = user_id);
create policy "fav insert own" on public.favorites for insert with check (auth.uid() = user_id);
create policy "fav delete own" on public.favorites for delete using (auth.uid() = user_id);

-- المحادثات: يشوفها المشتري والبائع فقط
create policy "chats read members" on public.chats for select using (auth.uid() in (buyer_id, seller_id));
create policy "chats insert buyer" on public.chats for insert with check (auth.uid() = buyer_id);

create policy "messages read members" on public.messages for select using (
  exists (select 1 from public.chats c where c.id = chat_id and auth.uid() in (c.buyer_id, c.seller_id))
);
create policy "messages insert members" on public.messages for insert with check (
  auth.uid() = sender_id and
  exists (select 1 from public.chats c where c.id = chat_id and auth.uid() in (c.buyer_id, c.seller_id))
);

-- تفعيل الرسائل المباشرة (Realtime)
alter publication supabase_realtime add table public.messages;
