---
title: "Brain Games App: Cursor Build Prompt, Part 3 (Theme paths, AI features and visual flavours)"
---

# Brain Games App: Cursor Build Prompt, Part 3

**Version 4, 16 December 2026.** This adds eight opt-in **content themes** (21-day paths: Manifestation, Money abundance, Focus, Attention, Perseverance, Attitude, Mind Controller, Come out of fear), 31 new games (including four new game categories), AI features and 8 **visual flavours** (Car, Sky, Snow, Toys, Fruits, Ocean, Space, Jungle) to the app built from Part 1 (`docs/PROMPT.md`) and Part 2 (`docs/PROMPT-PART2.md`). Save this file as `docs/PROMPT-PART3.md`. Everything in Parts 1 and 2 still applies. This file only adds what is new.

**Start Part 3 only after Part 2 milestone 5 (Waterworks, Day Planner) passes its checks**, because both themes re-skin those games.

Note on words: in Part 1, "theme" (section 4) means the visual skin in `/theme`. In this file, a **content theme** means a 21-day path with its own ritual and game content. Keep them separate: a content theme must work under any visual theme. A **flavour** (section 12) is a visual skin layered on the Part 1 theme tokens: it swaps art, colour and sound per game, never difficulty.

> **Game feel rules apply to every game:** also follow `docs/GAME-FEEL.md` (file `brain-games-cursor-game-feel-rules.md`): no monotony (3+ twists per game, a change every 20–30 s), juicy feedback under 100 ms, combos and haptics, and 10-second no-manual onboarding.

## 1. What the player gets

- On the home screen, a "Paths" card offers eight paths: **Manifestation**, **Money abundance**, **Focus**, **Attention**, **Perseverance**, **Attitude**, **Mind Controller** and **Come out of fear**. A player can run one path at a time, or none. Brain games stay the default.
- Each path is **21 days**. Each day: the normal daily run, then a **2-minute ritual**, then (optional) theme-skinned free play.
- Days 1–3 of each path are free. Days 4–21, own-voice recordings and the home-screen widget are Premium. No separate price.

## 2. Non-negotiable rules for themes (add to Part 1 section 2)

