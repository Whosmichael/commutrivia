import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecordTripInput {
  score: number;
  answeredCount: number;
  correctCount: number;
  maxSessionStreak: number;
  xpEarned: number;
}

interface StatsState {
  tripsCompleted: number;
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  totalXp: number;
  bestScore: number;

  recordCompletedTrip: (trip: RecordTripInput) => void;
}

export const useStatsStore = create<StatsState>()(
  persist(
    (set) => ({
      tripsCompleted: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      bestStreak: 0,
      totalXp: 0,
      bestScore: 0,

      recordCompletedTrip: ({
        score,
        answeredCount,
        correctCount,
        maxSessionStreak,
        xpEarned,
      }) =>
        set((state) => ({
          tripsCompleted: state.tripsCompleted + 1,
          totalAnswered: state.totalAnswered + answeredCount,
          totalCorrect: state.totalCorrect + correctCount,
          bestStreak: Math.max(state.bestStreak, maxSessionStreak),
          totalXp: state.totalXp + xpEarned,
          bestScore: Math.max(state.bestScore, score),
        })),
    }),
    {
      name: "commutrivia-stats",
    }
  )
);
