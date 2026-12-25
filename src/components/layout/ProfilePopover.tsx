"use client";

import { useState, useSyncExternalStore } from "react";
import { Dices, IdCard, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ALL_CATEGORIES, CATEGORY_META } from "@/lib/categories";
import { generateCommuterCallsign } from "@/lib/commuter-names";
import { UI_COPY } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import type { Category } from "@/types/trivia";

const emptySubscribe = () => () => {};

interface ProfilePopoverProps {
  triggerLabel?: string;
  onProfileSaved?: () => void;
}

export function ProfilePopover({
  triggerLabel,
  onProfileSaved,
}: ProfilePopoverProps = {}) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const language = usePreferencesStore((s) => s.language);
  const displayName = useAuthStore((s) => s.displayName);
  const homeLine = useAuthStore((s) => s.homeLine);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const ensureGuestSession = useAuthStore((s) => s.ensureGuestSession);

  const [open, setOpen] = useState(false);
  const [draftName, setDraftName] = useState(displayName);
  const [draftLine, setDraftLine] = useState<Category>(homeLine);

  const copy = UI_COPY[language];
  const activeLineMeta = CATEGORY_META[isHydrated ? homeLine : "general"];

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraftName(displayName);
      setDraftLine(homeLine);
      void ensureGuestSession();
    }
    setOpen(nextOpen);
  };

  const handleRollCallsign = () => {
    setDraftName(generateCommuterCallsign());
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updateProfile({
      displayName: draftName,
      homeLine: draftLine,
    });
    if (!ok) {
      toast.error(copy.profile.invalidNameToast);
      return;
    }
    toast.success(copy.profile.savedToast);
    setOpen(false);
    if (onProfileSaved) {
      window.setTimeout(onProfileSaved, 250);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {triggerLabel ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-12 shrink-0 gap-1.5 rounded-xl px-3 text-xs font-bold"
          >
            <Pencil className="size-3.5" />
            <span>{triggerLabel}</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            aria-label={copy.topBar.profileAria}
            title={copy.topBar.profileAria}
            className="min-h-12 max-w-[9rem] gap-1.5 rounded-xl px-2.5 text-xs font-bold sm:max-w-[11rem] sm:px-3"
          >
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: activeLineMeta.colorHex }}
            />
            <span className="hidden truncate font-mono text-[11px] sm:inline">
              {isHydrated ? displayName : "MRT-Pulse-77"}
            </span>
            <IdCard className="size-4 shrink-0 sm:hidden" />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <DialogHeader>
            <Badge variant="secondary" className="mb-1 font-mono text-[10px]">
              {copy.profile.badge}
            </Badge>
            <DialogTitle>{copy.profile.title}</DialogTitle>
            <DialogDescription>{copy.profile.description}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="commuter-callsign-input"
              className="text-xs font-bold text-foreground"
            >
              {copy.profile.callsignLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="commuter-callsign-input"
                type="text"
                value={draftName}
                maxLength={24}
                onChange={(e) => setDraftName(e.target.value)}
                className="border-input bg-background text-foreground focus-visible:ring-ring min-h-12 flex-1 rounded-xl border px-3.5 font-mono text-sm font-bold outline-none focus-visible:ring-2"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={handleRollCallsign}
                className="min-h-12 shrink-0 gap-1.5 px-3"
              >
                <Dices className="size-4" />
                <span className="text-xs font-bold">{copy.profile.rollNew}</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-foreground">
              {copy.profile.homeLineLabel}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ALL_CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const LineIcon = meta.icon;
                const selected = draftLine === cat;
                const isFeaturedLine = cat === "pop_culture_id";
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDraftLine(cat)}
                    className={cn(
                      "flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isFeaturedLine && "col-span-2 sm:col-span-3",
                      selected
                        ? meta.activeChipClass
                        : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span
                      className="inline-flex h-4.5 min-w-5 shrink-0 items-center justify-center rounded px-1 font-mono text-[9px] font-black text-white"
                      style={{ backgroundColor: meta.colorHex }}
                    >
                      {meta.lineCode}
                    </span>
                    <LineIcon
                      className="size-3.5 shrink-0 opacity-85"
                      aria-hidden="true"
                    />
                    <span className="truncate">{meta.label[language]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" className="min-h-12 w-full sm:w-auto">
              {copy.profile.saveButton}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
