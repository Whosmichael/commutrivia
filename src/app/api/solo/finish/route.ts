import { NextResponse } from "next/server";
import { computeTripXp } from "@/lib/scoring";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MatchAnswerRow, MatchRow, ProfileRow } from "@/lib/supabase/types";

interface OfflineSyncItem {
  id?: unknown;
  score?: unknown;
  answeredCount?: unknown;
  correctCount?: unknown;
  bestStreak?: unknown;
}

interface FinishRequestBody {
  matchId?: unknown;
  offlineQueue?: unknown;
}

function computePeakStreak(rows: MatchAnswerRow[]): number {
  let current = 0;
  let peak = 0;
  for (const row of rows) {
    if (row.is_correct) {
      current += 1;
      if (current > peak) peak = current;
    } else {
      current = 0;
    }
  }
  return peak;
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

  let body: FinishRequestBody = {};
  try {
    body = (await request.json()) as FinishRequestBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const matchId = typeof body.matchId === "string" ? body.matchId : null;
  const offlineItems = Array.isArray(body.offlineQueue)
    ? (body.offlineQueue as OfflineSyncItem[])
    : [];

  let bonusXpToCredit = 0;
  let bonusGamesToCredit = 0;
  let peakStreakCandidate = 0;
  const syncedOfflineIds: string[] = [];

  // Process any queued offline trips safely (bounded sanity caps per trip)
  for (const item of offlineItems.slice(0, 10)) {
    if (typeof item.id !== "string" || !item.id) continue;
    const stops =
      typeof item.answeredCount === "number" && item.answeredCount === 10
        ? 10
        : 5;
    const maxPossibleScore = stops * 400;
    const safeScore = Math.max(
      0,
      Math.min(maxPossibleScore, Math.round(Number(item.score) || 0))
    );
    const safeCorrect = Math.max(
      0,
      Math.min(stops, Math.round(Number(item.correctCount) || 0))
    );
    const safeStreak = Math.max(
      0,
      Math.min(safeCorrect, Math.round(Number(item.bestStreak) || 0))
    );

    bonusXpToCredit += computeTripXp({
      correctCount: safeCorrect,
      totalScore: safeScore,
    });
    bonusGamesToCredit += 1;
    peakStreakCandidate = Math.max(peakStreakCandidate, safeStreak);
    syncedOfflineIds.push(item.id);
  }

  let finishedMatchSummary: {
    matchId: string;
    totalScore: number;
    correctCount: number;
    avgMs: number;
    bestStreak: number;
    xpEarned: number;
  } | null = null;

  if (matchId) {
    const [{ data: match }, { data: player }] = await Promise.all([
      admin
        .from("matches")
        .select(
          "id, mode, categories, stop_count, math_seed, question_refs, status, created_at"
        )
        .eq("id", matchId)
        .maybeSingle<MatchRow>(),
      admin
        .from("match_players")
        .select("match_id, user_id, score, correct_count, avg_ms")
        .eq("match_id", matchId)
        .eq("user_id", user.id)
        .maybeSingle<{
          match_id: string;
          user_id: string;
          score: number;
          correct_count: number;
          avg_ms: number | null;
        }>(),
    ]);

    if (!match || !player) {
      return NextResponse.json({ error: "match_not_found" }, { status: 404 });
    }

    const { data: answerRows } = await admin
      .from("match_answers")
      .select(
        "match_id, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
      )
      .eq("match_id", matchId)
      .eq("user_id", user.id)
      .order("stop_index", { ascending: true });

    const answers = (answerRows ?? []) as MatchAnswerRow[];
    const totalScore = answers.reduce((sum, r) => sum + r.points_awarded, 0);
    const correctCount = answers.filter((r) => r.is_correct).length;
    const avgMs =
      answers.length > 0
        ? Math.round(
            answers.reduce((sum, r) => sum + r.response_ms, 0) / answers.length
          )
        : 0;
    const bestStreak = computePeakStreak(answers);
    const xpEarned = computeTripXp({ correctCount, totalScore });

    if (match.status !== "finished") {
      await Promise.all([
        admin
          .from("matches")
          .update({ status: "finished" })
          .eq("id", matchId),
        admin
          .from("match_players")
          .update({
            score: totalScore,
            correct_count: correctCount,
            avg_ms: avgMs,
          })
          .eq("match_id", matchId)
          .eq("user_id", user.id),
      ]);

      bonusXpToCredit += xpEarned;
      bonusGamesToCredit += 1;
      peakStreakCandidate = Math.max(peakStreakCandidate, bestStreak);
    }

    finishedMatchSummary = {
      matchId,
      totalScore,
      correctCount,
      avgMs,
      bestStreak,
      xpEarned,
    };
  }

  if (bonusGamesToCredit > 0) {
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
          total_xp: profile.total_xp + bonusXpToCredit,
          games_played: profile.games_played + bonusGamesToCredit,
          best_streak: Math.max(profile.best_streak, peakStreakCandidate),
        })
        .eq("id", user.id);
    }
  }

  return NextResponse.json({
    match: finishedMatchSummary,
    syncedOfflineIds,
  });
}
