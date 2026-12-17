/** Sound and sprite ids. Games reference these names, never raw frequencies or files. */

export const sprites = {
  ship: ["kite", "spear", "lantern", "crescent", "chevron", "diamond", "bolt", "petal"] as const,
  signal: "lantern-star",
  decoy: ["triangle", "square", "diamond", "ring", "bar"] as const,
  menu: [
    "bun",
    "noodle",
    "ink-noodle",
    "skewer",
    "moon",
    "egg",
    "coil",
    "plum",
    "ginger",
    "tart",
  ] as const,
  vault: [
    "brass-key",
    "red-key",
    "crane",
    "map",
    "marble",
    "bead",
    "coil",
    "whistle",
    "bottle",
    "fox",
    "ribbon",
    "compass",
  ] as const,
  pattern: ["bars", "dot", "chevron", "arc", "diamond", "waves"] as const,
} as const;

export type ShipId = (typeof sprites.ship)[number];
export type MenuId = (typeof sprites.menu)[number];
export type VaultObjectId = (typeof sprites.vault)[number];
export type PatternId = (typeof sprites.pattern)[number];

export const sounds = {
  tap: { wave: "sine" as const, freq: 520, dur: 0.04, gain: 0.03 },
  ok: { wave: "sine" as const, notes: [523, 659, 784], dur: 0.11, gain: 0.04 },
  close: { wave: "sine" as const, freq: 196, dur: 0.08, gain: 0.02 },
  best: { wave: "sine" as const, notes: [523, 659, 784, 1046], dur: 0.1, gain: 0.045 },
  combo: { wave: "sine" as const, notes: [392, 494, 587, 784], dur: 0.08, gain: 0.04 },
  tick: { wave: "sine" as const, freq: 240, dur: 0.03, gain: 0.015 },
  pad: { wave: "sine" as const, freq: 98, dur: 2.4, gain: 0.012 },
};

export type SoundId = keyof typeof sounds;
