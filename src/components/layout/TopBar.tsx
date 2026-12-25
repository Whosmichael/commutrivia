"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Moon,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  WifiOff,
} from "lucide-react";
import { ProfilePopover } from "@/components/layout/ProfilePopover";
import { TransitLogo } from "@/components/layout/TransitLogo";
import { Button } from "@/components/ui/button";
import { playCorrect, setAudioMuted } from "@/lib/audio";
import { UI_COPY } from "@/lib/i18n";
import { usePreferencesStore } from "@/stores/usePreferencesStore";

interface TopBarProps {
  showBackToLobby?: boolean;
  onBackClick?: () => void;
  isOfflineMode?: boolean;
  hideLeaderboardLink?: boolean;
}

export function TopBar({
  showBackToLobby = false,
  onBackClick,
  isOfflineMode = false,
  hideLeaderboardLink = false,
}: TopBarProps) {
  const theme = usePreferencesStore((s) => s.theme);
  const language = usePreferencesStore((s) => s.language);
  const soundEnabled = usePreferencesStore((s) => s.soundEnabled);
  const toggleTheme = usePreferencesStore((s) => s.toggleTheme);
  const toggleLanguage = usePreferencesStore((s) => s.toggleLanguage);
  const toggleSound = usePreferencesStore((s) => s.toggleSound);

  const copy = UI_COPY[language];

  const handleSoundToggle = () => {
    const willEnable = !soundEnabled;
    toggleSound();
    if (willEnable) {
      setAudioMuted(false);
      playCorrect();
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-1.5 px-3 py-2.5 sm:gap-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {showBackToLobby ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onBackClick}
              className="min-h-12 gap-1.5 rounded-xl px-3"
              aria-label={copy.game.exitToLobby}
            >
              <ArrowLeft className="size-4" />
              <span className="text-xs font-bold">{copy.game.exitToLobby}</span>
            </Button>
          ) : (
            <Link
              href="/"
              className="inline-flex min-h-12 items-center rounded-xl pr-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <TransitLogo compact />
            </Link>
          )}

          {isOfflineMode && (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-full border border-[#D97706]/45 bg-[#D97706]/14 px-2 py-0.5 text-[10px] font-extrabold text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#D97706]/22 dark:text-[#FCD34D]"
            >
              <WifiOff className="size-3 shrink-0" />
              <span className="hidden xs:inline sm:inline">
                {copy.topBar.offlinePill}
              </span>
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {!hideLeaderboardLink && !showBackToLobby && (
            <Button
              asChild
              variant="outline"
              size="icon"
              className="size-12 rounded-xl"
            >
              <Link
                href="/leaderboard"
                aria-label={copy.topBar.leaderboardAria}
                title={copy.topBar.leaderboardAria}
              >
                <Trophy className="size-4 text-[#D97706] dark:text-[#FBBF24]" />
              </Link>
            </Button>
          )}

          <ProfilePopover />

          {/* ID / EN Language Toggle */}
          <Button
            type="button"
            variant="outline"
            onClick={toggleLanguage}
            aria-label={copy.topBar.langToggleLabel}
            title={copy.topBar.langToggleLabel}
            className="min-h-12 min-w-12 rounded-xl px-2 font-mono text-xs font-bold tracking-wider sm:px-2.5"
          >
            <span
              className={
                language === "id" ? "text-foreground" : "text-muted-foreground"
              }
            >
              ID
            </span>
            <span className="text-border">/</span>
            <span
              className={
                language === "en" ? "text-foreground" : "text-muted-foreground"
              }
            >
              EN
            </span>
          </Button>

          {/* Daylight / Night Commute Mode Toggle */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={
              theme === "day" ? copy.topBar.themeNight : copy.topBar.themeDay
            }
            title={
              theme === "day" ? copy.topBar.themeNight : copy.topBar.themeDay
            }
            className="size-12 rounded-xl"
          >
            {theme === "day" ? (
              <Moon className="size-4" />
            ) : (
              <Sun className="size-4 text-[#FBBF24]" />
            )}
          </Button>

          {/* Sound Mute / Unmute Toggle (Muted by Default) */}
          <Button
            type="button"
            variant={soundEnabled ? "secondary" : "outline"}
            size="icon"
            onClick={handleSoundToggle}
            aria-label={
              soundEnabled ? copy.topBar.soundOn : copy.topBar.soundMuted
            }
            aria-pressed={soundEnabled}
            title={soundEnabled ? copy.topBar.soundOn : copy.topBar.soundMuted}
            className="size-12 rounded-xl"
          >
            {soundEnabled ? (
              <Volume2 className="size-4 text-line-general dark:text-[#60A5FA]" />
            ) : (
              <VolumeX className="size-4 text-muted-foreground" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
