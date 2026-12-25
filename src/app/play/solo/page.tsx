"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TrainFront } from "lucide-react";
import { QuestionCard } from "@/components/game/QuestionCard";
import { ResultTicket } from "@/components/game/ResultTicket";
import { StationNote } from "@/components/game/StationNote";
import { TimerBar } from "@/components/game/TimerBar";
import { TransitLineProgress } from "@/components/game/TransitLineProgress";
import { TopBar } from "@/components/layout/TopBar";
import { playCorrect, playFanfare, playWrong } from "@/lib/audio";
import { UI_COPY } from "@/lib/i18n";
import { computeTripXp } from "@/lib/scoring";
import { useGameStore } from "@/stores/useGameStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useStatsStore } from "@/stores/useStatsStore";

export default function SoloPlayPage() {
  const router = useRouter();

  const language = usePreferencesStore((s) => s.language);
  const autoAdvance = usePreferencesStore((s) => s.autoAdvance);
  const setAutoAdvance = usePreferencesStore((s) => s.setAutoAdvance);
  const selectedCategories = usePreferencesStore((s) => s.selectedCategories);
  const stopCount = usePreferencesStore((s) => s.stopCount);
  const tripDifficulty = usePreferencesStore((s) => s.tripDifficulty);

  const status = useGameStore((s) => s.status);
  const isOfflineMode = useGameStore((s) => s.isOfflineMode);
  const seed = useGameStore((s) => s.seed);
  const questions = useGameStore((s) => s.questions);
  const currentIndex = useGameStore((s) => s.currentIndex);
  const questionStartedAtMs = useGameStore((s) => s.questionStartedAtMs);
  const pendingElapsedMs = useGameStore((s) => s.pendingElapsedMs);
  const score = useGameStore((s) => s.score);
  const streak = useGameStore((s) => s.streak);
  const bestSessionStreak = useGameStore((s) => s.bestSessionStreak);
  const answers = useGameStore((s) => s.answers);
  const tripRecorded = useGameStore((s) => s.tripRecorded);

  const startSprint = useGameStore((s) => s.startSprint);
  const submitAnswer = useGameStore((s) => s.submitAnswer);
  const nextStop = useGameStore((s) => s.nextStop);
  const markTripRecorded = useGameStore((s) => s.markTripRecorded);
  const resetGame = useGameStore((s) => s.resetGame);

  const recordCompletedTrip = useStatsStore((s) => s.recordCompletedTrip);

  // If navigated directly to /play/solo or hard-refreshed, start a sprint immediately
  useEffect(() => {
    if (status === "idle") {
      void startSprint({
        categories: selectedCategories,
        stopCount,
        tripDifficulty,
        language,
      });
    }
  }, [
    status,
    selectedCategories,
    stopCount,
    tripDifficulty,
    language,
    startSprint,
  ]);

  const correctCount = answers.filter((a) => a.isCorrect).length;
  const xpEarned = computeTripXp({ correctCount, totalScore: score });

  // Record finished trip to localStorage stats once & play completion fanfare
  useEffect(() => {
    if (status === "finished" && !tripRecorded && answers.length > 0) {
      markTripRecorded();
      recordCompletedTrip({
        score,
        answeredCount: answers.length,
        correctCount,
        maxSessionStreak: bestSessionStreak,
        xpEarned,
      });
      playFanfare();
    }
  }, [
    status,
    tripRecorded,
    answers.length,
    score,
    correctCount,
    bestSessionStreak,
    xpEarned,
    markTripRecorded,
    recordCompletedTrip,
  ]);

  const handleSelectOption = useCallback(
    (optionIdx: 0 | 1 | 2 | 3) => {
      void submitAnswer(optionIdx).then((record) => {
        if (!record) return;
        if (record.isCorrect) {
          playCorrect();
        } else {
          playWrong();
        }
      });
    },
    [submitAnswer]
  );

  const handleTimeout = useCallback(() => {
    void submitAnswer(null).then((record) => {
      if (!record) return;
      playWrong();
    });
  }, [submitAnswer]);

  const handlePlayAgain = useCallback(() => {
    void startSprint({
      categories: selectedCategories,
      stopCount,
      tripDifficulty,
      language,
    });
  }, [startSprint, selectedCategories, stopCount, tripDifficulty, language]);

  const handleBackToLobby = useCallback(() => {
    resetGame();
    router.push("/");
  }, [resetGame, router]);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentIndex];
  const copy = UI_COPY[language].game;

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        showBackToLobby
        onBackClick={handleBackToLobby}
        isOfflineMode={isOfflineMode}
      />

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3.5 px-4 pt-3.5 pb-10">
        {status === "loading" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-8 text-center shadow-2xs">
            <TrainFront className="size-7 animate-pulse text-line-general" />
            <p className="font-mono text-xs font-bold tracking-wider text-muted-foreground uppercase">
              {copy.boardingRoute}
            </p>
          </div>
        ) : status === "finished" ? (
          <ResultTicket
            answers={answers}
            score={score}
            bestSessionStreak={bestSessionStreak}
            seed={seed}
            language={language}
            xpEarned={xpEarned}
            onPlayAgain={handlePlayAgain}
            onChangeLines={handleBackToLobby}
          />
        ) : currentQuestion ? (
          <>
            <TransitLineProgress
              questions={questions}
              currentIndex={currentIndex}
              answers={answers}
              score={score}
              streak={streak}
              language={language}
            />

            <TimerBar
              key={currentQuestion.id}
              isRunning={status === "answering"}
              startedAtMs={questionStartedAtMs}
              frozenElapsedMs={
                currentAnswer?.timeTakenMs ?? pendingElapsedMs
              }
              onTimeout={handleTimeout}
            />

            <QuestionCard
              question={currentQuestion}
              language={language}
              isAnswering={status === "answering" || status === "submitting"}
              isSubmitting={status === "submitting"}
              revealedAnswer={currentAnswer}
              onSelectOption={handleSelectOption}
            />

            {status === "revealed" && currentAnswer && (
              <StationNote
                key={`note-${currentQuestion.id}`}
                record={currentAnswer}
                language={language}
                isLastStop={currentIndex + 1 >= questions.length}
                autoAdvance={autoAdvance}
                onToggleAutoAdvance={setAutoAdvance}
                onNextStop={nextStop}
              />
            )}

            <p className="mt-auto hidden pt-2 text-center font-mono text-[11px] text-muted-foreground sm:block">
              {copy.keyboardHint}
            </p>
          </>
        ) : null}
      </main>
    </div>
  );
}
