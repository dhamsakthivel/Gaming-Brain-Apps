---
title: "Brain Games App: Cursor Build Prompt (Top 5 Games)"
---

# Brain Games App: Cursor Build Prompt

**Version 2, 17 December 2026.** Version 2 adds the best features from Elevate, Lumosity, Peak, BrainHQ and CogniFit (competitor teardown doc): placement before sign-up, goal and schedule questions, Mind Level score, weekly report card, Quick Break and Daily Riddle Box streak savers, personal workouts, fair-billing rules, a Science screen, booster weeks and a no-repeat test. Paste this whole document into Cursor (or save it as `docs/PROMPT.md` and point Cursor rules at it). Build one milestone at a time, in order. After each milestone, stop, run the app, and check the acceptance list before moving on.

> **Game feel rules apply to every game:** also follow `docs/GAME-FEEL.md` (file `brain-games-cursor-game-feel-rules.md`): no monotony (3+ twists per game, a change every 20–30 s), juicy feedback under 100 ms, combos and haptics, and 10-second no-manual onboarding.

## 1. Role and goal

You are a senior full-stack and game developer. Build a **web-first brain games app** that feels like a game, not a test. Players are adults aged 25 to 45 who want short, tough-but-fair daily play and want to *see themselves get better*.

- Business goal: 10,000 paying subscribers at $4.99/month or $39.99/year.
- Free forever: one daily run (5 minutes). Premium: unlimited play, all modes, full stats history, leagues.
- No ads.
- Scope of this prompt: the app shell, shared systems and **5 launch games**: Radar Rush, Night Market, Switchback, Fold Up, Vault, plus the **Daily Riddle Box** (a one-puzzle-a-day streak saver, not part of the daily run).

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
5. **No lives, no game over, no energy.** A miss shows a 1-second explanation that always includes the right answer ("The signal was at 2 o'clock") and play continues. After 3 misses in a row, offer one optional 1-line strategy tip from `content/tips.ts` ("Keep your eyes on the centre; let the edge come to you").
6. **Growth language only.** Never show "Failed", "Wrong" in red, or "Game over". Use "New best", "Warming up", "Close!". Low stats read "warming up".
7. **Move one difficulty lever at a time** so jumps never feel sudden.

### 2.2 Legal guardrail

