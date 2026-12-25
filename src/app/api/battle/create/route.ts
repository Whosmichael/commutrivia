import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { pickBotPersona } from "@/lib/bot-engine";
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

interface CreateBattleBody {
  opponentId?: unknown;
  vsBot?: unknown;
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

  let body: CreateBattleBody = {};
  try {
    body = (await request.json()) as CreateBattleBody;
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

  const opponentId =
    typeof body.opponentId === "string" &&
    body.opponentId.length > 10 &&
    body.opponentId !== user.id
      ? body.opponentId
      : null;

  const vsBot = Boolean(body.vsBot) || !opponentId;

  const homeLine: Category = ALL_CATEGORIES.includes(body.homeLine as Category)
    ? (body.homeLine as Category)
    : "general";
  const callerName =
    typeof body.displayName === "string"
      ? (sanitizeDisplayName(body.displayName) ?? generateCommuterCallsign())
      : generateCommuterCallsign();

  // Ensure caller profile exists
  await admin.from("profiles").upsert(
    {
      id: user.id,
      display_name: callerName,
      home_line: homeLine,
      is_guest: user.is_anonymous ?? true,
    },
    { onConflict: "id", ignoreDuplicates: true }
  );

  // If pairing against a live human opponent, ensure their profile row exists too
  if (!vsBot && opponentId) {
    await admin.from("profiles").upsert(
      {
        id: opponentId,
        display_name: generateCommuterCallsign(),
        home_line: "general",
        is_guest: true,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );
  }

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
  const { questionRefs } = assembleServerDeck({
    categories,
    stopCount,
    tripDifficulty,
    language,
    mathSeed,
    dbRows,
  });

  // Give clients 1.2s buffer to mount the room before stop 0's 12s server clock starts
  const stopStartedAt = new Date(Date.now() + 1200).toISOString();

  const { data: createdMatch, error: matchErr } = await admin
    .from("matches")
    .insert({
      mode: "battle",
      categories,
      stop_count: stopCount,
      math_seed: mathSeed,
      question_refs: questionRefs,
      trip_difficulty: tripDifficulty,
      current_stop: 0,
      stop_started_at: stopStartedAt,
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

  const botPersona = pickBotPersona(mathSeed);
  const playersPayload = vsBot
    ? [
        {
          match_id: createdMatch.id,
          player_slot: 1,
          user_id: user.id,
          is_bot: false,
          bot_label: null,
          score: 0,
          correct_count: 0,
          status: "active",
        },
        {
          match_id: createdMatch.id,
          player_slot: 2,
          user_id: null,
          is_bot: true,
          bot_label: botPersona.botLabel,
          score: 0,
          correct_count: 0,
          status: "active",
        },
      ]
    : [
        {
          match_id: createdMatch.id,
          player_slot: 1,
          user_id: user.id,
          is_bot: false,
          bot_label: null,
          score: 0,
          correct_count: 0,
          status: "active",
        },
        {
          match_id: createdMatch.id,
          player_slot: 2,
          user_id: opponentId,
          is_bot: false,
          bot_label: null,
          score: 0,
          correct_count: 0,
          status: "active",
        },
      ];

  const { error: playersErr } = await admin
    .from("match_players")
    .insert(playersPayload);

  if (playersErr) {
    return NextResponse.json(
      { error: "match_players_create_failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    matchId: createdMatch.id,
    vsBot,
    botLabel: vsBot ? botPersona.botLabel : null,
  });
}
