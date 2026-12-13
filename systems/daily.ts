import { dailySeed, mixSeed } from "@/engine/rng";
import { utcDateString } from "@/lib/dates";
import type { GameId } from "@/games/ids";
import { GAME_ORDER } from "@/games/ids";

export function worldSeedFor(date = new Date()): { utcDate: string; seed: number } {
  const utcDate = utcDateString(date);
  return { utcDate, seed: dailySeed(utcDate) };
}

export function seededGame(world: number, game: GameId): number {
  return mixSeed(world, game);
}

export function dailyGameSeeds(world: number): Record<GameId, number> {
  return {
    "radar-rush": seededGame(world, "radar-rush"),
    "night-market": seededGame(world, "night-market"),
    switchback: seededGame(world, "switchback"),
    "fold-up": seededGame(world, "fold-up"),
    vault: seededGame(world, "vault"),
  };
}

export { GAME_ORDER };
