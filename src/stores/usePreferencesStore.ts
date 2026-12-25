import { create } from "zustand";
import { persist } from "zustand/middleware";
import { setAudioMuted } from "@/lib/audio";
import { ALL_CATEGORIES } from "@/lib/categories";
import type {
  Category,
  Language,
  StopCount,
  ThemeMode,
  TripDifficulty,
} from "@/types/trivia";

interface PreferencesState {
  theme: ThemeMode;
  language: Language;
  /** Strictly false (muted) by default for commuter etiquette */
  soundEnabled: boolean;
  autoAdvance: boolean;
  selectedCategories: Category[];
  stopCount: StopCount;
  tripDifficulty: TripDifficulty;

  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  toggleSound: () => void;
  setAutoAdvance: (enabled: boolean) => void;
  /** Returns false if attempting to deselect the sole remaining active category */
  toggleCategory: (category: Category) => boolean;
  selectAllCategories: () => void;
  setStopCount: (count: StopCount) => void;
  setTripDifficulty: (diff: TripDifficulty) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      theme: "day",
      language: "en",
      soundEnabled: false,
      autoAdvance: true,
      selectedCategories: ALL_CATEGORIES,
      stopCount: 5,
      tripDifficulty: "mixed",

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "day" ? "night" : "day" })),

      setTheme: (theme) => set({ theme }),

      toggleLanguage: () =>
        set((state) => ({ language: state.language === "en" ? "id" : "en" })),

      setLanguage: (language) => set({ language }),

      toggleSound: () => {
        const next = !get().soundEnabled;
        setAudioMuted(!next);
        set({ soundEnabled: next });
      },

      setAutoAdvance: (autoAdvance) => set({ autoAdvance }),

      toggleCategory: (category) => {
        const current = get().selectedCategories;
        const exists = current.includes(category);
        if (exists) {
          if (current.length <= 1) {
            return false;
          }
          set({
            selectedCategories: current.filter((c) => c !== category),
          });
          return true;
        }
        // Keep canonical ALL_CATEGORIES ordering
        const next = ALL_CATEGORIES.filter(
          (c) => current.includes(c) || c === category
        );
        set({ selectedCategories: next });
        return true;
      },

      selectAllCategories: () => set({ selectedCategories: ALL_CATEGORIES }),

      setStopCount: (stopCount) => set({ stopCount }),

      setTripDifficulty: (tripDifficulty) => set({ tripDifficulty }),
    }),
    {
      name: "commutrivia-prefs",
      version: 2,
      migrate: (persistedState, version) => {
        const raw = (persistedState ?? {}) as Partial<PreferencesState>;
        const validSaved = Array.isArray(raw.selectedCategories)
          ? raw.selectedCategories.filter((c): c is Category =>
              ALL_CATEGORIES.includes(c)
            )
          : ALL_CATEGORIES;

        // Upgrade legacy v0/v1 "All 6 Lines" selection to include the new 7th `pop_culture_id` line
        const legacyBaseCount = ALL_CATEGORIES.length - 1;
        const nextSelected =
          validSaved.length === 0 ||
          (version < 2 &&
            validSaved.length === legacyBaseCount &&
            !validSaved.includes("pop_culture_id"))
            ? ALL_CATEGORIES
            : ALL_CATEGORIES.filter((c) => validSaved.includes(c));

        return {
          ...raw,
          selectedCategories: nextSelected,
        } as PreferencesState;
      },
      onRehydrateStorage: () => (state) => {
        setAudioMuted(!(state?.soundEnabled ?? false));
      },
    }
  )
);
