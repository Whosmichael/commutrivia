export type Category =
  | "general"
  | "music"
  | "math"
  | "science"
  | "history"
  | "movies"
  | "pop_culture_id";

export type Difficulty = "easy" | "medium" | "hard";

export type TripDifficulty = "easy" | "mixed" | "hard";

export type Language = "id" | "en";

export type StopCount = 5 | 10;

export type ThemeMode = "day" | "night";

export interface BilingualText {
  id: string;
  en: string;
}

export type QuadTuple<T> = [T, T, T, T];

export interface BilingualOptions {
  id: QuadTuple<string>;
  en: QuadTuple<string>;
}

export interface TriviaQuestion {
  id: string;
  category: Category;
  difficulty: Difficulty;
  prompt: BilingualText;
  options: BilingualOptions;
  correctIndex: 0 | 1 | 2 | 3;
  stationNote: BilingualText;
}

export interface AnswerRecord {
  question: TriviaQuestion;
  selectedIndex: 0 | 1 | 2 | 3 | null;
  isCorrect: boolean;
  timeTakenMs: number;
  basePoints: number;
  speedBonus: number;
  multiplier: number;
  pointsEarned: number;
  streakAfter: number;
}
