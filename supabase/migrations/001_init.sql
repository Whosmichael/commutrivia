-- =============================================================================
-- commutrivia Phase 2 — Initial Schema, Privileges & Strict Row-Level Security
-- =============================================================================

create extension if not exists pgcrypto;

-- Non-exposed schema for internal SECURITY DEFINER helpers & auth triggers
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;

-- =============================================================================
-- 1. profiles
-- =============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 24),
  home_line text not null default 'general' check (
    home_line in ('general', 'music', 'math', 'science', 'history', 'movies')
  ),
  total_xp int not null default 0 check (total_xp >= 0),
  games_played int not null default 0 check (games_played >= 0),
  best_streak int not null default 0 check (best_streak >= 0),
  is_guest boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists profiles_total_xp_idx
  on public.profiles (total_xp desc);

alter table public.profiles enable row level security;

revoke all on public.profiles from public, anon, authenticated;
-- Expose leaderboard-safe columns for SELECT; restrict client UPDATE strictly to display_name & home_line
grant select (id, display_name, home_line, total_xp, games_played, best_streak, is_guest, created_at)
  on public.profiles to anon, authenticated;
grant insert (id, display_name, home_line, is_guest)
  on public.profiles to authenticated;
grant update (display_name, home_line)
  on public.profiles to authenticated;

drop policy if exists "profiles_select_leaderboard" on public.profiles;
create policy "profiles_select_leaderboard"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Auto-provision commuter callsign profile on auth.users sign-up (Anonymous or permanent)
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  prefixes constant text[] := array['KRL', 'MRT', 'LRT', 'TJ', 'EXP', 'RAIL'];
  nouns constant text[] := array['Rider', 'Pulse', 'Sprinter', 'Comet', 'Express', 'Navigator'];
  hash_num bigint;
  prefix_choice text;
  noun_choice text;
  num_suffix int;
  generated_name text;
begin
  hash_num := abs(('x' || substr(replace(new.id::text, '-', ''), 1, 8))::bit(32)::int)::bigint;
  prefix_choice := prefixes[(hash_num % array_length(prefixes, 1)) + 1];
  noun_choice := nouns[((hash_num / 7) % array_length(nouns, 1)) + 1];
  num_suffix := ((hash_num / 43) % 900)::int + 100;
  generated_name := prefix_choice || '-' || noun_choice || '-' || num_suffix::text;

  insert into public.profiles (id, display_name, home_line, is_guest)
  values (
    new.id,
    generated_name,
    'general',
    coalesce(new.is_anonymous, true)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke execute on function private.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_auth_user();

-- =============================================================================
-- 2. questions & questions_public (safe security_invoker view without correct_index)
-- =============================================================================
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  category text not null check (
    category in ('general', 'music', 'science', 'history', 'movies')
  ),
  difficulty text not null check (
    difficulty in ('easy', 'medium', 'hard')
  ),
  prompt_id text not null,
  prompt_en text not null,
  options_id jsonb not null check (
    jsonb_typeof(options_id) = 'array' and jsonb_array_length(options_id) = 4
  ),
  options_en jsonb not null check (
    jsonb_typeof(options_en) = 'array' and jsonb_array_length(options_en) = 4
  ),
  correct_index smallint not null check (correct_index between 0 and 3),
  station_note_id text,
  station_note_en text,
  source text not null default 'curated',
  external_id text unique,
  is_active boolean not null default true
);

create index if not exists questions_active_cat_diff_idx
  on public.questions (category, difficulty)
  where is_active = true;

alter table public.questions enable row level security;

revoke all on public.questions from public, anon, authenticated;
-- Strict column-level grant: anon/authenticated CANNOT select correct_index, station_note_*, or external_id
grant select (id, category, difficulty, prompt_id, prompt_en, options_id, options_en, source, is_active)
  on public.questions to anon, authenticated;

drop policy if exists "questions_select_active" on public.questions;
create policy "questions_select_active"
  on public.questions
  for select
  to anon, authenticated
  using (is_active = true);

create or replace view public.questions_public
with (security_invoker = true)
as
select
  id,
  category,
  difficulty,
  prompt_id,
  prompt_en,
  options_id,
  options_en,
  source
from public.questions
where is_active = true;

revoke all on public.questions_public from public;
grant select on public.questions_public to anon, authenticated, service_role;

-- =============================================================================
-- 3. matches
-- =============================================================================
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('solo', 'battle')),
  categories text[] not null check (cardinality(categories) >= 1),
  stop_count smallint not null check (stop_count in (5, 10)),
  math_seed bigint not null,
  question_refs text[] not null default '{}',
  status text not null check (
    status in ('waiting', 'active', 'finished', 'abandoned')
  ),
  created_at timestamptz not null default now()
);

create index if not exists matches_status_created_idx
  on public.matches (status, created_at desc);

alter table public.matches enable row level security;
revoke all on public.matches from public, anon, authenticated;
grant select (id, mode, categories, stop_count, math_seed, status, created_at)
  on public.matches to authenticated;

-- =============================================================================
-- 4. match_players
-- =============================================================================
create table if not exists public.match_players (
  match_id uuid not null references public.matches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  is_bot boolean not null default false,
  bot_label text,
  score int not null default 0 check (score >= 0),
  correct_count int not null default 0 check (correct_count >= 0),
  avg_ms int check (avg_ms is null or avg_ms >= 0),
  primary key (match_id, user_id)
);

create index if not exists match_players_user_id_idx
  on public.match_players (user_id);

alter table public.match_players enable row level security;
revoke all on public.match_players from public, anon, authenticated;
grant select on public.match_players to authenticated;

-- Non-recursive helper in private schema to verify match participation
create or replace function private.is_match_participant(p_match_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.match_players mp
    where mp.match_id = $1
      and mp.user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_match_participant(uuid) from public, anon;
grant execute on function private.is_match_participant(uuid) to authenticated, service_role;

drop policy if exists "matches_select_participant" on public.matches;
create policy "matches_select_participant"
  on public.matches
  for select
  to authenticated
  using ((select private.is_match_participant(id)));

drop policy if exists "match_players_select_participant" on public.match_players;
create policy "match_players_select_participant"
  on public.match_players
  for select
  to authenticated
  using ((select private.is_match_participant(match_id)));

-- =============================================================================
-- 5. match_answers (server-only scoring audit log)
-- =============================================================================
create table if not exists public.match_answers (
  match_id uuid not null references public.matches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  stop_index smallint not null check (stop_index >= 0),
  question_ref text not null,
  selected_index smallint check (
    selected_index is null or (selected_index between 0 and 3)
  ),
  is_correct boolean not null,
  response_ms int not null check (response_ms >= 0),
  points_awarded int not null default 0 check (points_awarded >= 0),
  created_at timestamptz not null default now(),
  primary key (match_id, user_id, stop_index)
);

create index if not exists match_answers_user_id_idx
  on public.match_answers (user_id);

alter table public.match_answers enable row level security;
revoke all on public.match_answers from public, anon, authenticated;
