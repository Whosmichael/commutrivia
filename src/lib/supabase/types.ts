import type {
  BilingualOptions,
  BilingualText,
  Category,
  Difficulty,
  TripDifficulty,
} from "@/types/trivia";

export type StaticQuestionCategory = Exclude<Category, "math">;

/**
 * Safe client-facing question payload delivered before the player answers.
 * Strictly omits `correctIndex` and `stationNote`.
 */
export interface PublicTriviaQuestion {
  id: string;
  category: Category;
  difficulty: Difficulty;
  prompt: BilingualText;
  options: BilingualOptions;
}

export interface ProfileRow {
  id: string;
  display_name: string;
  home_line: Category;
  total_xp: number;
  games_played: number;
  best_streak: number;
  is_guest: boolean;
  created_at: string;
}

export interface QuestionRow {
  id: string;
  category: StaticQuestionCategory;
  difficulty: Difficulty;
  prompt_id: string;
  prompt_en: string;
  options_id: [string, string, string, string];
  options_en: [string, string, string, string];
  correct_index: 0 | 1 | 2 | 3;
  station_note_id: string | null;
  station_note_en: string | null;
  source: string;
  external_id: string | null;
  is_active: boolean;
}

export interface QuestionPublicRow {
  id: string;
  category: StaticQuestionCategory;
  difficulty: Difficulty;
  prompt_id: string;
  prompt_en: string;
  options_id: [string, string, string, string];
  options_en: [string, string, string, string];
  source: string;
}

export interface MatchRow {
  id: string;
  mode: "solo" | "battle";
  categories: Category[];
  stop_count: number;
  math_seed: number;
  question_refs: string[];
  trip_difficulty: TripDifficulty;
  current_stop: number;
  stop_started_at: string;
  status: "waiting" | "active" | "finished" | "abandoned";
  created_at: string;
}

export interface MatchPlayerRow {
  match_id: string;
  player_slot: 1 | 2;
  user_id: string | null;
  is_bot: boolean;
  bot_label: string | null;
  score: number;
  correct_count: number;
  avg_ms: number | null;
  status: "active" | "finished" | "abandoned";
}

export interface MatchAnswerRow {
  match_id: string;
  player_slot: 1 | 2;
  user_id: string | null;
  stop_index: number;
  question_ref: string;
  selected_index: 0 | 1 | 2 | 3 | null;
  is_correct: boolean;
  response_ms: number;
  points_awarded: number;
  created_at: string;
}

export type BattleReactionEmoji = "👏" | "🤯" | "😅" | "⚡";

export interface BattlePlayerSummary {
  playerSlot: 1 | 2;
  userId: string | null;
  displayName: string;
  homeLine: Category;
  isBot: boolean;
  botLabel: string | null;
  score: number;
  correctCount: number;
  avgMs: number | null;
  status: "active" | "finished" | "abandoned";
}

export interface ResolvedBattleStop {
  stopIndex: number;
  correctIndex: 0 | 1 | 2 | 3;
  stationNote: BilingualText;
  my: {
    selectedIndex: 0 | 1 | 2 | 3 | null;
    isCorrect: boolean;
    responseMs: number;
    pointsEarned: number;
    cumulativeScore: number;
  };
  opponent: {
    selectedIndex: 0 | 1 | 2 | 3 | null;
    isCorrect: boolean;
    responseMs: number;
    pointsEarned: number;
    cumulativeScore: number;
  };
}
