import type { GameId } from "@/games/types";
import { foldLevels } from "@/games/fold-up/levels";
import { marketLevels } from "@/games/night-market/levels";
import { radarLevels } from "@/games/radar-rush/levels";
import { switchLevels } from "@/games/switchback/levels";
import { vaultLevels } from "@/games/vault/levels";
import { clamp } from "@/lib/number";

export function betterMetric(game: GameId, value: number, best: number | null): boolean {
  if (best == null || Number.isNaN(value)) return true;
  if (game === "radar-rush" || game === "switchback") return value < best;
  return value > best;
}

export function reflexStat(flashMs: number): number {
  const clamped = clamp(flashMs, 17, 500);
  const t = Math.log(500 / clamped) / Math.log(500 / 17);
  return clamp(Math.round(8 + t * 90), 1, 100);
}

export function memoryStat(queue: number): number {
  const t = (clamp(queue, 2, 9) - 2) / 7;
  return clamp(Math.round(28 + t * 70), 1, 100);
}

export function focusStat(costMs: number): number {
  const t = 1 - (clamp(costMs, -40, 520) + 40) / 560;
  return clamp(Math.round(10 + t * 88), 1, 100);
}

export function spaceStat(level: number): number {
  return clamp(Math.round(12 + (clamp(level, 0, 16) / 16) * 84), 1, 100);
}

export function vaultStat(sevenDayKeys: number): number {
  if (sevenDayKeys <= 0) return 8;
  return clamp(Math.round(22 + (Math.min(sevenDayKeys, 12) / 12) * 76), 1, 100);
}

export function statForMetric(game: GameId, metric: number): number {
  if (game === "radar-rush") return reflexStat(metric);
  if (game === "night-market") return memoryStat(metric);
  if (game === "switchback") return focusStat(metric);
  if (game === "fold-up") return spaceStat(metric);
  return vaultStat(metric);
}

export function levelCount(game: GameId): number {
  const table: Record<GameId, number> = {
    "radar-rush": radarLevels.length,
    "night-market": marketLevels.length,
    switchback: switchLevels.length,
    "fold-up": foldLevels.length,
    vault: vaultLevels.length,
  };
  return table[game];
}

export const START_LEVEL: Record<GameId, number> = {
  "radar-rush": 8,
  "night-market": 2,
  switchback: 4,
  "fold-up": 2,
  vault: 1,
};
