"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Clock, Info, TrainFront } from "lucide-react";
import { motion } from "motion/react";
import { BattleHeader } from "@/components/game/BattleHeader";
import { BattleResultTicket } from "@/components/game/BattleResultTicket";
import { QuestionCard } from "@/components/game/QuestionCard";
import { TimerBar } from "@/components/game/TimerBar";
import { TopBar } from "@/components/layout/TopBar";
import { playCorrect, playFanfare, playWrong } from "@/lib/audio";
import {
  getBotReactionMs,
  pickBotPersona,
  simulateBotStopAnswer,
} from "@/lib/bot-engine";
import { buildSessionDeck } from "@/lib/deck-builder";
import { UI_COPY } from "@/lib/i18n";
import { enqueueOfflineTrip } from "@/lib/offline-queue";
import {
  computeStopScore,
  computeTripXp,
  QUESTION_TIME_LIMIT_MS,
} from "@/lib/scoring";
import {
  acquireFreshRealtimeChannel,
  createBrowserSupabaseClient,
  releaseRealtimeChannel,
} from "@/lib/supabase/client";
import type {
  BattlePlayerSummary,
  BattleReactionEmoji,
  PublicTriviaQuestion,
  ResolvedBattleStop,
} from "@/lib/supabase/types";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useStatsStore } from "@/stores/useStatsStore";
import type { AnswerRecord, TripDifficulty, TriviaQuestion } from "@/types/trivia";

const STOP_REVEAL_TRANSITION_MS = 2_000;
const DISCONNECT_GRACE_SECONDS = 10;
const REACTION_COOLDOWN_MS = 2_000;
const PRESET_REACTIONS: readonly BattleReactionEmoji[] = ["👏", "🤯", "😅", "⚡"];

interface GetBattleApiResponse {
  matchId: string;
  status: "waiting" | "active" | "finished" | "abandoned";
  stopCount: number;
  tripDifficulty: TripDifficulty;
  mathSeed: number;
  currentStop: number;
  questions: PublicTriviaQuestion[];
  me: BattlePlayerSummary;
  opponent: BattlePlayerSummary;
  myLockedStops: number[];
  opponentLockedStops: number[];
  resolvedStops: ResolvedBattleStop[];
  botReactionScheduleMs: number[] | null;
}

interface AnswerBattleApiResponse {
  lockedIn: boolean;
  bothAnswered: boolean;
  waitForBotMs?: number;
  resolvedStop?: ResolvedBattleStop;
}

interface FinishBattleApiResponse {
  outcome: "win" | "loss" | "tie";
  xpEarned: number;
  my: {
    score: number;
    correctCount: number;
    avgMs: number;
    bestStreak: number;
    series: number[];
  };
  opponent: {
    score: number;
    correctCount: number;
    avgMs: number;
    bestStreak: number;
    series: number[];
  };
}

interface CreateBattleApiResponse {
  matchId: string;
}

type RoomPhase =
  | "loading"
  | "answering"
  | "waiting_peer"
  | "revealed"
  | "finished";

