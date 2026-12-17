# Sunrise Valley

Build specification v1.1 · A family growth game app · Android first · 16 December 2026

> Markdown copy of the v1.1 PDF, for Cursor. Same content as sunrise-valley-build-spec-v1.1.pdf.

**For the AI coding assistant (Cursor):** build the MVP in Section 13, phase by phase. Treat Sections 9 and 10 (safety and privacy) as hard requirements: no feature ships without them. Where this spec is silent, choose the simplest option that keeps the app offline-capable, private by default and fun first. Ask before adding any third-party SDK that collects data.

**What changed in v1.1:** the games are redesigned as illustrated, animated scenes instead of simple tap screens. New Section 6.0 (game feel rules) and a rewritten Section 6 for all 8 games; design rule 8 added; Valley hub is now walkable; Section 13 adds Rive, Tiled, shaders and a performance budget; Phase 1 starts with a Kite Festival vertical slice. Sections 7 to 12 are unchanged.

## 1. Product summary

Sunrise Valley is a mobile game world for families. Players grow a shared village by playing short mini-games (3 to 8 minutes). Under the surface each game trains an evidence-based mental skill: clear thinking (CBT), calm (breathing and heart-rate biofeedback), courage (graded exposure), future thinking, belonging (positive childhood experiences) and money sense. Players should feel they are playing a game, never attending a lesson.

**Goals:** fewer bad days, calmer reactions and more real-world follow-through for adults, teens and children in one household. **Non-goals:** diagnosis, treatment of trauma or mental illness, replacing a therapist, or claiming to raise intelligence.

## 2. Users and age modes

| Mode   | Ages     | Access                                                       | AI                                                                  |
|--------|----------|--------------------------------------------------------------|---------------------------------------------------------------------|
| Little | 4 to 7   | Parent-created profile, parent PIN to open settings          | None live. Pre-written, psychologist-reviewed content packs only    |
| Kid    | 8 to 12  | Parent-created profile; verifiable parental consent required | Pre-generated scenario packs only; no free-text chat                |
| Teen   | 13 to 17 | Parent-created profile; verifiable parental consent required | Limited live AI for scenarios and role-play with strict topic rules |
| Adult  | 18+      | Own account; can be household admin                          | Full game master and weekly reflection coach                        |

A **household** has 1 or more adult admins and any number of child profiles. Profiles can share one device (profile picker with optional PIN) or use separate devices.

## 3. Design rules (must follow)

1.  **Game first, lesson never.** No clinical words in the player UI ("therapy", "CBT", "distortion", "exercise", "disorder"). Skills are named in-world ("false clue", "gloom bug", "kite breath").
2.  **Body as controller** where possible: breath (microphone) and heart rate (camera PPG) change the game state.
3.  **One world, one avatar.** Every game earns *Sunstones* and items that grow the same village and the player's companion animal.
4.  **The real-world mission is the best reward.** Each session ends with one tiny real-life mission. Completing it (self-reported, or parent-confirmed for kids) gives the biggest rewards.
5.  **Kind, not compulsive.** No punishing streaks, no loot boxes, no ads, no paid power-ups. Missed days are forgiven ("Your village waited for you").
6.  **Short and offline.** Sessions of 3 to 8 minutes. All MVP games playable offline; AI features degrade gracefully to cached content.
7.  **Accessible.** Works on a mid-range Android phone (3 GB RAM, Android 9+). Large tap targets, voice-over labels, colour-blind-safe palette, English plus at least one Indian language in phase 2.
8.  **Scenes, not screens (new).** Every game is an illustrated, animated scene the avatar walks into, and the hidden skill is performed through a game action (shine, catch, drop, connect, approach, build), not a multiple-choice quiz. Full rules in Section 6.0.

## 4. App structure and UX flow

### 4.1 First launch

