import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { computeStopScore, QUESTION_TIME_LIMIT_MS } from "@/lib/scoring";
import { decodeMathQuestionRef } from "@/lib/server-solo";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MatchAnswerRow, MatchRow } from "@/lib/supabase/types";
import type { BilingualText } from "@/types/trivia";

interface AnswerRequestBody {
  matchId?: unknown;
  stopIndex?: unknown;
  selectedIndex?: unknown;
  elapsedMs?: unknown;
}

async function resolveGroundTruth(
  admin: NonNullable<ReturnType<typeof createAdminSupabaseClient>>,
  questionRef: string
): Promise<{
  correctIndex: 0 | 1 | 2 | 3;
  stationNote: BilingualText;
} | null> {
  const mathQ = decodeMathQuestionRef(questionRef);
  if (mathQ) {
    return {
      correctIndex: mathQ.correctIndex,
      stationNote: mathQ.stationNote,
    };
  }

  const { data } = await admin
    .from("questions")
    .select("correct_index, station_note_id, station_note_en")
    .eq("id", questionRef)
    .maybeSingle<{
      correct_index: 0 | 1 | 2 | 3;
      station_note_id: string | null;
      station_note_en: string | null;
    }>();

  if (!data) return null;

  return {
    correctIndex: data.correct_index,
    stationNote: {
      id:
        data.station_note_id ??
        "Fakta komuter terverifikasi dari bank soal commutrivia.",
      en:
        data.station_note_en ??
        "Verified commuter trivia fact from the commutrivia station bank.",
    },
  };
}

function computeTrailingStreak(rows: MatchAnswerRow[]): number {
  let streak = 0;
  for (const row of rows) {
    if (row.is_correct) {
      streak += 1;
    } else {
      streak = 0;
    }
  }
  return streak;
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

  const rl = checkRateLimit(`solo-answer:${user.id}`, 20, 10_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  let body: AnswerRequestBody = {};
  try {
    body = (await request.json()) as AnswerRequestBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const matchId = typeof body.matchId === "string" ? body.matchId : "";
  const stopIndex =
    typeof body.stopIndex === "number" && Number.isInteger(body.stopIndex)
      ? body.stopIndex
      : -1;
  const selectedIndex: 0 | 1 | 2 | 3 | null =
    body.selectedIndex === null
      ? null
      : body.selectedIndex === 0 ||
          body.selectedIndex === 1 ||
          body.selectedIndex === 2 ||
          body.selectedIndex === 3
        ? body.selectedIndex
        : null;
  const elapsedMs =
    typeof body.elapsedMs === "number" && Number.isFinite(body.elapsedMs)
      ? body.elapsedMs
      : QUESTION_TIME_LIMIT_MS;

  if (!matchId || stopIndex < 0) {
    return NextResponse.json({ error: "invalid_params" }, { status: 400 });
  }

  // Verify match exists and player owns this Solo session
  const [{ data: match }, { data: membership }] = await Promise.all([
    admin
      .from("matches")
      .select(
        "id, mode, categories, stop_count, math_seed, question_refs, status, created_at"
      )
      .eq("id", matchId)
      .maybeSingle<MatchRow>(),
    admin
      .from("match_players")
      .select("match_id, user_id, score, correct_count")
      .eq("match_id", matchId)
      .eq("user_id", user.id)
      .maybeSingle<{
        match_id: string;
        user_id: string;
        score: number;
        correct_count: number;
      }>(),
  ]);

  if (!match || !membership) {
    return NextResponse.json({ error: "match_not_found" }, { status: 404 });
  }

  if (stopIndex >= match.question_refs.length) {
    return NextResponse.json(
      { error: "stop_out_of_bounds" },
      { status: 400 }
    );
  }

  const questionRef = match.question_refs[stopIndex];
  const truth = await resolveGroundTruth(admin, questionRef);
  if (!truth) {
    return NextResponse.json(
      { error: "question_not_found" },
      { status: 404 }
    );
  }

  // Fetch prior answers to compute authoritative streak & handle idempotent retries
  const { data: priorRows } = await admin
    .from("match_answers")
    .select(
      "match_id, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
    )
    .eq("match_id", matchId)
    .eq("user_id", user.id)
    .order("stop_index", { ascending: true });

  const history = (priorRows ?? []) as MatchAnswerRow[];
  const existingForStop = history.find((r) => r.stop_index === stopIndex);

  if (existingForStop) {
    return NextResponse.json(
      { error: "duplicate_submission" },
      { status: 409 }
    );
  }

  if (match.status !== "active") {
    return NextResponse.json({ error: "match_not_active" }, { status: 409 });
  }

  const priorBeforeStop = history.filter((r) => r.stop_index < stopIndex);
  const currentStreak = computeTrailingStreak(priorBeforeStop);
  const isCorrect =
    selectedIndex !== null && selectedIndex === truth.correctIndex;

  const scored = computeStopScore({
    isCorrect,
    selectedIndex,
    elapsedMs,
    currentStreak,
  });

  const { error: insertErr } = await admin.from("match_answers").insert({
    match_id: matchId,
    player_slot: 1,
    user_id: user.id,
    stop_index: stopIndex,
    question_ref: questionRef,
    selected_index: selectedIndex,
    is_correct: isCorrect,
    response_ms: scored.timeTakenMs,
    points_awarded: scored.pointsEarned,
  });

  if (insertErr) {
    if (insertErr.code === "23505") {
      return NextResponse.json(
        { error: "duplicate_submission" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "answer_record_failed" },
      { status: 500 }
    );
  }

  const newTotalScore =
    priorBeforeStop.reduce((sum, r) => sum + r.points_awarded, 0) +
    scored.pointsEarned;
  const newCorrectCount =
    priorBeforeStop.filter((r) => r.is_correct).length + (isCorrect ? 1 : 0);

  await admin
    .from("match_players")
    .update({
      score: newTotalScore,
      correct_count: newCorrectCount,
    })
    .eq("match_id", matchId)
    .eq("user_id", user.id);

  return NextResponse.json({
    isCorrect,
    correctIndex: truth.correctIndex,
    stationNote: truth.stationNote,
    timeTakenMs: scored.timeTakenMs,
    basePoints: scored.basePoints,
    speedBonus: scored.speedBonus,
    multiplier: scored.multiplier,
    pointsEarned: scored.pointsEarned,
    streakAfter: scored.streakAfter,
    totalScore: newTotalScore,
  });
}
