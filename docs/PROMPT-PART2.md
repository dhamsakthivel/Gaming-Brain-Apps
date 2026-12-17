---
title: "Brain Games App: Cursor Build Prompt, Part 2 (Games 6 to 15)"
---

# Brain Games App: Cursor Build Prompt, Part 2

**Version 1, 13 December 2026.** This adds 10 games to the app built from **Part 1** (`docs/PROMPT.md`, the top 5 games). Save this file as `docs/PROMPT-PART2.md`. Everything in Part 1 still applies: the product rules (section 2), tech stack (3), theme (4), `GameModule` interface (5), shared systems (6), data model (7), events (8), folder structure (9) and working rules (11). This file only adds what is new.

**Start Part 2 only after Part 1 milestone 6 (daily run, character sheet, streaks) passes its checks.**

## 1. The next 10 games

The first 7 complete the 12-game launch set. The last 3 add variety to free play and the daily run.

| # | Game | Stat | Renderer | Why now |
| --- | --- | --- | --- | --- |
| 6 | Firefly Catch | Reflex | PixiJS | Easiest first game for brand-new players |
| 7 | Star Map | Memory | PixiJS | Short, visual, great on phones |
| 8 | Maze and Companion | Logic | PixiJS | The emotional hook: a mouse that grows smarter |
| 9 | Waterworks | Logic | React + Framer Motion | Calm puzzle to balance the fast games |
| 10 | Word Ladder Sprint | Words | React | For players who prefer words to reflexes |
| 11 | Market Maths | Numbers | React | Everyday-skill framing |
| 12 | Day Planner | Logic | React + Framer Motion | Practical value without health claims |
| 13 | Quick Draw | Reflex | PixiJS | Very simple, very shareable |
| 14 | Rearview | Memory | React | Proven working-memory task, cheap to build |
| 15 | Rule Detective | Logic | React | First reasoning game with a "detective" hook |

## 2. Changes to shared code

1. **New stats.** Extend `stat` to `'reflex' | 'memory' | 'focus' | 'space' | 'logic' | 'words' | 'numbers'`. The character sheet shows a stat only after the player has played a game for it. New stats start from the player's first session, which becomes their "day-1" value for that stat.
2. **Game id union.** Add the 10 new ids to `GameModule['id']`.
3. **Daily run rotation.** The daily run stays 5 rounds and 5 minutes. Pick 5 of the 15 games per day from the date seed, always including one Reflex game and one Memory game, never more than 2 from the same stat, and never two PixiJS speed games back to back.
4. **Puzzle-type games.** Waterworks, Day Planner, Maze and Rule Detective are solved puzzles, not quick trials. For them, a "trial" is one puzzle, "correct" means solved within the move or time limit, and Steady mode removes the time limit.
5. **Content pipelines.** Word Ladder Sprint needs a word list and precomputed ladders (section 3.5). Keep generated content in `/content/generated/` and the scripts that make it in `/scripts/`.
6. **Week-1 journey.** Players who start after these games ship get Firefly Catch in place of Fold Up in their placement run if they choose "I'm new to games" on the first screen.

## 3. Game specs

Each game follows the Part 1 rules: adaptive staircase by mode, sawtooth session ending on a success, no lives, one-second miss explanation, one difficulty lever changed per step, seeded generation.

### 3.1 Firefly Catch (Reflex)

- **Mechanic.** A night meadow. Fireflies blink on and off at random spots. Tap only the gold ones before they fade; ignore green and white ones.
- **Correct** = gold tapped before it fades, or a non-gold left alone.
- **Levers:** on-screen time (1,200 down to 300 ms), number of fireflies at once (2 to 10), decoy colours closer to gold, fireflies drift.
- **Headline metric:** catch accuracy at the current speed; shown as fireflies in your jar (higher is better).
- **Hook:** calm and beautiful while it tests you.
- **Week-1 wow:** the jar glows brighter each day; on day 5 or later, show day 1's jar next to today's.

### 3.2 Star Map (Memory)

