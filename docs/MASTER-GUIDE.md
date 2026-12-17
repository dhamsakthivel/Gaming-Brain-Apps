---
title: "Brain Games App: Complete Guide to Building Every Game with Cursor"
---

# Brain Games App: Complete Guide to Building Every Game with Cursor

**Version 1, 16 December 2026.** This is the one guide to follow from an empty laptop to a live app with all the games. It tells you what to install, which files to give Cursor, the exact prompts to paste, how to test each game, and how to launch. The detailed specs live in the other files in this folder; this guide tells you when to use each one.

## 0. The files and what each one is for

| File in this folder | Save it in your code as | What it contains | When you use it |
| --- | --- | --- | --- |
| `brain-games-cursor-build-prompt.md` (Part 1) | `docs/PROMPT.md` | Product rules, tech stack, app shell, 5 launch games, data, events, milestones 1–9 | Phase A |
| `brain-games-cursor-build-prompt-part2.md` (Part 2) | `docs/PROMPT-PART2.md` | Games 6–15 and their milestones | Phase B |
| `brain-games-cursor-build-prompt-part3-themes.md` (Part 3) | `docs/PROMPT-PART3.md` | 8 paths, 31 new games, AI coach, visual flavours, 4 mindset game categories, milestones 1–13 | Phase C |
| `brain-games-cursor-game-feel-rules.md` | `docs/GAME-FEEL.md` | No-monotony, feel-good and intuitive rules for every game | Always on, from day 1 |
| Game catalog doc (online, 76 games) | `docs/CATALOG.md` (copy the text in) | Mechanic, skill and difficulty levers for every game | Phase D (weekly new games) |
| This guide | `docs/GUIDE.md` | The order of work and the prompts | Keep open beside Cursor |

Rough timeline for one builder working with Cursor: Phase A about 60 days, Phase B about 40 days, Phase C about 100 days, then one new game a week. You can launch publicly after Phase A.

## 1. One-time setup (day 0, about 2 hours)

### 1.1 Accounts to create (all have free tiers to start)
1. **GitHub**: stores your code.
2. **Cursor**: the AI code editor. A paid plan is worth it for this size of project.
3. **Vercel**: hosts the web app. Sign in with GitHub.
4. **Supabase**: database and sign-in. Create one project called `brain-app-dev` now, and `brain-app-prod` later.
5. **Stripe**: payments. Stay in **test mode** until launch.
6. **PostHog**: analytics and A/B tests.
7. **Anthropic Console** (only for Phase C): API key for the AI coach.

### 1.2 Install on your computer
1. Cursor (from cursor.com).
2. Node.js, the current LTS version (from nodejs.org). Check in a terminal: `node -v`.
3. Git (from git-scm.com). Check: `git --version`.
4. Google Chrome, for testing and the mobile view in developer tools.

### 1.3 Create the project
1. Open Cursor → File → Open Folder → make a new empty folder called `brain-app`.
2. Open Cursor's terminal (View → Terminal) and leave it empty for now; the first prompt in section 3 makes Cursor create the project.
3. Make a `docs/` folder and copy in the files from section 0 with the names shown.

### 1.4 Secret keys
Cursor will create a file called `.env.local`. Paste your keys there, never in chat and never in code. It must be listed in `.gitignore`, so it is never uploaded. Keys you will need:

| Key name | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Same page. Server only, never in the browser |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | PostHog → Project settings |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe dashboard (test mode) → Developers |
| `ANTHROPIC_API_KEY` (Phase C) | Anthropic Console → API keys |

## 2. Teach Cursor the project rules (day 0, 15 minutes)

Cursor reads **project rules** from the `.cursor/rules/` folder on every request. Create these three files (ask Cursor: "Create these rule files exactly", and paste the text).