1.  Welcome animation of the valley at dawn.
2.  Adult creates household account (phone OTP or email). Shows a plain-language notice: what the app is, that it is not therapy, what data is stored and where, and the crisis help button.
3.  Adult creates own avatar, then optionally adds child profiles. Each child profile triggers the verifiable parental consent flow (Section 10).
4.  Each player picks a companion animal and names their house. Tutorial is the first round of Kite Festival (60 seconds): the avatar walks from their house to Kite Hill, which also teaches tap-to-walk.

### 4.2 Main screens

| Screen                  | Purpose                   | Key elements                                                                                                                                                                                                                                                                                                         |
|-------------------------|---------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Valley hub              | Home map                  | **Walkable 2.5D village**: the avatar walks (tap-to-move) between locations; walking up to a location opens its game. Companion animal follows. Time of day follows the real clock. Today's suggested game (max 2) marked with a glowing path; mission board; Sunstone count; always-visible Help button (top right) |
| Game screen             | Play a mini-game          | Full-screen animated scene; pause; exit with no penalty                                                                                                                                                                                                                                                              |
| Session end             | Reward and mission        | Rewards animation; one real-world mission card ("Accept" or "Not today"); mood tap (weather icons)                                                                                                                                                                                                                   |
| Mission board           | Track real-world missions | Accepted missions; mark done; kids' missions show "waiting for grown-up" until confirmed                                                                                                                                                                                                                             |
| Family square           | Shared space              | Lantern Village map, Story Circle, household events; no private journal content shown                                                                                                                                                                                                                                |
| My journey (adult/teen) | Private progress          | Mood trend, missions done, monthly check-in result, PIN-protected                                                                                                                                                                                                                                                    |
| Grown-up corner         | Parent controls           | Child profiles, consent, time limits, confirm missions, safety alerts, data export/delete                                                                                                                                                                                                                            |
| Help                    | Crisis support            | One-tap call Tele MANAS 14416; iCall 9152987821; "Talk to a trusted adult" for kids; breathing game shortcut                                                                                                                                                                                                         |

### 4.3 Core loop

Open app → walk through the Valley hub (1 or 2 games suggested) → play (3 to 8 min) → rewards → mission card → optional mood tap → back to hub, where the game has left something visible. Weekly (adults/teens): the companion invites the player to a Campfire reflection (Section 8.2). Monthly: a short check-in questionnaire (Section 12).

## 5. Rewards economy

- **Sunstones:** earned per game round (10 to 30) and per completed mission (50, or 80 if parent-confirmed). Spent on village decorations and companion items. Never purchasable.
- **Village growth:** each pillar of games grows a district (Mystery Lane, Kite Hill, Lantern Village etc.). Every game also leaves a visible trace in the hub (see "Leaves behind" in Section 6).
- **Family lanterns:** shared goals light the Family square when all members complete something that week.
- Difficulty in every game auto-adjusts to keep success at about 75 to 85%.

## 6. MVP games (8)

Each game is modelled on a published game or study (see Appendix). The skill names in the "Hidden skill" line are for developers only and must not appear in the UI. Content counts, missions and data rules from v1.0 are unchanged; the play and presentation are redesigned.

### 6.0 Game feel rules (apply to every game)

1.  **You walk in, you don't tap in.** The avatar walks from the hub to the location; the door or path opens and the game scene fades in around the same avatar.
2.  **Scenes, not screens.** Painted background with 3 to 4 parallax layers; characters with at least idle, talk, happy and scared states; ambient sound; something always moving (birds, leaves, smoke, fireflies).
3.  **The skill lives in a verb.** Thinking skills are done with drag, shine, catch, drop, connect, approach or build. Multiple-choice buttons are used only in accessibility mode.
4.  **The companion teaches, the UI doesn't.** The companion sits in the scene, points, reacts and gives hints in one short speech bubble (max 12 words). No instruction screens.
5.  **Juice on success.** Particles, squash-and-stretch, a soft haptic tick, an extra music layer fading in. Mistakes get a gentle wobble and a companion shrug, never a red X or buzzer.
6.  **The world remembers.** Every game leaves something visible in the hub.
7.  **One rig, many games.** Avatar and companion are single Rive rigs reused in every game; outfits and items are swapped parts.

