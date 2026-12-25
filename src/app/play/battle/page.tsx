"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, Radio, TrainFront, Users, X } from "lucide-react";
import { motion } from "motion/react";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CATEGORY_META } from "@/lib/categories";
import { UI_COPY } from "@/lib/i18n";
import {
  acquireFreshRealtimeChannel,
  createBrowserSupabaseClient,
  releaseRealtimeChannel,
} from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import type { Category } from "@/types/trivia";

const BOT_FALLBACK_TIMEOUT_MS = 4_500;

interface LobbyPresencePayload {
  userId: string;
  displayName: string;
  homeLine: Category;
  categories: Category[];
  joinedAt: number;
}

interface MatchAssignedBroadcast {
  matchId: string;
  hostId: string;
  guestId: string;
}

interface CreateBattleResponse {
  matchId: string;
  vsBot: boolean;
  botLabel: string | null;
}

function generateLocalSeed(): number {
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return (arr[0] & 0x7fffffff) || 4242;
  }
  return Math.floor(Math.random() * 0x7ffffffe) + 1;
}

export default function BattleMatchmakingPage() {
  const router = useRouter();

  const language = usePreferencesStore((s) => s.language);
  const selectedCategories = usePreferencesStore((s) => s.selectedCategories);
  const stopCount = usePreferencesStore((s) => s.stopCount);
  const tripDifficulty = usePreferencesStore((s) => s.tripDifficulty);

  const displayName = useAuthStore((s) => s.displayName);
  const homeLine = useAuthStore((s) => s.homeLine);
  const ensureGuestSession = useAuthStore((s) => s.ensureGuestSession);

  const [searchPhase, setSearchPhase] = useState<
    "searching" | "paired_human" | "boarding_bot"
  >("searching");

  const resolvedRef = useRef(false);
  const pairingLockRef = useRef(false);

  const copy = UI_COPY[language].battleLobby;

  useEffect(() => {
    let unmounted = false;
    resolvedRef.current = false;
    pairingLockRef.current = false;

    const supabase = createBrowserSupabaseClient();
    const topic = `lobby:random:${stopCount}`;
    let activeChannel: Awaited<
      ReturnType<typeof acquireFreshRealtimeChannel>
    > | null = null;

    const cleanupChannel = () => {
      if (supabase && activeChannel) {
        const ch = activeChannel;
        activeChannel = null;
        releaseRealtimeChannel(supabase, topic, ch);
      }
    };

    const launchBotMatch = async () => {
      if (unmounted || resolvedRef.current) return;
      resolvedRef.current = true;
      setSearchPhase("boarding_bot");
      cleanupChannel();

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        router.replace(`/play/battle/local-bot-${generateLocalSeed()}`);
        return;
      }

      try {
        const uid = await ensureGuestSession();
        if (!uid) {
          router.replace(`/play/battle/local-bot-${generateLocalSeed()}`);
          return;
        }

        const res = await fetch("/api/battle/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vsBot: true,
            categories: selectedCategories,
            stopCount,
            tripDifficulty,
            language,
            displayName: useAuthStore.getState().displayName,
            homeLine: useAuthStore.getState().homeLine,
          }),
        });

        if (!res.ok) {
          router.replace(`/play/battle/local-bot-${generateLocalSeed()}`);
          return;
        }

        const data = (await res.json()) as CreateBattleResponse;
        if (!unmounted && data.matchId) {
          router.replace(`/play/battle/${data.matchId}`);
          return;
        }
      } catch {
        if (!unmounted) {
          router.replace(`/play/battle/local-bot-${generateLocalSeed()}`);
        }
      }
    };

    // 4.5-Second automatic BOT fallback timer
    const fallbackTimer = window.setTimeout(() => {
      void launchBotMatch();
    }, BOT_FALLBACK_TIMEOUT_MS);

    void (async () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        return;
      }

      const uid = await ensureGuestSession();
      if (unmounted || resolvedRef.current || !uid || !supabase) {
        return;
      }

      const channel = await acquireFreshRealtimeChannel(supabase, topic, {
        config: {
          presence: { key: uid },
          broadcast: { self: false },
        },
      });
      if (unmounted || resolvedRef.current) {
        releaseRealtimeChannel(supabase, topic, channel);
        return;
      }
      activeChannel = channel;

      const evaluatePeersAndPair = async () => {
        if (
          unmounted ||
          resolvedRef.current ||
          pairingLockRef.current ||
          !activeChannel
        ) {
          return;
        }

        const state = activeChannel.presenceState<LobbyPresencePayload>();
        const candidates: LobbyPresencePayload[] = [];

        for (const [presenceKey, entries] of Object.entries(state)) {
          if (presenceKey === uid) continue;
          const first = entries[0];
          if (first && first.userId && first.userId !== uid) {
            candidates.push(first);
          }
        }

        if (candidates.length === 0) return;

        // Deterministic candidate order: earliest joinedAt, tie-broken by lexicographical userId
        candidates.sort((a, b) =>
          a.joinedAt !== b.joinedAt
            ? a.joinedAt - b.joinedAt
            : a.userId.localeCompare(b.userId)
        );
        const peer = candidates[0];

        // Strictly antisymmetric tie-breaker: only lower lexicographical userId is Host!
        const amIHost = uid.localeCompare(peer.userId) < 0;
        if (!amIHost) {
          // Guest waits for Host's `match_assigned` broadcast
          return;
        }

        pairingLockRef.current = true;
        try {
          const mergedCategories = Array.from(
            new Set([...selectedCategories, ...(peer.categories ?? [])])
          );
          const res = await fetch("/api/battle/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              opponentId: peer.userId,
              vsBot: false,
              categories: mergedCategories,
              stopCount,
              tripDifficulty,
              language,
              displayName: useAuthStore.getState().displayName,
              homeLine: useAuthStore.getState().homeLine,
            }),
          });

          if (!res.ok) {
            pairingLockRef.current = false;
            return;
          }

          const created = (await res.json()) as CreateBattleResponse;
          if (unmounted || resolvedRef.current || !created.matchId) {
            return;
          }

          resolvedRef.current = true;
          window.clearTimeout(fallbackTimer);
          setSearchPhase("paired_human");

          await channel.send({
            type: "broadcast",
            event: "match_assigned",
            payload: {
              matchId: created.matchId,
              hostId: uid,
              guestId: peer.userId,
            } satisfies MatchAssignedBroadcast,
          });

          cleanupChannel();
          router.replace(`/play/battle/${created.matchId}`);
        } catch {
          pairingLockRef.current = false;
        }
      };

      channel
        .on("broadcast", { event: "match_assigned" }, ({ payload }) => {
          const msg = payload as MatchAssignedBroadcast | undefined;
          if (
            unmounted ||
            resolvedRef.current ||
            !msg?.matchId ||
            msg.guestId !== uid
          ) {
            return;
          }
          resolvedRef.current = true;
          window.clearTimeout(fallbackTimer);
          setSearchPhase("paired_human");
          cleanupChannel();
          router.replace(`/play/battle/${msg.matchId}`);
        })
        .on("presence", { event: "sync" }, () => {
          void evaluatePeersAndPair();
        })
        .on("presence", { event: "join" }, () => {
          void evaluatePeersAndPair();
        })
        .subscribe((subStatus) => {
          if (subStatus === "SUBSCRIBED" && !unmounted && !resolvedRef.current) {
            void channel.track({
              userId: uid,
              displayName: useAuthStore.getState().displayName,
              homeLine: useAuthStore.getState().homeLine,
              categories: selectedCategories,
              joinedAt: Date.now(),
            } satisfies LobbyPresencePayload);
          }
        });
    })();

    return () => {
      unmounted = true;
      window.clearTimeout(fallbackTimer);
      cleanupChannel();
    };
  }, [
    ensureGuestSession,
    language,
    router,
    selectedCategories,
    stopCount,
    tripDifficulty,
  ]);

  const handleCancel = () => {
    resolvedRef.current = true;
    router.push("/");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar showBackToLobby onBackClick={handleCancel} />

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-4 py-6">
        <Card className="relative overflow-hidden p-6 text-center">
          {/* Pool Badge */}
          <div className="flex items-center justify-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 border-line-general/40 bg-line-general/10 px-3 py-1 font-mono text-xs font-bold text-line-general dark:text-[#93C5FD]"
            >
              <Radio className="size-3.5 animate-pulse" />
              <span>{copy.poolBadge(stopCount)}</span>
            </Badge>
          </div>

          {/* Transit Radar / Arrival Animation */}
          <div className="relative mx-auto my-6 flex size-36 items-center justify-center">
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-line-general/30"
              animate={{ scale: [0.75, 1.3], opacity: [0.8, 0] }}
              transition={{
                duration: 1.8,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeOut",
              }}
            />
            <motion.span
              className="absolute inset-3 rounded-full border-2 border-line-general/40"
              animate={{ scale: [0.8, 1.25], opacity: [0.75, 0] }}
              transition={{
                duration: 1.8,
                delay: 0.6,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeOut",
              }}
            />

            <div className="relative z-10 flex size-20 items-center justify-center rounded-2xl border border-border bg-primary text-primary-foreground shadow-md">
              {searchPhase === "boarding_bot" ? (
                <Bot className="size-9 text-[#FBBF24]" />
              ) : searchPhase === "paired_human" ? (
                <Users className="size-9 text-[#34D399]" />
              ) : (
                <TrainFront className="size-9" />
              )}
            </div>
          </div>

          <h1 className="text-xl font-extrabold tracking-tight text-foreground">
            {searchPhase === "paired_human"
              ? copy.foundOpponent
              : searchPhase === "boarding_bot"
                ? copy.boardingBot
                : copy.searchingTitle}
          </h1>

          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {copy.searchingSubtitle}
          </p>

          {/* 4.5s Search Window Progress Indicator */}
          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <motion.div
              className="h-full rounded-full bg-line-general"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{
                duration: BOT_FALLBACK_TIMEOUT_MS / 1000,
                ease: "linear",
              }}
            />
          </div>

          {/* Active Commuter Pass & Selected Lines Preview */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
            <Badge variant="secondary" className="gap-1.5 font-mono text-[11px]">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: CATEGORY_META[homeLine].colorHex }}
              />
              <span>{displayName}</span>
            </Badge>
            {selectedCategories.map((cat) => {
              const meta = CATEGORY_META[cat];
              return (
                <span
                  key={cat}
                  className="inline-flex h-5 items-center gap-1 rounded-md border border-border bg-background px-1.5 font-mono text-[10px] font-bold text-foreground"
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: meta.colorHex }}
                  />
                  {meta.lineCode}
                </span>
              );
            })}
          </div>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Bot className="size-3.5 shrink-0 text-[#D97706]" />
            <span>{copy.botTransparencyNote}</span>
          </p>

          <div className="mt-5">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="min-h-12 w-full sm:w-auto sm:px-6"
            >
              <X className="size-4" />
              <span>{copy.cancelSearch}</span>
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
