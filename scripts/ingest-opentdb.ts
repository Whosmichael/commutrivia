/**
 * CLI-only Open Trivia DB (opentdb.com) question ingestion script.
 * NEVER import or invoke this script from browser or Next.js runtime code.
 *
 * Strictly enforces a >= 5500ms sleep between requests to respect OpenTDB's
 * 1 request / 5 seconds per IP rate limit, uses a session token to avoid
 * duplicate pulls within a run, and deduplicates permanently via `external_id`.
 *
 * Usage:
 *   npm run db:ingest-opentdb
 *   npm run db:ingest-opentdb -- --amount=10
 */

import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const RATE_LIMIT_SLEEP_MS = 5600; // Strictly >= 5500ms per OpenTDB rate limit policy

// Explicitly exclude 'pop_culture_id' (OpenTDB has no Indonesian pop culture question pool)
type DbStaticCategory = "general" | "music" | "science" | "history" | "movies";
type DbDifficulty = "easy" | "medium" | "hard";

const OPENTDB_CATEGORY_MAP: ReadonlyArray<{
  opentdbId: number;
  label: string;
  targetCategory: DbStaticCategory;
}> = [
  { opentdbId: 9, label: "General Knowledge", targetCategory: "general" },
  { opentdbId: 12, label: "Entertainment: Music", targetCategory: "music" },
  { opentdbId: 17, label: "Science & Nature", targetCategory: "science" },
  { opentdbId: 23, label: "History", targetCategory: "history" },
  { opentdbId: 11, label: "Entertainment: Film", targetCategory: "movies" },
];

interface OpenTdbTokenResponse {
  response_code: number;
  response_message?: string;
  token?: string;
}

interface OpenTdbItem {
  type: string;
  difficulty: string;
  category: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

interface OpenTdbQuestionsResponse {
  response_code: number;
  results?: OpenTdbItem[];
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeUrl3986(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

function normalizeDifficulty(raw: string): DbDifficulty {
  const lowered = decodeUrl3986(raw).toLowerCase();
  if (lowered === "easy" || lowered === "medium" || lowered === "hard") {
    return lowered;
  }
  return "medium";
}

function deterministicShuffleChoices(
  correct: string,
  incorrect: [string, string, string],
  hashHex: string
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const pool = [correct, ...incorrect];
  // Use bytes from SHA-256 digest for repeatable Fisher-Yates order
  for (let i = 3; i > 0; i--) {
    const byteVal = Number.parseInt(hashHex.slice(i * 2, i * 2 + 2), 16);
    const j = byteVal % (i + 1);
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const correctIndex = pool.indexOf(correct) as 0 | 1 | 2 | 3;
  return {
    options: pool as [string, string, string, string],
    correctIndex,
  };
}

function parseAmountArg(): number {
  const arg = process.argv.find((a) => a.startsWith("--amount="));
  if (!arg) return 10;
  const parsed = Number.parseInt(arg.split("=")[1] ?? "10", 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > 50) {
    return 10;
  }
  return parsed;
}

async function requestSessionToken(): Promise<string> {
  const res = await fetch("https://opentdb.com/api_token.php?command=request");
  if (!res.ok) {
    throw new Error(`OpenTDB token request failed with HTTP ${res.status}`);
  }
  const payload = (await res.json()) as OpenTdbTokenResponse;
  if (payload.response_code !== 0 || !payload.token) {
    throw new Error(
      `OpenTDB token error (code ${payload.response_code}): ${payload.response_message ?? "unknown"}`
    );
  }
  return payload.token;
}

async function main() {
  if (typeof window !== "undefined") {
    throw new Error("ingest-opentdb.ts is strictly a CLI script.");
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !secretKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) in environment / .env.local."
    );
    process.exit(1);
  }

  const amountPerCategory = parseAmountArg();
  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log("Requesting OpenTDB session token...");
  const token = await requestSessionToken();
  console.log(
    `Acquired session token. Fetching ${amountPerCategory} multiple-choice questions per category with ${RATE_LIMIT_SLEEP_MS}ms rate-limit delay...`
  );

  let totalUpserted = 0;

  for (const mapping of OPENTDB_CATEGORY_MAP) {
    // Strictly wait >= 5500ms before EVERY OpenTDB query (including after the token request)
    console.log(
      `Waiting ${RATE_LIMIT_SLEEP_MS}ms before fetching ${mapping.label} (-> ${mapping.targetCategory})...`
    );
    await sleep(RATE_LIMIT_SLEEP_MS);

    const endpoint = new URL("https://opentdb.com/api.php");
    endpoint.searchParams.set("amount", String(amountPerCategory));
    endpoint.searchParams.set("category", String(mapping.opentdbId));
    endpoint.searchParams.set("type", "multiple");
    endpoint.searchParams.set("encode", "url3986");
    endpoint.searchParams.set("token", token);

    const res = await fetch(endpoint);
    if (!res.ok) {
      console.warn(
        `Skipping ${mapping.label}: HTTP ${res.status} from OpenTDB.`
      );
      continue;
    }

    const body = (await res.json()) as OpenTdbQuestionsResponse;
    if (body.response_code !== 0 || !body.results?.length) {
      console.warn(
        `OpenTDB returned response_code=${body.response_code} for ${mapping.label}; skipping.`
      );
      continue;
    }

    const rowsToUpsert = [];

    for (const item of body.results) {
      if (item.incorrect_answers.length !== 3) continue;

      const promptEn = decodeUrl3986(item.question);
      const correctEn = decodeUrl3986(item.correct_answer);
      const incorrectEn = item.incorrect_answers.map(decodeUrl3986) as [
        string,
        string,
        string,
      ];

      // Ensure all 4 options are distinct
      const uniqueCheck = new Set([correctEn, ...incorrectEn]);
      if (uniqueCheck.size !== 4) continue;

      const hashHex = createHash("sha256")
        .update(`${mapping.targetCategory}:${promptEn.toLowerCase()}`)
        .digest("hex");

      const externalId = `opentdb:${hashHex.slice(0, 20)}`;
      const { options, correctIndex } = deterministicShuffleChoices(
        correctEn,
        incorrectEn,
        hashHex
      );

      const noteEn = `Verified ${mapping.label} question from Open Trivia DB.`;
      const noteId = `Soal ${mapping.label} terverifikasi dari Open Trivia DB (Bahasa Inggris).`;

      rowsToUpsert.push({
        category: mapping.targetCategory,
        difficulty: normalizeDifficulty(item.difficulty),
        // OpenTDB provides English questions; store English copy in prompt_id/options_id
        // as fallback while tagging source='opentdb' so ID sessions prioritize curated bilingual rows.
        prompt_id: promptEn,
        prompt_en: promptEn,
        options_id: options,
        options_en: options,
        correct_index: correctIndex,
        station_note_id: noteId,
        station_note_en: noteEn,
        source: "opentdb",
        external_id: externalId,
        is_active: true,
      });
    }

    if (rowsToUpsert.length === 0) continue;

    const { data, error } = await supabase
      .from("questions")
      .upsert(rowsToUpsert, { onConflict: "external_id" })
      .select("id");

    if (error) {
      console.error(
        `Supabase upsert failed for ${mapping.targetCategory}:`,
        error.message
      );
      process.exit(1);
    }

    const count = data?.length ?? rowsToUpsert.length;
    totalUpserted += count;
    console.log(
      `Upserted ${count} questions into '${mapping.targetCategory}'.`
    );
  }

  console.log(`Done! Total OpenTDB questions upserted: ${totalUpserted}.`);
}

main().catch((err) => {
  console.error("OpenTDB ingestion failed:", err);
  process.exit(1);
});
