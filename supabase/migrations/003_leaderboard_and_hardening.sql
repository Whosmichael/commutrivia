-- =============================================================================
-- commutrivia Phase 4 — All-Time & Weekly Leaderboards + Duplicate Answer Guard
-- =============================================================================

-- 1. Enforce unique (match_id, user_id, stop_index) on human match_answers
create unique index if not exists match_answers_unique_user_stop_idx
  on public.match_answers (match_id, user_id, stop_index)
  where user_id is not null;

-- 2. Partial indexes for Weekly Sprint aggregation (strictly excluding bots)
create index if not exists matches_finished_created_idx
  on public.matches (created_at desc)
  where status = 'finished';

create index if not exists match_players_human_lookup_idx
  on public.match_players (match_id, user_id, score, correct_count)
  where is_bot = false and user_id is not null;

-- 3. All-Time XP Leaderboard RPC (SECURITY INVOKER, service_role only)
create or replace function public.get_all_time_leaderboard(
  p_limit int default 20,
  p_user_id uuid default null
)
returns table (
  rank bigint,
  user_id uuid,
  display_name text,
  home_line text,
  metric_score bigint,
  games_count int,
  best_streak int,
  is_self boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  with ranked as (
    select
      row_number() over (
        order by p.total_xp desc, p.best_streak desc, p.games_played desc, p.created_at asc
      ) as rank,
      p.id as user_id,
      p.display_name,
      p.home_line,
      p.total_xp::bigint as metric_score,
      p.games_played as games_count,
      p.best_streak,
      (p_user_id is not null and p.id = p_user_id) as is_self
    from public.profiles p
    where p.games_played > 0
       or (p_user_id is not null and p.id = p_user_id)
  )
  select
    r.rank,
    r.user_id,
    r.display_name,
    r.home_line,
    r.metric_score,
    r.games_count,
    r.best_streak,
    r.is_self
  from ranked r
  where r.rank <= greatest(1, least(coalesce(p_limit, 20), 100))
     or r.is_self
  order by r.rank asc;
$$;

revoke execute on function public.get_all_time_leaderboard(int, uuid)
  from public, anon, authenticated;
grant execute on function public.get_all_time_leaderboard(int, uuid)
  to service_role;

-- 4. Rolling 7-Day Weekly Sprint Leaderboard RPC (excludes bots; SECURITY INVOKER)
create or replace function public.get_weekly_leaderboard(
  p_limit int default 20,
  p_user_id uuid default null
)
returns table (
  rank bigint,
  user_id uuid,
  display_name text,
  home_line text,
  metric_score bigint,
  games_count int,
  best_streak int,
  is_self boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  with agg as (
    select
      mp.user_id,
      sum(mp.score)::bigint as weekly_score,
      sum(mp.correct_count)::bigint as weekly_correct,
      count(*)::int as weekly_games
    from public.match_players mp
    join public.matches m on m.id = mp.match_id
    where mp.is_bot = false
      and mp.user_id is not null
      and m.status = 'finished'
      and m.created_at >= (now() - interval '7 days')
    group by mp.user_id
  ),
  ranked as (
    select
      row_number() over (
        order by a.weekly_score desc, a.weekly_correct desc, a.weekly_games desc, p.created_at asc
      ) as rank,
      p.id as user_id,
      p.display_name,
      p.home_line,
      a.weekly_score as metric_score,
      a.weekly_games as games_count,
      p.best_streak,
      (p_user_id is not null and p.id = p_user_id) as is_self
    from agg a
    join public.profiles p on p.id = a.user_id
  )
  select
    r.rank,
    r.user_id,
    r.display_name,
    r.home_line,
    r.metric_score,
    r.games_count,
    r.best_streak,
    r.is_self
  from ranked r
  where r.rank <= greatest(1, least(coalesce(p_limit, 20), 100))
     or r.is_self
  order by r.rank asc;
$$;

revoke execute on function public.get_weekly_leaderboard(int, uuid)
  from public, anon, authenticated;
grant execute on function public.get_weekly_leaderboard(int, uuid)
  to service_role;
