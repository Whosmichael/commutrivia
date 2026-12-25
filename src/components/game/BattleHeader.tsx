"use client";

import { Bot, Check, Loader2, WifiOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_META } from "@/lib/categories";
import { UI_COPY } from "@/lib/i18n";
import type {
  BattlePlayerSummary,
  BattleReactionEmoji,
} from "@/lib/supabase/types";
import { cn } from "@/lib/utils";
import type { Language } from "@/types/trivia";

interface BattleHeaderProps {
  me: BattlePlayerSummary;
  opponent: BattlePlayerSummary;
  currentStop: number;
  totalStops: number;
  myLockedIn: boolean;
  opponentLockedIn: boolean;
  disconnectGraceSec: number | null;
  myReaction?: { id: string; emoji: BattleReactionEmoji } | null;
  opponentReaction?: { id: string; emoji: BattleReactionEmoji } | null;
  language: Language;
}

function cleanBotDisplayName(raw: string): string {
  return raw.replace(/^BOT\s*[·•-]\s*/i, "").trim() || "Express Bot";
}

export function BattleHeader({
  me,
  opponent,
  currentStop,
  totalStops,
  myLockedIn,
  opponentLockedIn,
  disconnectGraceSec,
  myReaction,
  opponentReaction,
  language,
}: BattleHeaderProps) {
  const copy = UI_COPY[language].battleRoom;
  const meColor = CATEGORY_META[me.homeLine]?.colorHex ?? "#2563EB";
  const oppColor = CATEGORY_META[opponent.homeLine]?.colorHex ?? "#7C3AED";
  const oppCleanName = opponent.isBot
    ? cleanBotDisplayName(opponent.botLabel ?? opponent.displayName)
    : opponent.displayName;

  return (
    <section className="flex flex-col gap-2">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
        {/* Left: YOU */}
        <div className="relative flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: meColor }}
            />
            <span className="truncate text-xs font-extrabold text-foreground sm:text-sm">
              {me.displayName}
            </span>
            <Badge
              variant="secondary"
              className="px-1.5 py-0 font-mono text-[9px] font-black"
            >
              {copy.youTag}
            </Badge>
          </div>

          <div className="flex items-center justify-between gap-1.5">
            <motion.span
              key={me.score}
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              className="font-mono text-lg leading-none font-black text-foreground tabular-nums sm:text-xl"
            >
              {me.score.toLocaleString()}
            </motion.span>

            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                myLockedIn
                  ? "bg-[#059669]/14 text-[#047857] dark:bg-[#059669]/24 dark:text-[#6EE7B7]"
                  : "bg-secondary text-muted-foreground"
              )}
            >
              {myLockedIn ? (
                <>
                  <Check className="size-3 stroke-[3]" />
                  <span className="hidden sm:inline">{copy.lockedIn}</span>
                </>
              ) : (
                <>
                  <Loader2 className="size-3 animate-spin" />
                  <span className="hidden sm:inline">{copy.thinking}</span>
                </>
              )}
            </span>
          </div>

          {/* Floating reaction bubble */}
          <AnimatePresence>
            {myReaction && (
              <motion.span
                key={myReaction.id}
                initial={{ opacity: 0, y: 8, scale: 0.7 }}
                animate={{ opacity: 1, y: -14, scale: 1.15 }}
                exit={{ opacity: 0, y: -26, scale: 0.85 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute -top-2 right-1 z-20 rounded-full border border-border bg-card px-2 py-0.5 text-base shadow-md"
              >
                {myReaction.emoji}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Center: VS + Stop Counter */}
        <div className="flex flex-col items-center justify-center px-1.5 text-center">
          <span className="rounded-lg bg-primary px-2 py-0.5 font-mono text-[10px] font-black tracking-wider text-primary-foreground">
            VS
          </span>
          <span className="mt-1 font-mono text-[10px] font-bold text-muted-foreground tabular-nums">
            {Math.min(currentStop + 1, totalStops)}/{totalStops}
          </span>
        </div>

        {/* Right: OPPONENT (Always badges BOT transparently!) */}
        <div className="relative flex min-w-0 flex-col items-end gap-1 text-right">
          <div className="flex max-w-full items-center justify-end gap-1.5">
            {opponent.isBot && (
              <Badge
                variant="outline"
                className="gap-1 border-[#D97706]/55 bg-[#D97706]/16 px-1.5 py-0 font-mono text-[10px] font-black text-[#92400E] dark:border-[#FBBF24]/50 dark:bg-[#D97706]/25 dark:text-[#FCD34D]"
              >
                <Bot className="size-3" />
                <span>{copy.botBadge}</span>
              </Badge>
            )}
            {opponent.status === "abandoned" && (
              <Badge
                variant="destructive"
                className="px-1.5 py-0 font-mono text-[9px] font-black"
              >
                {copy.abandonedTag}
              </Badge>
            )}
            <span className="truncate text-xs font-extrabold text-foreground sm:text-sm">
              {oppCleanName}
            </span>
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: oppColor }}
            />
          </div>

          <div className="flex w-full items-center justify-between gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                opponent.status === "abandoned"
                  ? "bg-destructive/12 text-destructive"
                  : opponentLockedIn
                    ? "bg-[#059669]/14 text-[#047857] dark:bg-[#059669]/24 dark:text-[#6EE7B7]"
                    : "bg-secondary text-muted-foreground"
              )}
            >
              {opponent.status === "abandoned" ? (
                <WifiOff className="size-3" />
              ) : opponentLockedIn ? (
                <>
                  <Check className="size-3 stroke-[3]" />
                  <span className="hidden sm:inline">{copy.lockedIn}</span>
                </>
              ) : (
                <>
                  <Loader2 className="size-3 animate-spin" />
                  <span className="hidden sm:inline">{copy.thinking}</span>
                </>
              )}
            </span>

            <motion.span
              key={opponent.score}
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              className="font-mono text-lg leading-none font-black text-foreground tabular-nums sm:text-xl"
            >
              {opponent.score.toLocaleString()}
            </motion.span>
          </div>

          <AnimatePresence>
            {opponentReaction && (
              <motion.span
                key={opponentReaction.id}
                initial={{ opacity: 0, y: 8, scale: 0.7 }}
                animate={{ opacity: 1, y: -14, scale: 1.15 }}
                exit={{ opacity: 0, y: -26, scale: 0.85 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute -top-2 left-1 z-20 rounded-full border border-border bg-card px-2 py-0.5 text-base shadow-md"
              >
                {opponentReaction.emoji}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Disconnect Grace / Abandonment Notice */}
      {disconnectGraceSec !== null && opponent.status !== "abandoned" && (
        <div className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D97706]/40 bg-[#D97706]/12 px-3 py-1.5 text-xs font-bold text-[#92400E] tabular-nums dark:border-[#FBBF24]/40 dark:bg-[#D97706]/20 dark:text-[#FCD34D]">
          <WifiOff className="size-3.5 shrink-0" />
          <span>{copy.opponentReconnecting(disconnectGraceSec)}</span>
        </div>
      )}

      {opponent.status === "abandoned" && (
        <div className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/70 px-3 py-1.5 text-xs font-semibold text-muted-foreground">
          <WifiOff className="size-3.5 shrink-0" />
          <span>{copy.opponentAbandoned}</span>
        </div>
      )}
    </section>
  );
}
