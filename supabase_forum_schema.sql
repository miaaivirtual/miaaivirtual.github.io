-- ============================================================================
-- MIA AI ACADEMY & COMMUNITY HUB — SUPABASE FORUM SCHEMA (FREE TIER READY)
-- Cost: 0 €/month (Supabase Free Tier supports up to 50,000 Monthly Active Users)
-- ============================================================================
--
-- ============================================================================
-- 🇵🇹 INSTRUÇÕES DE CONFIGURAÇÃO EM 3 MINUTOS (PARA O PEDRO)
-- ============================================================================
-- 1. Vai a https://supabase.com e cria um projeto gratuito ("New Project").
--    Escolhe a região mais próxima (ex.: Frankfurt / London).
-- 2. No menu lateral, abre "SQL Editor" -> "New query", cola TODO este ficheiro
--    e clica em "Run". Todas as tabelas, triggers e políticas RLS serão criadas.
-- 3. Ativa o Login com Google em 1 clique:
--    - Vai a "Authentication" -> "Providers" -> "Google" -> ativa "Enable".
--    - Cola o Client ID e Client Secret da Google Cloud Console
--      (Authorized Redirect URI: https://<TEU-PROJECT-REF>.supabase.co/auth/v1/callback).
--    - Em "Authentication" -> "URL Configuration", adiciona o teu domínio em
--      "Site URL" e "Redirect URLs" (ex.: https://miaaivirtual.github.io/community.html).
-- 4. Vai a "Project Settings" -> "API" e copia:
--    - Project URL       -> cola em SUPABASE_URL no topo de community.js
--    - anon / public key -> cola em SUPABASE_ANON_KEY no topo de community.js
-- 5. (Opcional) Para te tornares Admin do fórum, depois de fazeres o 1.º login:
--    UPDATE public.profiles SET role = 'admin' WHERE id = '<TEU_USER_UUID>';
--
-- ============================================================================
-- 🇬🇧 3-MINUTE SETUP INSTRUCTIONS (ENGLISH)
-- ============================================================================
-- 1. Create a free project at https://supabase.com ("New Project").
-- 2. Open "SQL Editor" -> "New query", paste this entire file, and click "Run".
-- 3. Enable 1-Click Google Sign-In:
--    - Go to "Authentication" -> "Providers" -> "Google" -> Toggle ON.
--    - Paste your Google OAuth Client ID & Secret from Google Cloud Console
--      (Callback URL: https://<YOUR-PROJECT-REF>.supabase.co/auth/v1/callback).
--    - Under "Authentication" -> "URL Configuration", add your site URL and
--      community.html redirect URL.
-- 4. Copy "Project URL" and "anon public" key from "Project Settings" -> "API"
--    into the top of `community.js`.
-- 5. Done! The forum automatically switches from Preview Mode to Live Google Auth.
-- ============================================================================

-- Required extension for UUID generation
create extension if not exists pgcrypto;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- 1.1 Public user profiles (synced automatically on Google Sign-In)
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Community Member',
  avatar_url   text,
  role         text not null default 'member' check (role in ('member', 'mod', 'admin')),
  created_at   timestamptz not null default now()
);

-- 1.2 Forum threads
create table if not exists public.threads (
  id            uuid primary key default gen_random_uuid(),
  author_id     uuid references auth.users(id) on delete set null,
  author_name   text not null,
  author_avatar text,
  category      text not null check (
    category in ('scam-alerts', 'ai-prompts', 'tech-help', 'free-tools', 'angel-devil')
  ),
  title         text not null check (char_length(trim(title)) between 4 and 180),
  body          text not null check (char_length(trim(body)) between 10 and 8000),
  lang          text not null default 'en' check (lang in ('en', 'pt')),
  upvotes_count integer not null default 0 check (upvotes_count >= 0),
  replies_count integer not null default 0 check (replies_count >= 0),
  is_pinned     boolean not null default false,
  is_solved     boolean not null default false,
  created_at    timestamptz not null default now()
);

-- 1.3 Thread replies
create table if not exists public.replies (
  id            uuid primary key default gen_random_uuid(),
  thread_id     uuid not null references public.threads(id) on delete cascade,
  author_id     uuid references auth.users(id) on delete set null,
  author_name   text not null,
  author_avatar text,
  body          text not null check (char_length(trim(body)) between 2 and 5000),
  is_solution   boolean not null default false,
  created_at    timestamptz not null default now()
);

-- 1.4 Thread upvotes (one vote per user per thread)
create table if not exists public.thread_upvotes (
  thread_id  uuid not null references public.threads(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (thread_id, user_id)
);

-- ============================================================================
-- 2. INDEXES (FAST SORTING & FILTERING)
-- ============================================================================
create index if not exists idx_threads_category      on public.threads (category);
create index if not exists idx_threads_created_at    on public.threads (created_at desc);
create index if not exists idx_threads_upvotes_count on public.threads (upvotes_count desc);
create index if not exists idx_threads_pinned_new    on public.threads (is_pinned desc, created_at desc);
create index if not exists idx_replies_thread_id     on public.replies (thread_id, created_at asc);

-- ============================================================================
-- 3. HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

-- Check if a user is an admin or moderator
create or replace function public.is_staff(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = uid and role in ('admin', 'mod')
  );
$$;

-- Automatically create a profile when a user signs in with Google for the first time
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1),
      'Community Member'
    ),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    )
  )
  on conflict (id) do update
  set
    display_name = excluded.display_name,
    avatar_url   = coalesce(excluded.avatar_url, public.profiles.avatar_url);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Maintain threads.upvotes_count cleanly via trigger
