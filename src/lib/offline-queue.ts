export interface QueuedOfflineTrip {
  id: string;
  completedAt: string;
  score: number;
  answeredCount: number;
  correctCount: number;
  bestStreak: number;
  xpEarned: number;
}

const OFFLINE_QUEUE_KEY = "commutrivia-offline-queue";

export function readOfflineTripQueue(): QueuedOfflineTrip[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as QueuedOfflineTrip[]) : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineTrip(trip: QueuedOfflineTrip): void {
  if (typeof window === "undefined") return;
  try {
    const existing = readOfflineTripQueue();
    const updated = [...existing.slice(-24), trip];
    window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearOfflineTripQueue(syncedIds: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const idSet = new Set(syncedIds);
    const remaining = readOfflineTripQueue().filter((t) => !idSet.has(t.id));
    if (remaining.length === 0) {
      window.localStorage.removeItem(OFFLINE_QUEUE_KEY);
    } else {
      window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
    }
  } catch {
    // Ignore storage errors cleanly
  }
}
