"use client";

import { useEffect } from "react";
import { ArrowRight, CheckCircle2, ClockAlert, Info, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { UI_COPY } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { AUTO_ADVANCE_DELAY_MS } from "@/stores/useGameStore";
import type { AnswerRecord, Language } from "@/types/trivia";

interface StationNoteProps {
  record: AnswerRecord;
  language: Language;
  isLastStop: boolean;
  autoAdvance: boolean;
  onToggleAutoAdvance: (enabled: boolean) => void;
  onNextStop: () => void;
}

export function StationNote({
  record,
  language,
  isLastStop,
  autoAdvance,
  onToggleAutoAdvance,
  onNextStop,
}: StationNoteProps) {
  const copy = UI_COPY[language].game;
  const isTimeout = record.selectedIndex === null;

  // Auto-advance timer (1.8s)
  useEffect(() => {
    if (!autoAdvance) return;
    const timer = window.setTimeout(() => {
      onNextStop();
    }, AUTO_ADVANCE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [autoAdvance, onNextStop]);

  // Enter / Space shortcut to advance immediately
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag === "button" && event.key === " ") return;
        event.preventDefault();
        onNextStop();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNextStop]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      aria-live="polite"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
    >
      {/* Status Banner + Points Breakdown */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {record.isCorrect ? (
            <CheckCircle2 className="size-5 text-[#059669] dark:text-[#34D399]" />
          ) : isTimeout ? (
            <ClockAlert className="size-5 text-[#D97706] dark:text-[#FBBF24]" />
          ) : (
            <XCircle className="size-5 text-[#DC2626] dark:text-[#F87171]" />
          )}

          <span
            className={cn(
              "text-sm font-extrabold",
              record.isCorrect
                ? "text-[#047857] dark:text-[#6EE7B7]"
                : isTimeout
                  ? "text-[#B45309] dark:text-[#FCD34D]"
                  : "text-[#B91C1C] dark:text-[#FCA5A5]"
            )}
          >
            {record.isCorrect
              ? copy.correctBanner
              : isTimeout
                ? copy.timeoutBanner
                : copy.wrongBanner}
          </span>
        </div>

        <span className="font-mono text-xs font-bold text-muted-foreground tabular-nums">
          {record.isCorrect
            ? `(100 + ${record.speedBonus} ${copy.speedBonusLabel}) × ${record.multiplier
                .toFixed(2)
                .replace(/\.00$/, ".0")}x = +${record.pointsEarned}`
            : `${(record.timeTakenMs / 1000).toFixed(1)}s • +0`}
        </span>
      </div>

      {/* Station Note Fun Fact */}
      <div className="rounded-xl border border-border/80 bg-secondary/55 px-3.5 py-3">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-muted-foreground uppercase">
          <Info className="size-3.5 shrink-0" />
          <span>{copy.stationNoteTitle}</span>
        </div>
        <p className="text-xs leading-relaxed text-foreground sm:text-sm">
          {record.question.stationNote[language]}
        </p>
      </div>

      {/* Auto-advance progress bar when active */}
      {autoAdvance && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
          <motion.div
            className="h-full bg-line-general"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{
              duration: AUTO_ADVANCE_DELAY_MS / 1000,
              ease: "linear",
            }}
          />
        </div>
      )}

      {/* Controls: Auto-advance Switch + Next Stop CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
        <label className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 select-none">
          <Switch
            checked={autoAdvance}
            onCheckedChange={onToggleAutoAdvance}
            aria-label={copy.autoAdvance}
          />
          <span className="text-xs font-semibold text-muted-foreground">
            {copy.autoAdvance}
          </span>
        </label>

        <Button
          type="button"
          onClick={onNextStop}
          className="min-h-12 flex-1 sm:flex-none sm:px-6"
        >
          <span>{isLastStop ? copy.viewTicket : copy.nextStop}</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </motion.section>
  );
}
