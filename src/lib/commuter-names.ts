const PREFIXES = ["KRL", "MRT", "LRT", "TJ", "EXP", "RAIL"] as const;
const NOUNS = [
  "Rider",
  "Pulse",
  "Sprinter",
  "Comet",
  "Express",
  "Navigator",
] as const;

export function generateCommuterCallsign(seed?: number): string {
  const rand =
    seed !== undefined
      ? Math.abs(seed | 0)
      : Math.floor(Math.random() * 1_000_000);
  const prefix = PREFIXES[rand % PREFIXES.length];
  const noun = NOUNS[Math.floor(rand / 7) % NOUNS.length];
  const num = (Math.floor(rand / 43) % 900) + 10;
  return `${prefix}-${noun}-${num}`;
}

export function sanitizeDisplayName(input: string): string | null {
  const cleaned = input.replace(/\s+/g, " ").trim();
  if (cleaned.length < 2 || cleaned.length > 24) {
    return null;
  }
  return cleaned;
}
