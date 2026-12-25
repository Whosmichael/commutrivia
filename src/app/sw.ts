import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { NetworkOnly, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

function isSupabaseTraffic(url: URL): boolean {
  return (
    url.hostname.endsWith(".supabase.co") ||
    url.hostname.endsWith(".supabase.in") ||
    /^\/(auth|rest|realtime|storage|functions)\/v1(\/|$)/.test(url.pathname)
  );
}

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    // 1. Never cache same-origin Next.js API routes (/api/*)
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && url.pathname.startsWith("/api/"),
      handler: new NetworkOnly(),
    },
    // 2. Never cache cross-origin Supabase Auth, PostgREST, or Realtime endpoints
    //    (prevents @serwist/next defaultCache's `cross-origin` 1h NetworkFirst bucket)
    {
      matcher: ({ sameOrigin, url }) => !sameOrigin && isSupabaseTraffic(url),
      handler: new NetworkOnly(),
    },
    ...defaultCache,
  ],
});

serwist.addEventListeners();