### G1. Mystery Lane (ages 10+)

**Hidden skill:** spotting cognitive distortions (CBT). **Model:** SPARX.

**Scene:** a side-scrolling lane of painted houses, a tea stall, a well and a market. Each villager has a portrait with 4 expressions.

**Play:** the player walks between 3 villagers' doors. Talking to a villager drops clue cards onto a corkboard clue board. Dragging the magnifying lens over a clue makes a false clue shimmer and reveals a hidden "fog spirit". To crack it, the player pins a string from the false clue to a clue that contradicts it (the evidence). The fog lifts, the villager's face relaxes, the case is cracked with an animation and Sunstones.

**Fog spirits** (one per trap type; names and looks only in the UI): two-colour moth = all-or-nothing; masked crow = mind-reading; rolling snowball = catastrophising; sticky-label sprite = labelling; nagging drum = should-statement; heavy backpack imp = personalising. After pinning, the player names the spirit by tapping its picture in the field guide (this replaces the "pick why from 3 options" step and logs trap-type accuracy).

**Content:** 40 pre-written cases at launch; adults/teens get AI-generated cases (Section 8). Each case: setting, 3 villagers, 6 to 9 clues, 1 false clue with trap type, 1 contradicting evidence clue (new schema field `evidence_clue_index`) and a fair reframe shown as the villager's relieved line.

**Leaves behind:** solved cases become framed newspaper headlines on Mystery Lane; caught spirits fill a field guide in the player's house.

**Mission examples:** "Catch one false clue in your own thinking today."

**Done when:** 40 cases play offline; AI cases validate against the schema; trap-type accuracy is logged.

### G2. Gloom Bugs (ages 8+)

**Hidden skill:** reframing negative self-talk. **Model:** SPARX (negative automatic thoughts as creatures).

**Scene:** a garden at dusk with the player's young glow tree in the middle. Bugs crawl and flutter along paths toward the tree, each carrying a short gloomy thought on its shell.

**Play:** 60 to 90-second round. Swipe a net to catch a bug; it drops into a glass jar. Two or three glowing seeds float below, each with a fairer thought. Drag the seed that fits into the jar: the jar lights up and a firefly flies out to join the swarm. Every few rounds a bigger "heavy moth" needs two seeds in order: an evidence seed, then a kinder thought. Missed bugs make the tree droop slightly; no fail state; the next firefly perks it up. Speed rises with skill.

**Content:** library of 300 gloomy/fair thought pairs by age band.

**Leaves behind:** the player's fireflies follow the companion around the hub at night.

**Mission:** "Say one fair sentence about yourself to someone today."

### G3. Shadow Lantern (ages 7+)

**Hidden skill:** courage through graded exposure. **Model:** MindLight.

**Scene:** a side-view cave with dynamic lighting. The lantern casts a soft circle of light; everything outside it is dark. Shadow creatures are silhouettes with glowing eyes.

**Play:** walk toward a shadow and it flinches. Staying close and steady (calm breath on the mic boosts the light, optional) grows the light circle until the shadow's true form shows: a shy porcupine, a lost owl, a clumsy bear cub. Befriended creatures follow the player and light up later levels. Backing away is allowed; the cave stays dim. Levels end with a "brave step" chosen by the player.

**Real-world link:** the player builds a personal *Courage Ladder* of 5 to 10 real situations (pre-set options for kids, e.g. "ask a question in class"), drawn as a rope ladder going deeper into the cave. Each ladder step completed in real life unlocks the next rung and a new cave area.

**Leaves behind:** befriended creatures live in the player's yard in the hub.

**Mission:** "Do the next step on your Courage Ladder this week."