- **Mechanic.** Stars on a night sky light up one at a time. Then tap them in the same order to draw the constellation.
- **Correct** = full sequence right.
- **Levers:** sequence length (3 to 12), speed, recall in reverse order, stars drift slightly before recall, more unused stars on screen.
- **Headline metric:** longest sequence at 80% accuracy (higher is better).
- **Hook:** you draw your own sky.
- **Week-1 wow:** on day 7, the player's sky shows every constellation they drew, the longest one named after them; it becomes a share card.

### 3.3 Maze and Companion (Logic)

- **Mechanic.** Guide an original mouse companion through a top-down maze to the cheese. Plan the route; the mouse follows your taps or swipes. Fewer moves earn more stars.
- **Companion learning:** store each maze's solved route shapes. From companion level 3, the mouse sometimes suggests a turn it "remembers" (a pattern seen before) with a small thought bubble. The companion levels up every 5 mazes solved.
- **Correct** = maze solved within the move limit.
- **Levers:** maze size (7×7 to 21×21), move limit tightness, walls that shift once mid-maze, one-way doors.
- **Headline metric:** moves above the shortest path, averaged (lower is better); plus companion level.
- **Hook:** a small companion that grows with you.
- **Week-1 wow:** between day 4 and 7, the mouse takes a shortcut by itself "because you showed it", and gets a visible new item (scarf, lantern).
- **Implementation notes:** generate mazes with a seeded recursive-backtracker; compute shortest path with BFS for scoring.

### 3.4 Waterworks (Logic)

- **Mechanic.** A grid of pipe tiles. Tap a tile to rotate it so water flows from the source to every house. Houses light up and gardens grow when water reaches them.
- **Correct** = all houses connected within the move limit.
- **Levers:** grid size (4×4 to 9×9), move limit, number of houses, two sources whose water must not mix.
- **Headline metric:** moves above the minimum (lower is better).
- **Hook:** a dry town comes alive.
- **Week-1 wow:** the town map turns greener with every solved puzzle; day 7 shows day 1's town next to today's.
- **Implementation notes:** generate a solved spanning tree first, then rotate tiles randomly; the minimum moves is the sum of rotations needed to undo it.

### 3.5 Word Ladder Sprint (Words)

- **Mechanic.** Change a start word into a target word by changing one letter at a time; every step must be a real word. Beat the clock.
- **Correct** = target reached within the step and time limit.
- **Levers:** word length (3 to 6 letters), ladder length (3 to 8 steps), rarer words allowed, time limit.
- **Headline metric:** steps above the shortest ladder, plus time (lower is better).
- **Hook:** duel friends on the same ladder.
- **Week-1 wow:** day 1's ladder returns and the player beats their own steps and time.
- **Content pipeline:** use a public-domain or permissively licensed English word list, filtered to common words with a frequency list; build a graph of one-letter neighbours and precompute ladders with BFS into `/content/generated/ladders-en.json`. Design for a Tamil list later (store words per locale).
- **Safety:** filter offensive words out of both the list and the answers.

### 3.6 Market Maths (Numbers)

- **Mechanic.** A busy market stall. Total a customer's basket and give the right change by tapping coins and notes.
- **Correct** = correct total and change before the customer's patience bar runs out.
- **Levers:** item count, price complexity (whole numbers → decimals), discounts and tax, patience time, customers arriving faster.
- **Headline metric:** customers served per minute (higher is better).
- **Hook:** a real-life money skill.
- **Week-1 wow:** the "rush hour" crowd the player couldn't keep up with on day 2 is served on time by day 6.
- **Currency:** use the player's locale currency symbol and coin set; default USD; include INR.

### 3.7 Day Planner (Logic)

- **Mechanic.** A day timeline and a list of errands, each with a duration, a location and opening hours. Drag errands onto the timeline; travel time between locations is added automatically. Fit them all.
- **Correct** = every required errand fits within its opening hours.
- **Levers:** number of errands (3 to 9), tighter opening windows, more locations, one surprise change mid-plan (a shop closes early).
- **Headline metric:** errands fitted and minutes wasted (lower waste is better).
- **Hook:** puzzles that feel useful (bank, pharmacy, school pickup).
- **Week-1 wow:** a plan with one more errand than day 1 fits perfectly.
- **Implementation notes:** generate from a known valid schedule so every puzzle is solvable; check solutions with a simple constraint checker.

