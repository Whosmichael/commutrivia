"use client";

import { useEffect } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_META } from "@/lib/categories";
import { UI_COPY } from "@/lib/i18n";
import type { PublicTriviaQuestion } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";
import type { AnswerRecord, Language } from "@/types/trivia";

const PLATFORM_LETTERS = ["A", "B", "C", "D"] as const;

interface QuestionCardProps {
  question: PublicTriviaQuestion;
  language: Language;
  isAnswering: boolean;
  isSubmitting?: boolean;
  lockedSelectedIndex?: 0 | 1 | 2 | 3 | null;
  revealedAnswer?: AnswerRecord;
  opponentRevealedChoice?: {
    selectedIndex: 0 | 1 | 2 | 3 | null;
    tag: string;
  };
  onSelectOption: (index: 0 | 1 | 2 | 3) => void;
}

export function QuestionCard({
  question,
  language,
  isAnswering,
  isSubmitting = false,
  lockedSelectedIndex,
  revealedAnswer,
  opponentRevealedChoice,
  onSelectOption,
}: QuestionCardProps) {
  const catMeta = CATEGORY_META[question.category];
  const CatIcon = catMeta.icon;
  const copy = UI_COPY[language].game;
  const options = question.options[language];

  // Keyboard shortcuts: 1-4 or A-D while answering
  useEffect(() => {
    if (!isAnswering || isSubmitting) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      const indexMap: Record<string, 0 | 1 | 2 | 3> = {
        "1": 0,
        "2": 1,
        "3": 2,
        "4": 3,
        a: 0,
        b: 1,
        c: 2,
        d: 3,
      };
      if (key in indexMap) {
        event.preventDefault();
        onSelectOption(indexMap[key]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAnswering, isSubmitting, onSelectOption]);

  const shouldShake =
    revealedAnswer !== undefined && !revealedAnswer.isCorrect;
  const shouldPulse =
    revealedAnswer !== undefined && revealedAnswer.isCorrect;

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 10 }}
      animate={
        shouldShake
          ? { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }
          : shouldPulse
            ? { opacity: 1, y: 0, scale: [1, 1.012, 1] }
            : { opacity: 1, y: 0, x: 0, scale: 1 }
      }
      transition={{ duration: 0.32, ease: "easeOut" }}
      className="relative flex flex-col gap-4"
    >
      {/* Question Prompt Card */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xs">
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{ backgroundColor: catMeta.colorHex }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <Badge
            variant="outline"
            className={cn(
              "gap-1.5 px-2.5 py-1 text-xs font-bold",
              catMeta.badgeClass
            )}
          >
            <CatIcon className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="font-mono text-[11px]">{catMeta.lineCode}</span>
            <span>•</span>
            <span>{catMeta.label[language]}</span>
          </Badge>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {revealedAnswer?.isCorrect && (
                <motion.span
                  key="floating-pts"
                  initial={{ opacity: 0, y: 8, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  className="inline-flex items-center rounded-full bg-[#059669] px-2.5 py-0.5 font-mono text-xs font-extrabold text-white shadow-xs tabular-nums"
                >
                  +{revealedAnswer.pointsEarned} pts
                </motion.span>
              )}
            </AnimatePresence>

            <Badge
              variant="secondary"
              className="px-2.5 py-0.5 text-[11px] font-semibold capitalize"
            >
              {copy.difficultyBadge[question.difficulty]}
            </Badge>
          </div>
        </div>

        <h1 className="mt-4 text-lg leading-snug font-bold tracking-tight text-foreground sm:text-xl">
          {question.prompt[language]}
        </h1>
      </div>

      {/* Stacked One-Thumb Mobile Answer Grid (min 52px tap targets) */}
      <div
        role="group"
        aria-label="Answer options"
        className="flex flex-col gap-2.5"
      >
        {options.map((optionText, rawIdx) => {
          const idx = rawIdx as 0 | 1 | 2 | 3;
          const isSelected = revealedAnswer
            ? revealedAnswer.selectedIndex === idx
            : lockedSelectedIndex === idx;
          const isRevealed = !isAnswering && revealedAnswer !== undefined;
          const isCorrectOption =
            isRevealed && revealedAnswer.question.correctIndex === idx;
          const opponentPickedThis =
            isRevealed && opponentRevealedChoice?.selectedIndex === idx;

          let stateStyles =
            "border-border bg-card text-card-foreground hover:border-foreground/30 hover:bg-accent/50";
          let platformStyles =
            "bg-secondary text-foreground border border-border/70";

          if (!isRevealed && isSelected) {
            stateStyles =
              "border-line-general bg-line-general/10 text-foreground ring-1 ring-line-general/45";
            platformStyles = "bg-line-general text-white border-transparent";
          } else if (isRevealed) {
            if (isCorrectOption) {
              stateStyles =
                "border-[#059669] bg-[#059669]/12 text-foreground ring-1 ring-[#059669]/50 dark:bg-[#059669]/22";
              platformStyles = "bg-[#059669] text-white border-transparent";
            } else if (isSelected && !isCorrectOption) {
              stateStyles =
                "border-[#DC2626] bg-[#DC2626]/10 text-foreground ring-1 ring-[#DC2626]/40 dark:bg-[#DC2626]/20";
              platformStyles = "bg-[#DC2626] text-white border-transparent";
            } else {
              stateStyles =
                "border-border/60 bg-card/60 text-muted-foreground opacity-65";
            }
          }

          return (
            <button
              key={`${question.id}-opt-${idx}`}
              type="button"
              disabled={!isAnswering || isSubmitting}
              onClick={() => onSelectOption(idx)}
              className={cn(
                "group relative flex min-h-13 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-semibold shadow-2xs transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] disabled:cursor-default disabled:active:scale-100 sm:text-base",
                stateStyles
              )}
            >
              <span className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold transition-colors",
                    platformStyles
                  )}
                >
                  {PLATFORM_LETTERS[idx]}
                </span>
                <span className="leading-snug">{optionText}</span>
              </span>

              <span className="flex shrink-0 items-center gap-1.5">
                {opponentPickedThis && opponentRevealedChoice && (
                  <span className="rounded-md border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-foreground">
                    {opponentRevealedChoice.tag}
                  </span>
                )}
                {isRevealed && isCorrectOption && (
                  <CheckCircle2 className="size-5 text-[#059669] dark:text-[#34D399]" />
                )}
                {isRevealed && isSelected && !isCorrectOption && (
                  <XCircle className="size-5 text-[#DC2626] dark:text-[#F87171]" />
                )}
                {isAnswering && !isSubmitting && (
                  <kbd className="hidden rounded-md border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-muted-foreground sm:inline-block">
                    {idx + 1}
                  </kbd>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