### G4. Kite Festival (ages 5+)

**Hidden skill:** slow breathing (about 6 breaths per minute). **Models:** MindLight, Headspace-style breathing.

**Scene:** a wide hillside with parallax clouds, villagers flying kites, birds, and a sun that moves from dawn to sunset over the round.

**Play:** breathe in (kite rises gently) and breathe out slowly (kite soars). Glowing ring gates in the sky are spaced to the target breathing rhythm (start at the player's comfortable pace, guide down toward 6 per minute), so flying through them means breathing at the target pace. Microphone detects out-breath amplitude; fallback is press-and-hold for breath in, release for breath out. Rushed breathing brings a playful gust that wobbles the kite and string. Rounds of 1, 3 or 5 minutes. Also the tutorial game and the Help-screen shortcut.

**Leaves behind:** collectable kite designs and tail ribbons; the player's kite flies over Kite Hill in the hub.

**Mission:** "Three kite breaths before a hard conversation."

**Done when:** breath detection works offline on test devices in a quiet room; fallback works without mic permission; 30 fps or better on the 3 GB test phone.

### G5. Storm Rider (ages 8+)

**Hidden skill:** staying calm under frustration (heart-rate biofeedback). **Model:** Mightier / RAGE-Control.

**Scene:** a village road with parallax fields, a bullock cart with animated bullocks, and a sky that reacts to the player.

**Play:** steer by tilting the phone (landscape). Mild annoyances on purpose: a goat sits in the road, a monkey grabs the player's hat, a puddle splashes the screen, controls reverse briefly. Heart rate is read with a finger on the rear camera (PPG with flash). If heart rate rises more than 15% above the player's resting baseline, clouds gather, rain falls and the cart slows; settling it brings sunshine and a tailwind boost.

**Calibration:** a 30-second "warming up the bullocks" scene before each session takes the baseline.

**Fallback:** without camera, use a "calm meter" driven by tap rhythm steadiness. **Test early:** comfort of holding a finger on the camera while tilt-steering.

**Mission:** "Notice your heartbeat once when you feel annoyed today."

Heart-rate readings are not medical measurements. Do not store raw PPG frames; store only per-session average and peak BPM.

### G6. Lantern Village (ages 5 to 15, played with family)

**Hidden skill:** building the seven positive childhood experiences. **Model:** Positive Childhood Experiences research (Johns Hopkins); SuperBetter quests.

**Scene:** an isometric village at night with seven districts, built like a toy diorama, each matching one experience: talking about feelings with family; family standing by you; community traditions; belonging at school; supportive friends; two caring non-parent adults; feeling safe at home.

**Play:** each week the child gets 1 or 2 quests (e.g. "Tell a grown-up about something hard today", "Help at a festival"). When a grown-up confirms a quest, a short lighting scene plays: the family's avatars walk to the district, light a lantern together and fireworks go up. The district then grows a new piece (a school gate, a friend's house, a festival stage) with residents who wave and go about their day.

**Content:** 70 quests (10 per district) in three age bands; adults can add custom quests.

### G7. Story Circle (ages 4+, family)

**Hidden skill:** daily emotional sharing with a trusted adult. **Model:** PCE research ("talk with family about feelings").

**Scene:** a campfire at night with every player's avatar sitting around it. Visuals stay calm so the phone does not take attention from the people.

**Play:** a bedtime card game for 2 to 6 people on one phone. Each player flips a flower card: a Rose (something good), a Thorn (something hard) and a Bud (something to look forward to), with a sand timer. Each share adds a log and the fire grows. At the end the sparks rise and form a new star pattern in the family sky. The app does not record what is said. Optional: save a one-line "rose" to a shared memory book.

**Leaves behind:** the hub's night sky fills with the family's constellations over the weeks.

**Mission:** "Play Story Circle three nights this week."

### G8. Future Me Mirror (ages 13+)

