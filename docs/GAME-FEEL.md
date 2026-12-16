---
title: "Brain Games App: Game Feel Rules (applies to Parts 1, 2 and 3)"
---

# Brain Games App: Game Feel Rules

**Version 1, 16 December 2026.** Save this file as `docs/GAME-FEEL.md` and add it to Cursor rules so it applies to every game in Parts 1, 2 and 3. Product rule from the owner: **no game may feel monotonous. Every game must be interactive, feel good, and be understood without instructions.** These rules sit next to Part 1 section 2 (tough but never dejecting) and carry the same weight.

## 1. Never monotonous

1. **Twists.** Every game defines at least 3 twists in `games/<id>/twists.ts` (examples: new obstacle, rule flip, bonus wave, moving board, weather, power-up). A twist starts every 20–30 seconds of play. Twists change the look or add a short event; they must not secretly raise difficulty (the engine still moves only one lever at a time). A twist the player hasn't seen is introduced alone with a 2-second visual hint.
2. **Round arc.** Each session: calm start → rising pace → one surprise moment (non-scored delight: a whale, fireworks, a cameo) → boss round → victory lap. Fits the Part 1 sawtooth.
3. **Today's twist.** One twist per game per day is chosen from the date seed and shown as a badge on the game card ("Today: storm round").
4. **Layout variety.** Seeded generation must never repeat the same layout within a player's last 10 sessions of that game.
5. **Daily run mix.** Never two games of the same pace (fast/calm/thinking) back to back.
6. **Monotony check (analytics).** Event `round_variety` logs twists seen per session. Alert if a game's median session shows fewer than 2 twists, or if its 7-day replay rate is in the bottom 10%.

## 2. Feels good

1. **Feedback in under 100 ms** for every input: visual pop + sound. Use a shared `systems/juice.ts` (particles, screen-shake ≤ 4 px, scale bounce, colour flash) so every game feels part of one app.
2. **Misses are soft.** A wobble, a muted tone, and the Part 1 one-second explanation. No harsh buzzer, no red flash.
3. **Combos.** A combo meter; each correct in a row raises music pitch one semitone (max +6); 5 in a row triggers a 1-second celebration. Combos never affect the difficulty staircase.
4. **Haptics.** `navigator.vibrate` on web, Capacitor Haptics on mobile: light on success, double on combo, none on a miss. Respect the system setting and an in-app toggle.
5. **Collect and grow.** Every game feeds a visible collection (jar, town, sky, garden, museum, mural). Show it growing for 2 seconds at the end of each session.
6. **Host character.** One friendly original mascot gives short praise lines ("Close!", "Nice save!", "New best!") from `content/copy.ts`. Max one line per 15 seconds.
7. **Music.** Each game has a calm loop and a "rising" layer that fades in with pace. Every flavour (Part 3 section 12) supplies its own versions.
8. **Respect comfort settings.** Reduced motion turns off shake and particles but keeps colour and sound feedback; quiet mode keeps haptics.

## 3. Intuitive with no manual

1. **10-second onboarding.** First time in a game: a ghost hand shows the first move; the first 3 trials are near-impossible to fail. No text tutorial screens.
2. **One main gesture per game** (tap, swipe or drag). A second gesture may be added only as a twist after session 3.
3. **Touch targets ≥ 48 px**, goal shown as a picture or animation, text on screen ≤ 8 words at a time.
4. **Next step always clear:** after every round, one big primary button (Play again / Next game / Done for today).
5. **Test rule:** 5 first-time players must start playing correctly within 15 seconds without help. If not, simplify before shipping.

## 4. Reworked games (repetitive by nature)

These keep their skill and levers but gain the story and twists below. Apply when building each game.

| # | Game | Rework |
| --- | --- | --- |
| 12 | Rearview | Road trip; scenery changes every 30 s (city, desert, coast); signs become animals, then radio songs; bonus landmark moments |
| 5 | Lighthouse Watch / Night Watch | Weather changes, unscored surprises (whale, fireworks), rare golden ships for a big bonus |
| 25 | Colour Clash | Correct answers paint a mural; twists flip to reading the word, or words bounce and spin |
| 56 | Mood Dial | Words as balloons; correct pops fill a sky. Merge with Colour Clash as a mode if testing shows overlap |
| 26 | Arrow Storm | Guide a flock of birds home; wind gusts, night rounds, boss flock |
| 8 | Quick Draw | Rotating settings (western duel, race start, goalkeeper); signal type changes each wave |
| 53 | Stop Signal | Runner game; stops are crossings, gates, sleeping animals; scenery changes every lap |
| 31 | Turn Table | Each correct answer adds a sculpture to your museum |
| 60 | Steady Under Pressure | Game-show stage with changing rounds (lightning, buzzer, team round with a bot) |
| 72 | Deal Detective | Shopping trip across shops, each with a twist (bulk, coupons, flash sale); basket fills |
| 75 | Price Check | You run the shop; customers ask "was this cheaper yesterday?"; shelf layout changes |
| 44 | Number Rain | Weather waves and power-ups (slow-time, double points) |
| 6, 68 | Crowd Finder, Intention Archer (and Spot the One) | Moving crowds, peeking hide-and-seek characters, timed bonus targets |
| 40 | Sentence Fix | Newspaper editor racing a print deadline; headlines get funnier |

## 5. Done-when for every game (add to Part 2 section 6 checks)

- At least 3 twists, a surprise moment and a collection that grows.
- Feedback under 100 ms on a mid-range phone (measure with a Playwright trace).
- 5 first-time testers start correctly within 15 s, and at least 4 of 5 say "fun" over "repetitive" in a one-question survey after session 2.
