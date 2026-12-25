import { deriveSubSeed, mulberry32 } from "@/lib/math-generator";
import { computeStopScore } from "@/lib/scoring";
import type { Category, TripDifficulty } from "@/types/trivia";

export interface BotPersona {
  botLabel: string;
  shortName: string;
  homeLine: Category;
}

const BOT_PERSONAS: readonly BotPersona[] = [
  {
    botLabel: "BOT · Express Bot",
    shortName: "Express Bot",
    homeLine: "general",
  },
  {
    botLabel: "BOT · KRL Sprinter",
    shortName: "KRL Sprinter",
    homeLine: "math",
  },
  {
    botLabel: "BOT · MRT Pulse",
    shortName: "MRT Pulse",
    homeLine: "science",
  },
  {
    botLabel: "BOT · Night Liner",
    shortName: "Night Liner",
    homeLine: "movies",
  },
  {
    botLabel: "BOT · TJ Sekut Bot",
    shortName: "TJ Sekut Bot",
    homeLine: "pop_culture_id",
  },
] as const;

export function pickBotPersona(mathSeed: number): BotPersona {
  const rng = mulberry32(deriveSubSeed(mathSeed, 777));
  return BOT_PERSONAS[Math.floor(rng() * BOT_PERSONAS.length)];
}

export function getBotTargetAccuracy(tripDifficulty: TripDifficulty): number {
  switch (tripDifficulty) {
    case "easy":
      return 0.55;
    case "hard":
      return 0.85;
    case "mixed":
    default:
      return 0.72;
  }
}

/**
 * Deterministically computes ONLY the bot's reaction delay (1800ms–7500ms) for a stop.
 * Safe to expose to the client so the VS header can show "Locked in" at a realistic
 * moment without ever leaking whether the bot answered right or which option it picked.
 */
export function getBotReactionMs(
  mathSeed: number,
  stopIndex: number,
  tripDifficulty: TripDifficulty
): number {
  const rng = mulberry32(deriveSubSeed(mathSeed, 1200 + stopIndex));
  const u = rng();
  // Keep strictly within [1800ms, 7500ms]; harder bots react slightly quicker on average
  const minMs = tripDifficulty === "hard" ? 1800 : 2100;
  const maxMs = tripDifficulty === "easy" ? 7500 : 6900;
  return Math.round(minMs + u * (maxMs - minMs));
}

export interface SimulatedBotStop {
  selectedIndex: 0 | 1 | 2 | 3;
  isCorrect: boolean;
  responseMs: number;
  pointsEarned: number;
  streakAfter: number;
}

/**
 * Server/controller-side deterministic BOT answer simulation for a single stop.
 * Accuracy: Easy ~55%, Mixed ~72%, Hard ~85%; reaction time: 1.8s–7.5s.
 */
export function simulateBotStopAnswer(params: {
  mathSeed: number;
  stopIndex: number;
  tripDifficulty: TripDifficulty;
  correctIndex: 0 | 1 | 2 | 3;
  botCurrentStreak: number;
}): SimulatedBotStop {
  const responseMs = getBotReactionMs(
    params.mathSeed,
    params.stopIndex,
    params.tripDifficulty
  );
  const rng = mulberry32(deriveSubSeed(params.mathSeed, 2400 + params.stopIndex));
  const accuracyThreshold = getBotTargetAccuracy(params.tripDifficulty);
  const isCorrect = rng() < accuracyThreshold;

  let selectedIndex: 0 | 1 | 2 | 3 = params.correctIndex;
  if (!isCorrect) {
    const wrongChoices = ([0, 1, 2, 3] as const).filter(
      (idx) => idx !== params.correctIndex
    );
    selectedIndex = wrongChoices[Math.floor(rng() * wrongChoices.length)];
  }

  const scored = computeStopScore({
    isCorrect,
    selectedIndex,
    elapsedMs: responseMs,
    currentStreak: params.botCurrentStreak,
  });

  return {
    selectedIndex,
    isCorrect,
    responseMs: scored.timeTakenMs,
    pointsEarned: scored.pointsEarned,
    streakAfter: scored.streakAfter,
  };
}
