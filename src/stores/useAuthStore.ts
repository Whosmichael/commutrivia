import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  generateCommuterCallsign,
  sanitizeDisplayName,
} from "@/lib/commuter-names";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { ProfileRow } from "@/lib/supabase/types";
import type { Category } from "@/types/trivia";

interface AuthState {
  userId: string | null;
  displayName: string;
  homeLine: Category;
  isGuest: boolean;
  hasCustomCallsign: boolean;
  authStatus: "idle" | "ready" | "offline";

  ensureGuestSession: () => Promise<string | null>;
  updateProfile: (patch: {
    displayName: string;
    homeLine: Category;
  }) => Promise<boolean>;
}

let inflightSessionPromise: Promise<string | null> | null = null;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      userId: null,
      displayName: "MRT-Pulse-77",
      homeLine: "general",
      isGuest: true,
      hasCustomCallsign: false,
      authStatus: "idle",

      ensureGuestSession: async () => {
        if (typeof window === "undefined") return null;
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          set({ authStatus: "offline" });
          return null;
        }

        if (inflightSessionPromise) {
          return inflightSessionPromise;
        }

        inflightSessionPromise = (async () => {
          try {
            const supabase = createBrowserSupabaseClient();
            if (!supabase) {
              set({ authStatus: "offline" });
              return null;
            }

            const {
              data: { session: existingSession },
            } = await supabase.auth.getSession();

            let activeUser = existingSession?.user ?? null;

            if (!activeUser) {
              const { data: anonData, error: anonError } =
                await supabase.auth.signInAnonymously();
              if (anonError || !anonData.user) {
                set({ authStatus: "offline" });
                return null;
              }
              activeUser = anonData.user;
            }

            const uid = activeUser.id;
            const current = get();

            const { data: existingProfile } = await supabase
              .from("profiles")
              .select(
                "id, display_name, home_line, total_xp, games_played, best_streak, is_guest, created_at"
              )
              .eq("id", uid)
              .maybeSingle<ProfileRow>();

            if (existingProfile) {
              // If user customized their callsign locally while offline, push it up;
              // otherwise adopt the server profile's display_name & home_line.
              if (current.hasCustomCallsign) {
                await supabase
                  .from("profiles")
                  .update({
                    display_name: current.displayName,
                    home_line: current.homeLine,
                  })
                  .eq("id", uid);
              } else {
                set({
                  displayName: existingProfile.display_name,
                  homeLine: existingProfile.home_line,
                });
              }
            } else {
              const fallbackName =
                sanitizeDisplayName(current.displayName) ??
                generateCommuterCallsign();
              await supabase.from("profiles").insert({
                id: uid,
                display_name: fallbackName,
                home_line: current.homeLine,
                is_guest: activeUser.is_anonymous ?? true,
              });
            }

            set({
              userId: uid,
              isGuest: activeUser.is_anonymous ?? true,
              authStatus: "ready",
            });
            return uid;
          } catch {
            set({ authStatus: "offline" });
            return null;
          } finally {
            inflightSessionPromise = null;
          }
        })();

        return inflightSessionPromise;
      },

      updateProfile: async ({ displayName, homeLine }) => {
        const cleaned = sanitizeDisplayName(displayName);
        if (!cleaned) return false;

        set({
          displayName: cleaned,
          homeLine,
          hasCustomCallsign: true,
        });

        // Sync to Supabase asynchronously without blocking UI
        void (async () => {
          const uid = get().userId ?? (await get().ensureGuestSession());
          if (!uid) return;
          const supabase = createBrowserSupabaseClient();
          if (!supabase) return;
          await supabase
            .from("profiles")
            .update({ display_name: cleaned, home_line: homeLine })
            .eq("id", uid);
        })();

        return true;
      },
    }),
    {
      name: "commutrivia-profile",
      partialize: (state) => ({
        userId: state.userId,
        displayName: state.displayName,
        homeLine: state.homeLine,
        isGuest: state.isGuest,
        hasCustomCallsign: state.hasCustomCallsign,
      }),
      onRehydrateStorage: () => (state) => {
        // Assign a fresh random commuter handle on first local visit
        if (state && !state.userId && !state.hasCustomCallsign && state.displayName === "MRT-Pulse-77") {
          state.displayName = generateCommuterCallsign();
        }
      },
    }
  )
);
