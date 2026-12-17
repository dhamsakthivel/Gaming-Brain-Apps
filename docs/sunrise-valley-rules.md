---
description: Sunrise Valley project rules (always apply)
alwaysApply: true
---
# Sunrise Valley: rules for the AI coding assistant

You are helping build Sunrise Valley, a Flutter + Flame family game app. The full spec is in docs/sunrise-valley-build-spec-v1.1.md. Read the relevant section before writing code for a feature.

## Current goal
Build the Kite Festival vertical slice only: a walkable Valley hub plus the Kite Festival game (spec Section 6, G4, and Section 6.0 game feel rules). Do not build other games, login, backend, AI or consent flows yet unless asked.

## Stack (do not swap without asking)
- Flutter stable (3.50 or newer), Dart 3.12+, Android first.
- Flame for every game scene (one FlameGame per scene, hosted in a GameWidget).
- flutter_riverpod for app state. No other state libraries.
- record for microphone amplitude, permission_handler for permissions.
- flame_audio for sound. Flutter HapticFeedback for haptics.
- Placeholder art is drawn in code (shapes, gradients, paths). Do not add image assets unless asked.
- Ask before adding any package not listed here, and never add analytics, ads or crash SDKs.

## Code style
- Folder layout: lib/app (shell, routes, theme), lib/hub (Valley hub game), lib/games/kite (Kite Festival), lib/input (breath input), lib/shared (widgets, components, save data, tuning).
- All gameplay numbers (speeds, thresholds, timings) live in lib/shared/tuning.dart as named constants, never inline.
- Keep files under about 300 lines; split components.
- Write a unit test for every pure-logic class (breath detector, pace coach, scoring).
- After each change, make sure `flutter analyze` is clean and `flutter test` passes.

## Product rules (from the spec, must follow)
- Never show clinical words in the UI: therapy, CBT, exercise, disorder, anxiety, breathing exercise. Use in-world words: "kite breath", "sky gates", "breeze".
- No fail states, red X marks, buzzers or punishing streaks. Mistakes get a gentle wobble and a companion shrug.
- A Help button (top right) is visible on every screen and in every game, and opens the Help screen with Tele MANAS 14416 and iCall 9152987821 as one-tap calls.
- Everything works offline. Microphone audio is processed on the device and never stored or sent anywhere; store only per-session numbers (breath rate, gates passed).
- Must run at 30 fps or more on a 3 GB RAM Android 9 phone. Avoid per-frame allocations, keep particle counts modest, and respect the lowGraphics flag.
- Big tap targets (at least 48 dp), readable text, colour-blind-safe colours.
