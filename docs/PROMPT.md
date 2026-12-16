---
title: "Brain Games App: Cursor Build Prompt (Top 5 Games)"
---

# Brain Games App: Cursor Build Prompt

**Version 1, 12 December 2026.** Paste this whole document into Cursor (or save it as `docs/PROMPT.md` and point Cursor rules at it). Build one milestone at a time, in order. After each milestone, stop, run the app, and check the acceptance list before moving on.

> **Game feel rules apply to every game:** also follow `docs/GAME-FEEL.md` (file `brain-games-cursor-game-feel-rules.md`): no monotony (3+ twists per game, a change every 20–30 s), juicy feedback under 100 ms, combos and haptics, and 10-second no-manual onboarding.

## 1. Role and goal

You are a senior full-stack and game developer. Build a **web-first brain games app** that feels like a game, not a test. Players are adults aged 25 to 45 who want short, tough-but-fair daily play and want to *see themselves get better*.

- Business goal: 10,000 paying subscribers at $4.99/month or $39.99/year.
- Free forever: one daily run (5 minutes). Premium: unlimited play, all modes, full stats history, leagues.
- No ads.
- Scope of this prompt: the app shell, shared systems and **5 launch games**: Radar Rush, Night Market, Switchback, Fold Up, Vault.

## 2. Non-negotiable product rules

### 2.1 Tough but never dejecting

1. **Adaptive band.** Every game keeps each player near a target success rate using an N-up/1-down staircase: N correct in a row → step up one level; 1 miss → step down one level. Track a rolling 20-trial success rate and log it.
2. **Modes.** The mode sets N, which sets the success rate the staircase settles at:
   - Steady: 4-up/1-down → about 84% success.
   - Sharp (default): 3-up/1-down → about 79% success.
   - Savage: 2-up/1-down → about 71% success.
   Mode changes the pace of difficulty, not the content.
3. **Sawtooth run.** Each game session runs: warm-up (2 levels below current) → core (current level) → one short boss round (2 levels above, max 20 seconds) → cool-down (1 level below). **A session always ends on a success.**
4. **Quit-risk easing.** If a player fails 2 sessions in a row, or their session is under half their usual length, start the next session one level lower. Never change difficulty in the middle of a round.
5. **No lives, no game over, no energy.** A miss shows a 1-second explanation ("The signal was at 2 o'clock") and play continues.
6. **Growth language only.** Never show "Failed", "Wrong" in red, or "Game over". Use "New best", "Warming up", "Close!". Low stats read "warming up".
7. **Move one difficulty lever at a time** so jumps never feel sudden.

### 2.2 Legal guardrail