1. **Vision plus plan.** Every visualisation step is followed by an obstacle step and an if-then plan step (WOOP: wish, outcome, obstacle, plan). The ritual always ends on a concrete action tick. Never ship a ritual that is visualisation only.
2. **No promises.** Never claim the app attracts money, wealth, luck, love, success or health. Allowed: "build the habit", "log your wins", "sharpen your money maths", "keep your goal in view". All copy lives in `content/copy.ts` under `themes.*` for one-place review.
3. **Not financial advice.** No investment, debt, crypto or product recommendations. Settings shows: "For education and motivation, not financial advice."
4. **No shame.** Money theme logs wins only, never scolds spending. Missed days read "Pick up where you left off". Streaks use the Part 1 forgiving rules.
5. **Private by default.** Goals, recordings, amounts and journal lines are only readable by the owner (RLS). Share cards show counts (days, wins), never amounts or goal text unless the player turns that on per card.
6. **No bank links.** Amounts are typed by the player in their own currency (`Intl.NumberFormat` with the profile's locale).
7. **18+ only** for the Money abundance path (ask year of birth on first open of the path).

## 3. Manifestation path

### 3.1 Setup (first open, under 90 seconds)
1. Pick a goal area: career, health habits, relationships, learning, place, creative, other.
2. Write the goal in one line (max 80 characters).
3. Add 1–4 images: upload, or pick from a bundled library of original illustrations (no stock photos of luxury goods).
4. Pick or write one affirmation (library of 60 per area in `content/themes/manifestation/affirmations.ts`, present tense, effort-based: "I show up for this every day").
5. Optional (Premium): record the affirmation in the player's own voice, max 20 seconds.

### 3.2 Daily ritual (2 minutes, step indicator, skippable steps except Plan and Act)
1. **Wish:** show the goal card.
2. **Outcome:** 30-second guided visualisation with ambient sound and a slow breathing ring.
3. **Obstacle:** "What inside you might get in the way today?" Chips (tired, distracted, doubt, busy, other) plus free text.
4. **Plan:** "If [obstacle], then I will ___." Save the sentence.
5. **Affirm:** play own-voice recording, or show text with a 5-second read timer.
6. **Act:** "One small step today" with a tick. Ticking fills the goal card's glow by 1/21.

### 3.3 Games re-skinned (content packs, no new difficulty code)
| Game | Manifestation content |
| --- | --- |
| Night Market | Stalls show the player's goal images and affirmation words mixed with neutral items |
| Vault | The player's own affirmations and if-then plans enter the spaced schedule; recall the missing word |
| Word Ladder Sprint | Target words come from a growth-word list |
| Switchback | Rule: "toward" thoughts vs "away" thoughts (word cards), swipe to sort |
| Star Map | Constellation labels are the player's goal steps |

### 3.4 Progress
- Vision board view at `/paths/manifestation/board`, plus a PWA/Capacitor widget later showing the goal image and one rotating affirmation (player sets reminder frequency: off, 1, 2 or 3 a day).
- Evidence log: one optional line per day ("a win or sign of progress").
- Day 21 reveal: the board, glow fill, all evidence lines, and the player's Memory and Focus stat change over the 21 days.

## 4. Money abundance path

### 4.1 Setup
1. Confirm 18+ and currency.
2. Pick one money intention: build savings, clear a debt, earn more, spend with care, give more.
3. Name six jars (defaults: Needs, Savings, Learning, Giving, Fun, Future). Optional target per jar.
4. Pick or record one money affirmation (library of 60, effort-based: "I handle money with care and it grows").

### 4.2 Daily ritual (2 minutes)
1. **Gratitude:** "One thing money made possible today."
2. **Money win:** type of win (saved, earned, paid off, refund, smart no) plus optional amount.
3. **Give (optional):** time, help or money.
4. **Affirm:** own voice or text.
5. **One job for one coin:** put today's spare amount (can be 0) into a jar. Jars are a ledger only; no money moves.

### 4.3 Games
| Game | Money content |
| --- | --- |
| Market Maths | Discounts, tips, unit prices, "which deal is better", currency of the player |
| Night Market | Price tags on stall items; recall prices, then spot which changed |
| Waterworks | Income pipes must fill jars in the right order before overflow |
| Day Planner | Fit bills, payday and savings dates into a month without clashes |
| **Compound Garden** (new, light) | Not a skill game. Each logged win plants a seed. Plant size follows a compound curve over 21 days so early days look small and later days bloom. React + Framer Motion, no scoring, no difficulty engine. |

### 4.4 Progress
- New stat **Money Maths** on the character sheet, from Market Maths (money skin) speed and accuracy. Day-1 value comes from the first money-skinned session.
- Home card: wins count, jar totals (amounts hidden behind a tap), garden thumbnail.
- Day 21 reveal: full garden, wins count, jar totals, Money Maths day 1 vs day 21.

## 5. Shared code changes

1. **Content packs.** Add `skin?: 'default' | 'manifestation' | 'money' | 'attention' | 'attitude'` to `generateRound(seed, level, opts)`. A skin only swaps content (words, images, labels); it must never change level parameters. Unit test: same seed and level give the same difficulty numbers with every skin.
2. **Paths engine** in `/systems/paths.ts`: current path, day index (1–21, advances on a completed ritual, not on calendar days), ritual state, reveal trigger.
3. **Audio recording:** MediaRecorder API, Opus/WebM, max 20 s, uploaded to a private Supabase Storage bucket `voice/` with RLS by `user_id`. Delete button removes the file.
4. **Daily run:** unchanged and theme-free, so the worldwide seed and share grid stay comparable. Skins apply only in free play and the ritual's optional "play one round".
5. **Copy:** all theme text in `content/copy.ts` → `themes.manifestation.*`, `themes.money.*`.

## 6. Data model (Supabase, add)

- `paths` (id, user_id, path_type, started_at, day_index, completed_at, area_or_intention)
- `path_goals` (id, user_id, path_id, text, image_keys[], affirmation_text, voice_key)
- `rituals` (id, user_id, path_id, day_index, obstacle, plan_text, action_done, gratitude, created_at)
- `money_wins` (id, user_id, path_id, win_type, amount_minor, currency, gave, created_at)
- `jars` (id, user_id, name, target_minor, total_minor)
- `evidence` (id, user_id, path_id, text, created_at)

RLS on every table: owner reads and writes only. Store money as integer minor units.

## 7. Events to add (PostHog)

`path_viewed`, `path_started`, `ritual_started`, `ritual_step_completed` (step), `ritual_completed`, `voice_recorded`, `vision_board_viewed`, `money_win_logged` (win_type, no amount), `jar_updated`, `garden_grew`, `path_day21_reveal_viewed`, `path_abandoned`.

Targets: 40% of path starters complete day 7; 25% reach day 21; path players' day-30 retention at least 1.3× non-path players; paywall views from day 4 of a path convert at or above the main paywall.

## 8. Build milestones (Part 3)

1. **Skins and paths engine (days 1–4).** *Done when:* the skin unit test passes for all 8 re-skinned games and `paths.ts` advances only on completed rituals.
2. **Manifestation setup, ritual, board (days 4–10).** *Done when:* a test player completes setup in under 90 seconds and the ritual in under 2.5 minutes.
3. **Voice recording (days 10–12).** *Done when:* record, replay, delete work on iOS Safari and Android Chrome, and another user cannot read the file.
4. **Money setup, ritual, jars, Compound Garden (days 12–18).** *Done when:* amounts format correctly in INR, USD and EUR, and the garden renders day 1, 10 and 21 states.
5. **Re-skinned content packs (days 18–23).** *Done when:* each skinned game plays a full session with the right content.
6. **Day-21 reveals, share cards, events, paywall at day 4 (days 23–28).** *Done when:* every event fires, share cards show no amounts by default, and a copy review finds no promise words ("attract", "guaranteed", "rich", "wealthy") in `themes.*`.

## 9. Four more paths (same paths engine, 21 days, Premium after day 3)

Each path has a 1-minute ritual and a set of games. Add `path_type` values `focus`, `attention`, `perseverance`, `attitude`.

| Path | Ritual (1 minute) | Games | New stat |
| --- | --- | --- | --- |
| Focus | Pick today's one important task, choose a focus block (10/25/45 min, done outside the app), log how it went | Switchback, Radar Rush, **Steady Beam**, Rule Detective | Uses existing Focus stat; "longest clean beam" record |
| Attention | Rate today's attention 1-5 and name the biggest distractor | **Spot the One**, **Night Watch**, **Two Lanes**, Switchback, Quick Draw, Rearview | Attention profile: six meters |
| Perseverance | Name one hard thing you kept at today, rate how hard 1-5 | **Long Climb**, Maze and Companion, Waterworks, Rule Detective | Grit meter (comebacks) |
| Attitude | One thing that went well and why; one "not yet" skill | **Reframe**, **Bright Side**, Word Ladder Sprint, Night Market | Bright Side stat |

**Attention path detail.** Days 1-3: a 6-minute profile check, one round of each game. Days 4-21: each daily path session gives 2 rounds to each of the player's 2 lowest meters and 1 round to one other, rotating. Meters map to games: selective = Spot the One, sustained = Night Watch, divided = Two Lanes, alternating = Switchback, inhibitory control = Quick Draw (no-go accuracy), working memory = Rearview. Day-21 reveal overlays the day-1 and day-21 radar.

**Copy rules for these paths:** praise effort and strategy, never talent. Never mention ADHD, depression, anxiety, therapy or treatment. Attitude games are "games", not exercises or therapy.

## 10. New game specs

All use the shared engine: staircase by mode, sawtooth session ending on a success, no lives, one-lever steps, seeded generation, 1-second miss explanation.

### 10.1 Steady Beam (Focus, PixiJS)
- **Mechanic.** Drag or tilt to keep a beam on a drifting target for 60-90 s. Peripheral distractors flash.
- **Levers (one per step):** target speed, path curviness, distractor rate, distractor similarity to the target.
- **Headline metric:** % time on target. **Correct trial:** a 10-second window above 80% on target.

### 10.2 Spot the One (Selective attention, PixiJS)
- **Mechanic.** Find the single target among look-alikes. Tap it.
- **Levers:** set size (10 to 60), target-distractor similarity (colour, then shape, then conjunction of both), time limit.
- **Headline metric:** median find time (ms). Miss explanation circles the target.

### 10.3 Night Watch (Sustained attention, PixiJS)
- **Mechanic.** A calm scene for 2-3 minutes; small events every 1-2 s; tap only on the rare target event (5-15%).
- **Levers:** target rarity, subtlety of the change, session length (Steady mode caps at 2 min).
- **Headline metric:** hits minus false taps, shown as "steady watch" score; also tracks the drop between first and last minute.

### 10.4 Two Lanes (Divided attention, PixiJS left + React right)
- **Mechanic.** Left: steer to collect items. Right: yes/no cards (simple maths or category). Both at once.
- **Levers:** steering speed, card rate, card difficulty. Never raise two at once.
- **Headline metric:** combined accuracy; also "dual cost" = single-task vs dual-task accuracy. Tilt-to-steer on mobile (DeviceOrientation), keys/drag on web.

### 10.5 Long Climb (Perseverance, React + Framer Motion)
- **Mechanic.** A 7-ledge mountain; each ledge is a sliding/route puzzle. One ledge unlocks per calendar day (local time). Retries keep the board state.
- **Levers:** board size, moves allowed, number of locked tiles.
- **Headline metric:** ledges climbed; Grit meter counts retries after a miss and returns after a missed day. Missing a day never resets progress.

### 10.6 Reframe (Attitude, React)
- **Mechanic.** A gloomy thought card falls; pick the helpful reframe out of 3 before it lands.
- **Levers:** fall speed, closeness of the wrong options in tone, card length.
- **Content:** 300+ card sets in `content/themes/attitude/reframes.ts`, AI-drafted then human-reviewed; no self-harm, illness or trauma topics.
- **Headline metric:** correct reframes per minute.

### 10.7 Bright Side (Attitude, PixiJS)
- **Mechanic.** Pairs of illustrated scenes or faces (original art) flash; tap the hopeful/kind one.
- **Levers:** display time, subtlety of expression, pair count per round.
- **Headline metric:** median tap time on the positive item. Framed as a fun speed game; no clinical claims.

## 11. AI features

1. **AI coach.** Server route `/api/coach` calls the Claude API (use the current small, fast Claude model; check the model id in Anthropic docs before building). Input: the player's path, day, ritual answers and stat changes only, never email or name. Output (JSON schema): `{ note: string (max 200 chars), tomorrow_tip: string (max 120 chars) }`. System prompt carries the copy rules from section 2 and section 9; refuse medical, mental-health and financial advice; always praise effort. Rate limit 3 calls per player per day. Cache the weekly recap. Label every message "AI coach". Settings toggle to turn it off.
2. **Plan helper.** Same route, mode `plan`: turns a free-text goal into `{ wish, outcome, obstacle, if_then }` for the player to edit before saving.
3. **Smart free play.** `/systems/recommend.ts` picks the next game from the 2 weakest factors (rule-based first). Later, a PostHog experiment tests a bandit variant. The worldwide daily run is unchanged.
4. **Voice play (phase 2).** Web Speech API for spoken answers in Word Ladder Sprint and Market Maths, behind a feature flag; tap stays the default. No audio leaves the device for this.
5. **AI voice affirmations (phase 2).** Text-to-speech for players who don't record; cache per affirmation text in Storage.
6. **Content pipeline.** `/scripts/gen-content.ts` drafts word lists, affirmations and reframe cards with the Claude API into `/content/drafts/`; a person approves into `/content/themes/`. The app never shows unreviewed generated content.
7. **Logging.** Store coach inputs and outputs in `coach_logs` (owner-readable, 90-day retention) for review in the first month. Events: `coach_message_shown`, `coach_disabled`, `plan_helper_used`.

## 12. Visual flavours

1. **Roles, not sprites.** Each game declares semantic roles in `games/<id>/roles.ts`, e.g. Radar Rush: `background`, `target`, `distractor`, `hitEffect`, `ambient`. Each flavour maps every role for every game in `/flavours/<flavour>/<game>.ts` plus a shared palette and sound set in `/flavours/<flavour>/index.ts`.
2. **Launch flavours:** `car`, `sky`, `snow`, `toys`, `fruits`, `ocean`, `space`, `jungle`. Examples: Radar Rush in Car = spot the car flashing its lights in the mirror; Spot the One in Fruits = find the one ripe mango; Night Watch in Snow = tap when one window light turns on in the village.
3. **Difficulty parity.** A flavour may not change sizes, speeds, contrast ratios or counts. Test: for every game and flavour, target-vs-distractor contrast stays within 5% of the default theme and sprite hit areas are identical.
4. **Unlocks:** `sky` and `fruits` free; others earned (7-day streak, finishing any path) or Premium. Table `flavour_unlocks (user_id, flavour, source, unlocked_at)`.
5. **Picker:** per-game or global flavour in settings and on the game start screen; "Rotate by season" option.
6. **Assets:** original art only, sprite atlases per flavour per game, lazy-loaded; under 300 KB per game-flavour atlas (WebP/AVIF). Each flavour ships with colour-blind check, reduced-motion variant and quiet sound mode.
7. **Rendering:** PixiJS v8 with WebGPU preferred and WebGL fallback.
8. **Events:** `flavour_selected`, `flavour_unlocked`.

## 13. Build milestones (continued)

7. **Four more paths (days 28–34).** Rituals and stats for Focus, Attention, Perseverance, Attitude. *Done when:* all six path types advance and reveal correctly with a mocked clock.
8. **New attention games: Spot the One, Night Watch, Two Lanes (days 34–42).** *Done when:* each settles at the mode target in simulation and Two Lanes runs at 60 fps on a mid-range phone.
9. **Steady Beam, Long Climb, Reframe, Bright Side (days 42–50).** *Done when:* Long Climb unlocks one ledge per local day and never loses progress; Reframe content passes review.
10. **AI coach and plan helper (days 50–54).** *Done when:* 50 sampled coach outputs pass the copy review (no promises, no medical or financial advice) and the off toggle works.
11. **Flavours (days 54–62).** Roles for all games, 8 flavours, unlocks, picker. *Done when:* the parity test passes for every game × flavour pair and each atlas is under 300 KB.

## 14. Mind Controller and Come out of fear paths

Add `path_type` values `mind_controller` and `courage`. Same paths engine, 21 days, Premium after day 3. Build the 3 top-pick games per path now; keep the others in the backlog.

### 14.1 Mind Controller
- **Ritual (1 minute):** 30-second paced breathing ring (4 s in, 6 s out), then log one urge paused today (phone, snack, anger, giving up, other) and what the player did instead.
- **Stat:** Mind Control (from Stop Signal stop accuracy and Hold the Line wait score). Also a "paused urges" count.
- **Copy rules:** "you paused faster", "you stayed steady". Never mention addiction, anger management, ADHD or treatment.

**Stop Signal (PixiJS).** Tap on every "go" arrow; on 25% of trials a stop sign appears after a delay and the player must not tap. Lever: stop-signal delay, adjusted by its own 1-up/1-down staircase so stops succeed about 50% of the time, while the go-trial staircase follows the mode. Headline metric: stop-signal reaction time (ms, lower is better). Miss text: "The stop came at 220 ms. Close!"

**Hold the Line (React + Framer Motion).** Small rewards appear (worth 1); waiting lets a bigger reward arrive (worth 3-5) after 2-8 s. Mixed in are real targets that must be tapped. Levers: wait length, how tempting the small reward looks (size, sparkle), target rate. Headline metric: points per round; also "wait wins".

**Calm Pilot (PixiJS).** A paper plane rises on each tap; taps must follow a slow breathing ring. Gusts and alert pop-ups try to rush the rhythm. Levers: gust rate, alert rate, rhythm window width. Headline metric: % taps in rhythm. Never ask the player to hold their breath.

**Backlog ideas:** Mood Dial (colour of feeling words, emotional Stroop), Thought Clouds (tap action clouds, let worry clouds pass), Remote Control (switch to the helpful thought channel).

### 14.2 Come out of fear
- **Setup:** pick one everyday fear (speaking up, new places, asking for things, being judged, trying something new, other) and build a **Brave Ladder** of 10 real-world steps, easy to hard. The plan helper (section 11) can suggest steps; the player edits them.
- **Ritual (1 minute):** rate fear 0-10, do one ladder step in real life (or tap "not today"), rate again after. Store both ratings.
- **Stat:** Courage (from Shadow Shapes and Steady Under Pressure). Day 21 shows ladder steps climbed and a before-vs-after fear rating chart.
- **Safety (non-negotiable):** no jump scares, gore, spiders, snakes, heights or other phobia images unless the player opts in per image set; a calm exit button on every screen; intensity always player-chosen; no "beat your fear" pressure copy. Path intro and settings show: "For everyday nerves. If fear is stopping your daily life, a doctor or counsellor can help." No claims about anxiety, phobia or panic treatment. Do not track or send fear ratings to analytics; events carry only counts.

**Shadow Shapes (PixiJS).** An unclear shadow appears; the player picks the harmless real object from 2-4 options, then the lantern reveals it. Levers: blur and ambiguity of the shadow, number of options, time limit. Art is soft, warm and never threatening. Headline metric: median correct time.

**Steady Under Pressure (React).** Easy maths or recall cards with a visible countdown and a rising crowd-noise track. Levers: time per card, noise level (off in Steady mode), card difficulty (kept low; the pressure is the lever). Headline metric: accuracy at the highest pressure level reached.

**Edge Walk (PixiJS).** Cross a rope bridge with timing taps. Bridge height is a visual setting the player chooses (low, medium, high, clouds) and never changes difficulty; the timing window is the only lever. Headline metric: clean steps in a row. A "step down" button lowers the bridge instantly.

**Backlog ideas:** Lantern Path (remember safe stones as the light fades), First Word (say a short line aloud to friendly animal characters, phase 2 voice), Brave Steps (board game over the player's own ladder steps).

### 14.3 Data and events
- Table `brave_ladders (id, user_id, path_id, fear_area, steps jsonb)` and `brave_steps (id, user_id, ladder_id, step_index, fear_before, fear_after, done, created_at)`; `urge_logs (id, user_id, path_id, urge_type, replacement_text, created_at)`. RLS owner-only.
- Events: `urge_paused_logged` (urge_type only), `ladder_created`, `ladder_step_done` (step_index only), `calm_exit_used` (game_id).

### 14.4 Milestone
12. **Mind Controller and Come out of fear (days 62–72).** Rituals, Brave Ladder, the 6 top-pick games. *Done when:* Stop Signal's stop staircase settles near 50% in simulation, the calm exit works on every screen, a safety review of all Shadow Shapes art finds nothing threatening, and no fear rating appears in PostHog.

## 15. Four new game categories (catalog games 53-76)

Mind Control, Come Out of Fear, Manifestation and Money Abundance are now **game categories** like the 8 skill areas, not only paths. Every game below appears in free play under its category and can be picked by the daily-run rotation (max 1 mindset-category game per daily run). Paths still use them.

1. **Categories.** Add `category` to `GameModule`: `'speed' | 'memory' | 'logic' | 'focus' | 'spatial' | 'language' | 'maths' | 'real_world' | 'mind_control' | 'courage' | 'manifestation' | 'money'`.
2. **Stats.** Add `mind_control`, `courage`, `vision`, `money_maths` to `stat`. Shown only after the first session.
3. **Personal content.** Manifestation games read the player's goal, images and affirmation from `path_goals`; if none exist, show a 20-second mini-setup or use a sample goal. Money games use the profile currency.
4. **All games** use the shared engine, modes, sawtooth sessions, seeded generation and one-lever steps.

### 15.1 Mind Control: 53 Stop Signal, 54 Hold the Line, 55 Calm Pilot (specs in 14.1), plus
- **56 Mood Dial (React).** Name the print colour of feeling words. Levers: word intensity, pace, flip rounds. Metric: interference cost (ms).
- **57 Thought Clouds (PixiJS).** Tap action clouds, leave worry clouds. Levers: cloud count, lookalike rate, drift speed. Metric: hits minus wrong taps.
- **58 Remote Control (React).** Find the helpful-thought channel among unhelpful ones. Levers: channels, wording closeness, time. Metric: median switch time. Content reviewed by a person.

### 15.2 Come Out of Fear: 59 Shadow Shapes, 60 Steady Under Pressure, 61 Edge Walk (specs in 14.2), plus
- **62 Lantern Path (PixiJS).** Recall safe stones as light dims. Levers: path length, dim rate, look count. Metric: longest path.
- **63 First Word (React, phase 2 voice).** Say a short line aloud to friendly animal characters; Web Speech API checks completion only, not accent or volume. Tap-to-skip always available. Metric: lines finished.
- **64 Brave Steps (React).** Board game over the player's Brave Ladder steps; a roll picks from the next 2 unlocked steps; done/not-today buttons. No difficulty engine; progress only.

### 15.3 Manifestation
- **65 Vision Builder (React + Framer Motion).** Board pieces appear in order, scatter; rebuild positions and order. Levers: piece count, look time, piece similarity. Metric: pieces placed correctly.
- **66 Goal Path (React).** Board from "today" to goal; obstacles appear; choose the if-then tile that clears each. Levers: move limit, obstacle count, tile order dependence. Metric: solved within moves.
- **67 Affirmation Echo (React).** Affirmation flashes, words scramble; rebuild. Levers: length, decoy words, flash time. Metric: words placed per second.
- **68 Intention Archer (PixiJS).** Hit only the goal symbol among drifting decoys. Levers: drift speed, decoy similarity, decoy count. Metric: accuracy at speed.
- **69 Gratitude Catch (PixiJS).** Catch good-moment items, then recall them. Levers: fall speed, item count, ordered recall. Metric: items recalled.
- **70 Dream Ladder (React).** Order shuffled goal steps. Content: AI-drafted step sets reviewed by a person, plus the player's own steps. Levers: step count, dependencies, time. Metric: correct orders.

### 15.4 Money Abundance
- **71 Coin Jars (PixiJS).** Sort falling coins into jars by a rule that silently changes. Levers: jars, speed, switch frequency. Metric: switch cost (ms).
- **72 Deal Detective (React).** Pick the better of two offers. Levers: closeness, unit mixing, stacked discounts. Metric: correct per minute.
- **73 Budget Builder (React).** Allocate income to hit category targets, then absorb a surprise bill. Puzzle-type trial. Levers: categories, slack, surprises. Metric: solved within moves.
- **74 Compound Climb (React + Framer Motion).** Guess which of two savings plans ends higher; animated growth reveal. Levers: outcome closeness, years, rate/start differences. Metric: accuracy. Teaching line after each: "Starting earlier often matters more than starting bigger." No product advice.
- **75 Price Check (React).** Study price tags, spot changes. Levers: tag count, change size, study time. Metric: changes found.
- **76 Need or Want (PixiJS).** Swipe items to Need, Want or Save; keep a budget meter above zero. Levers: speed, closeness of calls, budget size. Metric: good calls per minute. Item lists are neutral (no shaming of any purchase).

### 15.5 Milestone
13. **Category games 56-58, 62-76 (days 72–100).** One game per pull request, in this order: Coin Jars, Deal Detective, Vision Builder, Affirmation Echo, Need or Want, Intention Archer, then the rest. *Done when:* each game passes the Part 2 game checks, appears under its category in free play, and the daily run never picks more than one mindset-category game.
