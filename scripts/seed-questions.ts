/**
 * CLI-only idempotent seeder for commutrivia's curated bilingual trivia bank.
 *
 * Usage:
 *   npm run db:seed
 *   (or: node --env-file-if-exists=.env.local scripts/seed-questions.ts)
 */

import { createClient } from "@supabase/supabase-js";
import { CURATED_QUESTIONS } from "../src/data/questions.ts";

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !secretKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) in environment / .env.local."
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const rows = CURATED_QUESTIONS.filter((q) => q.category !== "math").map(
    (q) => ({
      category: q.category,
      difficulty: q.difficulty,
      prompt_id: q.prompt.id,
      prompt_en: q.prompt.en,
      options_id: q.options.id,
      options_en: q.options.en,
      correct_index: q.correctIndex,
      station_note_id: q.stationNote.id,
      station_note_en: q.stationNote.en,
      source: "curated",
      // Match `002_pop_culture_id_full.sql` external_id ('id-pop-01'..'id-pop-60') directly to prevent duplicates
      external_id: q.id.startsWith("id-pop-") ? q.id : `curated:${q.id}`,
      is_active: true,
    })
  );

  console.log(`Upserting ${rows.length} curated bilingual questions...`);

  const { data, error } = await supabase
    .from("questions")
    .upsert(rows, { onConflict: "external_id" })
    .select("id, category, external_id");

  if (error) {
    console.error("Failed to seed questions:", error.message);
    process.exit(1);
  }

  console.log(
    `Successfully seeded ${data?.length ?? rows.length} curated questions.`
  );
}

main().catch((err) => {
  console.error("Unexpected seed error:", err);
  process.exit(1);
});
