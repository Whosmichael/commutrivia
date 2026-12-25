"use client";

import { useState } from "react";
import {
  Bot,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Swords,
  TicketCheck,
  Trophy,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UI_COPY } from "@/lib/i18n";
import { shareOrDownloadTicket } from "@/lib/share-ticket";
import type {
  BattlePlayerSummary,
  BattleReactionEmoji,
} from "@/lib/supabase/types";
import { cn } from "@/lib/utils";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import type { Category, Language } from "@/types/trivia";

const PRESET_REACTIONS: readonly BattleReactionEmoji[] = ["👏", "🤯", "😅", "⚡"];

interface PlayerEndStats {
  score: number;
  correctCount: number;
  avgMs: number;
  bestStreak: number;
  series: number[];
}

interface BattleResultTicketProps {
  me: BattlePlayerSummary;
  opponent: BattlePlayerSummary;
  totalStops: number;
  categoriesPlayed?: Category[];
  myStats: PlayerEndStats;
  opponentStats: PlayerEndStats;
  xpEarned: number;
  seed: number;
  language: Language;
  rematchState: "idle" | "sent" | "incoming";
  reactionCooldown: boolean;
  onSendReaction: (emoji: BattleReactionEmoji) => void;
  onRematch: () => void;
  onNewOpponent: () => void;
  onChangeLines: () => void;
}

function cleanBotName(raw: string): string {
  return raw.replace(/^BOT\s*[·•-]\s*/i, "").trim() || "Express Bot";
}

