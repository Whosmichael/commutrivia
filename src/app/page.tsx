"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Flame,
  Play,
  Swords,
  Target,
  TrainFront,
  Trophy,
  VolumeX,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ALL_CATEGORIES, CATEGORY_META } from "@/lib/categories";
import { UI_COPY } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { useGameStore } from "@/stores/useGameStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useStatsStore } from "@/stores/useStatsStore";
import type { StopCount, TripDifficulty } from "@/types/trivia";

const emptySubscribe = () => () => {};

function subscribeNetwork(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export default function LobbyPage() {
  const router = useRouter();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isBrowserOffline = useSyncExternalStore(
    subscribeNetwork,
    () => !navigator.onLine,
    () => false
  );

  const language = usePreferencesStore((s) => s.language);
  const soundEnabled = usePreferencesStore((s) => s.soundEnabled);
  const selectedCategories = usePreferencesStore((s) => s.selectedCategories);
  const stopCount = usePreferencesStore((s) => s.stopCount);
  const tripDifficulty = usePreferencesStore((s) => s.tripDifficulty);

  const toggleCategory = usePreferencesStore((s) => s.toggleCategory);
  const selectAllCategories = usePreferencesStore((s) => s.selectAllCategories);
  const setStopCount = usePreferencesStore((s) => s.setStopCount);
  const setTripDifficulty = usePreferencesStore((s) => s.setTripDifficulty);

  const tripsCompleted = useStatsStore((s) => s.tripsCompleted);
  const totalAnswered = useStatsStore((s) => s.totalAnswered);
  const totalCorrect = useStatsStore((s) => s.totalCorrect);
  const bestStreak = useStatsStore((s) => s.bestStreak);

  const ensureGuestSession = useAuthStore((s) => s.ensureGuestSession);
  const startSprint = useGameStore((s) => s.startSprint);
  const flushOfflineQueueIfOnline = useGameStore(
    (s) => s.flushOfflineQueueIfOnline
  );

  // Silently resume/provision Anonymous Auth session & flush any queued offline XP after first paint
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void ensureGuestSession().then(() => flushOfflineQueueIfOnline());
    }, 350);

    const handleOnline = () => {
      void flushOfflineQueueIfOnline();
    };
    window.addEventListener("online", handleOnline);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", handleOnline);
    };
  }, [ensureGuestSession, flushOfflineQueueIfOnline]);

  const copy = UI_COPY[language];
  const allSelected = selectedCategories.length === ALL_CATEGORIES.length;

  const accuracyDisplay =
    isHydrated && totalAnswered > 0
      ? `${Math.round((totalCorrect / totalAnswered) * 100)}%`
      : "—";

  const handleToggleLine = (category: (typeof ALL_CATEGORIES)[number]) => {
    const changed = toggleCategory(category);
    if (!changed) {
      toast(copy.lobby.keepOneLineToast);
    }
  };

  const handleStartSolo = () => {
    void startSprint({
      categories: selectedCategories,
      stopCount,
      tripDifficulty,
      language,
    });
    router.push("/play/solo");
  };

  const handleStartBattle = () => {
    router.push("/play/battle");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar isOfflineMode={isBrowserOffline} />

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 pt-4 pb-44 sm:pb-10">
        {/* Compact Commuter Hero */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col gap-1.5"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-widest text-line-general uppercase dark:text-[#60A5FA]">
            <TrainFront className="size-3.5" />
            {copy.tagline}
          </span>
          <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-foreground sm:text-3xl">
            {copy.heroTitle}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {copy.heroSubtitle}
          </p>
        </motion.section>

        {/* Persisted Local Commuter Stats Strip */}
        <Card className="gap-2.5 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
              {copy.stats.passLabel}
            </span>
            <div className="flex items-center gap-2">
              {isHydrated && !soundEnabled && (
                <span className="hidden items-center gap-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
                  <VolumeX className="size-3" />
                  <span>{copy.lobby.mutedNotice}</span>
                </span>
              )}
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/70 px-2.5 py-0.5 text-[11px] font-bold text-foreground transition-colors hover:bg-accent"
              >
                <Trophy className="size-3 text-[#D97706]" />
                <span>{copy.stats.viewLeaderboard}</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border/80 bg-secondary/45 py-2.5">
            <div className="flex flex-col items-center px-2">
              <span className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                <TrainFront className="size-3 text-[#2563EB]" />
                {copy.stats.trips}
              </span>
              <span className="mt-0.5 font-mono text-lg font-extrabold text-foreground tabular-nums">
                {isHydrated ? tripsCompleted : 0}
              </span>
            </div>

            <div className="flex flex-col items-center px-2">
              <span className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                <Target className="size-3 text-[#059669]" />
                {copy.stats.accuracy}
              </span>
              <span className="mt-0.5 font-mono text-lg font-extrabold text-foreground tabular-nums">
                {accuracyDisplay}
              </span>
            </div>

            <div className="flex flex-col items-center px-2">
              <span className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                <Flame className="size-3 text-[#D97706]" />
                {copy.stats.bestStreak}
              </span>
              <span className="mt-0.5 font-mono text-lg font-extrabold text-foreground tabular-nums">
                {isHydrated ? `${bestStreak}x` : "0x"}
              </span>
            </div>
          </div>
        </Card>

        {/* Transit Line Multi-Selector */}
        <Card className="gap-3.5 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <h2 className="text-sm font-extrabold tracking-tight text-foreground">
                {copy.lobby.selectLines}
              </h2>
              <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                ({selectedCategories.length}/{ALL_CATEGORIES.length}{" "}
                {copy.lobby.linesActiveSuffix})
              </span>
            </div>

            <button
              type="button"
              onClick={selectAllCategories}
              disabled={allSelected}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-bold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                allSelected
                  ? "cursor-default border-border bg-secondary text-muted-foreground opacity-75"
                  : "border-primary bg-primary text-primary-foreground hover:opacity-90"
              )}
            >
              {copy.lobby.allLines}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ALL_CATEGORIES.map((category) => {
              const meta = CATEGORY_META[category];
              const LineIcon = meta.icon;
              const isSelected = selectedCategories.includes(category);
              const isFeaturedLine = category === "pop_culture_id";

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleToggleLine(category)}
                  className={cn(
                    "flex min-h-12 cursor-pointer items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2.5 text-left text-xs font-bold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] sm:gap-2 sm:px-3 sm:text-sm",
                    isFeaturedLine && "col-span-2 sm:col-span-3",
                    isSelected
                      ? meta.activeChipClass
                      : "border-border bg-background/60 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                    <span
                      className="inline-flex h-5 min-w-6 shrink-0 items-center justify-center rounded-md px-1 font-mono text-[10px] font-black text-white"
                      style={{ backgroundColor: meta.colorHex }}
                    >
                      {meta.lineCode}
                    </span>
                    <LineIcon
                      className="size-3.5 shrink-0 opacity-85"
                      aria-hidden="true"
                    />
                    <span className="truncate">{meta.label[language]}</span>
                  </span>

                  <span
                    className={cn(
                      "flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-colors",
                      isSelected
                        ? "border-transparent bg-foreground text-background"
                        : "border-border bg-transparent"
                    )}
                  >
                    {isSelected && <Check className="size-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Trip Length (5 / 10 Stops) & Difficulty (Easy / Mixed / Hard) */}
        <Card className="gap-4 p-4 sm:p-5">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold tracking-tight text-foreground">
                {copy.lobby.tripLength}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {stopCount === 5 ? copy.lobby.eta5 : copy.lobby.eta10}
              </span>
            </div>

            <Tabs
              value={String(stopCount)}
              onValueChange={(val) => setStopCount(Number(val) as StopCount)}
            >
              <TabsList className="grid-cols-2">
                <TabsTrigger value="5" className="tabular-nums">
                  {copy.lobby.stops5}
                </TabsTrigger>
                <TabsTrigger value="10" className="tabular-nums">
                  {copy.lobby.stops10}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-extrabold tracking-tight text-foreground">
              {copy.lobby.difficultyLabel}
            </span>

            <Tabs
              value={tripDifficulty}
              onValueChange={(val) => setTripDifficulty(val as TripDifficulty)}
            >
              <TabsList className="grid-cols-3">
                {(["easy", "mixed", "hard"] as const).map((level) => (
                  <TabsTrigger key={level} value={level}>
                    {copy.lobby.difficulties[level]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </Card>

        {/* Desktop Inline Action Dock */}
        <div className="hidden flex-col gap-2.5 pt-1 sm:flex">
          <Button
            type="button"
            size="lg"
            onClick={handleStartSolo}
            className="min-h-13 w-full text-base font-extrabold shadow-sm"
          >
            <Play className="size-4 fill-current" />
            <span>{copy.lobby.startSolo}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleStartBattle}
            className="min-h-13 w-full justify-center gap-2.5 border-line-general/40 text-base font-extrabold hover:border-line-general"
          >
            <Swords className="size-4 text-line-general dark:text-[#60A5FA]" />
            <span>{copy.lobby.battleCta}</span>
            <Badge
              variant="outline"
              className="ml-0.5 border-[#059669]/40 bg-[#059669]/12 font-mono text-[10px] font-extrabold text-[#047857] uppercase dark:border-[#34D399]/40 dark:bg-[#059669]/22 dark:text-[#6EE7B7]"
            >
              {copy.lobby.battleBadge}
            </Badge>
          </Button>
        </div>
      </main>

      {/* Sticky One-Thumb Mobile Bottom Action Dock */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border/90 bg-background/95 px-4 pt-3 pb-[calc(0.85rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-xl flex-col gap-2">
          <Button
            type="button"
            size="lg"
            onClick={handleStartSolo}
            className="min-h-13 w-full text-base font-extrabold shadow-sm"
          >
            <Play className="size-4 fill-current" />
            <span>{copy.lobby.startSolo}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleStartBattle}
            className="min-h-12 w-full justify-center gap-2 border-line-general/40 text-sm font-extrabold"
          >
            <Swords className="size-4 text-line-general dark:text-[#60A5FA]" />
            <span>{copy.lobby.battleCta}</span>
            <Badge
              variant="outline"
              className="border-[#059669]/40 bg-[#059669]/12 font-mono text-[10px] font-extrabold text-[#047857] uppercase dark:border-[#34D399]/40 dark:bg-[#059669]/22 dark:text-[#6EE7B7]"
            >
              {copy.lobby.battleBadge}
            </Badge>
          </Button>
        </div>
      </div>
    </div>
  );
}
