export type GameId =
  | "radar-rush"
  | "night-market"
  | "switchback"
  | "fold-up"
  | "vault"
  | "firefly-catch"
  | "star-map"
  | "maze-companion"
  | "waterworks"
  | "word-ladder"
  | "market-maths"
  | "day-planner"
  | "quick-draw"
  | "rearview"
  | "rule-detective";

export type StatId = "reflex" | "memory" | "focus" | "space" | "logic" | "words" | "numbers";

export const STAT_ORDER: readonly StatId[] = ["reflex", "memory", "focus", "space", "logic", "words", "numbers"];

export const GAME_ORDER: readonly GameId[] = [
  "radar-rush",
  "firefly-catch",
  "quick-draw",
  "night-market",
  "star-map",
  "rearview",
  "vault",
  "switchback",
  "fold-up",
  "maze-companion",
  "waterworks",
  "day-planner",
  "rule-detective",
  "word-ladder",
  "market-maths",
];

export const STAT_FOR_GAME: Record<GameId, StatId> = {
  "radar-rush": "reflex",
  "firefly-catch": "reflex",
  "quick-draw": "reflex",
  "night-market": "memory",
  "star-map": "memory",
  rearview: "memory",
  vault: "memory",
  switchback: "focus",
  "fold-up": "space",
  "maze-companion": "logic",
  waterworks: "logic",
  "day-planner": "logic",
  "rule-detective": "logic",
  "word-ladder": "words",
  "market-maths": "numbers",
};

/** Fast reflex games. The daily order never places two of these in a row. */
export const SPEED_GAMES: readonly GameId[] = ["radar-rush", "firefly-catch", "quick-draw"];

export const REFLEX_GAMES: readonly GameId[] = ["radar-rush", "firefly-catch", "quick-draw"];
export const MEMORY_GAMES: readonly GameId[] = ["night-market", "star-map", "rearview", "vault"];
