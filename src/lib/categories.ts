import {
  Atom,
  Calculator,
  Compass,
  Film,
  Landmark,
  Music,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { BilingualText, Category } from "@/types/trivia";

export interface CategoryMeta {
  id: Category;
  lineCode: string;
  colorHex: string;
  icon: LucideIcon;
  label: BilingualText;
  stationName: BilingualText;
  /** WCAG AA+ badge classes in Daylight and Night themes */
  badgeClass: string;
  /** Active chip border/background classes */
  activeChipClass: string;
  /** Solid dot / bar class */
  dotClass: string;
}

export const ALL_CATEGORIES: Category[] = [
  "general",
  "music",
  "math",
  "science",
  "history",
  "movies",
  "pop_culture_id",
];

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  general: {
    id: "general",
    lineCode: "L1",
    colorHex: "#2563EB",
    icon: Compass,
    label: { id: "Umum", en: "General" },
    stationName: { id: "Jalur Biru • Umum", en: "Blue Line • General" },
    badgeClass:
      "border-[#2563EB]/35 bg-[#2563EB]/10 text-[#1D4ED8] dark:border-[#60A5FA]/40 dark:bg-[#2563EB]/20 dark:text-[#93C5FD]",
    activeChipClass:
      "border-[#2563EB] bg-[#2563EB]/10 text-foreground ring-1 ring-[#2563EB]/35 dark:border-[#60A5FA] dark:bg-[#2563EB]/22",
    dotClass: "bg-[#2563EB]",
  },
  music: {
    id: "music",
    lineCode: "L2",
    colorHex: "#7C3AED",
    icon: Music,
    label: { id: "Musik", en: "Music" },
    stationName: { id: "Jalur Ungu • Musik", en: "Purple Line • Music" },
    badgeClass:
      "border-[#7C3AED]/35 bg-[#7C3AED]/10 text-[#6D28D9] dark:border-[#A78BFA]/40 dark:bg-[#7C3AED]/20 dark:text-[#C4B5FD]",
    activeChipClass:
      "border-[#7C3AED] bg-[#7C3AED]/10 text-foreground ring-1 ring-[#7C3AED]/35 dark:border-[#A78BFA] dark:bg-[#7C3AED]/22",
    dotClass: "bg-[#7C3AED]",
  },
  math: {
    id: "math",
    lineCode: "L3",
    colorHex: "#D97706",
    icon: Calculator,
    label: { id: "Matematika", en: "Math" },
    stationName: { id: "Jalur Amber • Matematika", en: "Amber Line • Math" },
    badgeClass:
      "border-[#D97706]/40 bg-[#D97706]/12 text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#D97706]/20 dark:text-[#FCD34D]",
    activeChipClass:
      "border-[#D97706] bg-[#D97706]/12 text-foreground ring-1 ring-[#D97706]/35 dark:border-[#FBBF24] dark:bg-[#D97706]/22",
    dotClass: "bg-[#D97706]",
  },
  science: {
    id: "science",
    lineCode: "L4",
    colorHex: "#059669",
    icon: Atom,
    label: { id: "Sains", en: "Science" },
    stationName: { id: "Jalur Zamrud • Sains", en: "Emerald Line • Science" },
    badgeClass:
      "border-[#059669]/35 bg-[#059669]/10 text-[#047857] dark:border-[#34D399]/40 dark:bg-[#059669]/20 dark:text-[#6EE7B7]",
    activeChipClass:
      "border-[#059669] bg-[#059669]/10 text-foreground ring-1 ring-[#059669]/35 dark:border-[#34D399] dark:bg-[#059669]/22",
    dotClass: "bg-[#059669]",
  },
  history: {
    id: "history",
    lineCode: "L5",
    colorHex: "#DC2626",
    icon: Landmark,
    label: { id: "Sejarah", en: "History" },
    stationName: { id: "Jalur Merah • Sejarah", en: "Rose Line • History" },
    badgeClass:
      "border-[#DC2626]/35 bg-[#DC2626]/10 text-[#B91C1C] dark:border-[#F87171]/40 dark:bg-[#DC2626]/20 dark:text-[#FCA5A5]",
    activeChipClass:
      "border-[#DC2626] bg-[#DC2626]/10 text-foreground ring-1 ring-[#DC2626]/35 dark:border-[#F87171] dark:bg-[#DC2626]/22",
    dotClass: "bg-[#DC2626]",
  },
  movies: {
    id: "movies",
    lineCode: "L6",
    colorHex: "#4F46E5",
    icon: Film,
    label: { id: "Film", en: "Movies" },
    stationName: { id: "Jalur Indigo • Film", en: "Indigo Line • Movies" },
    badgeClass:
      "border-[#4F46E5]/35 bg-[#4F46E5]/10 text-[#4338CA] dark:border-[#818CF8]/40 dark:bg-[#4F46E5]/20 dark:text-[#A5B4FC]",
    activeChipClass:
      "border-[#4F46E5] bg-[#4F46E5]/10 text-foreground ring-1 ring-[#4F46E5]/35 dark:border-[#818CF8] dark:bg-[#4F46E5]/22",
    dotClass: "bg-[#4F46E5]",
  },
  pop_culture_id: {
    id: "pop_culture_id",
    lineCode: "ID",
    colorHex: "#DB2777",
    icon: Sparkles,
    label: { id: "Pop Culture ID", en: "Indo Pop Culture" },
    stationName: {
      id: "Jalur Magenta • Pop Culture ID",
      en: "Magenta Line • Indo Pop Culture",
    },
    badgeClass:
      "border-[#DB2777]/35 bg-[#DB2777]/10 text-[#9D174D] dark:border-[#F472B6]/40 dark:bg-[#DB2777]/20 dark:text-[#F9A8D4]",
    activeChipClass:
      "border-[#DB2777] bg-[#DB2777]/10 text-foreground ring-1 ring-[#DB2777]/35 dark:border-[#F472B6] dark:bg-[#DB2777]/22",
    dotClass: "bg-[#DB2777]",
  },
};
