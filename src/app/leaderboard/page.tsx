"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Crown, Flame, Medal, Trophy, WifiOff } from "lucide-react";
import { motion } from "motion/react";
import type { LeaderboardEntry } from "@/app/api/leaderboard/route";
import { ProfilePopover } from "@/components/layout/ProfilePopover";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORY_META } from "@/lib/categories";
import { UI_COPY } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useStatsStore } from "@/stores/useStatsStore";
import type { Category } from "@/types/trivia";

interface LeaderboardApiPayload {
  allTime: {
    top20: LeaderboardEntry[];
    myRank: LeaderboardEntry | null;
  };
  weekly: {
    top20: LeaderboardEntry[];
    myRank: LeaderboardEntry | null;
  };
  myProfile: {
    userId: string;
    displayName: string;
    homeLine: Category;
    totalXp: number;
    gamesPlayed: number;
    bestStreak: number;
  } | null;
}

const emptySubscribe = () => () => {};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#D97706] font-mono text-xs font-black text-white shadow-2xs">
        <Crown className="size-4" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#64748B] font-mono text-xs font-black text-white">
        <Medal className="size-4" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#B45309] font-mono text-xs font-black text-white">
        #3
      </span>
    );
  }
  return (
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-xs font-extrabold text-muted-foreground tabular-nums">
      #{rank}
    </span>
  );
}

