"use client";

import { useEffect } from "react";
import { setAudioMuted } from "@/lib/audio";
import { usePreferencesStore } from "@/stores/usePreferencesStore";

export function ThemeSync() {
  const theme = usePreferencesStore((s) => s.theme);
  const language = usePreferencesStore((s) => s.language);
  const soundEnabled = usePreferencesStore((s) => s.soundEnabled);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "night");
    root.lang = language;
  }, [theme, language]);

  useEffect(() => {
    setAudioMuted(!soundEnabled);
  }, [soundEnabled]);

  return null;
}
