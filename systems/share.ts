import type { GameId } from "@/games/ids";
import type { Tier } from "@/engine/difficulty";

export type CardKind = "daily" | "best" | "week";
export type CardSize = "wide" | "story";

export function cardPath(kind: CardKind, params: Record<string, string>, size: CardSize = "wide"): string {
  const query = new URLSearchParams({ ...params, size });
  return `/api/og/${kind}?${query.toString()}`;
}

export function challengePath(seed: number, game?: GameId, challenger?: { metric: number; betterIs: "lower" | "higher" }): string {
  const query = new URLSearchParams();
  if (game) query.set("game", game);
  if (challenger) {
    query.set("m", String(challenger.metric));
    query.set("b", challenger.betterIs);
  }
  const suffix = query.size > 0 ? `?${query.toString()}` : "";
  return `/c/${seed}${suffix}`;
}

export function dailyTileParam(tiers: readonly Tier[]): string {
  return tiers.join(",");
}