**`.cursor/rules/project.mdc`**
```
---
description: Core rules for the brain games app
alwaysApply: true
---
- Read docs/PROMPT.md (Part 1) sections 2, 3, 9 and 11 before any change. Product rules in section 2 are non-negotiable.
- Follow docs/GAME-FEEL.md for every game: 3+ twists, feedback under 100 ms, combos, haptics, 10-second no-manual onboarding.
- TypeScript strict, no `any`. Game logic pure and unit-tested, separate from rendering.
- All player-facing text goes in content/copy.ts. Never claim the app improves IQ, treats any condition, or makes money or wishes come true.
- One game or one milestone per branch and pull request. Ask before adding a dependency not listed in Part 1 section 3.
- Never put secrets in code. Read keys from environment variables.
```

**`.cursor/rules/games.mdc`**
```
---
description: Rules for files inside games/
globs: games/**
alwaysApply: false
---
- Every game exports the GameModule interface from docs/PROMPT.md section 5.
- Difficulty only through engine/difficulty.ts. No game-specific difficulty code.
- Seeded randomness only (engine/rng.ts). No Math.random in games.
- Each game folder has: index.ts, levels.ts, generate.ts, score.ts, twists.ts, Component.tsx (and roles.ts once flavours arrive in Part 3), README.md, and tests.
```

**`.cursor/rules/testing.mdc`**
```
---
description: How to test
alwaysApply: true
---
- Run `npm test` (Vitest) after logic changes and `npx playwright test` before saying a milestone is done.
- Never delete, skip or weaken a test to make it pass. Fix the code instead.
```

Add a rule only when Cursor repeats the same mistake twice. Keep rules short.

## 3. The working loop (use this for every milestone and every game)

