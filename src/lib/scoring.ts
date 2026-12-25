export const QUESTION_TIME_LIMIT_MS = 12_000;
export const AUTO_ADVANCE_DELAY_MS = 1_800;

export interface StopScoreResult {
  timeTakenMs: number;
  basePoints: number;
  speedBonus: number;
  multiplier: number;
  pointsEarned: number;
  streakAfter: number;
}

export function computeStopScore(params: {
  isCorrect: boolean;
  selectedIndex: number | null;
  elapsedMs: number;
  currentStreak: number;
}): StopScoreResult {
  const timeTakenMs =
    params.selectedIndex === null
      ? QUESTION_TIME_LIMIT_MS
      : Math.max(
          120,
          Math.min(QUESTION_TIME_LIMIT_MS, Math.round(params.elapsedMs))
        );

  if (!params.isCorrect) {
    return {
      timeTakenMs,
      basePoints: 0,
      speedBonus: 0,
      multiplier: 1.0,
      pointsEarned: 0,
      streakAfter: 0,
    };
  }

  const streakAfter = params.currentStreak + 1;
  const basePoints = 100;
  const remainingRatio = Math.max(
    0,
    (QUESTION_TIME_LIMIT_MS - timeTakenMs) / QUESTION_TIME_LIMIT_MS
  );
  const speedBonus = Math.round(100 * remainingRatio);
  const multiplier = Math.min(
    2.0,
    Number((1.0 + 0.25 * (streakAfter - 1)).toFixed(2))
  );
  const pointsEarned = Math.round((basePoints + speedBonus) * multiplier);

  return {
    timeTakenMs,
    basePoints,
    speedBonus,
    multiplier,
    pointsEarned,
    streakAfter,
  };
}

export function computeTripXp(params: {
  correctCount: number;
  totalScore: number;
}): number {
  return params.correctCount * 20 + Math.round(params.totalScore / 25);
}
