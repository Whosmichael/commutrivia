"use client";

import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { playTick } from "@/lib/audio";
import { cn } from "@/lib/utils";
import { QUESTION_TIME_LIMIT_MS } from "@/stores/useGameStore";

interface TimerBarProps {
  isRunning: boolean;
  startedAtMs: number;
  frozenElapsedMs?: number;
  onTimeout: () => void;
}

export function TimerBar({
  isRunning,
  startedAtMs,
  frozenElapsedMs,
  onTimeout,
}: TimerBarProps) {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    frozenElapsedMs !== undefined
      ? Math.max(0, QUESTION_TIME_LIMIT_MS - frozenElapsedMs)
      : QUESTION_TIME_LIMIT_MS
  );

  const lastTickSecondRef = useRef<number | null>(null);
  const timedOutRef = useRef(false);
  const onTimeoutRef = useRef(onTimeout);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (!isRunning) return;

    const update = () => {
      const elapsed = Date.now() - startedAtMs;
      const nextRemaining = Math.max(0, QUESTION_TIME_LIMIT_MS - elapsed);
      setRemainingMs(nextRemaining);

      const wholeSec = Math.ceil(nextRemaining / 1000);
      if (
        wholeSec >= 1 &&
        wholeSec <= 3 &&
        lastTickSecondRef.current !== wholeSec
      ) {
        lastTickSecondRef.current = wholeSec;
        playTick();
      }

      if (nextRemaining <= 0 && !timedOutRef.current) {
        timedOutRef.current = true;
        onTimeoutRef.current();
      }
    };

    const intervalId = window.setInterval(update, 50);
    return () => window.clearInterval(intervalId);
  }, [isRunning, startedAtMs]);

  const effectiveRemainingMs =
    !isRunning && frozenElapsedMs !== undefined
      ? Math.max(0, QUESTION_TIME_LIMIT_MS - frozenElapsedMs)
      : remainingMs;

  const pct = Math.max(
    0,
    Math.min(100, (effectiveRemainingMs / QUESTION_TIME_LIMIT_MS) * 100)
  );
  const secondsDisplay = (effectiveRemainingMs / 1000).toFixed(1);

  const isCritical = effectiveRemainingMs <= 3500;
  const isWarning = !isCritical && effectiveRemainingMs <= 6000;

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-[width,background-color] duration-75 ease-linear",
            isCritical
              ? "bg-[#DC2626]"
              : isWarning
                ? "bg-[#D97706]"
                : "bg-[#2563EB] dark:bg-[#3B82F6]"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div
        className={cn(
          "inline-flex min-w-[4.4rem] items-center justify-end gap-1 font-mono text-xs font-extrabold tabular-nums",
          isCritical
            ? "text-[#DC2626] dark:text-[#F87171]"
            : isWarning
              ? "text-[#B45309] dark:text-[#FBBF24]"
              : "text-foreground"
        )}
      >
        <Clock className="size-3.5 shrink-0" />
        <span>{secondsDisplay}s</span>
      </div>
    </div>
  );
}
