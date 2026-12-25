-- =============================================================================
-- commutrivia Phase 3 — 1v1 Battle Mode, BOT Slots & Server-Stamped Timing
-- =============================================================================

-- 1. Extend public.matches with trip_difficulty & server-stamped stop clock
alter table public.matches
  add column if not exists trip_difficulty text not null default 'mixed'
    check (trip_difficulty in ('easy', 'mixed', 'hard')),
  add column if not exists current_stop smallint not null default 0
    check (current_stop >= 0),
  add column if not exists stop_started_at timestamptz not null default now();

grant select (
  id,
  mode,
  categories,
  stop_count,
  math_seed,
  status,
  created_at,
  trip_difficulty,
  current_stop,
  stop_started_at
) on public.matches to authenticated;

-- 2. Upgrade public.match_players to key by (match_id, player_slot) so BOT
--    opponents (is_bot = true, user_id = null) never pollute auth.users/profiles
alter table public.match_players
  add column if not exists player_slot smallint not null default 1
    check (player_slot in (1, 2)),
  add column if not exists status text not null default 'active'
    check (status in ('active', 'finished', 'abandoned'));

alter table public.match_players
  drop constraint if exists match_players_pkey;

alter table public.match_players
  alter column user_id drop not null;

alter table public.match_players
  add constraint match_players_pkey primary key (match_id, player_slot);

create unique index if not exists match_players_unique_human_idx
  on public.match_players (match_id, user_id)
  where user_id is not null;

alter table public.match_players
  drop constraint if exists match_players_bot_identity_chk;

alter table public.match_players
  add constraint match_players_bot_identity_chk check (
    (is_bot = false and user_id is not null)
    or (is_bot = true and user_id is null and bot_label is not null)
  );

grant select on public.match_players to authenticated;

-- 3. Upgrade public.match_answers to key by (match_id, player_slot, stop_index)
--    so server-simulated BOT stop telemetry is audited alongside human players
alter table public.match_answers
  add column if not exists player_slot smallint not null default 1
    check (player_slot in (1, 2));

alter table public.match_answers
  drop constraint if exists match_answers_pkey;

alter table public.match_answers
  alter column user_id drop not null;

alter table public.match_answers
  add constraint match_answers_pkey primary key (match_id, player_slot, stop_index);

revoke all on public.match_answers from public, anon, authenticated;
