import { createBrowserClient } from "@supabase/ssr";
import type {
  RealtimeChannel,
  RealtimeChannelOptions,
  SupabaseClient,
} from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;
const pendingChannelRemovals = new Map<string, Promise<unknown>>();

export function getSupabasePublicEnv(): {
  url: string;
  publishableKey: string;
} | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    return null;
  }
  return { url, publishableKey };
}

export function createBrowserSupabaseClient(): SupabaseClient | null {
  const env = getSupabasePublicEnv();
  if (!env) return null;

  if (!browserClient) {
    browserClient = createBrowserClient(env.url, publishableKeyFrom(env));
  }
  return browserClient;
}

function publishableKeyFrom(env: { publishableKey: string }): string {
  return env.publishableKey;
}

/**
 * React Strict Mode-safe Realtime channel acquisition.
 * Awaits any in-flight `supabase.removeChannel` teardown on the same topic before
 * calling `supabase.channel(topic)` so a remount never inherits an unsubscribing
 * channel instance from the singleton RealtimeClient.
 */
export async function acquireFreshRealtimeChannel(
  supabase: SupabaseClient,
  topic: string,
  opts: RealtimeChannelOptions
): Promise<RealtimeChannel> {
  const inflight = pendingChannelRemovals.get(topic);
  if (inflight) {
    await inflight.catch(() => {});
  }

  const fullTopic = `realtime:${topic}`;
  const stale = supabase.getChannels().find((c) => c.topic === fullTopic);
  if (stale) {
    const removal = supabase.removeChannel(stale);
    pendingChannelRemovals.set(topic, removal);
    await removal.catch(() => {});
    if (pendingChannelRemovals.get(topic) === removal) {
      pendingChannelRemovals.delete(topic);
    }
  }

  return supabase.channel(topic, opts);
}

export function releaseRealtimeChannel(
  supabase: SupabaseClient | null,
  topic: string,
  channel: RealtimeChannel | null
): void {
  if (!supabase || !channel) return;
  const removal = supabase.removeChannel(channel).finally(() => {
    if (pendingChannelRemovals.get(topic) === removal) {
      pendingChannelRemovals.delete(topic);
    }
  });
  pendingChannelRemovals.set(topic, removal);
}