Never claim the app improves IQ, prevents dementia, treats any condition, or improves work performance. Copy says "sharpen your reflexes", "see your stats", "you got faster at Radar Rush". (The US FTC fined Lumosity's maker in 2016 for such claims.) Put all player-facing copy in `content/copy.ts` so it can be reviewed in one place.

### 2.3 Original work

All games, names, art and sounds must be original. Do not copy or imitate the look of Lumosity, Elevate, Peak or any other app.

## 3. Tech stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js (App Router), React, TypeScript (strict) | Web first, shareable links, PWA |
| Styling | Tailwind CSS + CSS variables for theme tokens | Theme is swappable (section 4) |
| Fast canvas games | PixiJS (v8) | Radar Rush, Switchback |
| Simple games and UI | React + Framer Motion | Night Market, Fold Up, Vault, menus |
| State | Zustand for client state; React Query for server data | |
| Backend and sign-in | Supabase (Postgres, Auth with email magic link + Google, Row Level Security) | Anonymous play first, sign-in to save after the first run |
| Payments | Stripe Checkout + Customer Portal on web; RevenueCat later on mobile | Webhook updates `subscriptions` table |
| Analytics and A/B tests | PostHog (events, funnels, retention, feature flags) | Events in section 8 |
| Hosting | Vercel | Preview deploy per branch |
| Share cards | Next.js `ImageResponse` (`next/og`) on the Edge runtime | `/api/og/*` routes |
| Mobile later | Capacitor wrapper first; Expo/React Native only if needed | Keep game code DOM/canvas-only |
| Testing | Vitest for logic (difficulty engine, scoring), Playwright for one smoke test per game | |

Seeded randomness: every round must be generated from a seed (use a small PRNG such as `mulberry32`) so the daily run is identical worldwide and duels can share a seed.

## 4. Theme (swappable)

The final theme is not chosen yet (options: space, retro arcade, cozy city, anime). Use a **neutral default called "Night Lights"**: dark navy background, warm lantern accents, rounded shapes, soft glow. Put every colour, font, sound and sprite reference in `theme/default.ts` and `theme/assets.ts`, and never hard-code them in a game. Swapping the theme must be a one-file change plus new assets.

## 5. The five launch games

Each game is a module in `games/<id>/` exporting the same interface:

```ts
export interface GameModule {
  id: 'radar-rush' | 'night-market' | 'switchback' | 'fold-up' | 'vault';
  stat: 'reflex' | 'memory' | 'focus' | 'space';
  levels: LevelParams[];            // ordered easy → hard, 1 lever change per step
  generateRound(level: number, seed: number): Round;
  score(round: Round, response: Response): TrialResult; // correct, metric value
  headlineMetric: { key: string; unit: string; betterIs: 'lower' | 'higher' };
  Component: React.FC<GameProps>;   // renders the round, calls onTrial()
}
```

Start every new player at an **intermediate** level set by a 60-second placement round.

### 5.1 Radar Rush (stat: Reflex) — build first

- **Mechanic.** A ship appears at the centre for a brief flash, while a signal flashes at one of 8 positions on an outer ring. Then both are masked. The player (a) picks which of 2 ships was at the centre, then (b) taps where the signal was.
- **Correct** = both answers right.
- **Levers (in order):** flash duration (500 ms down to 17 ms in steps of about 15%), number of decoy shapes on the ring (0 to 24), ring radius (near to far), centre ships made more similar.
- **Headline metric:** flash time in ms at which the player holds 80% (lower is better).
- **Hook:** "Can you see in 50 milliseconds?" — 15-second challenge link.
- **Week-1 wow:** on day 7, replay the day-1 flash speed so it now feels slow, then show "Day 1: 180 ms → Day 7: 125 ms".
- **Implementation notes:** PixiJS, render at device refresh rate; measure actual displayed duration with `requestAnimationFrame` timestamps and log it; mask with a noise pattern for 300 ms.

### 5.2 Night Market (stat: Memory)

- **Mechanic.** You run a lantern-lit food stall. Customers arrive and say an order (icons + short text, shown 2 to 4 seconds), then wait in a queue. When the queue is full, serve each customer by picking their order from the counter.
- **Correct** = whole order right for one customer (partial credit shown, not scored).
- **Levers:** queue length (2 to 9), items per order (1 to 4), similar items (e.g. two kinds of noodles), a customer changes their order once.
- **Headline metric:** longest queue served without mistakes (higher is better).
- **Hook:** you run a night stall and regulars come back with longer orders.
- **Week-1 wow:** a named regular from day 1 returns on day 3 or later: "You remembered! Same as Monday?" and the stall gets a new lantern.

### 5.3 Switchback (stat: Focus)

- **Mechanic.** Items ride a train track toward a junction. A cue sign (colour swatch or shape outline) shows the current rule. Swipe/arrow-key the item left or right by that rule. The rule switches during the run.
- **Correct** = sorted by the active rule before reaching the junction.
- **Levers:** item speed, switch frequency (every 8 items down to every 2), cue subtlety (big sign → small icon → cue shown only at switch), items with conflicting features.
- **Headline metric:** switch cost = mean response time after a switch minus mean response time with no switch, in ms (lower is better).
- **Hook:** the "aha, I'm faster now" game.
- **Week-1 wow:** mid-week meter: "Rule changes cost you 40% less time than on day 1."
- **Implementation notes:** PixiJS; keyboard (arrow keys) and swipe.

### 5.4 Fold Up (stat: Space)

- **Mechanic.** Show a flat cube net with patterned faces. Pick which of 4 cubes it folds into. After any answer, animate the net folding into the correct cube (CSS 3D transforms with Framer Motion).
- **Correct** = right cube chosen within the time limit (no limit in Steady).
- **Levers:** number of patterned faces (2 to 6), pattern orientation matters, distractors that differ by one face rotation, time limit.
- **Headline metric:** highest tier at 80% accuracy (higher is better).
- **Hook:** puzzles that look impossible, with a satisfying fold animation.
- **Week-1 wow:** a puzzle the player missed on day 1 returns and is solved in seconds: "Remember this one?"
- **Implementation notes:** generate nets and cube views procedurally from a cube model (11 valid nets); never store hand-made answers.

### 5.5 Vault (stat: Memory, across days)

- **Mechanic.** In each session the player sees 3 to 6 objects (an "item reel"). In later sessions, a vault door shows 4 objects and asks "Which one did you see before?" or "What came with the red key?". Correct answers open rooms in a growing vault map.
- **Spaced schedule:** items return after 1, 3, 7 and 14 days (Leitner-style boxes); a miss sends the item back to box 1.
- **Levers:** gap length, lookalike decoys, paired-item questions, number of items per reel.
- **Headline metric:** keys recalled after a 7-day gap (higher is better).
- **Hook:** a vault that opens only with things you saw days ago.
- **Week-1 wow:** on day 3 or later, a door opens with a key from day 1 that the player didn't know they remembered.
- **Implementation notes:** schedule stored server-side in `vault_items`; works for anonymous users via local storage until sign-in, then merges.

## 6. Shared systems

1. **Daily run.** 5 minutes, same seed worldwide (seed = date in UTC). 1 round of each of the 5 games, sawtooth order. Scored in 3 tiers per round: finish, strong, perfect. Free for everyone.
2. **Free play.** Premium only beyond the daily run; any game, any mode.
3. **Modes.** Steady, Sharp (default), Savage, chosen per game; Savage unlocks after the player hits Sharp's target in 3 sessions ("You're ready for this").
4. **Placement and day-1 snapshot.** First visit: a 4-minute run of Radar Rush, Night Market, Switchback and Fold Up sets each game's start level and creates the **character sheet** (Reflex, Memory, Focus, Space, each a 1 to 100 stat mapped from the headline metric).
5. **Progress.** Character sheet with day-1 value, best, current, and a 7-day trend line per stat. "New best" moments get a short celebration animation.
6. **Week-1 journey.** Day 2 first personal best (tune start level so it's likely), day 3 Vault and Night Market callbacks, day 5 Savage offer, day 6 friend duel invite, **day 7 before-and-after reveal** replaying a day-1 round side by side.
7. **Streaks.** Count days with a completed daily run. 1 free streak freeze per week (auto-applied), a weekend pass, and a one-tap repair within 48 hours. Milestones at 3, 7 and 30 days.
8. **Share cards** (`/api/og/...`, 1200×630 and 1080×1920):
   - Daily run grid: 5 coloured tiles (finish/strong/perfect), no raw score.
   - Personal best: "Radar Rush: 118 ms. Can you beat it?"
   - Week-1: character sheet day 1 vs day 7 with up arrows.
   Each card links to `/c/<seed>` which opens the same challenge.
9. **Duels.** Share a seed; both players play the same round; result page compares.
10. **Accounts.** Play anonymously first; prompt sign-in after the first run to save progress.
11. **Paywall.** Shown after the daily run ends, never mid-game. 7-day free trial; Stripe Checkout.

## 7. Data model (Supabase)

- `profiles` (id, display_name, created_at, timezone, mode_default)
- `sessions` (id, user_id, game_id, mode, seed, started_at, ended_at, start_level, end_level, success_rate, is_daily)
- `trials` (id, session_id, level, correct, metric_value, response_ms, created_at)
- `game_state` (user_id, game_id, current_level, best_metric, day1_metric, last_played)
- `streaks` (user_id, current, longest, freezes_left, last_run_date)
- `vault_items` (id, user_id, item_key, box, next_due, last_result)
- `subscriptions` (user_id, status, plan, provider, current_period_end)

Enable Row Level Security on every table: a user reads and writes only their own rows.

## 8. Metrics and events (PostHog)

Track these events with `user_id`, `game_id`, `mode`, `level`, `seed` where relevant:

`app_opened`, `placement_started`, `placement_completed`, `session_started`, `trial_completed`, `round_abandoned`, `session_completed`, `personal_best`, `daily_run_completed`, `streak_extended`, `streak_freeze_used`, `streak_repaired`, `day7_reveal_viewed`, `share_card_created`, `share_link_opened`, `duel_started`, `paywall_viewed`, `trial_started`, `subscribed`, `nps_submitted`.

Dashboards to build:

| Metric | Target |
| --- | --- |
| Day-1 / day-7 / day-30 retention | 35% / 18% / 10% |
| North star: installs reaching the day-7 reveal | 20% |
| Day-2 personal best (of day-2 players) | 70% |
| Share rate (weekly actives sharing a card) | 10% |
| Trial start / trial to paid / install to paid | 8% / 45% / 3.5% |
| NPS (asked day 7 and day 30) | 40+ |

Frustration guardrails per game, checked weekly: 80% of sessions inside the 75–85% band; under 5% of rounds abandoned; under 3% of players failing 3 sessions in a row.

## 9. Folder structure

```
/app
  /(play)/page.tsx            home: daily run, streak, character sheet
  /(play)/play/[game]/page.tsx
  /(play)/daily/page.tsx
  /c/[seed]/page.tsx          challenge and duel links
  /stats/page.tsx
  /api/og/[card]/route.tsx    edge share-card images
  /api/stripe/webhook/route.ts
/games
  /radar-rush  /night-market  /switchback  /fold-up  /vault
     index.ts  levels.ts  generate.ts  score.ts  Component.tsx
/engine
  difficulty.ts               staircase, modes, sawtooth, quit-risk easing
  rng.ts                      seeded PRNG
  session.ts                  session runner shared by all games
  spaced.ts                   Vault schedule
/systems
  streaks.ts  progress.ts  daily.ts  share.ts  analytics.ts
/theme
  default.ts  assets.ts
/content
  copy.ts                     all player-facing text
/lib
  supabase.ts  stripe.ts  posthog.ts
/supabase/migrations
/tests
```

## 10. Build milestones

Build in this order. Do not start the next milestone until the acceptance checks pass.

1. **Skeleton (days 1–3).** Next.js + TypeScript + Tailwind + theme tokens, PWA manifest, Supabase client, PostHog client, Vercel deploy. *Done when:* the home page deploys and logs `app_opened`.
2. **Difficulty engine (days 3–5).** `engine/difficulty.ts`, `rng.ts`, `session.ts` with unit tests. *Done when:* a simulated player with a fixed true skill settles within 5 points of its mode target (84%, 79%, 71%) within 40 trials, and every session ends on a success.
3. **Radar Rush prototype (days 5–10).** Full game, placement, headline metric, miss explanations. *Done when:* it runs at 60 fps on a mid-range phone and 5 test players finish a session and want another.
4. **Switchback and Night Market (days 10–18).** *Done when:* both use the shared engine with no game-specific difficulty code.
5. **Fold Up and Vault (days 18–25).** Procedural nets; Vault spaced schedule. *Done when:* Vault correctly surfaces a day-1 item on day 2 using a mocked clock.
6. **Daily run, character sheet, streaks (days 25–32).** *Done when:* the same date gives the same run on two devices.
7. **Share cards, duels, day-7 reveal (days 32–38).** *Done when:* each card renders at both sizes and its link opens the same challenge.
8. **Accounts, paywall, Stripe (days 38–45).** *Done when:* a test-mode subscription unlocks free play and cancels cleanly.
9. **Analytics dashboards and soft launch (days 45–60).** *Done when:* every event in section 8 fires in PostHog, and 500 players have played.

## 11. Working rules for Cursor

- TypeScript strict; no `any`. Keep game logic pure and unit-tested, separate from rendering.
- One game per pull request. Write a short README in each game folder with levers and the headline metric.
- Accessibility: keyboard play, colour-blind safe palettes (never rely on red/green alone), reduced-motion setting, text at least 16 px.
- Performance: first load under 200 KB of JS for the home page; lazy-load each game.
- Ask before adding a new dependency that isn't in section 3.