**Hidden skill:** connecting with the future self; episodic future thinking. **Models:** Hershfield future-self avatar studies; episodic future thinking research.

**Scene:** a still mirror pond with a water-ripple effect. The avatar's reflection ages 10, 20 or 30 years (stylised aging of the avatar rig; no photo needed).

**Play:** the player picks one area (money, health, learning, family), then builds a vivid scene of a specific good future day as a sticker diorama that answers the 4 sensory prompts: pick a backdrop (where), drag in characters (who), drop in props (what you see), set light, weather and music (how it feels). An optional one-line caption per step. Future Me then steps out of the pond and hands over a letter: AI-written for adults/teens that references the scene and suggests one small step now; pre-written templates otherwise. Typed captions go through the crisis check (Section 9).

**Leaves behind:** the scene becomes a postcard on the player's wall; the small step becomes a seed in a Future Garden that grows as steps are done.

**Mission:** "Move a small amount into savings for Future You" or "Do one small step toward your scene."

### 6.9 Art direction

- **Look:** warm, hand-painted 2.5D storybook valley with Indian village motifs (terracotta roofs, banyan trees, rangoli, oil lamps, monsoon skies). No 3D required.
- **Palette:** one master palette, colour-blind checked. Each game has its own time of day (dawn kites, dusk garden, night campfire).
- **Characters:** Rive rigs with states idle, walk, talk, happy, scared, cheer.
- **Prototype art** uses simple shapes and free CC0 kits; final art by one illustrator and one Rive animator so all games match.
- **Sound:** a calm music bed per scene with layers that fade in on success; short effects; haptics on catches, gates and lights.

## 7. Phase 2 and 3 games (not in MVP)

These follow the same game feel rules (Section 6.0) when built.

| Phase   | Games                                                                                                                                                                                                                                                                                                                                              |
|---------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Phase 2 | Village Court (weighing evidence), Rule Forge (rigid rules into preferences), Time Capsule (future thinking before choices), Quest Board (goals as quests with if-then power-ups), Friendship Garden (social steps), Gatekeeper (assertive boundaries role-play), Village Shop (budgeting), Market Rush (processing speed, ideal for older adults) |
| Phase 3 | Mood Weather Garden, After-Storm Blocks (needs clinician sign-off), River Race (attention), Memory Bazaar (spaced recall), Mango Grove (delayed reward for kids), Festival Makers, Village Guides (mentors), Bridge Builders (two-player co-op), Scam Shield (fraud spotting)                                                                      |

## 8. AI behaviour

### 8.1 Game master (scenario generation)

