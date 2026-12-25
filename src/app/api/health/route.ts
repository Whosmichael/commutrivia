import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnv } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

/**
 * Lightweight keep-alive & readiness probe.
 * External cron services (Vercel Cron, UptimeRobot, GitHub Actions) can ping
 * `GET /api/health` every 2–3 days to prevent Supabase's 7-day free-tier pause.
 */
export async function GET() {
  const startedAt = Date.now();
  const admin = createAdminSupabaseClient();
  const publicEnv = getSupabasePublicEnv();

  const client =
    admin ??
    (publicEnv
      ? createClient(publicEnv.url, publicEnv.publishableKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null);

  if (!client) {
    return NextResponse.json(
      {
        ok: false,
        status: "unconfigured",
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const { count, error } = await client
    .from("questions_public")
    .select("id", { count: "exact", head: true });

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        status: "db_error",
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      status: "healthy",
      db: "connected",
      activeQuestions: count ?? 0,
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
