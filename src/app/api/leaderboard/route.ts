import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ProfileRow } from "@/lib/supabase/types";
import type { Category } from "@/types/trivia";

export const dynamic = "force-dynamic";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  homeLine: Category;
  metricScore: number;
  gamesCount: number;
  bestStreak: number;
  isSelf: boolean;
}

interface RpcLeaderboardRow {
  rank: number | string;
  user_id: string;
  display_name: string;
  home_line: Category;
  metric_score: number | string;
  games_count: number;
  best_streak: number;
  is_self: boolean;
}

function normalizeRows(raw: RpcLeaderboardRow[] | null): {
  top20: LeaderboardEntry[];
  myRank: LeaderboardEntry | null;
} {
  const mapped: LeaderboardEntry[] = (raw ?? []).map((r) => ({
    rank: Number(r.rank),
    userId: r.user_id,
    displayName: r.display_name,
    homeLine: r.home_line ?? "general",
    metricScore: Number(r.metric_score),
    gamesCount: r.games_count,
    bestStreak: r.best_streak,
    isSelf: Boolean(r.is_self),
  }));

  return {
    top20: mapped.filter((r) => r.rank <= 20),
    myRank: mapped.find((r) => r.isSelf) ?? null,
  };
}

export async function GET() {
  const admin = createAdminSupabaseClient();
  const supabase = await createServerSupabaseClient();

  if (!admin) {
    return NextResponse.json(
      { error: "supabase_unconfigured" },
      { status: 503 }
    );
  }

  let currentUserId: string | null = null;
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    currentUserId = user?.id ?? null;
  }

  const [allTimeRes, weeklyRes, profileRes] = await Promise.all([
    admin.rpc("get_all_time_leaderboard", {
      p_limit: 20,
      p_user_id: currentUserId,
    }),
    admin.rpc("get_weekly_leaderboard", {
      p_limit: 20,
      p_user_id: currentUserId,
    }),
    currentUserId
      ? admin
          .from("profiles")
          .select(
            "id, display_name, home_line, total_xp, games_played, best_streak, is_guest, created_at"
          )
          .eq("id", currentUserId)
          .maybeSingle<ProfileRow>()
      : Promise.resolve({ data: null }),
  ]);

  if (allTimeRes.error || weeklyRes.error) {
    return NextResponse.json(
      { error: "leaderboard_query_failed" },
      { status: 500 }
    );
  }

  const allTime = normalizeRows(
    (allTimeRes.data ?? null) as RpcLeaderboardRow[] | null
  );
  const weekly = normalizeRows(
    (weeklyRes.data ?? null) as RpcLeaderboardRow[] | null
  );

  return NextResponse.json(
    {
      allTime,
      weekly,
      myProfile: profileRes.data
        ? {
            userId: profileRes.data.id,
            displayName: profileRes.data.display_name,
            homeLine: profileRes.data.home_line,
            totalXp: profileRes.data.total_xp,
            gamesPlayed: profileRes.data.games_played,
            bestStreak: profileRes.data.best_streak,
          }
        : null,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