### 3.8 Quick Draw (Reflex)

- **Mechanic.** A showdown. Signals flash: tap fast on green, hold still on red.
- **Correct** = tapped a green within the window, or held on a red.
- **Levers:** response window (800 down to 300 ms), fewer red signals (so holding back gets harder), colour meaning swaps mid-round with a clear cue.
- **Headline metric:** red signals correctly held, at the current speed (higher is better).
- **Hook:** a test of nerve in 15 seconds.
- **Week-1 wow:** the player holds still on a red they would have tapped on day 1; show day-1 vs today false-tap rate.
- **Accessibility:** green and red also differ by shape (circle vs square).

### 3.9 Rearview (Memory)

- **Mechanic.** Road-trip theme. Signs pass one at a time. Tap "Match" if the sign is the same as the one N signs back.
- **Correct** = right match or no-match answer.
- **Levers:** N (1 to 4), sign speed, match on two features (shape and colour), lookalike signs.
- **Headline metric:** highest N at 80% accuracy (higher is better).
- **Hook:** keep an eye on the mirror.
- **Week-1 wow:** moving from 1-back to 2-back within the first week, celebrated as a new road unlocked.

### 3.10 Rule Detective (Logic)

- **Mechanic.** Cards appear one by one and are stamped "accepted" or "rejected" by a hidden rule (for example "has exactly 2 stars" or "blue or round"). Predict the stamp for each next card. When confident, name the rule from 4 options.
- **Correct** = the rule identified within the card limit.
- **Levers:** rule complexity (one feature → two features with AND/OR → NOT), card limit, the rule changes once mid-round.
- **Headline metric:** cards needed to crack the rule (lower is better).
- **Hook:** be the detective who cracks it first.
- **Week-1 wow:** cracking a rule in 3 cards that took 10 on day 1.
- **Implementation notes:** card features (count, colour, shape, fill); generate a rule, then pick cards that are informative.

## 4. Share cards to add

- Star Map: "My sky" card showing the player's constellations.
- Maze: companion portrait with its level and newest item.
- Waterworks: before-and-after town map.
- Word Ladder: duel result card (both players' steps and time).
- All other games use the Part 1 personal-best card template.

## 5. Events to add

Use the Part 1 event names for all games. Add: `companion_level_up`, `companion_shortcut_shown`, `ladder_duel_completed`, `town_grew`, `sky_card_created`, `rule_cracked`.

## 6. Build milestones (Part 2)

Do one game per pull request. Each game is done when: it uses the shared engine and session runner with no game-specific difficulty code; it has unit tests for `generateRound` and `score`; a simulated player settles at the mode's target rate (puzzle games: solved-rate) within 40 trials; and a Playwright smoke test plays one full session.

1. **Shared changes (days 1–3).** Stats, ids, daily-run rotation, puzzle-type sessions. *Done when:* the daily run for a fixed date picks the same 5 games on every device and obeys the rotation rules.
2. **Firefly Catch, Quick Draw (days 3–8).** Both PixiJS speed games. *Done when:* 60 fps on a mid-range phone.
3. **Star Map, Rearview (days 8–13).** *Done when:* reverse-order Star Map and 3-back Rearview both work.
4. **Market Maths, Word Ladder Sprint (days 13–20).** Including the word-list pipeline. *Done when:* every precomputed ladder is solvable and no filtered word appears.
5. **Waterworks, Day Planner (days 20–28).** *Done when:* 1,000 generated puzzles per game are all solvable.
6. **Maze and Companion, Rule Detective (days 28–36).** *Done when:* the companion shows a remembered shortcut for a test player at level 3.
7. **Share cards, events, daily-run tuning (days 36–40).** *Done when:* every new event fires in PostHog and each new card renders at both sizes.

## 7. After launch: what to watch per game

For each of the 15 games, check weekly: share of sessions inside the target band (aim for 80%), rounds abandoned mid-play (under 5%), and the share of players who return to the game within 7 days. Retire or rework the bottom 2 games each quarter, and release the remaining 37 catalog games as the weekly new game.
