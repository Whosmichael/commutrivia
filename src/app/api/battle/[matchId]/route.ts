import { NextResponse } from "next/server";
import { getBotReactionMs } from "@/lib/bot-engine";
import {
  buildBattlePlayerSummaries,
  loadPublicQuestionsForRefs,
  resolveBattleQuestionTruth,
} from "@/lib/server-battle";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  MatchAnswerRow,
  MatchPlayerRow,
  MatchRow,
  ResolvedBattleStop,
} from "@/lib/supabase/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ matchId: string }> }
) {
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

  const { matchId } = await context.params;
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
      .eq("match_id", matchId)
      .order("player_slot", { ascending: true }),
  ]);

  const players = (rawPlayers ?? []) as MatchPlayerRow[];
  if (!match || match.mode !== "battle" || players.length < 2) {
    return NextResponse.json({ error: "match_not_found" }, { status: 404 });
  }

  const meRow = players.find((p) => p.user_id === user.id);
  if (!meRow) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const oppRow = players.find((p) => p.player_slot !== meRow.player_slot)!;

  const [publicQuestions, summaries, { data: rawAnswers }] = await Promise.all([
    loadPublicQuestionsForRefs(admin, match.question_refs),
    buildBattlePlayerSummaries(admin, players, match.math_seed),
    admin
      .from("match_answers")
      .select(
        "match_id, player_slot, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
      )
      .eq("match_id", matchId)
      .order("stop_index", { ascending: true }),
  ]);

  const meSummary = summaries.find((s) => s.playerSlot === meRow.player_slot)!;
  const oppSummary = summaries.find(
    (s) => s.playerSlot === oppRow.player_slot
  )!;

  const allAnswers = (rawAnswers ?? []) as MatchAnswerRow[];
  const myAnswers = allAnswers.filter(
    (a) => a.player_slot === meRow.player_slot
  );
  const oppAnswers = allAnswers.filter(
    (a) => a.player_slot === oppRow.player_slot
  );

  const myLockedStops = myAnswers.map((a) => a.stop_index);
  const opponentLockedStops = oppAnswers.map((a) => a.stop_index);

  // Only reveal stops where BOTH players have answered (or opponent abandoned and I answered)
  const resolvedStops: ResolvedBattleStop[] = [];
  let myRunning = 0;
  let oppRunning = 0;

  for (let stopIdx = 0; stopIdx < match.question_refs.length; stopIdx++) {
    const myAns = myAnswers.find((a) => a.stop_index === stopIdx);
    const oppAns = oppAnswers.find((a) => a.stop_index === stopIdx);

    const bothDone =
      Boolean(myAns && oppAns) ||
      Boolean(myAns && oppRow.status === "abandoned");

    if (!bothDone || !myAns) continue;

    const truth = await resolveBattleQuestionTruth(
      admin,
      match.question_refs[stopIdx]
    );
    if (!truth) continue;

    myRunning += myAns.points_awarded;
    oppRunning += oppAns?.points_awarded ?? 0;

    resolvedStops.push({
      stopIndex: stopIdx,
      correctIndex: truth.correctIndex,
      stationNote: truth.stationNote,
      my: {
        selectedIndex: myAns.selected_index,
        isCorrect: myAns.is_correct,
        responseMs: myAns.response_ms,
        pointsEarned: myAns.points_awarded,
        cumulativeScore: myRunning,
      },
      opponent: {
        selectedIndex: oppAns?.selected_index ?? null,
        isCorrect: oppAns?.is_correct ?? false,
        responseMs: oppAns?.response_ms ?? 12000,
        pointsEarned: oppAns?.points_awarded ?? 0,
        cumulativeScore: oppRunning,
      },
    });
  }

  // For BOT matches, send ONLY reaction-delay timings (1.8s–7.5s) — never choices or correctness
  const botReactionScheduleMs = oppRow.is_bot
    ? match.question_refs.map((_, idx) =>
        getBotReactionMs(match.math_seed, idx, match.trip_difficulty)
      )
    : null;

  return NextResponse.json({
    matchId: match.id,
    status: match.status,
    stopCount: match.stop_count,
    tripDifficulty: match.trip_difficulty,
    mathSeed: match.math_seed,
    currentStop: match.current_stop,
    questions: publicQuestions,
    me: meSummary,
    opponent: oppSummary,
    myLockedStops,
    opponentLockedStops,
    resolvedStops,
    botReactionScheduleMs,
  });
}