function buildSparklinePoints(
  series: number[],
  maxScore: number,
  width: number,
  height: number,
  padX = 14,
  padY = 12
): string {
  const withOrigin = [0, ...series];
  const safeMax = Math.max(200, maxScore);
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  return withOrigin
    .map((val, idx) => {
      const x = padX + (idx / Math.max(1, withOrigin.length - 1)) * innerW;
      const y = padY + innerH - (Math.min(val, safeMax) / safeMax) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function BattleResultTicket({
  me,
  opponent,
  totalStops,
  categoriesPlayed,
  myStats,
  opponentStats,
  xpEarned,
  seed,
  language,
  rematchState,
  reactionCooldown,
  onSendReaction,
  onRematch,
  onNewOpponent,
  onChangeLines,
}: BattleResultTicketProps) {
  const roomCopy = UI_COPY[language].battleRoom;
  const ticketCopy = UI_COPY[language].ticket;
  const shareCopy = UI_COPY[language].share;
  const theme = usePreferencesStore((s) => s.theme);
  const selectedCategories = usePreferencesStore((s) => s.selectedCategories);

  const [isSharing, setIsSharing] = useState(false);

  const outcome: "win" | "loss" | "tie" =
    myStats.score > opponentStats.score
      ? "win"
      : myStats.score < opponentStats.score
        ? "loss"
        : "tie";

  const bannerBg =
    outcome === "win"
      ? "bg-[#059669] text-white"
      : outcome === "tie"
        ? "bg-[#D97706] text-white"
        : "bg-primary text-primary-foreground";

  const bannerTitle =
    outcome === "win"
      ? roomCopy.victoryBanner
      : outcome === "tie"
        ? roomCopy.tieBanner
        : roomCopy.defeatBanner;

  const bannerSub =
    outcome === "win"
      ? roomCopy.victorySub
      : outcome === "tie"
        ? roomCopy.tieSub
        : roomCopy.defeatSub;

  const myAcc =
    totalStops > 0 ? Math.round((myStats.correctCount / totalStops) * 100) : 0;
  const oppAcc =
    totalStops > 0
      ? Math.round((opponentStats.correctCount / totalStops) * 100)
      : 0;

  const myAvgSec = (myStats.avgMs / 1000).toFixed(1);
  const oppAvgSec = (opponentStats.avgMs / 1000).toFixed(1);

  const maxSparkScore = Math.max(
    200,
    ...(myStats.series.length ? myStats.series : [0]),
    ...(opponentStats.series.length ? opponentStats.series : [0])
  );

  const myPoints = buildSparklinePoints(
    myStats.series,
    maxSparkScore,
    280,
    78
  );
  const oppPoints = buildSparklinePoints(
    opponentStats.series,
    maxSparkScore,
    280,
    78
  );

  const ticketCode = `1V1-${(seed >>> 0)
    .toString(16)
    .toUpperCase()
    .padStart(6, "0")
    .slice(0, 6)}`;

  const oppCleanName = opponent.isBot
    ? cleanBotName(opponent.botLabel ?? opponent.displayName)
    : opponent.displayName;

  const handleShareScore = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      const oppLabel = opponent.isBot ? `BOT · ${oppCleanName}` : oppCleanName;
      const result = await shareOrDownloadTicket({
        mode: "battle",
        ticketCode,
        playerName: me.displayName,
        subtitle: `${bannerTitle} vs ${oppLabel} (${myStats.score} - ${opponentStats.score})`,
        score: myStats.score,
        accuracyPct: myAcc,
        bestStreak: myStats.bestStreak,
        xpEarned,
        categoriesPlayed: categoriesPlayed ?? selectedCategories,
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
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col gap-4"
    >
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {/* Outcome Ticket Header */}
        <div className={cn("px-5 py-4", bannerBg)}>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-widest uppercase opacity-95">
              <TicketCheck className="size-3.5" />
              1V1 COMMUTER BATTLE
            </span>
            <span className="rounded-md bg-black/15 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums">
              #{ticketCode}
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-3">
            <div>
              <h1 className="flex items-center gap-2 text-xl font-black tracking-tight sm:text-2xl">
                {outcome === "win" && <Trophy className="size-5 shrink-0" />}
                <span>{bannerTitle}</span>
              </h1>
              <p className="mt-0.5 text-xs opacity-90">{bannerSub}</p>
            </div>

            <div className="shrink-0 rounded-xl bg-black/15 px-3 py-1.5 text-right">
              <span className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase opacity-85">
                <Sparkles className="size-3" />
                {ticketCopy.xpEarned}
              </span>
              <span className="font-mono text-lg font-black tabular-nums">
                +{xpEarned} XP
              </span>
            </div>
          </div>
        </div>

        {/* Perforated Tear Line */}
        <div className="relative flex items-center py-2">
          <span className="absolute -left-3 size-6 rounded-full border border-border bg-background" />
          <div className="mx-4 w-full border-t-2 border-dashed border-border" />
          <span className="absolute -right-3 size-6 rounded-full border border-border bg-background" />
        </div>

        {/* Side-by-Side Comparison Grid */}
        <div className="grid grid-cols-2 gap-3 px-5 pt-1 pb-4">
          {/* YOU Card */}
          <div
            className={cn(
              "flex flex-col gap-2 rounded-2xl border p-3.5",
              outcome === "win"
                ? "border-[#059669] bg-[#059669]/8 dark:bg-[#059669]/15"
                : "border-border bg-secondary/45"
            )}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-xs font-extrabold text-foreground">
                {me.displayName}
              </span>
              <Badge
                variant="secondary"
                className="px-1.5 py-0 font-mono text-[9px] font-black"
              >
                {roomCopy.youTag}
              </Badge>
            </div>

            <div className="font-mono text-2xl font-black text-foreground tabular-nums">
              {myStats.score.toLocaleString()}
            </div>

            <dl className="grid grid-cols-2 gap-y-1 text-[11px]">
              <dt className="text-muted-foreground">{ticketCopy.accuracy}</dt>
              <dd className="text-right font-mono font-bold text-foreground tabular-nums">
                {myAcc}% ({myStats.correctCount}/{totalStops})
              </dd>
              <dt className="text-muted-foreground">{ticketCopy.avgSpeed}</dt>
              <dd className="text-right font-mono font-bold text-foreground tabular-nums">
                {myAvgSec}s
              </dd>
              <dt className="text-muted-foreground">{ticketCopy.bestStreak}</dt>
              <dd className="text-right font-mono font-bold text-foreground tabular-nums">
                {myStats.bestStreak}x
              </dd>
            </dl>
          </div>

          {/* OPPONENT Card */}
          <div
            className={cn(
              "flex flex-col gap-2 rounded-2xl border p-3.5",
              outcome === "loss"
                ? "border-[#7C3AED] bg-[#7C3AED]/8 dark:bg-[#7C3AED]/15"
                : "border-border bg-secondary/45"
            )}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-xs font-extrabold text-foreground">
                {oppCleanName}
              </span>
              {opponent.isBot ? (
                <Badge
                  variant="outline"
                  className="gap-0.5 border-[#D97706]/55 bg-[#D97706]/16 px-1.5 py-0 font-mono text-[9px] font-black text-[#92400E] dark:border-[#FBBF24]/50 dark:bg-[#D97706]/25 dark:text-[#FCD34D]"
                >
                  <Bot className="size-2.5" />
                  <span>{roomCopy.botBadge}</span>
                </Badge>
              ) : opponent.status === "abandoned" ? (
                <Badge
                  variant="destructive"
                  className="px-1.5 py-0 font-mono text-[9px] font-black"
                >
                  {roomCopy.abandonedTag}
                </Badge>
              ) : null}
            </div>

            <div className="font-mono text-2xl font-black text-foreground tabular-nums">
              {opponentStats.score.toLocaleString()}
            </div>

            <dl className="grid grid-cols-2 gap-y-1 text-[11px]">
              <dt className="text-muted-foreground">{ticketCopy.accuracy}</dt>
              <dd className="text-right font-mono font-bold text-foreground tabular-nums">
                {oppAcc}% ({opponentStats.correctCount}/{totalStops})
              </dd>
              <dt className="text-muted-foreground">{ticketCopy.avgSpeed}</dt>
              <dd className="text-right font-mono font-bold text-foreground tabular-nums">
                {oppAvgSec}s
              </dd>
              <dt className="text-muted-foreground">{ticketCopy.bestStreak}</dt>
              <dd className="text-right font-mono font-bold text-foreground tabular-nums">
                {opponentStats.bestStreak}x
              </dd>
            </dl>
          </div>
        </div>

        {/* Score-Per-Stop Transit Route Sparkline */}
        <div className="border-t border-border px-5 py-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-xs font-extrabold tracking-wider text-muted-foreground uppercase">
              {roomCopy.sparklineTitle}
            </h2>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 text-[#2563EB] dark:text-[#60A5FA]">
                <span className="inline-block h-0.5 w-3.5 bg-current" />
                {roomCopy.youTag}
              </span>
              <span className="inline-flex items-center gap-1 text-[#D97706] dark:text-[#FBBF24]">
                <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-current" />
                {opponent.isBot ? roomCopy.botBadge : oppCleanName}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-border/80 bg-secondary/40 p-2">
            <svg
              viewBox="0 0 280 78"
              className="h-20 w-full overflow-visible"
              role="img"
              aria-label={roomCopy.sparklineTitle}
            >
              <line
                x1="14"
                y1="66"
                x2="266"
                y2="66"
                className="stroke-border"
                strokeWidth="1"
              />
              <polyline
                fill="none"
                stroke="#D97706"
                strokeWidth="2.2"
                strokeDasharray="4 3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={oppPoints}
              />
              <polyline
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={myPoints}
              />
            </svg>
          </div>
        </div>

        {/* Commuter Quick Emoji Reactions */}
        <div className="flex items-center justify-between gap-2 border-t border-border px-5 py-3">
          <span className="text-xs font-bold text-muted-foreground">
            {roomCopy.reactionsLabel}
          </span>
          <div className="flex items-center gap-1.5">
            {PRESET_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                disabled={reactionCooldown}
                onClick={() => onSendReaction(emoji)}
                className="inline-flex size-12 cursor-pointer items-center justify-center rounded-xl border border-border bg-secondary/60 text-lg transition-transform hover:bg-accent active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
                aria-label={`React ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Action Buttons (2x2 clean grid: Rematch, Share Score, New Opponent, Change Lines) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button
          type="button"
          size="lg"
          onClick={onRematch}
          disabled={rematchState === "sent"}
          className={cn(
            "min-h-13 w-full text-sm font-extrabold",
            rematchState === "incoming" &&
              "bg-[#059669] text-white hover:bg-[#059669]/90"
          )}
        >
          <RotateCcw className="size-4" />
          <span>
            {rematchState === "sent"
              ? roomCopy.rematchWaiting
              : rematchState === "incoming"
                ? roomCopy.rematchAccept
                : roomCopy.rematchCta}
          </span>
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
          onClick={onNewOpponent}
          className="min-h-13 w-full text-sm font-extrabold"
        >
          <Swords className="size-4" />
          <span>{roomCopy.newOpponentCta}</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onChangeLines}
          className="min-h-13 w-full text-sm font-bold"
        >
          <SlidersHorizontal className="size-4" />
          <span>{ticketCopy.changeLines}</span>
        </Button>
      </div>
    </motion.div>
  );
}