export default function BattleMatchRoomPage() {
  const params = useParams<{ matchId: string }>();
  const matchId = params.matchId;
  const router = useRouter();

  const language = usePreferencesStore((s) => s.language);
  const selectedCategories = usePreferencesStore((s) => s.selectedCategories);
  const prefStopCount = usePreferencesStore((s) => s.stopCount);
  const prefDifficulty = usePreferencesStore((s) => s.tripDifficulty);

  const authDisplayName = useAuthStore((s) => s.displayName);
  const authHomeLine = useAuthStore((s) => s.homeLine);
  const ensureGuestSession = useAuthStore((s) => s.ensureGuestSession);
  const recordCompletedTrip = useStatsStore((s) => s.recordCompletedTrip);

  const [phase, setPhase] = useState<RoomPhase>("loading");
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [mathSeed, setMathSeed] = useState<number>(1001);
  const [tripDifficulty, setTripDifficulty] =
    useState<TripDifficulty>(prefDifficulty);
  const [questions, setQuestions] = useState<PublicTriviaQuestion[]>([]);
  const [currentStop, setCurrentStop] = useState(0);
  const [stopStartedAtMs, setStopStartedAtMs] = useState(0);
  const [lockedChoice, setLockedChoice] = useState<0 | 1 | 2 | 3 | null>(null);
  const [frozenElapsedMs, setFrozenElapsedMs] = useState<number | undefined>(
    undefined
  );

  const [me, setMe] = useState<BattlePlayerSummary>({
    playerSlot: 1,
    userId: null,
    displayName: authDisplayName,
    homeLine: authHomeLine,
    isBot: false,
    botLabel: null,
    score: 0,
    correctCount: 0,
    avgMs: null,
    status: "active",
  });

  const [opponent, setOpponent] = useState<BattlePlayerSummary>({
    playerSlot: 2,
    userId: null,
    displayName: "BOT · Express Bot",
    homeLine: "general",
    isBot: true,
    botLabel: "BOT · Express Bot",
    score: 0,
    correctCount: 0,
    avgMs: null,
    status: "active",
  });

  const [myLockedStops, setMyLockedStops] = useState<number[]>([]);
  const [opponentLockedStops, setOpponentLockedStops] = useState<number[]>([]);
  const [resolvedStops, setResolvedStops] = useState<
    Record<number, ResolvedBattleStop>
  >({});
  const [botScheduleMs, setBotScheduleMs] = useState<number[] | null>(null);

  const [disconnectGraceSec, setDisconnectGraceSec] = useState<number | null>(
    null
  );
  const [myReaction, setMyReaction] = useState<{
    id: string;
    emoji: BattleReactionEmoji;
  } | null>(null);
  const [opponentReaction, setOpponentReaction] = useState<{
    id: string;
    emoji: BattleReactionEmoji;
  } | null>(null);
  const [reactionCooldown, setReactionCooldown] = useState(false);
  const [rematchState, setRematchState] = useState<
    "idle" | "sent" | "incoming"
  >("idle");

  const [finishSummary, setFinishSummary] =
    useState<FinishBattleApiResponse | null>(null);

  // Refs for async event handlers & clean timer teardown
  const phaseRef = useRef<RoomPhase>("loading");
  const currentStopRef = useRef(0);
  const questionsRef = useRef<PublicTriviaQuestion[]>([]);
  const resolvedStopsRef = useRef<Record<number, ResolvedBattleStop>>({});
  const opponentRef = useRef<BattlePlayerSummary>(opponent);
  const meRef = useRef<BattlePlayerSummary>(me);
  const localSecretDeckRef = useRef<TriviaQuestion[]>([]);
  const localMyStreakRef = useRef(0);
  const localBotStreakRef = useRef(0);
  const statsRecordedRef = useRef(false);
  const resolvingStopRef = useRef<number | null>(null);
  const rematchSentRef = useRef(false);
  const rematchIncomingRef = useRef(false);
  const creatingRematchRef = useRef(false);
  const lastPeerReactionAtRef = useRef(0);

  const channelRef = useRef<
    ReturnType<NonNullable<ReturnType<typeof createBrowserSupabaseClient>>["channel"]> | null
  >(null);
  const transitionTimerRef = useRef<number | null>(null);
  const botWaitTimerRef = useRef<number | null>(null);
  const botVisualLockTimerRef = useRef<number | null>(null);
  const graceIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    currentStopRef.current = currentStop;
  }, [currentStop]);
  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);
  useEffect(() => {
    resolvedStopsRef.current = resolvedStops;
  }, [resolvedStops]);
  useEffect(() => {
    opponentRef.current = opponent;
  }, [opponent]);
  useEffect(() => {
    meRef.current = me;
  }, [me]);

  const computeLocalFinishSummary = useCallback(
    (resolvedRecordMap: Record<number, ResolvedBattleStop>, totalStops: number): FinishBattleApiResponse => {
      const ordered: ResolvedBattleStop[] = [];
      for (let i = 0; i < totalStops; i++) {
        if (resolvedRecordMap[i]) ordered.push(resolvedRecordMap[i]);
      }

      const myScore =
        ordered.length > 0
          ? ordered[ordered.length - 1].my.cumulativeScore
          : 0;
      const oppScore =
        ordered.length > 0
          ? ordered[ordered.length - 1].opponent.cumulativeScore
          : 0;
      const myCorrect = ordered.filter((s) => s.my.isCorrect).length;
      const oppCorrect = ordered.filter((s) => s.opponent.isCorrect).length;

      const myAvgMs =
        ordered.length > 0
          ? Math.round(
              ordered.reduce((acc, s) => acc + s.my.responseMs, 0) /
                ordered.length
            )
          : 0;
      const oppAvgMs =
        ordered.length > 0
          ? Math.round(
              ordered.reduce((acc, s) => acc + s.opponent.responseMs, 0) /
                ordered.length
            )
          : 0;

      let runMeStreak = 0;
      let peakMeStreak = 0;
      let runOppStreak = 0;
      let peakOppStreak = 0;
      for (const s of ordered) {
        runMeStreak = s.my.isCorrect ? runMeStreak + 1 : 0;
        if (runMeStreak > peakMeStreak) peakMeStreak = runMeStreak;
        runOppStreak = s.opponent.isCorrect ? runOppStreak + 1 : 0;
        if (runOppStreak > peakOppStreak) peakOppStreak = runOppStreak;
      }

      const outcome: "win" | "loss" | "tie" =
        myScore > oppScore ? "win" : myScore < oppScore ? "loss" : "tie";
      const bonus = outcome === "win" ? 40 : outcome === "tie" ? 20 : 10;
      const xpEarned =
        computeTripXp({ correctCount: myCorrect, totalScore: myScore }) + bonus;

      return {
        outcome,
        xpEarned,
        my: {
          score: myScore,
          correctCount: myCorrect,
          avgMs: myAvgMs,
          bestStreak: peakMeStreak,
          series: ordered.map((s) => s.my.cumulativeScore),
        },
        opponent: {
          score: oppScore,
          correctCount: oppCorrect,
          avgMs: oppAvgMs,
          bestStreak: peakOppStreak,
          series: ordered.map((s) => s.opponent.cumulativeScore),
        },
      };
    },
    []
  );

  const finalizeMatch = useCallback(
    async (
      latestResolvedMap: Record<number, ResolvedBattleStop>,
      offline: boolean
    ) => {
      const totalStops = questionsRef.current.length;
      let summary = computeLocalFinishSummary(latestResolvedMap, totalStops);

      if (!offline && !matchId.startsWith("local-bot-")) {
        try {
          const res = await fetch("/api/battle/finish", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ matchId }),
          });
          if (res.ok) {
            summary = (await res.json()) as FinishBattleApiResponse;
          }
        } catch {
          // Use locally reconstructed summary and enqueue offline XP sync
          enqueueOfflineTrip({
            id: `offline-battle-${matchId}`,
            completedAt: new Date().toISOString(),
            score: summary.my.score,
            answeredCount: totalStops,
            correctCount: summary.my.correctCount,
            bestStreak: summary.my.bestStreak,
            xpEarned: summary.xpEarned,
          });
        }
      } else {
        enqueueOfflineTrip({
          id: `offline-${matchId}`,
          completedAt: new Date().toISOString(),
          score: summary.my.score,
          answeredCount: totalStops,
          correctCount: summary.my.correctCount,
          bestStreak: summary.my.bestStreak,
          xpEarned: summary.xpEarned,
        });
      }

      setFinishSummary(summary);
      setPhase("finished");

      if (!statsRecordedRef.current) {
        statsRecordedRef.current = true;
        recordCompletedTrip({
          score: summary.my.score,
          answeredCount: totalStops,
          correctCount: summary.my.correctCount,
          maxSessionStreak: summary.my.bestStreak,
          xpEarned: summary.xpEarned,
        });
        playFanfare();
      }
    },
    [computeLocalFinishSummary, matchId, recordCompletedTrip]
  );

  const applyResolvedStop = useCallback(
    (resolved: ResolvedBattleStop, offline: boolean) => {
      if (resolvedStopsRef.current[resolved.stopIndex]) {
        return;
      }

      const nextMap = {
        ...resolvedStopsRef.current,
        [resolved.stopIndex]: resolved,
      };
      resolvedStopsRef.current = nextMap;
      setResolvedStops(nextMap);

      setMyLockedStops((prev) =>
        prev.includes(resolved.stopIndex) ? prev : [...prev, resolved.stopIndex]
      );
      setOpponentLockedStops((prev) =>
        prev.includes(resolved.stopIndex) ? prev : [...prev, resolved.stopIndex]
      );

      setMe((prev) => ({
        ...prev,
        score: resolved.my.cumulativeScore,
      }));
      setOpponent((prev) => ({
        ...prev,
        score: resolved.opponent.cumulativeScore,
      }));

      if (resolved.my.isCorrect) {
        playCorrect();
      } else {
        playWrong();
      }

      setPhase("revealed");

      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }

      transitionTimerRef.current = window.setTimeout(() => {
        const nextStopIdx = resolved.stopIndex + 1;
        if (nextStopIdx >= questionsRef.current.length) {
          void finalizeMatch(nextMap, offline);
        } else {
          setCurrentStop(nextStopIdx);
          setLockedChoice(null);
          setFrozenElapsedMs(undefined);
          setStopStartedAtMs(Date.now());
          setPhase("answering");
        }
      }, STOP_REVEAL_TRANSITION_MS);
    },
    [finalizeMatch]
  );

  const resolveStopFromServer = useCallback(
    async (stopIdx: number, forceTimeout: boolean) => {
      if (
        matchId.startsWith("local-bot-") ||
        resolvedStopsRef.current[stopIdx] ||
        resolvingStopRef.current === stopIdx
      ) {
        return;
      }
      resolvingStopRef.current = stopIdx;
      try {
        const res = await fetch("/api/battle/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matchId,
            stopIndex: stopIdx,
            resolveOnly: true,
            forceResolveTimeout: forceTimeout,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as AnswerBattleApiResponse;
        if (data.bothAnswered && data.resolvedStop) {
          applyResolvedStop(data.resolvedStop, false);
        }
      } finally {
        resolvingStopRef.current = null;
      }
    },
    [applyResolvedStop, matchId]
  );

  const startDisconnectGraceCountdown = useCallback(() => {
    if (
      opponentRef.current.isBot ||
      opponentRef.current.status === "abandoned" ||
      graceIntervalRef.current !== null ||
      phaseRef.current === "finished"
    ) {
      return;
    }

    let remaining = DISCONNECT_GRACE_SECONDS;
    setDisconnectGraceSec(remaining);

    graceIntervalRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setDisconnectGraceSec(remaining);
        return;
      }

      if (graceIntervalRef.current !== null) {
        window.clearInterval(graceIntervalRef.current);
        graceIntervalRef.current = null;
      }
      setDisconnectGraceSec(null);
      setOpponent((prev) => ({ ...prev, status: "abandoned" }));

      void (async () => {
        try {
          await fetch("/api/battle/finish", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              matchId,
              markOpponentAbandoned: true,
            }),
          });
          if (phaseRef.current === "waiting_peer") {
            await resolveStopFromServer(currentStopRef.current, true);
          }
        } catch {
          // Ignore network errors cleanly
        }
      })();
    }, 1000);
  }, [matchId, resolveStopFromServer]);

  const cancelDisconnectGraceCountdown = useCallback(() => {
    if (graceIntervalRef.current !== null) {
      window.clearInterval(graceIntervalRef.current);
      graceIntervalRef.current = null;
    }
    setDisconnectGraceSec(null);
  }, []);

  // Schedule realistic visual "Locked in" badge for BOT opponents on each stop
  useEffect(() => {
    if (phase !== "answering" || !opponent.isBot || !botScheduleMs) {
      return;
    }
    const delay = botScheduleMs[currentStop];
    if (typeof delay !== "number") return;

    botVisualLockTimerRef.current = window.setTimeout(() => {
      setOpponentLockedStops((prev) =>
        prev.includes(currentStop) ? prev : [...prev, currentStop]
      );
    }, delay);

    return () => {
      if (botVisualLockTimerRef.current !== null) {
        window.clearTimeout(botVisualLockTimerRef.current);
        botVisualLockTimerRef.current = null;
      }
    };
  }, [botScheduleMs, currentStop, opponent.isBot, phase]);

  // Hydrate match room & subscribe to `match:{matchId}` Realtime channel
  useEffect(() => {
    let unmounted = false;
    statsRecordedRef.current = false;
    rematchSentRef.current = false;
    rematchIncomingRef.current = false;
    creatingRematchRef.current = false;

    const supabase = createBrowserSupabaseClient();
    const roomTopic = `match:${matchId}`;
    let localChannel: Awaited<
      ReturnType<typeof acquireFreshRealtimeChannel>
    > | null = null;

    const cleanupRealtime = () => {
      if (supabase && localChannel) {
        const ch = localChannel;
        localChannel = null;
        if (channelRef.current === ch) {
          channelRef.current = null;
        }
        releaseRealtimeChannel(supabase, roomTopic, ch);
      }
    };

    const bootLocalOfflineBot = () => {
      const parsedSeed =
        Number.parseInt(matchId.replace("local-bot-", ""), 10) || 424242;
      const fullDeck = buildSessionDeck({
        categories: selectedCategories,
        stopCount: prefStopCount,
        tripDifficulty: prefDifficulty,
        seed: parsedSeed,
      });
      localSecretDeckRef.current = fullDeck;
      localMyStreakRef.current = 0;
      localBotStreakRef.current = 0;

      const pubQuestions: PublicTriviaQuestion[] = fullDeck.map((q) => ({
        id: q.id,
        category: q.category,
        difficulty: q.difficulty,
        prompt: q.prompt,
        options: q.options,
      }));
      const botPersona = pickBotPersona(parsedSeed);
      const schedule = fullDeck.map((_, idx) =>
        getBotReactionMs(parsedSeed, idx, prefDifficulty)
      );

      setIsOfflineMode(true);
      setMathSeed(parsedSeed);
      setTripDifficulty(prefDifficulty);
      setQuestions(pubQuestions);
      setMe({
        playerSlot: 1,
        userId: useAuthStore.getState().userId,
        displayName: useAuthStore.getState().displayName,
        homeLine: useAuthStore.getState().homeLine,
        isBot: false,
        botLabel: null,
        score: 0,
        correctCount: 0,
        avgMs: null,
        status: "active",
      });
      setOpponent({
        playerSlot: 2,
        userId: null,
        displayName: botPersona.botLabel,
        homeLine: botPersona.homeLine,
        isBot: true,
        botLabel: botPersona.botLabel,
        score: 0,
        correctCount: 0,
        avgMs: null,
        status: "active",
      });
      setBotScheduleMs(schedule);
      setMyLockedStops([]);
      setOpponentLockedStops([]);
      setResolvedStops({});
      setCurrentStop(0);
      setLockedChoice(null);
      setFrozenElapsedMs(undefined);
      setStopStartedAtMs(Date.now());
      setPhase("answering");
    };

    if (matchId.startsWith("local-bot-")) {
      bootLocalOfflineBot();
      return () => {
        unmounted = true;
      };
    }

    void (async () => {
      const uid = await ensureGuestSession();
      if (unmounted) return;
      if (!uid) {
        bootLocalOfflineBot();
        return;
      }

      const res = await fetch(`/api/battle/${matchId}`);
      if (unmounted) return;
      if (!res.ok) {
        bootLocalOfflineBot();
        return;
      }

      const data = (await res.json()) as GetBattleApiResponse;
      if (unmounted) return;

      const initialResolvedMap: Record<number, ResolvedBattleStop> = {};
      for (const r of data.resolvedStops) {
        initialResolvedMap[r.stopIndex] = r;
      }

      setIsOfflineMode(false);
      setMathSeed(data.mathSeed);
      setTripDifficulty(data.tripDifficulty);
      setQuestions(data.questions);
      setMe(data.me);
      setOpponent(data.opponent);
      setMyLockedStops(data.myLockedStops);
      setOpponentLockedStops(data.opponentLockedStops);
      setResolvedStops(initialResolvedMap);
      resolvedStopsRef.current = initialResolvedMap;
      setBotScheduleMs(data.botReactionScheduleMs);

      if (
        data.status === "finished" ||
        data.resolvedStops.length >= data.questions.length
      ) {
        await finalizeMatch(initialResolvedMap, false);
      } else {
        const activeStop = Math.min(
          data.currentStop,
          data.questions.length - 1
        );
        setCurrentStop(activeStop);
        setStopStartedAtMs(Date.now());
        if (
          data.myLockedStops.includes(activeStop) &&
          !initialResolvedMap[activeStop]
        ) {
          setPhase("waiting_peer");
        } else {
          setPhase("answering");
        }
      }

      // Subscribe to `match:{matchId}` Realtime channel for human 1v1 sync & reactions
      if (!data.opponent.isBot && supabase) {
        const channel = await acquireFreshRealtimeChannel(supabase, roomTopic, {
          config: {
            broadcast: { self: false },
            presence: { key: uid },
          },
        });
        if (unmounted) {
          releaseRealtimeChannel(supabase, roomTopic, channel);
          return;
        }
        localChannel = channel;
        channelRef.current = channel;

        channel
          .on("broadcast", { event: "player_ready" }, () => {
            cancelDisconnectGraceCountdown();
          })
          .on("broadcast", { event: "player_answered" }, ({ payload }) => {
            const msg = payload as
              | { stopIndex?: number; hasAnswered?: boolean }
              | undefined;
            if (typeof msg?.stopIndex !== "number" || !msg.hasAnswered) return;
            const sIdx = msg.stopIndex;
            setOpponentLockedStops((prev) =>
              prev.includes(sIdx) ? prev : [...prev, sIdx]
            );
            // If I already locked in on this stop, fetch authoritative server resolution once!
            if (
              phaseRef.current === "waiting_peer" &&
              currentStopRef.current === sIdx
            ) {
              void resolveStopFromServer(sIdx, false);
            }
          })
          .on("broadcast", { event: "stop_resolved" }, ({ payload }) => {
            const msg = payload as { stopIndex?: number } | undefined;
            if (typeof msg?.stopIndex !== "number") return;
            if (!resolvedStopsRef.current[msg.stopIndex]) {
              void resolveStopFromServer(msg.stopIndex, false);
            }
          })
          .on("broadcast", { event: "emoji_reaction" }, ({ payload }) => {
            const msg = payload as
              | { emoji?: BattleReactionEmoji; id?: string }
              | undefined;
            if (
              !msg?.emoji ||
              !PRESET_REACTIONS.includes(msg.emoji) ||
              Date.now() - lastPeerReactionAtRef.current < 1800
            ) {
              return;
            }
            lastPeerReactionAtRef.current = Date.now();
            const reactId = msg.id ?? `opp-${Date.now()}`;
            setOpponentReaction({ id: reactId, emoji: msg.emoji });
            window.setTimeout(() => {
              setOpponentReaction((cur) =>
                cur?.id === reactId ? null : cur
              );
            }, 1800);
          })
          .on("broadcast", { event: "player_left" }, () => {
            startDisconnectGraceCountdown();
          })
          .on("broadcast", { event: "rematch_request" }, () => {
            rematchIncomingRef.current = true;
            if (rematchSentRef.current) {
              // Both agreed! Deterministic Host creates next match
              const myId = meRef.current.userId ?? "";
              const oppId = opponentRef.current.userId ?? "";
              if (
                myId &&
                oppId &&
                myId.localeCompare(oppId) < 0 &&
                !creatingRematchRef.current
              ) {
                creatingRematchRef.current = true;
                void (async () => {
                  const createRes = await fetch("/api/battle/create", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      opponentId: oppId,
                      vsBot: false,
                      categories: selectedCategories,
                      stopCount: prefStopCount,
                      tripDifficulty: prefDifficulty,
                      language,
                      displayName: meRef.current.displayName,
                      homeLine: meRef.current.homeLine,
                    }),
                  });
                  if (!createRes.ok) return;
                  const created =
                    (await createRes.json()) as CreateBattleApiResponse;
                  await channel.send({
                    type: "broadcast",
                    event: "rematch_start",
                    payload: { nextMatchId: created.matchId },
                  });
                  router.replace(`/play/battle/${created.matchId}`);
                })();
              }
            } else {
              setRematchState("incoming");
            }
          })
          .on("broadcast", { event: "rematch_start" }, ({ payload }) => {
            const msg = payload as { nextMatchId?: string } | undefined;
            if (msg?.nextMatchId) {
              router.replace(`/play/battle/${msg.nextMatchId}`);
            }
          })
          .on("presence", { event: "join" }, ({ key }) => {
            if (key && key !== uid) {
              cancelDisconnectGraceCountdown();
            }
          })
          .on("presence", { event: "leave" }, ({ key }) => {
            if (key && key !== uid) {
              startDisconnectGraceCountdown();
            }
          })
          .subscribe((subStatus) => {
            if (subStatus === "SUBSCRIBED" && !unmounted) {
              void channel.track({ userId: uid, onlineAt: Date.now() });
              void channel.send({
                type: "broadcast",
                event: "player_ready",
                payload: { userId: uid, stopIndex: data.currentStop },
              });
            }
          });
      }
    })();

    return () => {
      unmounted = true;
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (botWaitTimerRef.current !== null) {
        window.clearTimeout(botWaitTimerRef.current);
      }
      if (botVisualLockTimerRef.current !== null) {
        window.clearTimeout(botVisualLockTimerRef.current);
      }
      if (graceIntervalRef.current !== null) {
        window.clearInterval(graceIntervalRef.current);
        graceIntervalRef.current = null;
      }
      cleanupRealtime();
    };
  }, [
    cancelDisconnectGraceCountdown,
    ensureGuestSession,
    finalizeMatch,
    language,
    matchId,
    prefDifficulty,
    prefStopCount,
    resolveStopFromServer,
    router,
    selectedCategories,
    startDisconnectGraceCountdown,
  ]);

  const submitBattleChoice = useCallback(
    async (selectedIndex: 0 | 1 | 2 | 3 | null, isTimerExpiry = false) => {
      if (phaseRef.current !== "answering") {
        // If timer expired while we were waiting on a sluggish human peer, force server timeout resolve
        if (isTimerExpiry && phaseRef.current === "waiting_peer") {
          await resolveStopFromServer(currentStopRef.current, true);
        }
        return;
      }

      const stopIdx = currentStopRef.current;
      const rawElapsed = Date.now() - stopStartedAtMs;
      const clampedElapsed =
        selectedIndex === null
          ? QUESTION_TIME_LIMIT_MS
          : Math.max(250, Math.min(QUESTION_TIME_LIMIT_MS, rawElapsed));

      setLockedChoice(selectedIndex);
      setFrozenElapsedMs(clampedElapsed);
      setMyLockedStops((prev) =>
        prev.includes(stopIdx) ? prev : [...prev, stopIdx]
      );
      setPhase("waiting_peer");

      // Local Offline BOT match evaluation
      if (isOfflineMode || matchId.startsWith("local-bot-")) {
        const secretQ = localSecretDeckRef.current[stopIdx];
        if (!secretQ) return;

        const myIsCorrect =
          selectedIndex !== null && selectedIndex === secretQ.correctIndex;
        const myScored = computeStopScore({
          isCorrect: myIsCorrect,
          selectedIndex,
          elapsedMs: clampedElapsed,
          currentStreak: localMyStreakRef.current,
        });
        localMyStreakRef.current = myScored.streakAfter;

        const botSim = simulateBotStopAnswer({
          mathSeed,
          stopIndex: stopIdx,
          tripDifficulty,
          correctIndex: secretQ.correctIndex,
          botCurrentStreak: localBotStreakRef.current,
        });
        localBotStreakRef.current = botSim.streakAfter;

        const prevResolved =
          stopIdx > 0 ? resolvedStopsRef.current[stopIdx - 1] : undefined;
        const myCum =
          (prevResolved?.my.cumulativeScore ?? meRef.current.score) +
          myScored.pointsEarned;
        const oppCum =
          (prevResolved?.opponent.cumulativeScore ??
            opponentRef.current.score) + botSim.pointsEarned;

        const resolved: ResolvedBattleStop = {
          stopIndex: stopIdx,
          correctIndex: secretQ.correctIndex,
          stationNote: secretQ.stationNote,
          my: {
            selectedIndex,
            isCorrect: myIsCorrect,
            responseMs: myScored.timeTakenMs,
            pointsEarned: myScored.pointsEarned,
            cumulativeScore: myCum,
          },
          opponent: {
            selectedIndex: botSim.selectedIndex,
            isCorrect: botSim.isCorrect,
            responseMs: botSim.responseMs,
            pointsEarned: botSim.pointsEarned,
            cumulativeScore: oppCum,
          },
        };

        const remainingBotThinkMs = isTimerExpiry
          ? 0
          : Math.max(0, botSim.responseMs - clampedElapsed);

        if (remainingBotThinkMs > 120) {
          botWaitTimerRef.current = window.setTimeout(() => {
            applyResolvedStop(resolved, true);
          }, remainingBotThinkMs);
        } else {
          applyResolvedStop(resolved, true);
        }
        return;
      }

      // Broadcast ONLY `{ stopIndex, hasAnswered: true }` — NEVER leak selectedIndex!
      if (channelRef.current && !opponentRef.current.isBot) {
        void channelRef.current.send({
          type: "broadcast",
          event: "player_answered",
          payload: { stopIndex: stopIdx, hasAnswered: true },
        });
      }

      try {
        const res = await fetch("/api/battle/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matchId,
            stopIndex: stopIdx,
            selectedIndex,
            elapsedMs: clampedElapsed,
            forceResolveTimeout: isTimerExpiry,
          }),
        });

        if (!res.ok) return;
        const data = (await res.json()) as AnswerBattleApiResponse;

        if (data.bothAnswered && data.resolvedStop) {
          if (channelRef.current && !opponentRef.current.isBot) {
            void channelRef.current.send({
              type: "broadcast",
              event: "stop_resolved",
              payload: { stopIndex: stopIdx },
            });
          }
          applyResolvedStop(data.resolvedStop, false);
          return;
        }

        if (typeof data.waitForBotMs === "number" && data.waitForBotMs > 0) {
          botWaitTimerRef.current = window.setTimeout(() => {
            void resolveStopFromServer(stopIdx, false);
          }, data.waitForBotMs);
        }
      } catch {
        // Network error mid-stop: wait for timer expiry fallback
      }
    },
    [
      applyResolvedStop,
      isOfflineMode,
      matchId,
      mathSeed,
      resolveStopFromServer,
      stopStartedAtMs,
      tripDifficulty,
    ]
  );

  // If player locked in early and 12s timer expires while still waiting on peer, resolve timeout!
  useEffect(() => {
    if (phase !== "waiting_peer" || opponent.isBot) return;
    const elapsedSoFar = Date.now() - stopStartedAtMs;
    const remainingToDeadline = Math.max(
      400,
      QUESTION_TIME_LIMIT_MS - elapsedSoFar + 650
    );
    const timer = window.setTimeout(() => {
      if (phaseRef.current === "waiting_peer") {
        void resolveStopFromServer(currentStop, true);
      }
    }, remainingToDeadline);
    return () => window.clearTimeout(timer);
  }, [currentStop, opponent.isBot, phase, resolveStopFromServer, stopStartedAtMs]);

  const handleSelectOption = useCallback(
    (idx: 0 | 1 | 2 | 3) => {
      void submitBattleChoice(idx, false);
    },
    [submitBattleChoice]
  );

  const handleTimeout = useCallback(() => {
    void submitBattleChoice(null, true);
  }, [submitBattleChoice]);

  const handleSendReaction = useCallback(
    (emoji: BattleReactionEmoji) => {
      if (reactionCooldown) return;
      setReactionCooldown(true);
      const id = `me-${Date.now()}`;
      setMyReaction({ id, emoji });

      if (channelRef.current && !opponentRef.current.isBot) {
        void channelRef.current.send({
          type: "broadcast",
          event: "emoji_reaction",
          payload: { emoji, id },
        });
      }

      window.setTimeout(() => {
        setMyReaction((cur) => (cur?.id === id ? null : cur));
      }, 1800);
      window.setTimeout(() => {
        setReactionCooldown(false);
      }, REACTION_COOLDOWN_MS);
    },
    [reactionCooldown]
  );

  const handleRematch = useCallback(async () => {
    if (opponent.isBot || isOfflineMode || matchId.startsWith("local-bot-")) {
      if (isOfflineMode || matchId.startsWith("local-bot-")) {
        const nextSeed = Math.floor(Math.random() * 0x7ffffffe) + 1;
        router.replace(`/play/battle/local-bot-${nextSeed}`);
        return;
      }
      const res = await fetch("/api/battle/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vsBot: true,
          categories: selectedCategories,
          stopCount: prefStopCount,
          tripDifficulty: prefDifficulty,
          language,
          displayName: me.displayName,
          homeLine: me.homeLine,
        }),
      });
      if (res.ok) {
        const created = (await res.json()) as CreateBattleApiResponse;
        router.replace(`/play/battle/${created.matchId}`);
      }
      return;
    }

    rematchSentRef.current = true;

    if (rematchIncomingRef.current && opponent.userId) {
      // Opponent already asked for rematch -> create match right away and notify them!
      if (creatingRematchRef.current) return;
      creatingRematchRef.current = true;
      const res = await fetch("/api/battle/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opponentId: opponent.userId,
          vsBot: false,
          categories: selectedCategories,
          stopCount: prefStopCount,
          tripDifficulty: prefDifficulty,
          language,
          displayName: me.displayName,
          homeLine: me.homeLine,
        }),
      });
      if (res.ok) {
        const created = (await res.json()) as CreateBattleApiResponse;
        if (channelRef.current) {
          await channelRef.current.send({
            type: "broadcast",
            event: "rematch_start",
            payload: { nextMatchId: created.matchId },
          });
        }
        router.replace(`/play/battle/${created.matchId}`);
      }
      return;
    }

    setRematchState("sent");
    if (channelRef.current) {
      await channelRef.current.send({
        type: "broadcast",
        event: "rematch_request",
        payload: { userId: me.userId },
      });
    }
  }, [
    isOfflineMode,
    language,
    matchId,
    me.displayName,
    me.homeLine,
    me.userId,
    opponent.isBot,
    opponent.userId,
    prefDifficulty,
    prefStopCount,
    router,
    selectedCategories,
  ]);

  const handleExitRoom = useCallback(() => {
    if (
      channelRef.current &&
      !opponentRef.current.isBot &&
      phaseRef.current !== "finished"
    ) {
      void channelRef.current.send({
        type: "broadcast",
        event: "player_left",
        payload: { userId: meRef.current.userId },
      });
    }
    router.push("/");
  }, [router]);

  const currentQuestion = questions[currentStop];
  const resolvedForCurrent = resolvedStops[currentStop];
  const roomCopy = UI_COPY[language].battleRoom;
  const gameCopy = UI_COPY[language].game;

  const revealedAnswerRecord: AnswerRecord | undefined =
    resolvedForCurrent && currentQuestion
      ? {
          question: {
            ...currentQuestion,
            correctIndex: resolvedForCurrent.correctIndex,
            stationNote: resolvedForCurrent.stationNote,
          },
          selectedIndex: resolvedForCurrent.my.selectedIndex,
          isCorrect: resolvedForCurrent.my.isCorrect,
          timeTakenMs: resolvedForCurrent.my.responseMs,
          basePoints: resolvedForCurrent.my.isCorrect ? 100 : 0,
          speedBonus: 0,
          multiplier: 1,
          pointsEarned: resolvedForCurrent.my.pointsEarned,
          streakAfter: 0,
        }
      : undefined;

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        showBackToLobby
        onBackClick={handleExitRoom}
        isOfflineMode={isOfflineMode}
      />

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3.5 px-4 pt-3.5 pb-10">
        {phase === "loading" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-8 text-center shadow-2xs">
            <TrainFront className="size-7 animate-pulse text-line-general" />
            <p className="font-mono text-xs font-bold tracking-wider text-muted-foreground uppercase">
              {gameCopy.boardingRoute}
            </p>
          </div>
        ) : phase === "finished" && finishSummary ? (
          <>
            <BattleHeader
              me={{ ...me, score: finishSummary.my.score }}
              opponent={{ ...opponent, score: finishSummary.opponent.score }}
              currentStop={questions.length - 1}
              totalStops={questions.length}
              myLockedIn
              opponentLockedIn
              disconnectGraceSec={null}
              myReaction={myReaction}
              opponentReaction={opponentReaction}
              language={language}
            />

            <BattleResultTicket
              me={me}
              opponent={opponent}
              totalStops={questions.length}
              categoriesPlayed={questions.map((q) => q.category)}
              myStats={finishSummary.my}
              opponentStats={finishSummary.opponent}
              xpEarned={finishSummary.xpEarned}
              seed={mathSeed}
              language={language}
              rematchState={rematchState}
              reactionCooldown={reactionCooldown}
              onSendReaction={handleSendReaction}
              onRematch={() => void handleRematch()}
              onNewOpponent={() => router.push("/play/battle")}
              onChangeLines={handleExitRoom}
            />
          </>
        ) : currentQuestion ? (
          <>
            <BattleHeader
              me={me}
              opponent={opponent}
              currentStop={currentStop}
              totalStops={questions.length}
              myLockedIn={myLockedStops.includes(currentStop)}
              opponentLockedIn={opponentLockedStops.includes(currentStop)}
              disconnectGraceSec={disconnectGraceSec}
              myReaction={myReaction}
              opponentReaction={opponentReaction}
              language={language}
            />

            <TimerBar
              key={`${matchId}-stop-${currentQuestion.id}-${currentStop}`}
              isRunning={phase === "answering"}
              startedAtMs={stopStartedAtMs}
              frozenElapsedMs={
                resolvedForCurrent?.my.responseMs ?? frozenElapsedMs
              }
              onTimeout={handleTimeout}
            />

            <QuestionCard
              question={currentQuestion}
              language={language}
              isAnswering={phase === "answering"}
              isSubmitting={phase === "waiting_peer"}
              lockedSelectedIndex={lockedChoice}
              revealedAnswer={revealedAnswerRecord}
              opponentRevealedChoice={
                resolvedForCurrent
                  ? {
                      selectedIndex: resolvedForCurrent.opponent.selectedIndex,
                      tag: opponent.isBot
                        ? roomCopy.botBadge
                        : opponent.displayName.slice(0, 10),
                    }
                  : undefined
              }
              onSelectOption={handleSelectOption}
            />

            {/* Waiting for Peer Banner (no leaks!) */}
            {phase === "waiting_peer" && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs font-bold text-muted-foreground"
              >
                <Clock className="size-3.5 animate-pulse text-line-general" />
                <span>{roomCopy.waitingOpponent}</span>
              </motion.div>
            )}

            {/* Synchronized 2.0s Station Note Reveal */}
            {phase === "revealed" && resolvedForCurrent && (
              <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-foreground">
                    {roomCopy.youTag}: +{resolvedForCurrent.my.pointsEarned} pts
                  </span>
                  <span className="text-muted-foreground">
                    {opponent.isBot ? roomCopy.botBadge : opponent.displayName}:
                    +{resolvedForCurrent.opponent.pointsEarned} pts
                  </span>
                </div>

                <div className="rounded-xl border border-border/80 bg-secondary/55 px-3.5 py-2.5">
                  <div className="mb-0.5 flex items-center gap-1.5 text-[10px] font-extrabold tracking-wider text-muted-foreground uppercase">
                    <Info className="size-3" />
                    <span>{gameCopy.stationNoteTitle}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-foreground">
                    {resolvedForCurrent.stationNote[language]}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-secondary">
                    <motion.div
                      className="h-full bg-line-general"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{
                        duration: STOP_REVEAL_TRANSITION_MS / 1000,
                        ease: "linear",
                      }}
                    />
                  </div>
                  <span className="font-mono text-[10px] font-bold text-muted-foreground">
                    {roomCopy.nextStopSync}
                  </span>
                </div>
              </motion.section>
            )}

            {/* Quick Commuter Emoji Reactions Strip (1 per 2s rate-limit) */}
            <div className="mt-auto flex items-center justify-between rounded-xl border border-border/80 bg-card/80 px-3 py-2">
              <span className="text-[11px] font-bold text-muted-foreground">
                {roomCopy.reactionsLabel}
              </span>
              <div className="flex items-center gap-1.5">
                {PRESET_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    disabled={reactionCooldown}
                    onClick={() => handleSendReaction(emoji)}
                    className="inline-flex size-12 cursor-pointer items-center justify-center rounded-xl border border-border bg-secondary/60 text-base transition-transform hover:bg-accent active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
                    aria-label={`React ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
