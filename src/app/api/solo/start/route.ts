import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { ALL_CATEGORIES } from "@/lib/categories";
import {
  generateCommuterCallsign,
  sanitizeDisplayName,
} from "@/lib/commuter-names";
import { assembleServerDeck } from "@/lib/server-solo";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { QuestionRow, StaticQuestionCategory } from "@/lib/supabase/types";
import type {
  Category,
  Language,
  StopCount,
  TripDifficulty,
} from "@/types/trivia";

interface StartRequestBody {
  categories?: unknown;
  stopCount?: unknown;
  tripDifficulty?: unknown;
  language?: unknown;
  displayName?: unknown;
  homeLine?: unknown;
}

export async function POST(request: Request) {
  const admin = createAdminSupabaseClient();
  const supabase = await createServerSupabaseClient();

  if (!admin || !supabase) {
    return NextResponse.json(
      { error: "supabase_unconfigured" },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }

  let body: StartRequestBody = {};
  try {
    body = (await request.json()) as StartRequestBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const validCategories = Array.isArray(body.categories)
    ? (body.categories.filter((c): c is Category =>
        ALL_CATEGORIES.includes(c as Category)
      ) as Category[])
    : ALL_CATEGORIES;

  const categories =
    validCategories.length > 0 ? validCategories : ALL_CATEGORIES;
  const stopCount: StopCount = body.stopCount === 10 ? 10 : 5;
  const tripDifficulty: TripDifficulty =
    body.tripDifficulty === "easy" ||
    body.tripDifficulty === "mixed" ||
    body.tripDifficulty === "hard"
      ? body.tripDifficulty
      : "mixed";
  const language: Language = body.language === "id" ? "id" : "en";

  const homeLine: Category = ALL_CATEGORIES.includes(body.homeLine as Category)
    ? (body.homeLine as Category)
    : "general";
  const fallbackName =
    typeof body.displayName === "string"
      ? (sanitizeDisplayName(body.displayName) ?? generateCommuterCallsign())
      : generateCommuterCallsign();

  // Guarantee profile row exists before inserting match_players FK
  await admin.from("profiles").upsert(
    {
      id: user.id,
      display_name: fallbackName,
      home_line: homeLine,
      is_guest: user.is_anonymous ?? true,
    },
    { onConflict: "id", ignoreDuplicates: true }
  );

  const staticCategories = categories.filter(
    (c): c is StaticQuestionCategory => c !== "math"
  );

  let dbRows: QuestionRow[] = [];
  if (staticCategories.length > 0) {
    const { data, error } = await admin
      .from("questions")
      .select(
        "id, category, difficulty, prompt_id, prompt_en, options_id, options_en, correct_index, station_note_id, station_note_en, source, external_id, is_active"
      )
      .in("category", staticCategories)
      .eq("is_active", true);

    if (error) {
      return NextResponse.json(
        { error: "questions_fetch_failed" },
        { status: 500 }
      );
    }
    dbRows = (data ?? []) as QuestionRow[];
  }

  const mathSeed = randomInt(1, 2_147_483_647);
  const { questionRefs, publicQuestions } = assembleServerDeck({
    categories,
    stopCount,
    tripDifficulty,
    language,
    mathSeed,
    dbRows,
  });

  const { data: createdMatch, error: matchErr } = await admin
    .from("matches")
    .insert({
      mode: "solo",
      categories,
      stop_count: stopCount,
      math_seed: mathSeed,
      question_refs: questionRefs,
      status: "active",
    })
    .select("id")
    .single<{ id: string }>();

  if (matchErr || !createdMatch) {
    return NextResponse.json(
      { error: "match_create_failed" },
      { status: 500 }
    );
  }

  const { error: playerErr } = await admin.from("match_players").insert({
    match_id: createdMatch.id,
    user_id: user.id,
    is_bot: false,
    score: 0,
    correct_count: 0,
  });

  if (playerErr) {
    return NextResponse.json(
      { error: "match_player_create_failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    matchId: createdMatch.id,
    mathSeed,
    questions: publicQuestions,
  });
}