export default function LeaderboardPage() {
  const router = useRouter();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const language = usePreferencesStore((s) => s.language);
  const localDisplayName = useAuthStore((s) => s.displayName);
  const localHomeLine = useAuthStore((s) => s.homeLine);
  const ensureGuestSession = useAuthStore((s) => s.ensureGuestSession);
  const localTotalXp = useStatsStore((s) => s.totalXp);
  const localTrips = useStatsStore((s) => s.tripsCompleted);
  const localBestStreak = useStatsStore((s) => s.bestStreak);

  const [activeTab, setActiveTab] = useState<"all_time" | "weekly">("all_time");
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [data, setData] = useState<LeaderboardApiPayload | null>(null);

  const copy = UI_COPY[language].leaderboard;
  const youTag = UI_COPY[language].battleRoom.youTag;

  const loadStandings = useCallback(async () => {
    await Promise.resolve();
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOffline(true);
      setLoading(false);
      return;
    }

    try {
      await ensureGuestSession();
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      if (!res.ok) {
        setIsOffline(true);
        setLoading(false);
        return;
      }
      const payload = (await res.json()) as LeaderboardApiPayload;
      setData(payload);
      setIsOffline(false);
    } catch {
      setIsOffline(true);
    } finally {
      setLoading(false);
    }
  }, [ensureGuestSession]);

  useEffect(() => {
    let active = true;
    void (async () => {
      await Promise.resolve();
      if (!active) return;
      await loadStandings();
    })();
    return () => {
      active = false;
    };
  }, [loadStandings]);

  const handleRefreshAfterEdit = useCallback(() => {
    setLoading(true);
    void loadStandings();
  }, [loadStandings]);

  const currentBoard =
    activeTab === "all_time" ? data?.allTime : data?.weekly;
  const entries = currentBoard?.top20 ?? [];
  const myRank = currentBoard?.myRank ?? null;

  const selfLineMeta =
    CATEGORY_META[
      isHydrated
        ? (myRank?.homeLine ?? data?.myProfile?.homeLine ?? localHomeLine)
        : "general"
    ];

  const selfName = isHydrated
    ? (myRank?.displayName ?? data?.myProfile?.displayName ?? localDisplayName)
    : "MRT-Pulse-77";

  const selfMetric = myRank
    ? myRank.metricScore
    : activeTab === "all_time"
      ? (data?.myProfile?.totalXp ?? (isHydrated ? localTotalXp : 0))
      : 0;

  const selfUnit = activeTab === "all_time" ? "XP" : "pts";

  const renderTable = (rows: LeaderboardEntry[], unitLabel: string) => {
    if (loading) {
      return (
        <div className="flex flex-col gap-2 py-2">
          {[1, 2, 3, 4, 5].map((skeletonIdx) => (
            <div
              key={skeletonIdx}
              className="h-14 animate-pulse rounded-xl bg-secondary/70"
            />
          ))}
        </div>
      );
    }

    if (rows.length === 0) {
      return (
        <div className="rounded-xl border border-dashed border-border bg-secondary/35 px-4 py-8 text-center text-xs leading-relaxed font-medium text-muted-foreground sm:text-sm">
          {isOffline ? copy.offlineNote : copy.emptyState}
        </div>
      );
    }

    return (
      <ol className="flex flex-col gap-2" aria-label={copy.title}>
        {rows.map((row) => {
          const lineMeta = CATEGORY_META[row.homeLine] ?? CATEGORY_META.general;
          return (
            <motion.li
              key={`${activeTab}-${row.userId}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors",
                row.isSelf
                  ? "border-line-general bg-line-general/10 ring-1 ring-line-general/35 dark:bg-line-general/20"
                  : "border-border/80 bg-background/55"
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <RankBadge rank={row.rank} />

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-extrabold text-foreground">
                      {row.displayName}
                    </span>
                    {row.isSelf && (
                      <Badge
                        variant="secondary"
                        className="px-1.5 py-0 font-mono text-[9px] font-black"
                      >
                        {youTag}
                      </Badge>
                    )}
                  </div>

                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-mono font-bold">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: lineMeta.colorHex }}
                      />
                      {lineMeta.lineCode}
                    </span>
                    <span>•</span>
                    <span className="tabular-nums">
                      {row.gamesCount} {copy.tripsShort}
                    </span>
                    {row.bestStreak > 0 && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-0.5 text-[#B45309] tabular-nums dark:text-[#FBBF24]">
                          <Flame className="size-3 fill-current" />
                          {row.bestStreak}x
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span className="font-mono text-base font-black text-foreground tabular-nums">
                  {row.metricScore.toLocaleString()}
                </span>
                <span className="ml-1 font-mono text-[11px] font-bold text-muted-foreground">
                  {unitLabel}
                </span>
              </div>
            </motion.li>
          );
        })}
      </ol>
    );
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        showBackToLobby
        onBackClick={() => router.push("/")}
        isOfflineMode={isOffline}
        hideLeaderboardLink
      />

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 pt-4 pb-32">
        <section className="flex flex-col gap-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-widest text-[#D97706] uppercase dark:text-[#FBBF24]">
            <Trophy className="size-3.5" />
            {copy.badge}
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {copy.title}
          </h1>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {copy.subtitle}
          </p>
        </section>

        {isOffline && (
          <div className="flex items-center gap-2 rounded-xl border border-[#D97706]/40 bg-[#D97706]/12 px-3.5 py-2.5 text-xs font-semibold text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#D97706]/22 dark:text-[#FCD34D]">
            <WifiOff className="size-4 shrink-0" />
            <span>{copy.offlineNote}</span>
          </div>
        )}

        <Card className="p-4 sm:p-5">
          <Tabs
            value={activeTab}
            onValueChange={(val) =>
              setActiveTab(val as "all_time" | "weekly")
            }
          >
            <TabsList className="grid-cols-2">
              <TabsTrigger value="all_time">{copy.tabAllTime}</TabsTrigger>
              <TabsTrigger value="weekly">{copy.tabWeekly}</TabsTrigger>
            </TabsList>

            <TabsContent value="all_time" className="mt-3">
              {renderTable(entries, "XP")}
            </TabsContent>

            <TabsContent value="weekly" className="mt-3">
              {renderTable(entries, "pts")}
            </TabsContent>
          </Tabs>
        </Card>
      </main>

      {/* Sticky Bottom Highlighted Player Rank Card (Always visible even outside Top 20) */}
      <aside
        aria-label={copy.yourStanding}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.85rem+env(safe-area-inset-bottom))] backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl border border-line-general/45 bg-card px-3.5 py-2.5 shadow-sm">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl bg-primary px-2 font-mono text-xs font-black text-primary-foreground tabular-nums">
              {myRank ? `#${myRank.rank}` : "—"}
            </span>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-extrabold tracking-wider text-line-general uppercase dark:text-[#60A5FA]">
                  {copy.yourStanding}
                </span>
                <span
                  className="inline-flex h-4 items-center rounded px-1 font-mono text-[9px] font-black text-white"
                  style={{ backgroundColor: selfLineMeta.colorHex }}
                >
                  {selfLineMeta.lineCode}
                </span>
              </div>

              <div className="truncate text-sm font-extrabold text-foreground">
                {selfName}
              </div>

              <div className="truncate font-mono text-[11px] font-semibold text-muted-foreground tabular-nums">
                {myRank
                  ? `${selfMetric.toLocaleString()} ${selfUnit} • ${myRank.gamesCount} ${copy.tripsShort}`
                  : isHydrated && localTrips > 0
                    ? `${localTotalXp.toLocaleString()} XP • ${localTrips} ${copy.tripsShort} (${localBestStreak}x)`
                    : copy.unranked}
              </div>
            </div>
          </div>

          <ProfilePopover
            triggerLabel={copy.editPass}
            onProfileSaved={handleRefreshAfterEdit}
          />
        </div>
      </aside>
    </div>
  );
}
