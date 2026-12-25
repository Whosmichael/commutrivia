import { NextResponse } from "next/server";
import { computeTripXp } from "@/lib/scoring";
import { computePeakStreak } from "@/lib/server-battle";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  MatchAnswerRow,
  MatchPlayerRow,
  MatchRow,
  ProfileRow,
} from "@/lib/supabase/types";

interface FinishBattleBody {
  matchId?: unknown;
  markOpponentAbandoned?: unknown;
}

export async function POST(request: Request) {
  const admin = createAdminSupabaseClient();
  const supabase = await createServerSupabaseClient();

  if (!admin || !supabase) {
    return NextResponse.json(
      { error: "supabase_unconfigured" },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }

  let body: FinishBattleBody = {};
  try {
    body = (await request.json()) as FinishBattleBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const matchId = typeof body.matchId === "string" ? body.matchId : "";
  if (!matchId) {
    return NextResponse.json({ error: "missing_match_id" }, { status: 400 });
  }

  const [{ data: match }, { data: rawPlayers }] = await Promise.all([
    admin
      .from("matches")
      .select(
        "id, mode, categories, stop_count, math_seed, question_refs, trip_difficulty, current_stop, stop_started_at, status, created_at"
      )
      .eq("id", matchId)
      .maybeSingle<MatchRow>(),
    admin
      .from("match_players")
      .select(
        "match_id, player_slot, user_id, is_bot, bot_label, score, correct_count, avg_ms, status"
      )
      .eq("match_id", matchId),
  ]);

  const players = (rawPlayers ?? []) as MatchPlayerRow[];
  if (!match || match.mode !== "battle" || players.length < 2) {
    return NextResponse.json({ error: "match_not_found" }, { status: 404 });
  }

  const mePlayer = players.find((p) => p.user_id === user.id);
  if (!mePlayer) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const oppPlayer = players.find(
    (p) => p.player_slot !== mePlayer.player_slot
  )!;

  // Handle 10s disconnect grace expiry on a real human opponent
  if (Boolean(body.markOpponentAbandoned) && !oppPlayer.is_bot) {
    await admin
      .from("match_players")
      .update({ status: "abandoned" })
      .eq("match_id", matchId)
      .eq("player_slot", oppPlayer.player_slot);

    return NextResponse.json({ opponentAbandoned: true });
  }

  const { data: rawAnswers } = await admin
    .from("match_answers")
    .select(
      "match_id, player_slot, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
    )
    .eq("match_id", matchId)
    .order("stop_index", { ascending: true });

  const allAnswers = (rawAnswers ?? []) as MatchAnswerRow[];
  const myAnswers = allAnswers.filter(
    (a) => a.player_slot === mePlayer.player_slot
  );
  const oppAnswers = allAnswers.filter(
    (a) => a.player_slot === oppPlayer.player_slot
  );

  const myScore = myAnswers.reduce((s, r) => s + r.points_awarded, 0);
  const myCorrect = myAnswers.filter((r) => r.is_correct).length;
  const myAvgMs =
    myAnswers.length > 0
      ? Math.round(
          myAnswers.reduce((s, r) => s + r.response_ms, 0) / myAnswers.length
        )
      : 0;
  const myBestStreak = computePeakStreak(myAnswers);

  const oppScore = oppAnswers.reduce((s, r) => s + r.points_awarded, 0);
  const oppCorrect = oppAnswers.filter((r) => r.is_correct).length;
  const oppAvgMs =
    oppAnswers.length > 0
      ? Math.round(
          oppAnswers.reduce((s, r) => s + r.response_ms, 0) / oppAnswers.length
        )
      : 0;
  const oppBestStreak = computePeakStreak(oppAnswers);

  const outcome: "win" | "loss" | "tie" =
    myScore > oppScore ? "win" : myScore < oppScore ? "loss" : "tie";

  const baseXp = computeTripXp({
    correctCount: myCorrect,
    totalScore: myScore,
  });
  const outcomeBonusXp =
    outcome === "win" ? 40 : outcome === "tie" ? 20 : 10;
  const xpEarned = baseXp + outcomeBonusXp;

  // Atomically transition caller's match_players status active -> finished once so XP never double-credits
  const { data: transitioned } = await admin
    .from("match_players")
    .update({
      score: myScore,
      correct_count: myCorrect,
      avg_ms: myAvgMs,
      status: "finished",
    })
    .eq("match_id", matchId)
    .eq("player_slot", mePlayer.player_slot)
    .eq("status", "active")
    .select("player_slot");

  if (oppPlayer.is_bot) {
    await admin
      .from("match_players")
      .update({
        score: oppScore,
        correct_count: oppCorrect,
        avg_ms: oppAvgMs,
        status: "finished",
      })
      .eq("match_id", matchId)
      .eq("player_slot", oppPlayer.player_slot);
  }

  await admin
    .from("matches")
    .update({ status: "finished" })
    .eq("id", matchId);

  if (transitioned && transitioned.length > 0) {
    const { data: profile } = await admin
      .from("profiles")
      .select(
        "id, display_name, home_line, total_xp, games_played, best_streak, is_guest, created_at"
      )
      .eq("id", user.id)
      .maybeSingle<ProfileRow>();

    if (profile) {
      await admin
        .from("profiles")
        .update({
          total_xp: profile.total_xp + xpEarned,
          games_played: profile.games_played + 1,
          best_streak: Math.max(profile.best_streak, myBestStreak),
        })
        .eq("id", user.id);
    }
  }

  // Cumulative per-stop score series for sparkline
  const mySeries: number[] = [];
  const oppSeries: number[] = [];
  let runA = 0;
  let runB = 0;
  for (let i = 0; i < match.stop_count; i++) {
    runA += myAnswers.find((a) => a.stop_index === i)?.points_awarded ?? 0;
    runB += oppAnswers.find((a) => a.stop_index === i)?.points_awarded ?? 0;
    mySeries.push(runA);
    oppSeries.push(runB);
  }

  return NextResponse.json({
    outcome,
    xpEarned,
    my: {
      score: myScore,
      correctCount: myCorrect,
      avgMs: myAvgMs,
      bestStreak: myBestStreak,
      series: mySeries,
    },
    opponent: {
      score: oppScore,
      correctCount: oppCorrect,
      avgMs: oppAvgMs,
      bestStreak: oppBestStreak,
      series: oppSeries,
    },
  });
}