- All AI calls go through the app's own backend. The API key is never in the app.
- Uses a hosted large language model (for example Anthropic's Claude via the Messages API).
- Generation returns strict JSON matching a schema per game; invalid output is discarded and cached content is used instead.
- Content rules in the system prompt: everyday Indian family, school, village and work settings; no caste, religion, politics, violence, romance (for under-18s), self-harm, or real people; reading level matched to age band; positive, non-blaming tone.
- Kid and Little modes: no live generation. Content packs are generated in advance, reviewed by a psychologist, and shipped with the app.
- Every generated item is tagged with prompt version and model for later review.

```jsonc
// Example schema: Mystery Lane case (v1.1 adds evidence_clue_index)
{ "case_id": "string", "age_band": "teen|adult", "title": "string",
  "setting": "string", "villagers": [{ "name": "string", "role": "string" }],
  "clues": [{ "villager": "string", "text": "string", "is_false": false }],
  "false_clue": { "trap": "all_or_nothing|mind_reading|catastrophising|labelling|should|personalising",
                  "evidence_clue_index": 0,
                  "why_false_options": ["string","string","string"], "correct_index": 0,
                  "fair_reframe": "string" } }
// why_false_options is kept for accessibility mode.
```

### 8.2 Campfire coach (adults and teens, weekly)

A guided 10-minute chat with the player's companion at the village campfire. It follows a fixed four-step script and must not drift into open-ended therapy:

1.  **Look back:** "What moment from this week is still on your mind?"
2.  **Look in:** "What did you tell yourself in that moment? Is there a 'should' hiding in it?"
3.  **Weigh it:** evidence for and against; sort what you control and what you don't.
4.  **One step:** turn it into one if-then plan ("If X happens, I will Y"), saved as next week's mission. Next week starts by asking how it went.

Coach rules: one question at a time; replies under 80 words; warm and plain; never diagnoses or names disorders; never gives medical, legal or financial advice; never encourages confrontation; suggests professional help when distress is high or the same painful theme repeats 3 weeks running; teen mode has stricter topic limits and no discussion of romance or substances beyond pointing to help.

## 9. Safety rules (hard requirements)

1.  Crisis check on every free-text input (Campfire, Future Me, any typed answer): first a local keyword/phrase list in English and supported Indian languages, then a server-side AI risk classifier. Categories: self-harm or suicide, harm to others, abuse (including child abuse), medical emergency.
2.  If risk is detected: stop the game or coach immediately; show the Help screen with one-tap calls to Tele MANAS (14416, free, 24/7) and iCall (9152987821, Mon to Sat 8 am to 9 pm); show a calm breathing option. For child or teen profiles, send a safety alert to the household admin(s) saying only that support may be needed, not the content.
3.  Help button visible on every screen, including inside every game scene.
4.  Not-therapy notice at onboarding and in settings; a "Find a therapist" link in the Help screen.
5.  Monthly check-in scores above threshold (Section 12) trigger a gentle in-app suggestion to talk to a professional.
6.  No social features with strangers. No user-to-user messaging outside the household.
7.  Rate limits on AI usage per profile per day.
8.  Before any public release: a licensed clinical psychologist reviews all prompts, content packs and the crisis flow; red-team the coach with at least 200 adversarial test messages.

## 10. Privacy and India's DPDP law

- Verifiable parental consent before processing any data of a child (under 18), as required by the Digital Personal Data Protection Rules 2025. Implement: adult identity verification (OTP to adult's phone plus age declaration and, where available, a DigiLocker-based age token), explicit consent screen per child, consent log with timestamp, and withdraw-consent action that deletes the child's data.
- Data minimisation: never ask for caste, religion, income, health conditions or real names of other people. Child profiles use a nickname.
- Local first: journals, Campfire transcripts and mood data stored on device in an encrypted database. Cloud sync is opt-in, end-to-end encrypted, and only for household sharing and backup.
- AI calls: send the minimum text needed; strip names and numbers before sending; do not use player data for model training; set provider data-retention to the minimum available.
- No ads, no third-party analytics SDKs that collect personal data, no selling or sharing data.
- Parents see children's progress (games played, missions, lanterns) but not private text entries. Safety alerts are the only exception, and they carry no content.
- Export and delete-all available to each adult, for themselves and their children.
- Host the backend in India (e.g. a Mumbai cloud region). Publish a plain-language privacy policy in each supported language.

## 11. Data model (core tables)

| Table               | Key fields                                                                                                                               | Stored                      |
|---------------------|------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|
| household           | id, created_at, language, region                                                                                                         | Cloud                       |
| profile             | id, household_id, nickname, mode (little\|kid\|teen\|adult), birth_year, avatar, companion, pin_hash, is_admin                           | Device; cloud if sync on    |
| consent             | id, child_profile_id, adult_profile_id, method, verified_at, withdrawn_at                                                                | Cloud (legal record)        |
| game_session        | id, profile_id, game_id, started_at, duration_s, difficulty, score, accuracy, sunstones, meta_json (e.g. avg_bpm, peak_bpm, breath_rate) | Device                      |
| mission             | id, profile_id, game_id, text, status (offered\|accepted\|done\|skipped), confirmed_by, due_date                                         | Device; sync                |
| mood_tap            | id, profile_id, at, weather (1 to 5)                                                                                                     | Device                      |
| campfire_entry      | id, profile_id, week, step1..step4 (encrypted), if_then_plan, followup_result                                                            | Device only                 |
| courage_ladder_step | id, profile_id, order, text, done_at                                                                                                     | Device                      |
| pce_quest           | id, profile_id, district (1 to 7), quest_text, confirmed_by, done_at                                                                     | Device; sync                |
| checkin             | id, profile_id, instrument (phq9\|gad7\|sdq_parent), score, at                                                                           | Device                      |
| safety_event        | id, profile_id, category, source, at, alert_sent (no content)                                                                            | Device; alert flag to cloud |
| content_item        | id, game_id, age_band, json, source (pack\|ai), prompt_version, model, reviewed                                                          | Device cache                |
| village_state       | profile_id, sunstones, unlocked_items, districts_lit, hub_traces_json (new: fireflies, creatures, kites, constellations, postcards)      | Device; sync                |

## 12. Measurement

- Adults: PHQ-9 and GAD-7 monthly (free, validated). Teens: PHQ-A or a short mood scale. Children: parent-rated Strengths and Difficulties Questionnaire every 3 months.
- Engagement: sessions per week per game, missions accepted and completed, Story Circle nights, lanterns lit.
- A game stays if it is opened at least twice a week without reminders and its mission completion rises.
- All analytics computed on device; any aggregate sent to the server must be anonymous and opt-in.

## 13. Tech stack and milestones

### 13.1 Suggested stack

| Layer                | Choice                                                                       | Notes                                                                                                                      |
|----------------------|------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|
| App                  | Flutter (Dart), Android first, iOS later                                     | One codebase; good performance on mid-range phones                                                                         |
| Games                | Flame engine inside Flutter (GameWidget per scene)                           | 2D/2.5D scenes, cameras, parallax, input, effects. No Unity/Godot: one codebase, smaller app, easy link to Flutter screens |
| Character animation  | Rive with state machines (flame_rive)                                        | Avatar, companion, villagers, creatures. Lottie only for UI reward bursts                                                  |
| Maps                 | Tiled map editor + flame_tiled                                               | Valley hub, Mystery Lane, cave levels; collision and trigger zones drawn in Tiled                                          |
| Lighting and effects | Flutter fragment shaders (FragmentProgram)                                   | Lantern light, water ripple, weather tint; plain gradient fallback in low-graphics mode                                    |
| Particles            | Flame particle system                                                        | Fireflies, sparks, rain, fireworks                                                                                         |
| Physics              | None by default; small custom rope (verlet) for kite string                  | Add Forge2D only if a later game needs it                                                                                  |
| Audio and haptics    | flame_audio; Flutter HapticFeedback                                          | Layered music bed per scene                                                                                                |
| State                | Riverpod                                                                     |                                                                                                                            |
| Local DB             | Drift (SQLite) with SQLCipher encryption                                     | Offline-first                                                                                                              |
| Sensors              | Microphone amplitude for breath; camera + flash PPG for heart rate           | On-device processing only; graceful fallbacks                                                                              |
| Backend              | Supabase (Postgres, Auth, Edge Functions) in an India region                 | Household sync, consent records, AI proxy                                                                                  |
| AI                   | LLM API through an Edge Function proxy                                       | Separate calls for generation and risk classification; JSON schema validation; caching                                     |
| Localisation         | Flutter intl (ARB files)                                                     | English at MVP; one Indian language in phase 2                                                                             |
| Testing              | Unit, widget and golden tests; integration tests for consent and crisis flow | Crisis flow tests must pass in CI. Frame-rate check on a 3 GB test phone each phase                                        |

### 13.2 Performance budget (new)

- 60 fps target, 30 fps floor on a 3 GB RAM Android 9 phone.
- Texture atlases at most 2048 x 2048 px; each game's assets loaded on entry and released on exit.
- App download under 150 MB at MVP; extra art packs can be downloaded later.
- Low-graphics setting (auto-on when frame time stays above 33 ms for 3 seconds): shaders off, particles halved, parallax layers reduced to 2.

### 13.3 Milestones

| Phase                    | Weeks    | Deliverables                                                                                                                                   | Exit criteria                                                                                                |
|--------------------------|----------|------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------|
| 0\. Foundations          | 1 to 2   | Project setup, design system, household and profiles, local encrypted DB, Help screen, crisis keyword check, consent flow stub                 | App runs offline; Help reachable from every screen                                                           |
| 1a. Vertical slice (new) | 3 to 4   | Walkable Valley hub (prototype art), avatar and companion rigs, Kite Festival redesigned with breath input and hold fallback, session-end flow | 5 family testers play it; 30 fps on the 3 GB phone; breath works in a quiet room; testers want to play again |
| 1b. Calm                 | 5 to 6   | Storm Rider, rewards, mission board, first final art pass for hub and Kite Hill                                                                | Breath and heart-rate input work on 3 test devices with fallbacks                                            |
| 2\. Thinking and courage | 7 to 9   | Gloom Bugs, Shadow Lantern with Courage Ladder and lighting shader, Mystery Lane (40 cases)                                                    | All content offline; accuracy and missions logged                                                            |
| 3\. Family and future    | 10 to 11 | Lantern Village, Story Circle, Future Me Mirror, Grown-up corner, mission confirmation                                                         | Parent can confirm quests; child private text never visible to parent                                        |
| 4\. AI and safety        | 12 to 13 | Backend proxy, AI scenario generation (adult/teen), Campfire coach, server risk classifier, safety alerts, full DPDP consent, export/delete    | 200-message red-team pass; schema validation 100%; consent log complete                                      |
| 5\. Family pilot         | 14 to 21 | 8-week use by one household; monthly check-ins; bug fixes                                                                                      | Decide which games stay; clinician review before wider release                                               |

## 14. Out of scope for MVP

Payments or subscriptions; public leaderboards; chat with other households; wearables; therapist marketplace; web version; 3D scenes.

## Appendix: evidence each MVP game is modelled on

| Model                                                                                                       | Result                                                                                                           | Used in                                          |
|-------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|--------------------------------------------------|
| SPARX (BMJ 2012)                                                                                            | CBT fantasy game for teens with depression; as effective as usual counselling in 187 teens; remission 44% vs 26% | Mystery Lane, Gloom Bugs                         |
| MindLight (Prevention Science 2018)                                                                         | Calm-controlled adventure game; as effective as Coping Cat CBT in 174 anxious children aged 7 to 12              | Shadow Lantern, Kite Festival                    |
| RAGE-Control / Mightier (Boston Children's 2021)                                                            | Heart-rate biofeedback game; clinicians rated anger lower in a 40-child pilot                                    | Storm Rider                                      |
| Positive childhood experiences (Johns Hopkins 2019)                                                         | Adults with 6 or 7 PCEs had 72% lower odds of depression, even after adversity                                   | Lantern Village, Story Circle                    |
| Future-self avatars (Hershfield et al. 2011); episodic future thinking meta-analysis (Rung and Madden 2018) | Seeing an aged self and imagining specific future events increase choices for later rewards                      | Future Me Mirror                                 |
| Mental health app meta-analysis (Linardon et al. 2024, 176 trials)                                          | Small benefits overall; CBT-based apps do best                                                                   | Overall design                                   |
| Brain-training review (Simons et al. 2016)                                                                  | Little transfer from brain games to daily life                                                                   | Why attention games are only warm-ups (phase 2+) |

Sunrise Valley supports wellbeing and skill practice. It does not diagnose or treat any condition and is not a substitute for professional care. In an emergency in India call 112; for mental health support call Tele MANAS 14416.
