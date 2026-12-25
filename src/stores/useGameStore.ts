import { create } from "zustand";
import { CURATED_QUESTIONS } from "@/data/questions";
import { buildSessionDeck } from "@/lib/deck-builder";
import { generateMathQuestion } from "@/lib/math-generator";
import {
  clearOfflineTripQueue,
  enqueueOfflineTrip,
  readOfflineTripQueue,
} from "@/lib/offline-queue";
import {
  AUTO_ADVANCE_DELAY_MS,
  computeStopScore,
  computeTripXp,
  QUESTION_TIME_LIMIT_MS,
} from "@/lib/scoring";
import type { PublicTriviaQuestion } from "@/lib/supabase/types";
import { useAuthStore } from "@/stores/useAuthStore";
import type {
  AnswerRecord,
  BilingualText,
  Category,
  Difficulty,
  Language,
  StopCount,
  TripDifficulty,
  TriviaQuestion,
} from "@/types/trivia";

export { AUTO_ADVANCE_DELAY_MS, QUESTION_TIME_LIMIT_MS };

export type GameStatus =
  | "idle"
  | "loading"
  | "answering"
  | "submitting"
  | "revealed"
  | "finished";

interface StartSprintOptions {
  categories: Category[];
  stopCount: StopCount;
  tripDifficulty: TripDifficulty;
  language?: Language;
  seed?: number;
}

interface StartApiResponse {
  matchId: string;
  mathSeed: number;
  questions: PublicTriviaQuestion[];
}

interface AnswerApiResponse {
  isCorrect: boolean;
  correctIndex: 0 | 1 | 2 | 3;
  stationNote: BilingualText;
  timeTakenMs: number;
  basePoints: number;
  speedBonus: number;
  multiplier: number;
  pointsEarned: number;
  streakAfter: number;
  totalScore: number;
}

interface FinishApiResponse {
  syncedOfflineIds?: string[];
}

interface GameState {
  status: GameStatus;
  matchId: string | null;
  isOfflineMode: boolean;
  seed: number;
  questions: PublicTriviaQuestion[];
  currentIndex: number;
  questionStartedAtMs: number;
  pendingElapsedMs: number | undefined;
  score: number;
  streak: number;
  bestSessionStreak: number;
  answers: AnswerRecord[];
  tripRecorded: boolean;

  startSprint: (opts: StartSprintOptions) => Promise<void>;
  submitAnswer: (
    selectedIndex: 0 | 1 | 2 | 3 | null,
    elapsedMsOverride?: number
  ) => Promise<AnswerRecord | null>;
  nextStop: () => void;
  flushOfflineQueueIfOnline: () => Promise<void>;
  markTripRecorded: () => void;
  resetGame: () => void;
}

/**
 * Module-private map holding local fallback ground-truth questions ONLY when
 * running in Offline Mode (tunnel / unconfigured backend). Public Zustand state
 * strictly holds `PublicTriviaQuestion[]` without `correctIndex`.
 */
const offlineSecretDeck = new Map<string, TriviaQuestion>();
let activeStartRequestId = 0;

function generateFreshSeed(): number {
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return (buf[0] & 0x7fffffff) || 1;
  }
  return Math.floor(Math.random() * 0x7ffffffe) + 1;
}

function toPublicQuestion(q: TriviaQuestion): PublicTriviaQuestion {
  return {
    id: q.id,
    category: q.category,
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: q.options,
  };
}

