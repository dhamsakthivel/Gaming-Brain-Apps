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
  tap: { wave: "sine" as const, freq: 620, dur: 0.04, gain: 0.04 },
  ok: { wave: "triangle" as const, notes: [523, 659, 784], dur: 0.09, gain: 0.05 },
  close: { wave: "sine" as const, freq: 311, dur: 0.12, gain: 0.04 },
  best: { wave: "triangle" as const, notes: [523, 659, 784, 1046], dur: 0.1, gain: 0.06 },
  tick: { wave: "square" as const, freq: 180, dur: 0.03, gain: 0.02 },
};

export type SoundId = keyof typeof sounds;
