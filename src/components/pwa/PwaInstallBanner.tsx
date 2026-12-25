"use client";

import { useEffect, useState } from "react";
import { Download, TrainFront, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { usePreferencesStore } from "@/stores/usePreferencesStore";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const INSTALL_DISMISSED_KEY = "commutrivia-pwa-dismissed";

export function PwaInstallBanner() {
  const language = usePreferencesStore((s) => s.language);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  // Register Serwist Service Worker (/sw.js) for offline Solo & tunnel play
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Ignore in dev mode when /sw.js hasn't been built yet
    });
  }, []);

  // Show non-intrusive install banner ONLY when `beforeinstallprompt` fires
  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone = window.matchMedia(
      "(display-mode: standalone)"
    ).matches;
    if (isStandalone) return;

    const wasDismissed =
      window.localStorage.getItem(INSTALL_DISMISSED_KEY) === "1";

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      if (wasDismissed) return;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    const handleInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice.catch(() => null);
    setVisible(false);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setVisible(false);
    setDeferredPrompt(null);
    try {
      window.localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AnimatePresence>
      {visible && deferredPrompt && (
        <motion.aside
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          role="region"
          aria-label="Install app"
          className="mx-auto w-full max-w-xl px-4 pt-2.5"
        >
          <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-line-general/40 bg-card px-3.5 py-2.5 shadow-sm">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <TrainFront className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-foreground sm:text-sm">
                  {language === "id"
                    ? "Pasang di Layar Utama untuk main di terowongan"
                    : "Add to Home Screen for tunnel play"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {language === "id"
                    ? "Sprint Solo & Matematika berjalan lancar tanpa sinyal."
                    : "Play Solo & Mental Math sprints smoothly with zero signal."}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                size="sm"
                onClick={() => void handleInstall()}
                className="min-h-12 gap-1.5 rounded-xl px-3.5 text-xs font-bold"
              >
                <Download className="size-3.5" />
                <span>{language === "id" ? "Pasang" : "Install"}</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleDismiss}
                aria-label={language === "id" ? "Tutup" : "Dismiss"}
                className="size-12 rounded-xl"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