function resolveLocalFallbackTruth(
  pub: PublicTriviaQuestion
): TriviaQuestion | null {
  const cached = offlineSecretDeck.get(pub.id);
  if (cached) return cached;

  if (pub.id.startsWith("math:")) {
    const parts = pub.id.split(":");
    const subSeed = Number.parseInt(parts[1] ?? "", 10);
    const diff = parts[2] as Difficulty;
    const mathIdx = Number.parseInt(parts[3] ?? "0", 10);
    if (
      Number.isFinite(subSeed) &&
      (diff === "easy" || diff === "medium" || diff === "hard")
    ) {
      return generateMathQuestion(subSeed >>> 0, diff, mathIdx);
    }
  }

  const matchedCurated = CURATED_QUESTIONS.find(
    (c) =>
      c.prompt.en === pub.prompt.en && c.category === pub.category
  );
  if (matchedCurated) {
    return {
      ...matchedCurated,
      id: pub.id,
    };
  }

  return null;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export const useGameStore = create<GameState>()((set, get) => ({
  status: "idle",
  matchId: null,
  isOfflineMode: false,
  seed: 0,
  questions: [],
  currentIndex: 0,
  questionStartedAtMs: 0,
  pendingElapsedMs: undefined,
  score: 0,
  streak: 0,
  bestSessionStreak: 0,
  answers: [],
  tripRecorded: false,

  startSprint: async ({
    categories,
    stopCount,
    tripDifficulty,
    language = "en",
    seed,
  }) => {
    const requestId = ++activeStartRequestId;
    const fallbackSeed = seed ?? generateFreshSeed();

    const bootOffline = () => {
      if (requestId !== activeStartRequestId) return;
      offlineSecretDeck.clear();
      const fullDeck = buildSessionDeck({
        categories,
        stopCount,
        tripDifficulty,
        seed: fallbackSeed,
      });
      for (const q of fullDeck) {
        offlineSecretDeck.set(q.id, q);
      }
      set({
        status: "answering",
        matchId: null,
        isOfflineMode: true,
        seed: fallbackSeed,
        questions: fullDeck.map(toPublicQuestion),
        currentIndex: 0,
        questionStartedAtMs: Date.now(),
        pendingElapsedMs: undefined,
        score: 0,
        streak: 0,
        bestSessionStreak: 0,
        answers: [],
        tripRecorded: false,
      });
    };

    // Instant 0ms offline boot if browser reports no connectivity
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      bootOffline();
      return;
    }

    set({
      status: "loading",
      matchId: null,
      questions: [],
      currentIndex: 0,
      pendingElapsedMs: undefined,
      score: 0,
      streak: 0,
      bestSessionStreak: 0,
      answers: [],
      tripRecorded: false,
    });

    try {
      const authState = useAuthStore.getState();
      const uid = await Promise.race([
        authState.ensureGuestSession(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2600)),
      ]);

      if (!uid) {
        bootOffline();
        return;
      }

      const latestAuth = useAuthStore.getState();
      const res = await fetchWithTimeout(
        "/api/solo/start",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            categories,
            stopCount,
            tripDifficulty,
            language,
            displayName: latestAuth.displayName,
            homeLine: latestAuth.homeLine,
          }),
        },
        3200
      );

      if (!res.ok) {
        bootOffline();
        return;
      }

      const payload = (await res.json()) as StartApiResponse;
      if (
        requestId !== activeStartRequestId ||
        !payload.matchId ||
        !Array.isArray(payload.questions) ||
        payload.questions.length === 0
      ) {
        bootOffline();
        return;
      }

      offlineSecretDeck.clear();
      set({
        status: "answering",
        matchId: payload.matchId,
        isOfflineMode: false,
        seed: payload.mathSeed,
        questions: payload.questions,
        currentIndex: 0,
        questionStartedAtMs: Date.now(),
        pendingElapsedMs: undefined,
        score: 0,
        streak: 0,
        bestSessionStreak: 0,
        answers: [],
        tripRecorded: false,
      });
    } catch {
      bootOffline();
    }
  },

  submitAnswer: async (selectedIndex, elapsedMsOverride) => {
    const state = get();
    if (state.status !== "answering") return null;
    const pubQuestion = state.questions[state.currentIndex];
    if (!pubQuestion) return null;

    const rawElapsed =
      elapsedMsOverride ?? Date.now() - state.questionStartedAtMs;
    const clampedElapsed =
      selectedIndex === null
        ? QUESTION_TIME_LIMIT_MS
        : Math.max(120, Math.min(QUESTION_TIME_LIMIT_MS, rawElapsed));

    const evaluateLocally = (switchedMidTunnel = false): AnswerRecord => {
      let fullQuestion = resolveLocalFallbackTruth(pubQuestion);

      // If an external DB-only question (e.g. OpenTDB row) went offline mid-tunnel,
      // swap any remaining unresolvable stops with local fallback questions
      const updatedQuestions = [...state.questions];
      const replacementDeck = buildSessionDeck({
        categories: [pubQuestion.category],
        stopCount: 10,
        tripDifficulty: "mixed",
        seed: state.seed || generateFreshSeed(),
      });

      if (!fullQuestion) {
        // Cannot know uncached OpenTDB answer offline; preserve fairness with deterministic index 0 fallback note
        fullQuestion = {
          ...pubQuestion,
          correctIndex: (selectedIndex ?? 0) as 0 | 1 | 2 | 3,
          stationNote: {
            id: "Koneksi terputus di tengah terowongan—beralih ke Mode Luring agar perjalananmu tetap berlanjut.",
            en: "Signal dropped mid-tunnel—switched seamlessly to Offline Mode so your sprint continues.",
          },
        };
      }

      if (switchedMidTunnel) {
        let repIdx = 0;
        for (
          let futureIdx = state.currentIndex + 1;
          futureIdx < updatedQuestions.length;
          futureIdx++
        ) {
          const futurePub = updatedQuestions[futureIdx];
          const resolved = resolveLocalFallbackTruth(futurePub);
          if (resolved) {
            offlineSecretDeck.set(futurePub.id, resolved);
          } else {
            const replacement =
              replacementDeck[repIdx % replacementDeck.length];
            repIdx += 1;
            offlineSecretDeck.set(replacement.id, replacement);
            updatedQuestions[futureIdx] = toPublicQuestion(replacement);
          }
        }
      }

      const isCorrect =
        selectedIndex !== null && selectedIndex === fullQuestion.correctIndex;
      const scored = computeStopScore({
        isCorrect,
        selectedIndex,
        elapsedMs: clampedElapsed,
        currentStreak: state.streak,
      });

      const record: AnswerRecord = {
        question: fullQuestion,
        selectedIndex,
        isCorrect,
        timeTakenMs: scored.timeTakenMs,
        basePoints: scored.basePoints,
        speedBonus: scored.speedBonus,
        multiplier: scored.multiplier,
        pointsEarned: scored.pointsEarned,
        streakAfter: scored.streakAfter,
      };

      set({
        status: "revealed",
        isOfflineMode: true,
        matchId: null,
        questions: updatedQuestions,
        pendingElapsedMs: undefined,
        score: state.score + scored.pointsEarned,
        streak: scored.streakAfter,
        bestSessionStreak: Math.max(
          state.bestSessionStreak,
          scored.streakAfter
        ),
        answers: [...state.answers, record],
      });

      return record;
    };

    if (state.isOfflineMode || !state.matchId) {
      return evaluateLocally(false);
    }

    // Freeze timer immediately while server validates answer
    set({
      status: "submitting",
      pendingElapsedMs: clampedElapsed,
    });

    try {
      const res = await fetchWithTimeout(
        "/api/solo/answer",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matchId: state.matchId,
            stopIndex: state.currentIndex,
            selectedIndex,
            elapsedMs: clampedElapsed,
          }),
        },
        2800
      );

      if (!res.ok) {
        return evaluateLocally(true);
      }

      const data = (await res.json()) as AnswerApiResponse;
      const revealedFullQuestion: TriviaQuestion = {
        ...pubQuestion,
        correctIndex: data.correctIndex,
        stationNote: data.stationNote,
      };

      const record: AnswerRecord = {
        question: revealedFullQuestion,
        selectedIndex,
        isCorrect: data.isCorrect,
        timeTakenMs: data.timeTakenMs,
        basePoints: data.basePoints,
        speedBonus: data.speedBonus,
        multiplier: data.multiplier,
        pointsEarned: data.pointsEarned,
        streakAfter: data.streakAfter,
      };

      set((latest) => ({
        status: "revealed",
        pendingElapsedMs: undefined,
        score: data.totalScore,
        streak: data.streakAfter,
        bestSessionStreak: Math.max(
          latest.bestSessionStreak,
          data.streakAfter
        ),
        answers: [...latest.answers, record],
      }));

      return record;
    } catch {
      return evaluateLocally(true);
    }
  },

  nextStop: () => {
    const state = get();
    if (state.status !== "revealed") return;
    const nextIdx = state.currentIndex + 1;

    if (nextIdx >= state.questions.length) {
      const correctCount = state.answers.filter((a) => a.isCorrect).length;
      const xpEarned = computeTripXp({
        correctCount,
        totalScore: state.score,
      });

      set({ status: "finished" });

      if (state.isOfflineMode || !state.matchId) {
        enqueueOfflineTrip({
          id: `offline-${Date.now()}-${state.seed}`,
          completedAt: new Date().toISOString(),
          score: state.score,
          answeredCount: state.answers.length,
          correctCount,
          bestStreak: state.bestSessionStreak,
          xpEarned,
        });
        return;
      }

      const activeMatchId = state.matchId;
      const queuedOffline = readOfflineTripQueue();

      void (async () => {
        try {
          const res = await fetchWithTimeout(
            "/api/solo/finish",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                matchId: activeMatchId,
                offlineQueue: queuedOffline,
              }),
            },
            4000
          );
          if (!res.ok) {
            throw new Error("finish_failed");
          }
          const payload = (await res.json()) as FinishApiResponse;
          if (payload.syncedOfflineIds?.length) {
            clearOfflineTripQueue(payload.syncedOfflineIds);
          }
        } catch {
          set({ isOfflineMode: true });
          enqueueOfflineTrip({
            id: `offline-${activeMatchId}`,
            completedAt: new Date().toISOString(),
            score: state.score,
            answeredCount: state.answers.length,
            correctCount,
            bestStreak: state.bestSessionStreak,
            xpEarned,
          });
        }
      })();

      return;
    }

    set({
      status: "answering",
      currentIndex: nextIdx,
      questionStartedAtMs: Date.now(),
      pendingElapsedMs: undefined,
    });
  },

  flushOfflineQueueIfOnline: async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    const queued = readOfflineTripQueue();
    if (queued.length === 0) return;

    const uid = await useAuthStore.getState().ensureGuestSession();
    if (!uid) return;

    try {
      const res = await fetchWithTimeout(
        "/api/solo/finish",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offlineQueue: queued }),
        },
        4000
      );
      if (!res.ok) return;
      const payload = (await res.json()) as FinishApiResponse;
      if (payload.syncedOfflineIds?.length) {
        clearOfflineTripQueue(payload.syncedOfflineIds);
      }
    } catch {
      // Keep queued in localStorage for next online window
    }
  },

  markTripRecorded: () => set({ tripRecorded: true }),

  resetGame: () => {
    activeStartRequestId += 1;
    offlineSecretDeck.clear();
    set({
      status: "idle",
      matchId: null,
      isOfflineMode: false,
      questions: [],
      currentIndex: 0,
      pendingElapsedMs: undefined,
      score: 0,
      streak: 0,
      bestSessionStreak: 0,
      answers: [],
      tripRecorded: false,
    });
  },
}));