1. **New chat** for each milestone or game (Cursor chat panel → New chat). Long chats get confused.
2. **Plan mode first.** In the chat box press `Shift+Tab` to switch to Plan mode, paste the prompt from section 4, and let Cursor ask questions and write a plan. Read the plan. If something is wrong, edit the plan, not the code. Click "Save to workspace" so the plan is kept in `.cursor/plans/`.
3. **Build.** Switch back to Agent mode and say: `Build the plan. Stop after each step and run the tests.`
4. **Watch the changes.** If Cursor heads the wrong way, press Stop and redirect it in one sentence.
5. **Check.** Run the app (`npm run dev`, open http://localhost:3000), and also open it in Chrome's phone view (F12 → device toolbar). Go through the milestone's "Done when" list yourself.
6. **Review.** Ask: `Review your changes against docs/PROMPT.md section 2 and docs/GAME-FEEL.md. List any rule you broke.` Fix what it finds.
7. **Save.** Ask: `Commit with a clear message, push the branch, and open a pull request.` Merge on GitHub once the Vercel preview link works on your phone.
8. **If it goes badly**, don't keep patching: `git checkout .` (or "Revert all changes"), fix the plan, and run it again.

## 4. Prompts to paste, phase by phase

Copy each prompt as written. Replace text in [brackets].

### Phase A: app shell and the first 5 games (Part 1)

**A1. Skeleton (milestone 1)**
```
Read docs/PROMPT.md fully. We are building milestone 1 (Skeleton) only.
Create a Next.js App Router + TypeScript strict + Tailwind project in this folder,
add the PWA manifest, Supabase client, PostHog client and theme tokens in theme/default.ts,
create .env.local.example with every key name from docs/GUIDE.md section 1.4 (no values),
make sure .env.local is in .gitignore, and set up Vitest and Playwright.
Done when: npm run dev shows a home page and logs app_opened to PostHog.
Then tell me the exact steps to deploy it to Vercel.
```

**A2. Difficulty engine (milestone 2)**
```
Build milestone 2 from docs/PROMPT.md: engine/difficulty.ts, engine/rng.ts, engine/session.ts.
Use test-first: write the Vitest tests first from the "Done when" line, run them and show they fail,
then write the code until they pass without changing the tests.
Also add systems/juice.ts and the twist scheduler from docs/GAME-FEEL.md sections 1 and 2,
with tests that a twist starts every 20-30 seconds and never changes the difficulty level.
```

**A3. Each game (milestones 3–5, and every game after)** — the master game prompt:
```
Build the game [GAME NAME] described in [docs/PROMPT.md section 5.x | docs/PROMPT-PART2.md section 3.x |
docs/PROMPT-PART3.md section x | docs/CATALOG.md game #N].
Follow docs/GAME-FEEL.md fully, including the rework in its section 4 if this game is listed there.
Steps, stopping after each:
1. levels.ts and generate.ts with seeded generation, plus Vitest tests (same seed = same round).
2. score.ts with tests.
3. A simulated-player test: settles at each mode's target success rate within 40 trials.
4. Component.tsx using [PixiJS | React + Framer Motion], one main gesture, big touch targets.
5. twists.ts with at least 3 twists, one surprise moment, a growing collection, the combo meter,
   sounds and haptics via systems/juice.ts, and ghost-hand onboarding.
6. A Playwright smoke test that plays one full session.
7. README.md in the game folder listing levers, twists and the headline metric.
```

**A4. Daily run, character sheet, streaks (milestone 6)**
```
Build milestone 6 from docs/PROMPT.md section 6 items 1, 4, 5, 7 and the daily-run mix rule
from docs/GAME-FEEL.md section 1.5. Done when the same date gives the same run on two devices
(write a test with two simulated devices).
```

**A5. Share cards, duels, day-7 reveal (milestone 7)**, **A6. Accounts, paywall, Stripe (milestone 8)**, **A7. Analytics and soft launch (milestone 9)**: use this short form:
```
Build milestone [N] from docs/PROMPT.md section 10. Plan first. Done when: [paste that milestone's "Done when" line].
```
For Stripe, add: `Use Stripe test mode only. Show me how to test the webhook locally with the Stripe CLI.`

**Launch checkpoint.** After A7 you have a real app with 5 games. Soft launch to friends (section 7) before Phase B.

### Phase B: games 6–15 (Part 2)
1. First chat: `Build docs/PROMPT-PART2.md milestone 1 (shared changes). Plan first.`
2. Then one chat per game with the master game prompt (A3), in the Part 2 milestone order: Firefly Catch, Quick Draw, Star Map, Rearview, Market Maths, Word Ladder Sprint, Waterworks, Day Planner, Maze and Companion, Rule Detective.
3. Last chat: `Build docs/PROMPT-PART2.md milestone 7 (share cards, events, daily-run tuning).`

### Phase C: paths, AI, flavours and mindset categories (Part 3)
Follow Part 3 milestones 1 to 13 in order, one chat each:
```
Build docs/PROMPT-PART3.md milestone [N]: [name]. Plan first.
Follow sections [list the sections that milestone uses] and docs/GAME-FEEL.md.
Done when: [paste the milestone's "Done when" line].
```
Every new game in Part 3 (Steady Beam, Spot the One, Night Watch, Two Lanes, Long Climb, Reframe, Bright Side, and games 53–76) uses the master game prompt A3.

Extra prompts for Part 3:
- **AI coach (milestone 10):** `Before coding, check the current Claude model ids and the Messages API structured output docs in Anthropic's official API documentation and tell me which small, fast model you will use.` Keep `ANTHROPIC_API_KEY` server-side only.
- **Copy review:** `Search content/copy.ts for promise words: attract, guaranteed, rich, wealthy, cure, treat, IQ, anxiety, ADHD. List every hit and suggest safe wording.`
- **Flavours (milestone 11):** `Generate the role map for every game first, then build the Sky flavour fully for 3 games so I can review the look before the other 7 flavours.`

### Phase D: one new game every week
Pick the next game from the catalog (games not yet built), copy its row into `docs/CATALOG.md`, and use prompt A3. Release on the same weekday each week with a share card and a "New game" badge.

## 5. Testing every game

| Test | How | Pass mark |
| --- | --- | --- |
| Logic tests | `npm test` | All green |
| Simulated player | Part of `npm test` | Settles near 84% / 79% / 71% by mode within 40 trials |
| Smoke test | `npx playwright test` | One full session plays end to end |
| Phone feel | Open the Vercel preview link on a mid-range Android phone | Smooth (no stutter), feedback feels instant |
| Speed | Chrome DevTools → Lighthouse, mobile | Home page JS under 200 KB; performance 90+ |
| Accessibility | Play with keyboard only; turn on reduced motion and a colour-blind filter (DevTools → Rendering) | Playable, nothing relies on red/green alone |
| Feel check | Ask Cursor: `Check [game] against docs/GAME-FEEL.md section 5 and list anything missing.` | Nothing missing |

## 6. When something breaks

1. **Error message:** copy the whole error (or a screenshot) into the chat: `This error appears when I [what you did]. Find the cause and fix it. Don't change tests.`
2. **Bug you can repeat but not explain** (wrong timing, slow, flicker): use Cursor's **Debug mode**, describe exact steps to reproduce.
3. **Cursor goes in circles** (same fix 2–3 times): start a new chat, say what was tried, and ask for a plan first.
4. **Everything is broken:** `git checkout .` undoes uncommitted changes; or on GitHub, close the pull request and start the milestone again from the saved plan.
5. **Repeated mistake:** add one line to `.cursor/rules/project.mdc`.

## 7. Playtesting and the ship check (before any game goes live)

1. Find 5 people who have never seen the game. Send the Vercel preview link.
2. Watch (in person or screen share) without helping. Time how long until they play correctly. **Target: under 15 seconds.**
3. After their second session ask one question: "Did that feel fun or repetitive?" **Target: 4 of 5 say fun.**
4. Check in PostHog after a week: success rate band (80% of sessions inside 75–85%), rounds abandoned under 5%, players returning to the game within 7 days.
5. If a game misses a target, give Cursor the numbers: `Players quit [game] at the boss round 12% of the time. Suggest 3 changes that keep the difficulty but make it feel better, using docs/GAME-FEEL.md.`

## 8. Going live

1. **Vercel:** Project → Settings → Environment Variables: add every key from `.env.local` for Production (use production values).
2. **Supabase:** create `brain-app-prod`, run the migrations (`supabase db push`, ask Cursor for exact steps), and check Row Level Security is on for every table.
3. **Stripe:** finish account verification, create live products ($4.99/month, $39.99/year), switch keys to live, and add the live webhook URL. Make one real purchase and refund it.
4. **Domain:** buy a domain and connect it in Vercel → Domains.
5. **Legal pages:** privacy policy and terms (ask Cursor for drafts, then have them reviewed), and the copy checks in Part 1 section 2.2 and Part 3 section 2.
6. **Mobile apps later:** when web retention targets are met, ask Cursor: `Wrap the app with Capacitor for iOS and Android following docs/PROMPT.md section 3, and list the store setup steps.`

## 9. Weekly rhythm once live

- **Monday:** read the PostHog dashboard (Part 1 section 8) and the frustration guardrails.
- **Tuesday–Thursday:** build the next game (Phase D) or fix the worst game.
- **Friday:** release, share card, and note what to change next week.
- **Each quarter:** rework or retire the 2 weakest games (Part 2 section 7).

## 10. One-page cheat sheet

- New task → **new chat** → **Shift+Tab** (Plan) → paste prompt → read plan → build → test → run on phone → review → commit and PR.
- Every game → master prompt **A3** + **GAME-FEEL.md**.
- Never: secrets in chat or code, skipped tests, health or money promises in copy.
- Stuck → new chat + plan, or revert and re-run the plan.
- Ship only after **5 players, 15 seconds, 4 of 5 say fun**.
