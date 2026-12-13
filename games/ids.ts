export type GameId = "radar-rush" | "night-market" | "switchback" | "fold-up" | "vault";
export type StatId = "reflex" | "memory" | "focus" | "space";

export const GAME_ORDER: readonly GameId[] = [
  "radar-rush",
  "night-market",
  "switchback",
  "fold-up",
  "vault",
];

export const STAT_FOR_GAME: Record<GameId, StatId> = {
  "radar-rush": "reflex",
  "night-market": "memory",
  switchback: "focus",
  "fold-up": "space",
  vault: "memory",
};
