import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { pickBotPersona } from "@/lib/bot-engine";
import { QUESTION_TIME_LIMIT_MS } from "@/lib/scoring";
import { decodeMathQuestionRef, stripSecretFields } from "@/lib/server-solo";
import type {
  BattlePlayerSummary,
  MatchAnswerRow,
  MatchPlayerRow,
  ProfileRow,
  PublicTriviaQuestion,
  QuestionRow,
} from "@/lib/supabase/types";
import type { BilingualText } from "@/types/trivia";

export const MIN_HUMAN_REACTION_MS = 250;

export function computeTrailingStreak(rows: MatchAnswerRow[]): number {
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

export function computePeakStreak(rows: MatchAnswerRow[]): number {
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

/**
 * Validates and clamps client-reported elapsedMs against the server-stamped
 * `stop_started_at` clock to block spoofed instant/slow-timer submissions.
 */
export function clampAuthoritativeBattleElapsedMs(params: {
  clientElapsedMs: number;
  selectedIndex: 0 | 1 | 2 | 3 | null;
  stopStartedAtIso: string;
  matchCurrentStop: number;
  requestedStop: number;
}): {
  effectiveSelectedIndex: 0 | 1 | 2 | 3 | null;
  effectiveElapsedMs: number;
} {
  if (params.selectedIndex === null) {
    return {
      effectiveSelectedIndex: null,
      effectiveElapsedMs: QUESTION_TIME_LIMIT_MS,
    };
  }

  let clamped = Math.max(
    MIN_HUMAN_REACTION_MS,
    Math.min(QUESTION_TIME_LIMIT_MS, Math.round(params.clientElapsedMs))
  );

  const startedMs = Date.parse(params.stopStartedAtIso);
  if (
    Number.isFinite(startedMs) &&
    params.requestedStop === params.matchCurrentStop
  ) {
    const serverWallElapsed = Date.now() - startedMs;
    // Past 12s limit + 3.5s network jitter grace -> treat as timeout
    if (serverWallElapsed > QUESTION_TIME_LIMIT_MS + 3500) {
      return {
        effectiveSelectedIndex: null,
        effectiveElapsedMs: QUESTION_TIME_LIMIT_MS,
      };
    }
    // If client claims >2.5s faster than server wall elapsed, pull up within 2s jitter tolerance
    if (serverWallElapsed > 0 && serverWallElapsed - clamped > 2500) {
      clamped = Math.min(
        QUESTION_TIME_LIMIT_MS,
        Math.max(clamped, serverWallElapsed - 2000)
      );
    }
  }

  return {
    effectiveSelectedIndex: params.selectedIndex,
    effectiveElapsedMs: Math.max(MIN_HUMAN_REACTION_MS, clamped),
  };
}

export async function resolveBattleQuestionTruth(
  admin: SupabaseClient,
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

export async function loadPublicQuestionsForRefs(
  admin: SupabaseClient,
  questionRefs: string[]
): Promise<PublicTriviaQuestion[]> {
  const dbIds = questionRefs.filter((ref) => !ref.startsWith("math:"));
  const dbMap = new Map<string, QuestionRow>();

  if (dbIds.length > 0) {
    const { data } = await admin
      .from("questions")
      .select(
        "id, category, difficulty, prompt_id, prompt_en, options_id, options_en, correct_index, station_note_id, station_note_en, source, external_id, is_active"
      )
      .in("id", dbIds);

    for (const row of (data ?? []) as QuestionRow[]) {
      dbMap.set(row.id, row);
    }
  }

  const result: PublicTriviaQuestion[] = [];
  for (const ref of questionRefs) {
    const mathQ = decodeMathQuestionRef(ref);
    if (mathQ) {
      result.push({
        ...stripSecretFields(mathQ),
        id: ref,
      });
      continue;
    }
    const row = dbMap.get(ref);
    if (row) {
      result.push(stripSecretFields(row));
    }
  }
  return result;
}

export async function buildBattlePlayerSummaries(
  admin: SupabaseClient,
  players: MatchPlayerRow[],
  mathSeed: number
): Promise<BattlePlayerSummary[]> {
  const humanIds = players
    .map((p) => p.user_id)
    .filter((uid): uid is string => typeof uid === "string" && uid.length > 0);

  const profileMap = new Map<string, ProfileRow>();
  if (humanIds.length > 0) {
    const { data } = await admin
      .from("profiles")
      .select(
        "id, display_name, home_line, total_xp, games_played, best_streak, is_guest, created_at"
      )
      .in("id", humanIds);

    for (const prof of (data ?? []) as ProfileRow[]) {
      profileMap.set(prof.id, prof);
    }
  }

  const botPersona = pickBotPersona(mathSeed);

  return players
    .slice()
    .sort((a, b) => a.player_slot - b.player_slot)
    .map((p) => {
      if (p.is_bot) {
        return {
          playerSlot: p.player_slot,
          userId: null,
          displayName: p.bot_label ?? botPersona.botLabel,
          homeLine: botPersona.homeLine,
          isBot: true,
          botLabel: p.bot_label ?? botPersona.botLabel,
          score: p.score,
          correctCount: p.correct_count,
          avgMs: p.avg_ms,
          status: p.status,
        };
      }

      const prof = p.user_id ? profileMap.get(p.user_id) : undefined;
      return {
        playerSlot: p.player_slot,
        userId: p.user_id,
        displayName: prof?.display_name ?? "Commuter",
        homeLine: prof?.home_line ?? "general",
        isBot: false,
        botLabel: null,
        score: p.score,
        correctCount: p.correct_count,
        avgMs: p.avg_ms,
        status: p.status,
      };
    });
}
