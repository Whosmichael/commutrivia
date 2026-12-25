import { NextResponse } from "next/server";
import { getBotReactionMs, simulateBotStopAnswer } from "@/lib/bot-engine";
import { checkRateLimit } from "@/lib/rate-limit";
import { computeStopScore, QUESTION_TIME_LIMIT_MS } from "@/lib/scoring";
import {
  clampAuthoritativeBattleElapsedMs,
  computeTrailingStreak,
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

interface BattleAnswerBody {
  matchId?: unknown;
  stopIndex?: unknown;
  selectedIndex?: unknown;
  elapsedMs?: unknown;
  resolveOnly?: unknown;
  forceResolveTimeout?: unknown;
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

  const rl = checkRateLimit(`battle-answer:${user.id}`, 25, 10_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  let body: BattleAnswerBody = {};
  try {
    body = (await request.json()) as BattleAnswerBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const matchId = typeof body.matchId === "string" ? body.matchId : "";
  const stopIndex =
    typeof body.stopIndex === "number" && Number.isInteger(body.stopIndex)
      ? body.stopIndex
      : -1;
  const resolveOnly = Boolean(body.resolveOnly);
  const forceResolveTimeout = Boolean(body.forceResolveTimeout);

  const rawSelectedIndex: 0 | 1 | 2 | 3 | null =
    body.selectedIndex === 0 ||
    body.selectedIndex === 1 ||
    body.selectedIndex === 2 ||
    body.selectedIndex === 3
      ? body.selectedIndex
      : null;

  const clientElapsedMs =
    typeof body.elapsedMs === "number" && Number.isFinite(body.elapsedMs)
      ? body.elapsedMs
      : QUESTION_TIME_LIMIT_MS;

  if (!matchId || stopIndex < 0) {
    return NextResponse.json({ error: "invalid_params" }, { status: 400 });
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

  if (stopIndex >= match.question_refs.length) {
    return NextResponse.json(
      { error: "stop_out_of_bounds" },
      { status: 400 }
    );
  }

  const mePlayer = players.find((p) => p.user_id === user.id);
  if (!mePlayer) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const oppPlayer = players.find(
    (p) => p.player_slot !== mePlayer.player_slot
  )!;

  const questionRef = match.question_refs[stopIndex];
  const truth = await resolveBattleQuestionTruth(admin, questionRef);
  if (!truth) {
    return NextResponse.json(
      { error: "question_not_found" },
      { status: 404 }
    );
  }

  const { data: existingAnswersRaw } = await admin
    .from("match_answers")
    .select(
      "match_id, player_slot, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
    )
    .eq("match_id", matchId)
    .order("stop_index", { ascending: true });

  let allAnswers = (existingAnswersRaw ?? []) as MatchAnswerRow[];
  let myAnswer = allAnswers.find(
    (a) => a.player_slot === mePlayer.player_slot && a.stop_index === stopIndex
  );
  let oppAnswer = allAnswers.find(
    (a) => a.player_slot === oppPlayer.player_slot && a.stop_index === stopIndex
  );

  // 1. Reject duplicate submission when caller submits directly (!resolveOnly),
  //    backed by Postgres unique index (match_id, user_id, stop_index)
  if (myAnswer && !resolveOnly) {
    return NextResponse.json(
      { error: "duplicate_submission" },
      { status: 409 }
    );
  }

  if (!myAnswer && !resolveOnly) {
    const { effectiveSelectedIndex, effectiveElapsedMs } =
      clampAuthoritativeBattleElapsedMs({
        clientElapsedMs,
        selectedIndex: rawSelectedIndex,
        stopStartedAtIso: match.stop_started_at,
        matchCurrentStop: match.current_stop,
        requestedStop: stopIndex,
      });

    const myPrior = allAnswers.filter(
      (a) =>
        a.player_slot === mePlayer.player_slot && a.stop_index < stopIndex
    );
    const myCurrentStreak = computeTrailingStreak(myPrior);
    const isCorrect =
      effectiveSelectedIndex !== null &&
      effectiveSelectedIndex === truth.correctIndex;

    const scored = computeStopScore({
      isCorrect,
      selectedIndex: effectiveSelectedIndex,
      elapsedMs: effectiveElapsedMs,
      currentStreak: myCurrentStreak,
    });

    const insertedRow: MatchAnswerRow = {
      match_id: matchId,
      player_slot: mePlayer.player_slot,
      user_id: user.id,
      stop_index: stopIndex,
      question_ref: questionRef,
      selected_index: effectiveSelectedIndex,
      is_correct: isCorrect,
      response_ms: scored.timeTakenMs,
      points_awarded: scored.pointsEarned,
      created_at: new Date().toISOString(),
    };

    const { error: insErr } = await admin.from("match_answers").insert({
      match_id: matchId,
      player_slot: mePlayer.player_slot,
      user_id: user.id,
      stop_index: stopIndex,
      question_ref: questionRef,
      selected_index: effectiveSelectedIndex,
      is_correct: isCorrect,
      response_ms: scored.timeTakenMs,
      points_awarded: scored.pointsEarned,
    });

    if (insErr) {
      if (insErr.code === "23505") {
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

    myAnswer = insertedRow;
    allAnswers = [...allAnswers, insertedRow];

    const myNewTotal =
      myPrior.reduce((s, r) => s + r.points_awarded, 0) + scored.pointsEarned;
    const myNewCorrect =
      myPrior.filter((r) => r.is_correct).length + (isCorrect ? 1 : 0);

    await admin
      .from("match_players")
      .update({ score: myNewTotal, correct_count: myNewCorrect })
      .eq("match_id", matchId)
      .eq("player_slot", mePlayer.player_slot);
  }

  // 2. If opponent is a BOT, simulate and persist BOT's answer server-side
  if (oppPlayer.is_bot && !oppAnswer) {
    const oppPrior = allAnswers.filter(
      (a) =>
        a.player_slot === oppPlayer.player_slot && a.stop_index < stopIndex
    );
    const botStreak = computeTrailingStreak(oppPrior);
    const sim = simulateBotStopAnswer({
      mathSeed: match.math_seed,
      stopIndex,
      tripDifficulty: match.trip_difficulty,
      correctIndex: truth.correctIndex,
      botCurrentStreak: botStreak,
    });

    const botRow: MatchAnswerRow = {
      match_id: matchId,
      player_slot: oppPlayer.player_slot,
      user_id: null,
      stop_index: stopIndex,
      question_ref: questionRef,
      selected_index: sim.selectedIndex,
      is_correct: sim.isCorrect,
      response_ms: sim.responseMs,
      points_awarded: sim.pointsEarned,
      created_at: new Date().toISOString(),
    };

    const { error: botErr } = await admin.from("match_answers").upsert(
      {
        match_id: matchId,
        player_slot: oppPlayer.player_slot,
        user_id: null,
        stop_index: stopIndex,
        question_ref: questionRef,
        selected_index: sim.selectedIndex,
        is_correct: sim.isCorrect,
        response_ms: sim.responseMs,
        points_awarded: sim.pointsEarned,
      },
      { onConflict: "match_id,player_slot,stop_index", ignoreDuplicates: true }
    );

    if (!botErr) {
      oppAnswer = botRow;
      allAnswers = [...allAnswers, botRow];

      const botNewTotal =
        oppPrior.reduce((s, r) => s + r.points_awarded, 0) + sim.pointsEarned;
      const botNewCorrect =
        oppPrior.filter((r) => r.is_correct).length + (sim.isCorrect ? 1 : 0);

      await admin
        .from("match_players")
        .update({ score: botNewTotal, correct_count: botNewCorrect })
        .eq("match_id", matchId)
        .eq("player_slot", oppPlayer.player_slot);
    }
  }

  // If vs BOT and human answered faster than BOT's simulated reaction delay (and not yet resolveOnly),
  // withhold reveal for the remaining thinking milliseconds so BOT matches feel genuinely live & leak-free!
  if (oppPlayer.is_bot && myAnswer && !resolveOnly && !forceResolveTimeout) {
    const botDelayMs = getBotReactionMs(
      match.math_seed,
      stopIndex,
      match.trip_difficulty
    );
    if (myAnswer.response_ms + 150 < botDelayMs) {
      return NextResponse.json({
        lockedIn: true,
        bothAnswered: false,
        waitForBotMs: Math.min(6000, botDelayMs - myAnswer.response_ms),
      });
    }
  }

  // 3. If 12s timer expired (forceResolveTimeout) or opponent abandoned, fill missing slots with timeout
  const serverStartedMs = Date.parse(match.stop_started_at);
  const serverClockExpired =
    Number.isFinite(serverStartedMs) &&
    Date.now() - serverStartedMs >= QUESTION_TIME_LIMIT_MS - 400;

  if ((forceResolveTimeout && serverClockExpired) || oppPlayer.status === "abandoned") {
    if (!myAnswer) {
      const timeoutMe: MatchAnswerRow = {
        match_id: matchId,
        player_slot: mePlayer.player_slot,
        user_id: user.id,
        stop_index: stopIndex,
        question_ref: questionRef,
        selected_index: null,
        is_correct: false,
        response_ms: QUESTION_TIME_LIMIT_MS,
        points_awarded: 0,
        created_at: new Date().toISOString(),
      };
      const { data: insertedTimeoutMe } = await admin
        .from("match_answers")
        .upsert(
          {
            match_id: matchId,
            player_slot: mePlayer.player_slot,
            user_id: user.id,
            stop_index: stopIndex,
            question_ref: questionRef,
            selected_index: null,
            is_correct: false,
            response_ms: QUESTION_TIME_LIMIT_MS,
            points_awarded: 0,
          },
          {
            onConflict: "match_id,player_slot,stop_index",
            ignoreDuplicates: true,
          }
        )
        .select(
          "match_id, player_slot, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
        )
        .maybeSingle<MatchAnswerRow>();

      if (insertedTimeoutMe) {
        myAnswer = insertedTimeoutMe;
        allAnswers = [...allAnswers, insertedTimeoutMe];
      } else {
        const { data: existingMe } = await admin
          .from("match_answers")
          .select(
            "match_id, player_slot, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
          )
          .eq("match_id", matchId)
          .eq("player_slot", mePlayer.player_slot)
          .eq("stop_index", stopIndex)
          .maybeSingle<MatchAnswerRow>();
        if (existingMe) {
          myAnswer = existingMe;
          allAnswers = [...allAnswers, existingMe];
        } else {
          myAnswer = timeoutMe;
          allAnswers = [...allAnswers, timeoutMe];
        }
      }
    }

    if (!oppAnswer && (oppPlayer.status === "abandoned" || serverClockExpired)) {
      const timeoutOpp: MatchAnswerRow = {
        match_id: matchId,
        player_slot: oppPlayer.player_slot,
        user_id: oppPlayer.user_id,
        stop_index: stopIndex,
        question_ref: questionRef,
        selected_index: null,
        is_correct: false,
        response_ms: QUESTION_TIME_LIMIT_MS,
        points_awarded: 0,
        created_at: new Date().toISOString(),
      };
      const { data: insertedTimeoutOpp } = await admin
        .from("match_answers")
        .upsert(
          {
            match_id: matchId,
            player_slot: oppPlayer.player_slot,
            user_id: oppPlayer.user_id,
            stop_index: stopIndex,
            question_ref: questionRef,
            selected_index: null,
            is_correct: false,
            response_ms: QUESTION_TIME_LIMIT_MS,
            points_awarded: 0,
          },
          {
            onConflict: "match_id,player_slot,stop_index",
            ignoreDuplicates: true,
          }
        )
        .select(
          "match_id, player_slot, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
        )
        .maybeSingle<MatchAnswerRow>();

      if (insertedTimeoutOpp) {
        oppAnswer = insertedTimeoutOpp;
        allAnswers = [...allAnswers, insertedTimeoutOpp];
      } else {
        // Opponent's legitimate answer arrived right at the deadline; preserve it!
        const { data: existingOpp } = await admin
          .from("match_answers")
          .select(
            "match_id, player_slot, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
          )
          .eq("match_id", matchId)
          .eq("player_slot", oppPlayer.player_slot)
          .eq("stop_index", stopIndex)
          .maybeSingle<MatchAnswerRow>();
        if (existingOpp) {
          oppAnswer = existingOpp;
          allAnswers = [...allAnswers, existingOpp];
        } else {
          oppAnswer = timeoutOpp;
          allAnswers = [...allAnswers, timeoutOpp];
        }
      }
    }
  }

  // Re-check latest opponent answer from DB in case both submitted concurrently within milliseconds
  if (!oppAnswer) {
    const { data: freshOpp } = await admin
      .from("match_answers")
      .select(
        "match_id, player_slot, user_id, stop_index, question_ref, selected_index, is_correct, response_ms, points_awarded, created_at"
      )
      .eq("match_id", matchId)
      .eq("player_slot", oppPlayer.player_slot)
      .eq("stop_index", stopIndex)
      .maybeSingle<MatchAnswerRow>();

    if (freshOpp) {
      oppAnswer = freshOpp;
      allAnswers = [...allAnswers, freshOpp];
    }
  }

  // Strictly withhold correctIndex and opponent choice until BOTH players have answered!
  if (!myAnswer || !oppAnswer) {
    return NextResponse.json({
      lockedIn: Boolean(myAnswer),
      bothAnswered: false,
    });
  }

  // Advance server stop clock (2.0s synchronized reveal window before next stop starts)
  if (match.current_stop === stopIndex && stopIndex + 1 < match.stop_count) {
    const nextStopStarts = new Date(Date.now() + 2000).toISOString();
    await admin
      .from("matches")
      .update({
        current_stop: stopIndex + 1,
        stop_started_at: nextStopStarts,
      })
      .eq("id", matchId)
      .eq("current_stop", stopIndex);
  }

  const myCumulative = allAnswers
    .filter(
      (a) => a.player_slot === mePlayer.player_slot && a.stop_index <= stopIndex
    )
    .reduce((s, r) => s + r.points_awarded, 0);

  const oppCumulative = allAnswers
    .filter(
      (a) =>
        a.player_slot === oppPlayer.player_slot && a.stop_index <= stopIndex
    )
    .reduce((s, r) => s + r.points_awarded, 0);

  const resolvedStop: ResolvedBattleStop = {
    stopIndex,
    correctIndex: truth.correctIndex,
    stationNote: truth.stationNote,
    my: {
      selectedIndex: myAnswer.selected_index,
      isCorrect: myAnswer.is_correct,
      responseMs: myAnswer.response_ms,
      pointsEarned: myAnswer.points_awarded,
      cumulativeScore: myCumulative,
    },
    opponent: {
      selectedIndex: oppAnswer.selected_index,
      isCorrect: oppAnswer.is_correct,
      responseMs: oppAnswer.response_ms,
      pointsEarned: oppAnswer.points_awarded,
      cumulativeScore: oppCumulative,
    },
  };

  return NextResponse.json({
    lockedIn: true,
    bothAnswered: true,
    resolvedStop,
  });
}
