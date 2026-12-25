"use client";

import { useState } from "react";
import {
  Flame,
  Gauge,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Target,
  TicketCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ALL_CATEGORIES, CATEGORY_META } from "@/lib/categories";
import { UI_COPY } from "@/lib/i18n";
import { shareOrDownloadTicket } from "@/lib/share-ticket";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import type { AnswerRecord, Category, Language } from "@/types/trivia";

interface ResultTicketProps {
  answers: AnswerRecord[];
  score: number;
  bestSessionStreak: number;
  seed: number;
  language: Language;
  xpEarned: number;
  onPlayAgain: () => void;
  onChangeLines: () => void;
}

interface CategoryBreakdownRow {
  category: Category;
  total: number;
  correct: number;
  points: number;
}

export function ResultTicket({
  answers,
  score,
  bestSessionStreak,
  seed,
  language,
  xpEarned,
  onPlayAgain,
  onChangeLines,
}: ResultTicketProps) {
  const copy = UI_COPY[language].ticket;
  const shareCopy = UI_COPY[language].share;
  const displayName = useAuthStore((s) => s.displayName);
  const theme = usePreferencesStore((s) => s.theme);

  const [isSharing, setIsSharing] = useState(false);

  const totalStops = answers.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const accuracyPct =
    totalStops > 0 ? Math.round((correctCount / totalStops) * 100) : 0;
  const avgSpeedSec =
    totalStops > 0
      ? (
          answers.reduce((acc, a) => acc + a.timeTakenMs, 0) /
          totalStops /
          1000
        ).toFixed(1)
      : "0.0";

  const breakdown: CategoryBreakdownRow[] = ALL_CATEGORIES.map((cat) => {
    const items = answers.filter((a) => a.question.category === cat);
    return {
      category: cat,
      total: items.length,
      correct: items.filter((a) => a.isCorrect).length,
      points: items.reduce((sum, a) => sum + a.pointsEarned, 0),
    };
  }).filter((row) => row.total > 0);

  const ticketCode = `CT-${(seed >>> 0)
    .toString(16)
    .toUpperCase()
    .padStart(8, "0")
    .slice(0, 6)}`;

  const handleShareScore = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      const result = await shareOrDownloadTicket({
        mode: "solo",
        ticketCode,
        playerName: displayName,
        subtitle: copy.routeCompleted(totalStops),
        score,
        accuracyPct,
        bestStreak: bestSessionStreak,
        xpEarned,
        categoriesPlayed: breakdown.map((b) => b.category),
        language,
        isDarkTheme: theme === "night",
      });
      toast.success(
        result === "shared"
          ? shareCopy.sharedToast
          : shareCopy.downloadedToast
      );
    } catch (err) {
      if ((err as { name?: string })?.name !== "AbortError") {
        toast.error(shareCopy.failedToast);
      }
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col gap-4"
    >
      {/* Commuter Trip Ticket Card */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {/* Top Transit Stub */}
        <div className="bg-primary px-5 py-4 text-primary-foreground">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-widest uppercase opacity-90">
              <TicketCheck className="size-3.5" />
              {copy.headerBadge}
            </span>
            <span className="rounded-md bg-primary-foreground/15 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums">
              #{ticketCode}
            </span>
          </div>

          <div className="mt-2 flex items-end justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                {copy.title}
              </h1>
              <p className="text-xs opacity-80">
                {copy.routeCompleted(totalStops)}
              </p>
            </div>

            <div className="text-right">
              <span className="block text-[10px] font-bold tracking-wider uppercase opacity-75">
                {copy.totalScore}
              </span>
              <span className="font-mono text-3xl leading-none font-black tabular-nums">
                {score.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Perforated Tear Line with Punch Notches */}
        <div className="relative flex items-center py-2">
          <span className="absolute -left-3 size-6 rounded-full border border-border bg-background" />
          <div className="mx-4 w-full border-t-2 border-dashed border-border" />
          <span className="absolute -right-3 size-6 rounded-full border border-border bg-background" />
        </div>

        {/* Telemetry 4-Tile Grid */}
        <div className="grid grid-cols-2 gap-2.5 px-5 pt-2 pb-4 sm:grid-cols-4">
          <div className="rounded-xl border border-border/80 bg-secondary/50 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
              <Target className="size-3.5 text-[#059669]" />
              <span>{copy.accuracy}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-foreground tabular-nums">
              {accuracyPct}%
            </div>
            <div className="text-[11px] text-muted-foreground tabular-nums">
              {correctCount}/{totalStops} {copy.correctShort}
            </div>
          </div>

          <div className="rounded-xl border border-border/80 bg-secondary/50 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
              <Gauge className="size-3.5 text-[#2563EB]" />
              <span>{copy.avgSpeed}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-foreground tabular-nums">
              {avgSpeedSec}s
            </div>
            <div className="text-[11px] text-muted-foreground">/ 12.0s max</div>
          </div>

          <div className="rounded-xl border border-border/80 bg-secondary/50 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
              <Sparkles className="size-3.5 text-[#7C3AED]" />
              <span>{copy.xpEarned}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-foreground tabular-nums">
              +{xpEarned} XP
            </div>
            <div className="text-[11px] text-muted-foreground">Commuter XP</div>
          </div>

          <div className="rounded-xl border border-border/80 bg-secondary/50 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
              <Flame className="size-3.5 text-[#D97706]" />
              <span>{copy.bestStreak}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-foreground tabular-nums">
              {bestSessionStreak}x
            </div>
            <div className="text-[11px] text-muted-foreground tabular-nums">
              {Math.min(
                2.0,
                Number(
                  (1.0 + 0.25 * Math.max(0, bestSessionStreak - 1)).toFixed(2)
                )
              )
                .toFixed(2)
                .replace(/\.00$/, ".0")}
              x max
            </div>
          </div>
        </div>

        {/* Per-Category Transit Line Breakdown */}
        <div className="border-t border-border px-5 py-4">
          <h2 className="mb-3 text-xs font-extrabold tracking-wider text-muted-foreground uppercase">
            {copy.lineBreakdown}
          </h2>

          <div className="flex flex-col gap-3">
            {breakdown.map((row) => {
              const meta = CATEGORY_META[row.category];
              const LineIcon = meta.icon;
              const pct = Math.round((row.correct / row.total) * 100);
              return (
                <div key={row.category} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <Badge variant="outline" className={meta.badgeClass}>
                        <LineIcon
                          className="size-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-[10px]">
                          {meta.lineCode}
                        </span>
                        <span className="truncate">{meta.label[language]}</span>
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 font-mono font-bold tabular-nums">
                      <span className="text-muted-foreground">
                        {row.correct}/{row.total}
                      </span>
                      <span className="min-w-[4.2rem] text-right text-foreground">
                        +{row.points} pts
                      </span>
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: meta.colorHex }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(pct, 6)}%` }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Primary Bottom Actions (Play Again + Share Score + Change Lines) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Button
          type="button"
          size="lg"
          onClick={onPlayAgain}
          className="min-h-13 w-full text-sm font-extrabold"
        >
          <RotateCcw className="size-4" />
          <span>{copy.playAgain}</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="lg"
          disabled={isSharing}
          onClick={() => void handleShareScore()}
          className="min-h-13 w-full text-sm font-extrabold"
        >
          <Share2 className="size-4" />
          <span>
            {isSharing ? shareCopy.generatingLabel : shareCopy.buttonLabel}
          </span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onChangeLines}
          className="min-h-13 w-full text-sm font-bold"
        >
          <SlidersHorizontal className="size-4" />
          <span>{copy.changeLines}</span>
        </Button>
      </div>
    </motion.div>
  );
}