Never claim the app improves IQ, prevents dementia, treats any condition, or improves work performance. Copy says "sharpen your reflexes", "see your stats", "you got faster at Radar Rush". (The US FTC fined Lumosity's maker in 2016 for such claims.) Put all player-facing copy in `content/copy.ts` so it can be reviewed in one place.

### 2.3 Original work

All games, names, art and sounds must be original. Do not copy or imitate the look of Lumosity, Elevate, Peak, BrainHQ, CogniFit or any other app. Any game with faces or people uses original art with a diverse mix of ages, skin tones and genders.

### 2.4 Fair business rules

1. **Results first.** The daily-run results screen and share card always show before any upgrade offer. No upgrade offer on a player's first day.
2. **One honest price.** No first-year discount that doubles at renewal. Show the renewal price next to every trial button.
3. **Reminders before charges.** Email and push 2 days before a trial ends and 7 days before an annual renewal.
4. **Easy exit.** Cancel inside the app in 2 taps (Stripe Customer Portal link from Settings), and a visible "Restore purchases" button.
5. **No second upsell.** Premium includes everything, including the AI coach when it ships. Never sell boosts, coins or extra lives.
6. **Five free games a day, forever.** The free daily run is never shortened.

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

## 4. Theme: Space (swappable)

Launch theme: **Space** (chosen 17 December 2026). Calm, premium and modern for adults aged 25 to 45.

- **Look:** deep space background (near-black navy `#0B1026` to indigo `#1B1F4B` gradient) with a slow, subtle star parallax; accents in soft cyan `#5EE6FF` and warm amber `#FFB547` (never red/green as the only signal); rounded panels with a light glass blur; soft glow on interactive items.
- **Type:** one clean sans-serif (for example Inter or Space Grotesk), minimum 16 px.
- **Sound:** low ambient synth pad, gentle chime on success, soft muted blip on a miss, rising synth layer for combos.
- **Host character:** an original small friendly robot-astronaut companion (not based on any existing character) that gives short praise lines.
- **Game framing:** Radar Rush is a ship's radar, Night Market becomes a space-station trading post, Switchback a hyperspace rail junction, Fold Up a cargo-crate fold puzzle, Vault a ship's vault of keys collected on missions; the character sheet is the "pilot profile", the daily run is the "daily mission", and progress collections fill a personal star map.
- **Rules:** put every colour, font, sound and sprite reference in `theme/default.ts` (the Space theme) and `theme/assets.ts`, never hard-coded in a game. Keep the theme swappable with a one-file change plus new assets; visual flavours (Part 3 section 12) layer on top of these tokens. Reduced-motion turns off the star parallax.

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

Start every new player at an intermediate level set by a 60-second placement round.

### 5.1 Radar Rush (stat: Reflex) — build first

**Mechanic.** A ship appears at the centre for a brief flash, while a signal flashes at one of 8 positions on an outer ring. Then both are masked. The player (a) picks which of 2 ships was at the centre, then (b) taps where the signal was.

- Correct = both answers right.
- **Levers (in order):** flash duration (500 ms down to 17 ms in steps of about 15%), number of decoy shapes on the ring (0 to 24), ring radius (near to far), centre ships made more similar.
- **Headline metric:** flash time in ms at which the player holds 80% (lower is better).
- **Hook:** "Can you see in 50 milliseconds?" — 15-second challenge link.
- **Week-1 wow:** on day 7, replay the day-1 flash speed so it now feels slow, then show "Day 1: 180 ms → Day 7: 125 ms".
- **Implementation notes:** PixiJS, render at device refresh rate; measure actual displayed duration with `requestAnimationFrame` timestamps and log it; mask with a noise pattern for 300 ms.

### 5.2 Night Market (stat: Memory)

**Mechanic.** You run a lantern-lit food stall. Customers arrive and say an order (icons + short text, shown 2 to 4 seconds), then wait in a queue. When the queue is full, serve each customer by picking their order from the counter.

- Correct = whole order right for one customer (partial credit shown, not scored).
- **Levers:** queue length (2 to 9), items per order (1 to 4), similar items (e.g. two kinds of noodles), a customer changes their order once.
- **Headline metric:** longest queue served without mistakes (higher is better).
- **Hook:** you run a night stall and regulars come back with longer orders.
- **Week-1 wow:** a named regular from day 1 returns on day 3 or later: "You remembered! Same as Monday?" and the stall gets a new lantern.

### 5.3 Switchback (stat: Focus)

**Mechanic.** Items ride a train track toward a junction. A cue sign (colour swatch or shape outline) shows the current rule. Swipe/arrow-key the item left or right by that rule. The rule switches during the run.

- Correct = sorted by the active rule before reaching the junction.
- **Levers:** item speed, switch frequency (every 8 items down to every 2), cue subtlety (big sign → small icon → cue shown only at switch), items with conflicting features.
- **Headline metric:** switch cost = mean response time after a switch minus mean response time with no switch, in ms (lower is better).
- **Hook:** the "aha, I'm faster now" game.
- **Week-1 wow:** mid-week meter: "Rule changes cost you 40% less time than on day 1."
- **Implementation notes:** PixiJS; keyboard (arrow keys) and swipe.

### 5.4 Fold Up (stat: Space)

**Mechanic.** Show a flat cube net with patterned faces. Pick which of 4 cubes it folds into. After any answer, animate the net folding into the correct cube (CSS 3D transforms with Framer Motion).

- Correct = right cube chosen within the time limit (no limit in Steady).
- **Levers:** number of patterned faces (2 to 6), pattern orientation matters, distractors that differ by one face rotation, time limit.
- **Headline metric:** highest tier at 80% accuracy (higher is better).
- **Hook:** puzzles that look impossible, with a satisfying fold animation.
- **Week-1 wow:** a puzzle the player missed on day 1 returns and is solved in seconds: "Remember this one?"
- **Implementation notes:** generate nets and cube views procedurally from a cube model (11 valid nets); never store hand-made answers.

### 5.5 Vault (stat: Memory, across days)

**Mechanic.** In each session the player sees 3 to 6 objects (an "item reel"). In later sessions, a vault door shows 4 objects and asks "Which one did you see before?" or "What came with the red key?". Correct answers open rooms in a growing vault map.

- **Spaced schedule:** items return after 1, 3, 7 and 14 days (Leitner-style boxes); a miss sends the item back to box 1.
- **Levers:** gap length, lookalike decoys, paired-item questions, number of items per reel.
- **Headline metric:** keys recalled after a 7-day gap (higher is better).
- **Hook:** a vault that opens only with things you saw days ago.
- **Week-1 wow:** on day 3 or later, a door opens with a key from day 1 that the player didn't know they remembered.
- **Implementation notes:** schedule stored server-side in `vault_items`; works for anonymous users via local storage until sign-in, then merges.

### 5.6 Daily Riddle Box (stat: none; streak saver)

**Mechanic.** One small logic grid a day, the same worldwide: place 4 to 6 coloured lanterns on a grid so every clue holds ("Red is left of blue", "No two greens touch"). Drag to place; clues tick green as they are met.

- **Levels:** Monday easiest, Sunday hardest, so the week has a rhythm.
- **Hints:** 2 optional hints; each highlights one clue to look at, never the answer.
- **Headline metric:** solve time; shown only to the player, never ranked.
- **Hook:** solving it keeps the streak on busy days and gets its own tiny share card ("Riddle Box #142 solved, 1 hint").
- **Implementation notes:** React + Framer Motion. Generate from the date seed, then run a solver that rejects any puzzle with zero or more than one solution. Store tomorrow's riddle in `riddles` ahead of time.

## 6. Shared systems

1. **Daily run.** 5 minutes, same seed worldwide (seed = date in UTC). 1 round of each of the 5 games, sawtooth order. Scored in 3 tiers per round: finish, strong, perfect. Free for everyone. The results screen and share card come before anything else (rule 2.4.1).
2. **Free play and personal workout.** Premium only beyond the daily run; any game, any mode. Premium players also get a personal workout: they pick 3, 5 or 7 rounds (about 3, 5 or 8 minutes), it favours their 2 lowest stats, and they can swap one game per workout. The worldwide daily run is never changed by this.
3. **Modes.** Steady, Sharp (default), Savage, chosen per game; Savage unlocks after the player hits Sharp's target in 3 sessions ("You're ready for this"). Steady has no timers.
4. **Onboarding (before any account).** Order: (a) one question, "What do you want most?" (faster reactions, better memory, calmer focus, all-round); (b) a 4-minute placement run of Radar Rush, Night Market, Switchback and Fold Up that sets each game's start level; (c) the first character sheet (Reflex, Memory, Focus, Space, each a 1 to 100 stat mapped from the headline metric) and Mind Level; (d) "Which days and what time suit you?" (sets reminders); (e) only then, "Save your progress" sign-in. The goal orders the home screen cards and the week-1 tips.
5. **Progress.** Character sheet with day-1 value, best, current, and a 7-day trend line per stat. "New best" moments get a short celebration animation. Every stat shows one plain next step ("Memory is your growth area: try Night Market in Steady mode"). Optional, opt-in: "compared with players your age" percentile per stat, using 10-year age bands, shown only when the band has 200+ players.
6. **Mind Level.** One headline number from 0 to 1,000 = the average of the four stats × 10, rounded. Named levels: Spark (0–199), Glow (200–399), Bright (400–599), Blaze (600–799), Star (800–1,000). The exact formula is shown on the Science screen. It can go down; copy says "warming up", never "dropped".
7. **Week-1 journey.** Day 2 first personal best (tune start level so it's likely), day 3 Vault and Night Market callbacks, day 5 Savage offer, day 6 friend duel invite, day 7 before-and-after reveal replaying a day-1 round side by side.
8. **Streaks.** A day counts if the player completes the daily run, or a Quick Break (any 2 games, about 2 minutes, from the home screen), or the Daily Riddle Box (section 6.14). 1 free streak freeze per week (auto-applied), a weekend pass, and a one-tap repair within 48 hours. Milestones at 3, 7 and 30 days.
9. **Share cards** (`/api/og/...`, 1200×630 and 1080×1920):
   - Daily run grid: 5 coloured tiles (finish/strong/perfect), no raw score.
   - Personal best: "Radar Rush: 118 ms. Can you beat it?"
   - Week-1: character sheet day 1 vs day 7 with up arrows.
   Each card links to `/c/<seed>` which opens the same challenge.
10. **Duels.** Share a seed; both players play the same round; result page compares.
11. **Accounts.** Play anonymously first; prompt sign-in after onboarding to save progress. Local progress merges into the account.
12. **Paywall.** Shown after the daily-run results and share card, never mid-game and never on day 1. 7-day free trial; Stripe Checkout. The paywall shows the renewal price, the reminder promise and "Cancel anytime in 2 taps". Follow rule 2.4 in full.
13. **Weekly report card.** Every Sunday (player's timezone), a card in the app and an optional email: days played, games played, best stat gain, Mind Level change, streak, one suggested focus for next week, and one honest line ("Getting better at games is real progress; real-world gains come from combining play with sleep, movement and learning"). Shareable as a card without raw scores.
14. **Daily Riddle Box.** One short logic puzzle a day (same worldwide), solvable in under 2 minutes, with 2 optional hints. See section 5.6.
15. **Science screen.** One screen per game: the method it uses, the study behind it, and the evidence level (strong, moderate, weak) in plain words. Radar Rush's screen may say: "Speed training like this was part of the NIH-funded ACTIVE study. In a 20-year follow-up, adults over 65 who did it with booster sessions had fewer dementia diagnoses than a control group. That was a different program and an older age group, and this app does not claim to prevent dementia." Store all science copy in `content/science.ts` for review.
16. **Booster weeks.** Every 3 months, a 7-day "Radar Rush booster week" event: Radar Rush appears in every daily run that week and in a short in-app banner. Opt-out in settings.

## 7. Data model (Supabase)

- `profiles` (id, display_name, created_at, timezone, mode_default, goal, play_days, play_time, age_band, compare_opt_in)
- `sessions` (id, user_id, game_id, mode, seed, started_at, ended_at, start_level, end_level, success_rate, is_daily)
- `trials` (id, session_id, level, correct, metric_value, response_ms, created_at)
- `game_state` (user_id, game_id, current_level, best_metric, day1_metric, last_played)
- `streaks` (user_id, current, longest, freezes_left, last_run_date)
- `vault_items` (id, user_id, item_key, box, next_due, last_result)
- `subscriptions` (user_id, status, plan, provider, current_period_end, trial_end, renewal_reminder_sent_at)
- `weekly_reports` (user_id, week_start, payload_json, viewed_at)
- `riddles` (date, seed, puzzle_json) and `riddle_results` (user_id, date, solved, hints_used, seconds)
- `round_history` (user_id, game_id, round_hash, played_at) for the no-repeat check

Enable Row Level Security on every table: a user reads and writes only their own rows.

## 8. Metrics and events (PostHog)

Track these events with `user_id`, `game_id`, `mode`, `level`, `seed` where relevant:

`app_opened`, `goal_selected`, `schedule_set`, `placement_started`, `placement_completed`, `session_started`, `trial_completed`, `round_abandoned`, `session_completed`, `personal_best`, `daily_run_completed`, `streak_extended`, `streak_freeze_used`, `streak_repaired`, `day7_reveal_viewed`, `share_card_created`, `share_link_opened`, `duel_started`, `paywall_viewed`, `trial_started`, `trial_reminder_sent`, `subscribed`, `cancel_started`, `cancelled`, `quick_break_completed`, `riddle_completed`, `personal_workout_completed`, `game_swapped`, `weekly_report_viewed`, `percentile_opt_in`, `science_viewed`, `tip_viewed`, `booster_week_joined`, `nps_submitted`.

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
  /(play)/page.tsx          home: daily run, streak, character sheet
  /(play)/play/[game]/page.tsx
  /(play)/daily/page.tsx
  /c/[seed]/page.tsx        challenge and duel links
  /stats/page.tsx
  /api/og/[card]/route.tsx  edge share-card images
  /api/stripe/webhook/route.ts
/games
  /radar-rush /night-market /switchback /fold-up /vault /riddle-box
    index.ts levels.ts generate.ts score.ts Component.tsx
/engine
  difficulty.ts             staircase, modes, sawtooth, quit-risk easing
  rng.ts                    seeded PRNG
  session.ts                session runner shared by all games
  spaced.ts                 Vault schedule
/systems
  streaks.ts progress.ts daily.ts share.ts analytics.ts
  mind-level.ts reports.ts workout.ts billing.ts norepeat.ts
/theme
  default.ts assets.ts
/content
  copy.ts                   all player-facing text
  tips.ts science.ts        strategy tips, Science screen text
/lib
  supabase.ts stripe.ts posthog.ts
/supabase/migrations
/tests
```

## 10. Build milestones

Build in this order. Do not start the next milestone until the acceptance checks pass.

1. **Skeleton (days 1–3).** Next.js + TypeScript + Tailwind + theme tokens, PWA manifest, Supabase client, PostHog client, Vercel deploy. *Done when:* the home page deploys and logs `app_opened`.
2. **Difficulty engine (days 3–5).** `engine/difficulty.ts`, `rng.ts`, `session.ts` with unit tests. *Done when:* a simulated player with a fixed true skill settles within 5 points of its mode target (84%, 79%, 71%) within 40 trials, and every session ends on a success.
3. **Radar Rush prototype (days 5–10).** Full game, placement, headline metric, miss explanations with the right answer, strategy tips. *Done when:* it runs at 60 fps on a mid-range phone and 5 test players finish a session and want another.
4. **Switchback and Night Market (days 10–18).** *Done when:* both use the shared engine with no game-specific difficulty code.
5. **Fold Up, Vault and Daily Riddle Box (days 18–27).** Procedural nets; Vault spaced schedule; riddle generator and solver. *Done when:* Vault correctly surfaces a day-1 item on day 2 using a mocked clock, and the solver confirms every generated riddle for the next 90 days has exactly one solution.
6. **Onboarding, daily run, character sheet, Mind Level, streaks (days 27–36).** Goal question, placement, schedule question, Quick Break, personal workout. *Done when:* the same date gives the same run on two devices; a new player reaches the character sheet with no account; and a Quick Break or riddle keeps the streak.
7. **Share cards, duels, day-7 reveal, weekly report (days 36–43).** *Done when:* each card renders at both sizes and its link opens the same challenge, and a mocked Sunday produces a correct weekly report.
8. **Accounts, paywall, Stripe, fair billing (days 43–51).** *Done when:* a test-mode subscription unlocks free play and personal workouts; cancel works in 2 taps from Settings; restore works; trial and renewal reminders fire on a mocked clock; and no paywall appears on day 1 or before the results screen.
9. **Science screens, booster week, no-repeat check, analytics and soft launch (days 51–69).** *Done when:* every game has a reviewed Science screen; the no-repeat test passes; every event in section 8 fires in PostHog; and 500 players have played.

## 11. Working rules for Cursor

- TypeScript strict; no `any`. Keep game logic pure and unit-tested, separate from rendering.
- One game per pull request. Write a short README in each game folder with levers and the headline metric.
- Accessibility: keyboard play, colour-blind safe palettes (never rely on red/green alone), reduced-motion setting, text at least 16 px.
- Performance: first load under 200 KB of JS for the home page; lazy-load each game.
- Ask before adding a new dependency that isn't in section 3.
- **No-repeat test.** For every game, simulate 56 days of daily play from seeded generation and assert no identical round (same `round_hash`) appears twice. Fixed content pools (riddles, Vault items, tips) must hold at least 8 weeks of material.
