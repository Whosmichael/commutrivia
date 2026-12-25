"use client";

import { Flame } from "lucide-react";
import { motion } from "motion/react";
import { CATEGORY_META } from "@/lib/categories";
import { UI_COPY } from "@/lib/i18n";
import type { PublicTriviaQuestion } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";
import type { AnswerRecord, Language } from "@/types/trivia";

interface TransitLineProgressProps {
  questions: PublicTriviaQuestion[];
  currentIndex: number;
  answers: AnswerRecord[];
  score: number;
  streak: number;
  language: Language;
}

export function TransitLineProgress({
  questions,
  currentIndex,
  answers,
  score,
  streak,
  language,
}: TransitLineProgressProps) {
  const copy = UI_COPY[language].game;
  const totalStops = questions.length;
  const currentQuestion = questions[currentIndex];
  const activeColor = currentQuestion
    ? CATEGORY_META[currentQuestion.category].colorHex
    : "#2563EB";

  const progressPct =
    totalStops <= 1
      ? 100
      : Math.min(100, (currentIndex / (totalStops - 1)) * 100);

  const nextMultiplier = Math.min(
    2.0,
    Number((1.0 + 0.25 * Math.max(0, streak)).toFixed(2))
  );

  return (
    <section
      aria-label={copy.stopProgress(currentIndex + 1, totalStops)}
      className="rounded-2xl border border-border bg-card px-4 py-3.5 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="inline-block size-2.5 rounded-full"
            style={{ backgroundColor: activeColor }}
          />
          <span className="text-xs font-extrabold tracking-wide text-foreground uppercase tabular-nums">
            {copy.stopProgress(currentIndex + 1, totalStops)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {streak > 0 && (
            <motion.span
              key={streak}
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 440, damping: 24 }}
              className="inline-flex items-center gap-1 rounded-full border border-[#D97706]/40 bg-[#D97706]/14 px-2.5 py-0.5 text-xs font-bold text-[#92400E] tabular-nums dark:border-[#FBBF24]/40 dark:bg-[#D97706]/22 dark:text-[#FCD34D]"
            >
              <Flame className="size-3.5 fill-current" />
              <span>
                {streak} • {nextMultiplier.toFixed(2).replace(/\.00$/, ".0")}x
              </span>
            </motion.span>
          )}

          <div className="flex items-baseline gap-1.5 rounded-lg bg-secondary px-2.5 py-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase">
              {copy.scoreLabel}
            </span>
            <span className="font-mono text-sm font-extrabold text-foreground tabular-nums">
              {score.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Metro Track & Station Nodes */}
      <div className="relative mt-3.5 flex items-center justify-between px-1">
        <div className="absolute right-2 left-2 h-1.5 rounded-full bg-secondary" />

        <div className="pointer-events-none absolute right-2 left-2 h-1.5 overflow-hidden rounded-full">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: activeColor }}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
          />
        </div>

        {questions.map((q, idx) => {
          const answer = answers[idx];
          const isCurrent = idx === currentIndex;
          const catColor = CATEGORY_META[q.category].colorHex;

          return (
            <div
              key={q.id}
              className="relative z-10 flex items-center justify-center"
              title={`${idx + 1}. ${CATEGORY_META[q.category].label[language]}`}
            >
              {answer ? (
                <motion.span
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full border-2 text-[9px] font-black text-white shadow-2xs",
                    answer.isCorrect
                      ? "border-[#059669] bg-[#059669]"
                      : "border-[#DC2626] bg-[#DC2626]"
                  )}
                >
                  {answer.isCorrect ? "✓" : "×"}
                </motion.span>
              ) : isCurrent ? (
                <motion.span
                  layoutId="active-station-ring"
                  className="flex size-5 items-center justify-center rounded-full border-[3px] bg-card shadow-sm"
                  style={{ borderColor: catColor }}
                  transition={{ type: "spring", stiffness: 360, damping: 26 }}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: catColor }}
                  />
                </motion.span>
              ) : (
                <span className="size-3 rounded-full border-2 border-border bg-card" />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