create or replace function public.sync_thread_upvotes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.threads
    set upvotes_count = upvotes_count + 1
    where id = new.thread_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.threads
    set upvotes_count = greatest(0, upvotes_count - 1)
    where id = old.thread_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_thread_upvotes_insert on public.thread_upvotes;
create trigger trg_thread_upvotes_insert
  after insert on public.thread_upvotes
  for each row execute function public.sync_thread_upvotes_count();

drop trigger if exists trg_thread_upvotes_delete on public.thread_upvotes;
create trigger trg_thread_upvotes_delete
  after delete on public.thread_upvotes
  for each row execute function public.sync_thread_upvotes_count();

-- Maintain threads.replies_count cleanly via trigger
create or replace function public.sync_thread_replies_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.threads
    set replies_count = replies_count + 1
    where id = new.thread_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.threads
    set replies_count = greatest(0, replies_count - 1)
    where id = old.thread_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_replies_insert on public.replies;
create trigger trg_replies_insert
  after insert on public.replies
  for each row execute function public.sync_thread_replies_count();

drop trigger if exists trg_replies_delete on public.replies;
create trigger trg_replies_delete
  after delete on public.replies
  for each row execute function public.sync_thread_replies_count();

-- Automatically mark thread as solved if a reply is marked as solution
create or replace function public.sync_thread_solved_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.threads
  set is_solved = exists (
    select 1 from public.replies
    where thread_id = coalesce(new.thread_id, old.thread_id)
      and is_solution = true
  )
  where id = coalesce(new.thread_id, old.thread_id);
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_replies_solution_sync on public.replies;
create trigger trg_replies_solution_sync
  after insert or update of is_solution or delete on public.replies
  for each row execute function public.sync_thread_solved_status();

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.profiles       enable row level security;
alter table public.threads        enable row level security;
alter table public.replies        enable row level security;
alter table public.thread_upvotes enable row level security;

-- ---- PROFILES ----
drop policy if exists "Profiles are publicly readable" on public.profiles;
create policy "Profiles are publicly readable"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id and role = 'member');

drop policy if exists "Users can update own profile without role escalation" on public.profiles;
create policy "Users can update own profile without role escalation"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id or public.is_staff(auth.uid()))
  with check (
    (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()))
    or public.is_staff(auth.uid())
  );

-- ---- THREADS ----
drop policy if exists "Threads are publicly readable" on public.threads;
create policy "Threads are publicly readable"
  on public.threads for select
  using (true);

drop policy if exists "Authenticated users can create threads" on public.threads;
create policy "Authenticated users can create threads"
  on public.threads for insert
  to authenticated
  with check (
    auth.uid() = author_id
    and (is_pinned = false or public.is_staff(auth.uid()))
  );

drop policy if exists "Authors and staff can update threads" on public.threads;
create policy "Authors and staff can update threads"
  on public.threads for update
  to authenticated
  using (auth.uid() = author_id or public.is_staff(auth.uid()))
  with check (
    (auth.uid() = author_id and (is_pinned = false or public.is_staff(auth.uid())))
    or public.is_staff(auth.uid())
  );

drop policy if exists "Authors and staff can delete threads" on public.threads;
create policy "Authors and staff can delete threads"
  on public.threads for delete
  to authenticated
  using (auth.uid() = author_id or public.is_staff(auth.uid()));

-- ---- REPLIES ----
drop policy if exists "Replies are publicly readable" on public.replies;
create policy "Replies are publicly readable"
  on public.replies for select
  using (true);

drop policy if exists "Authenticated users can create replies" on public.replies;
create policy "Authenticated users can create replies"
  on public.replies for insert
  to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "Authors, thread owners, and staff can update replies" on public.replies;
create policy "Authors, thread owners, and staff can update replies"
  on public.replies for update
  to authenticated
  using (
    auth.uid() = author_id
    or public.is_staff(auth.uid())
    or exists (
      select 1 from public.threads t
      where t.id = thread_id and t.author_id = auth.uid()
    )
  );

drop policy if exists "Authors and staff can delete replies" on public.replies;
create policy "Authors and staff can delete replies"
  on public.replies for delete
  to authenticated
  using (auth.uid() = author_id or public.is_staff(auth.uid()));

-- ---- THREAD UPVOTES ----
drop policy if exists "Upvotes are publicly readable" on public.thread_upvotes;
create policy "Upvotes are publicly readable"
  on public.thread_upvotes for select
  using (true);

drop policy if exists "Authenticated users can upvote" on public.thread_upvotes;
create policy "Authenticated users can upvote"
  on public.thread_upvotes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove own upvote" on public.thread_upvotes;
create policy "Users can remove own upvote"
  on public.thread_upvotes for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 5. EXPLICIT TABLE GRANTS (REQUIRED FOR SUPABASE PUBLISHABLE / ANON KEYS)
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.threads, public.replies, public.thread_upvotes to anon, authenticated;
grant insert, update, delete on public.profiles, public.threads, public.replies, public.thread_upvotes to authenticated;
