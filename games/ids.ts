export type LaunchId =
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

export type CatalogId =
  | "steady-beam"
  | "spot-the-one"
  | "night-watch"
  | "two-lanes"
  | "long-climb"
  | "reframe"
  | "bright-side"
  | "stop-signal"
  | "hold-the-line"
  | "calm-pilot"
  | "mood-dial"
  | "thought-clouds"
  | "remote-control"
  | "shadow-shapes"
  | "steady-pressure"
  | "edge-walk"
  | "lantern-path"
  | "first-word"
  | "brave-steps"
  | "vision-builder"
  | "goal-path"
  | "affirmation-echo"
  | "intention-archer"
  | "gratitude-catch"
  | "dream-ladder"
  | "coin-jars"
  | "deal-detective"
  | "budget-builder"
  | "compound-climb"
  | "price-check"
  | "need-or-want";

export type GameId = LaunchId | CatalogId;

export type StatId = "reflex" | "memory" | "focus" | "space" | "logic" | "words" | "numbers" | "mind" | "courage" | "vision" | "money";

export type Pace = "fast" | "calm" | "thinking";

export const STAT_ORDER: readonly StatId[] = [
  "reflex",
  "memory",
  "focus",
  "space",
  "logic",
  "words",
  "numbers",
  "mind",
  "courage",
  "vision",
  "money",
];

export const LAUNCH_ORDER: readonly LaunchId[] = [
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

export const CATALOG_IDS: readonly CatalogId[] = [
  "steady-beam",
  "spot-the-one",
  "night-watch",
  "two-lanes",
  "long-climb",
  "reframe",
  "bright-side",
  "stop-signal",
  "hold-the-line",
  "calm-pilot",
  "mood-dial",
  "thought-clouds",
  "remote-control",
  "shadow-shapes",
  "steady-pressure",
  "edge-walk",
  "lantern-path",
  "first-word",
  "brave-steps",
  "vision-builder",
  "goal-path",
  "affirmation-echo",
  "intention-archer",
  "gratitude-catch",
  "dream-ladder",
  "coin-jars",
  "deal-detective",
  "budget-builder",
  "compound-climb",
  "price-check",
  "need-or-want",
];

export const GAME_ORDER: readonly GameId[] = [...LAUNCH_ORDER, ...CATALOG_IDS];

const CATALOG_SET = new Set<string>(CATALOG_IDS);

export function isCatalogId(id: GameId): id is CatalogId {
  return CATALOG_SET.has(id);
}

export const CATALOG_STAT: Record<CatalogId, StatId> = {
  "steady-beam": "focus",
  "spot-the-one": "focus",
  "night-watch": "focus",
  "two-lanes": "focus",
  "long-climb": "focus",
  reframe: "focus",
  "bright-side": "focus",
  "stop-signal": "mind",
  "hold-the-line": "mind",
  "calm-pilot": "mind",
  "mood-dial": "mind",
  "thought-clouds": "mind",
  "remote-control": "mind",
  "shadow-shapes": "courage",
  "steady-pressure": "courage",
  "edge-walk": "courage",
  "lantern-path": "courage",
  "first-word": "courage",
  "brave-steps": "courage",
  "vision-builder": "vision",
  "goal-path": "vision",
  "affirmation-echo": "vision",
  "intention-archer": "vision",
  "gratitude-catch": "vision",
  "dream-ladder": "vision",
  "coin-jars": "money",
  "deal-detective": "money",
  "budget-builder": "money",
  "compound-climb": "money",
  "price-check": "money",
  "need-or-want": "money",
};

export const CATALOG_PACE: Record<CatalogId, Pace> = {
  "steady-beam": "calm",
  "spot-the-one": "fast",
  "night-watch": "calm",
  "two-lanes": "fast",
  "long-climb": "thinking",
  reframe: "thinking",
  "bright-side": "fast",
  "stop-signal": "fast",
  "hold-the-line": "calm",
  "calm-pilot": "calm",
  "mood-dial": "thinking",
  "thought-clouds": "fast",
  "remote-control": "thinking",
  "shadow-shapes": "thinking",
  "steady-pressure": "fast",
  "edge-walk": "calm",
  "lantern-path": "thinking",
  "first-word": "calm",
  "brave-steps": "thinking",
  "vision-builder": "thinking",
  "goal-path": "thinking",
  "affirmation-echo": "thinking",
  "intention-archer": "fast",
  "gratitude-catch": "fast",
  "dream-ladder": "thinking",
  "coin-jars": "fast",
  "deal-detective": "thinking",
  "budget-builder": "thinking",
  "compound-climb": "thinking",
  "price-check": "thinking",
  "need-or-want": "fast",
};

export const LAUNCH_STAT: Record<LaunchId, StatId> = {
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

export const LAUNCH_PACE: Record<LaunchId, Pace> = {
  "radar-rush": "fast",
  "firefly-catch": "fast",
  "quick-draw": "fast",
  "night-market": "calm",
  "star-map": "thinking",
  rearview: "thinking",
  vault: "calm",
  switchback: "fast",
  "fold-up": "thinking",
  "maze-companion": "thinking",
  waterworks: "thinking",
  "day-planner": "thinking",
  "rule-detective": "thinking",
  "word-ladder": "thinking",
  "market-maths": "thinking",
};

export const STAT_FOR_GAME: Record<GameId, StatId> = { ...LAUNCH_STAT, ...CATALOG_STAT };

export const PACE_FOR_GAME: Record<GameId, Pace> = { ...LAUNCH_PACE, ...CATALOG_PACE };

export const MINDSET_STATS: readonly StatId[] = ["mind", "courage", "vision", "money"];

export const MINDSET_GAMES: readonly GameId[] = CATALOG_IDS.filter((id) => MINDSET_STATS.includes(CATALOG_STAT[id]));

/** Fast reflex games. The daily order never places two of these in a row. */
export const SPEED_GAMES: readonly GameId[] = ["radar-rush", "firefly-catch", "quick-draw"];

export const REFLEX_GAMES: readonly GameId[] = ["radar-rush", "firefly-catch", "quick-draw"];
export const MEMORY_GAMES: readonly GameId[] = ["night-market", "star-map", "rearview", "vault"];
