-- نفّذ هذا الملف من SQL Editor داخل مشروع Supabase.
-- لا تضع service_role key داخل تطبيق الواجهة الأمامية.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null,
  period text not null,
  goal_year integer not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  post_type text not null default 'مهام',
  created_at timestamptz not null default now()
);
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
create policy "profiles readable" on public.profiles for select using (true);
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);
create policy "goals are private to owner" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "posts readable by everyone" on public.posts for select using (true);
create policy "authenticated users create posts" on public.posts for insert with check (auth.uid() = user_id);
create policy "owners update posts" on public.posts for update using (auth.uid() = user_id);
create policy "owners delete posts" on public.posts for delete using (auth.uid() = user_id);
create policy "comments readable" on public.comments for select using (true);
create policy "authenticated users comment" on public.comments for insert with check (auth.uid() = user_id);
create policy "comment owners delete" on public.comments for delete using (auth.uid() = user_id);