import "server-only";

import { ALL_CATEGORIES } from "@/lib/categories";
import { deriveSubSeed, generateMathQuestion, mulberry32 } from "@/lib/math-generator";
import type {
  PublicTriviaQuestion,
  QuestionRow,
  StaticQuestionCategory,
} from "@/lib/supabase/types";
import type {
  Category,
  Difficulty,
  Language,
  StopCount,
  TripDifficulty,
  TriviaQuestion,
} from "@/types/trivia";

function seededShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function difficultyOrderForTrip(
  tripDifficulty: TripDifficulty,
  stopIndex: number,
  totalStops: number
): Difficulty[] {
  if (tripDifficulty === "easy") return ["easy", "medium", "hard"];
  if (tripDifficulty === "hard") return ["hard", "medium", "easy"];
  const progress = stopIndex / Math.max(1, totalStops - 1);
  if (progress < 0.35) return ["easy", "medium", "hard"];
  if (progress < 0.75) return ["medium", "easy", "hard"];
  return ["hard", "medium", "easy"];
}

export function stripSecretFields(q: TriviaQuestion | QuestionRow): PublicTriviaQuestion {
  if ("prompt_id" in q) {
    return {
      id: q.id,
      category: q.category,
      difficulty: q.difficulty,
      prompt: { id: q.prompt_id, en: q.prompt_en },
      options: { id: q.options_id, en: q.options_en },
    };
  }
  return {
    id: q.id,
    category: q.category,
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: q.options,
  };
}

export function encodeMathQuestionRef(
  subSeed: number,
  difficulty: Difficulty,
  mathIndex: number
): string {
  return `math:${subSeed >>> 0}:${difficulty}:${mathIndex}`;
}

export function decodeMathQuestionRef(ref: string): TriviaQuestion | null {
  if (!ref.startsWith("math:")) return null;
  const parts = ref.split(":");
  if (parts.length !== 4) return null;
  const subSeed = Number.parseInt(parts[1] ?? "", 10);
  const diff = parts[2] as Difficulty;
  const mathIndex = Number.parseInt(parts[3] ?? "0", 10);
  if (
    !Number.isFinite(subSeed) ||
    !Number.isFinite(mathIndex) ||
    (diff !== "easy" && diff !== "medium" && diff !== "hard")
  ) {
    return null;
  }
  return generateMathQuestion(subSeed >>> 0, diff, mathIndex);
}

/**
 * Server-side deck assembly from Postgres `questions` rows + seeded math generator.
 * Returns both the opaque `questionRefs` stored on `matches` and the stripped
 * `publicQuestions` safe to send to the browser before answers are submitted.
 */
export function assembleServerDeck(params: {
  categories: Category[];
  stopCount: StopCount;
  tripDifficulty: TripDifficulty;
  language: Language;
  mathSeed: number;
  dbRows: QuestionRow[];
}): {
  questionRefs: string[];
  publicQuestions: PublicTriviaQuestion[];
} {
  const activeCategories =
    params.categories.length > 0 ? params.categories : ALL_CATEGORIES;
  const rng = mulberry32(params.mathSeed >>> 0);

  const shuffledCats = seededShuffle(activeCategories, rng);
  const rawSlots: Category[] = [];
  for (let i = 0; i < params.stopCount; i++) {
    rawSlots.push(shuffledCats[i % shuffledCats.length]);
  }
  const orderedSlots = seededShuffle(rawSlots, rng);

  // Group DB rows by category; when language === 'id', place bilingual 'curated' rows ahead of English-only 'opentdb' rows
  const poolByCategory = new Map<StaticQuestionCategory, QuestionRow[]>();
  for (const cat of activeCategories) {
    if (cat === "math") continue;
    const matching = params.dbRows.filter((r) => r.category === cat);
    if (params.language === "id") {
      const curated = seededShuffle(
        matching.filter((r) => r.source === "curated"),
        rng
      );
      const other = seededShuffle(
        matching.filter((r) => r.source !== "curated"),
        rng
      );
      poolByCategory.set(cat, [...curated, ...other]);
    } else {
      poolByCategory.set(cat, seededShuffle(matching, rng));
    }
  }

  const usedDbIds = new Set<string>();
  const questionRefs: string[] = [];
  const publicQuestions: PublicTriviaQuestion[] = [];
  let mathCounter = 0;

  for (let stopIdx = 0; stopIdx < params.stopCount; stopIdx++) {
    const slotCat = orderedSlots[stopIdx];
    const preferredDiffs = difficultyOrderForTrip(
      params.tripDifficulty,
      stopIdx,
      params.stopCount
    );

    if (slotCat === "math") {
      const diff = preferredDiffs[0];
      const subSeed = deriveSubSeed(params.mathSeed, 100 + mathCounter);
      const mathQ = generateMathQuestion(subSeed, diff, mathCounter);
      const ref = encodeMathQuestionRef(subSeed, diff, mathCounter);
      mathCounter += 1;
      questionRefs.push(ref);
      publicQuestions.push({
        ...stripSecretFields(mathQ),
        id: ref,
      });
      continue;
    }

    const catPool = poolByCategory.get(slotCat) ?? [];
    let pickedRow: QuestionRow | undefined;

    for (const diff of preferredDiffs) {
      pickedRow = catPool.find(
        (r) => r.difficulty === diff && !usedDbIds.has(r.id)
      );
      if (pickedRow) break;
    }

    if (!pickedRow) {
      for (const fallbackCat of shuffledCats) {
        if (fallbackCat === "math") continue;
        const fallbackPool = poolByCategory.get(fallbackCat) ?? [];
        pickedRow = fallbackPool.find((r) => !usedDbIds.has(r.id));
        if (pickedRow) break;
      }
    }

    if (pickedRow) {
      usedDbIds.add(pickedRow.id);
      questionRefs.push(pickedRow.id);
      publicQuestions.push(stripSecretFields(pickedRow));
    } else {
      // Ultimate safeguard if DB table is empty: deterministic procedural math stop
      const diff = preferredDiffs[0];
      const subSeed = deriveSubSeed(params.mathSeed, 500 + mathCounter);
      const mathQ = generateMathQuestion(subSeed, diff, mathCounter);
      const ref = encodeMathQuestionRef(subSeed, diff, mathCounter);
      mathCounter += 1;
      questionRefs.push(ref);
      publicQuestions.push({
        ...stripSecretFields(mathQ),
        id: ref,
      });
    }
  }

  return { questionRefs, publicQuestions };
}
