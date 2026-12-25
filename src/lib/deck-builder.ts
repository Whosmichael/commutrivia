import { CURATED_QUESTIONS } from "@/data/questions";
import { ALL_CATEGORIES } from "@/lib/categories";
import { deriveSubSeed, generateMathQuestion, mulberry32 } from "@/lib/math-generator";
import type {
  Category,
  Difficulty,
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
  if (tripDifficulty === "easy") {
    return ["easy", "medium", "hard"];
  }
  if (tripDifficulty === "hard") {
    return ["hard", "medium", "easy"];
  }
  // Mixed: ramp gently across the commute (early stops easy, middle medium, late medium/hard)
  const progress = stopIndex / Math.max(1, totalStops - 1);
  if (progress < 0.35) return ["easy", "medium", "hard"];
  if (progress < 0.75) return ["medium", "easy", "hard"];
  return ["hard", "medium", "easy"];
}

export interface BuildDeckInput {
  categories: Category[];
  stopCount: StopCount;
  tripDifficulty: TripDifficulty;
  seed: number;
}

/**
 * Builds a deterministic, duplicate-free deck of `stopCount` questions across the
 * selected transit lines. Procedurally generates seeded math questions whenever
 * a stop lands on the `math` line.
 */
export function buildSessionDeck({
  categories,
  stopCount,
  tripDifficulty,
  seed,
}: BuildDeckInput): TriviaQuestion[] {
  const activeCategories: Category[] =
    categories.length > 0 ? categories : ALL_CATEGORIES;

  const rng = mulberry32(seed >>> 0);

  // Distribute stops evenly across selected categories, then shuffle category slots
  const shuffledCats = seededShuffle(activeCategories, rng);
  const categorySlots: Category[] = [];
  for (let i = 0; i < stopCount; i++) {
    categorySlots.push(shuffledCats[i % shuffledCats.length]);
  }
  const orderedCategorySlots = seededShuffle(categorySlots, rng);

  // Pre-shuffle curated pools per category so picks are random yet deterministic
  const curatedByCategory = new Map<Category, TriviaQuestion[]>();
  for (const cat of activeCategories) {
    if (cat === "math") continue;
    const pool = CURATED_QUESTIONS.filter((q) => q.category === cat);
    curatedByCategory.set(cat, seededShuffle(pool, rng));
  }

  const usedIds = new Set<string>();
  const deck: TriviaQuestion[] = [];
  let mathCounter = 0;

  for (let stopIdx = 0; stopIdx < stopCount; stopIdx++) {
    const cat = orderedCategorySlots[stopIdx];
    const preferredDiffs = difficultyOrderForTrip(
      tripDifficulty,
      stopIdx,
      stopCount
    );

    if (cat === "math") {
      const targetDiff = preferredDiffs[0];
      const mathSeed = deriveSubSeed(seed, 100 + mathCounter);
      const q = generateMathQuestion(mathSeed, targetDiff, mathCounter);
      mathCounter += 1;
      usedIds.add(q.id);
      deck.push(q);
      continue;
    }

    const catPool = curatedByCategory.get(cat) ?? [];
    let picked: TriviaQuestion | undefined;

    for (const diff of preferredDiffs) {
      picked = catPool.find((q) => q.difficulty === diff && !usedIds.has(q.id));
      if (picked) break;
    }

    if (!picked) {
      // Fallback to any unused question in selected categories, or procedural math
      for (const fallbackCat of shuffledCats) {
        if (fallbackCat === "math") continue;
        const pool = curatedByCategory.get(fallbackCat) ?? [];
        picked = pool.find((q) => !usedIds.has(q.id));
        if (picked) break;
      }
    }

    if (!picked) {
      const mathSeed = deriveSubSeed(seed, 500 + mathCounter);
      picked = generateMathQuestion(mathSeed, preferredDiffs[0], mathCounter);
      mathCounter += 1;
    }

    usedIds.add(picked.id);
    deck.push(picked);
  }

  return deck;
}
