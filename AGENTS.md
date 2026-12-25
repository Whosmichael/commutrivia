# AGENTS.md — commutrivia

## Product Summary
`commutrivia` is a mobile-first, transit-inspired web trivia game for commuters. Players can launch a 5-stop or 10-stop sprint immediately (no forced login) in Solo mode or 1v1 Random Battle mode across selectable categories: General, Music, Math, Science, History, and Movies. Supports Indonesian (`id`) and English (`en`) UI/questions.

## Core Stack & Conventions
- Framework: Next.js 16 (App Router, TypeScript strict mode, Turbopack default).
- Styling: Tailwind CSS v4 (CSS-first `@theme` tokens in `src/app/globals.css`, NO `tailwind.config.js`).
- UI components: shadcn/ui (Tailwind v4 + React 19 compatible, `tw-animate-css`, `sonner` for toasts, `cn` package).
- Animation: `motion` package (import from `motion/react`, NEVER `framer-motion`).
- State: Zustand (`src/stores/`) for active match/preferences/local stats.
- Backend: Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with Anonymous Auth, Postgres RLS, and Realtime (Presence + Broadcast).
- Icons: `lucide-react`. Keep custom SVG minimal (transit logo + line route icons only).

## Visual & UX Rules
- Transit-card aesthetic: Daylight theme default (`#F6F4EE` canvas, `#FFFFFF` card, `#131822` ink) + crisp Night commute mode toggle.
- Color-coded transit line badges per category (keep contrast WCAG AA+):
  - General: Blue (`#2563EB`)
  - Music: Purple (`#7C3AED`)
  - Math: Amber (`#D97706`)
  - Science: Emerald (`#059669`)
  - History: Rose/Terracotta (`#DC2626`)
  - Movies: Indigo/Slate (`#4F46E5`)
- One-thumb mobile ergonomics: sticky bottom answer grid/actions, min tap target 48px, crisp typography (`tabular-nums` for timer/score).
- Commuter etiquette: Web Audio API SFX is MUTED by default. Show subtle visual feedback (shake/pulse/floating `+pts`) even when muted.
- Zero blocking login wall: users land directly on the play screen and can start a round in 1 tap.

## Hard Negative Constraints
- NEVER expose `SUPABASE_SERVICE_ROLE_KEY` or correct answers in public client payloads before the player answers (for ranked/1v1 mode, validate answers server-side).
- NEVER call Open Trivia DB (`opentdb.com`) directly from the browser at runtime.
- NEVER silently pretend a BOT is a human. If matchmaking falls back to a bot, clearly display a `BOT` badge.
- NEVER use `framer-motion` imports or legacy `@tailwind base/components/utilities` directives.
- NEVER add unnecessary auth popups, cookies banners, or bloat dependencies.

## Directory Layout
- `src/app/` — App Router pages (`/` home/lobby, `/play/solo`, `/play/battle/[matchId]`, `/leaderboard`, `/api/*`).
- `src/components/game/` — TransitLineProgress, QuestionCard, TimerBar, ResultTicket, StationNote.
- `src/components/ui/` — shadcn/ui primitives.
- `src/lib/math-generator.ts` — Procedural mental math generator (deterministic by seed for 1v1 sync).
- `src/lib/audio.ts` — Muted-by-default Web Audio API synth helper.
- `src/lib/supabase/` — `client.ts`, `server.ts`, `types.ts`.
- `src/data/` — Local fallback curated trivia bank (ID/EN).
- `supabase/migrations/` — Versioned SQL schema & RLS policies.

## Verification Loop
After every task, run and ensure zero errors:
1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
