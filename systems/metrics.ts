import type { GameId } from "@/games/types";
import { isCatalogId, type LaunchId } from "@/games/ids";
import { planLevels } from "@/games/day-planner/levels";
import { fireflyLevels } from "@/games/firefly-catch/levels";
import { foldLevels } from "@/games/fold-up/levels";
import { mathsLevels } from "@/games/market-maths/levels";
import { mazeLevels } from "@/games/maze-companion/levels";
import { marketLevels } from "@/games/night-market/levels";
import { drawLevels } from "@/games/quick-draw/levels";
import { radarLevels } from "@/games/radar-rush/levels";
import { rearLevels } from "@/games/rearview/levels";
import { ruleLevels } from "@/games/rule-detective/levels";
import { starLevels } from "@/games/star-map/levels";
import { switchLevels } from "@/games/switchback/levels";
import { vaultLevels } from "@/games/vault/levels";
import { waterLevels } from "@/games/waterworks/levels";
import { ladderLevels } from "@/games/word-ladder/levels";
import { clamp } from "@/lib/number";

const LOWER_IS_BETTER = new Set<GameId>([
  "radar-rush",
  "switchback",
  "maze-companion",
  "waterworks",
  "word-ladder",
  "day-planner",
  "rule-detective",
]);

export function betterMetric(game: GameId, value: number, best: number | null): boolean {
  if (best == null || Number.isNaN(value)) return true;
  if (LOWER_IS_BETTER.has(game)) return value < best;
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
  if (isCatalogId(game)) return clamp(Math.round(metric), 1, 100);
  if (game === "radar-rush") return reflexStat(metric);
  if (game === "night-market" || game === "star-map" || game === "rearview") return memoryStat(metric);
  if (game === "switchback") return focusStat(metric);
  if (game === "fold-up") return spaceStat(metric);
  if (game === "vault") return vaultStat(metric);
  if (LOWER_IS_BETTER.has(game)) return clamp(Math.round(70 - metric * 8), 1, 100);
  return clamp(Math.round(20 + metric * 8), 1, 100);
}

export function levelCount(game: GameId): number {
  if (isCatalogId(game)) return 8;
  const table: Record<LaunchId, number> = {
    "radar-rush": radarLevels.length,
    "night-market": marketLevels.length,
    switchback: switchLevels.length,
    "fold-up": foldLevels.length,
    vault: vaultLevels.length,
    "firefly-catch": fireflyLevels.length,
    "star-map": starLevels.length,
    "maze-companion": mazeLevels.length,
    waterworks: waterLevels.length,
    "word-ladder": ladderLevels.length,
    "market-maths": mathsLevels.length,
    "day-planner": planLevels.length,
    "quick-draw": drawLevels.length,
    rearview: rearLevels.length,
    "rule-detective": ruleLevels.length,
  };
  return table[game];
}

const LAUNCH_START: Record<LaunchId, number> = {
  "radar-rush": 8,
  "night-market": 2,
  switchback: 4,
  "fold-up": 2,
  vault: 1,
  "firefly-catch": 0,
  "star-map": 0,
  "maze-companion": 0,
  waterworks: 0,
  "word-ladder": 0,
  "market-maths": 0,
  "day-planner": 0,
  "quick-draw": 0,
  rearview: 0,
  "rule-detective": 0,
};

export function startLevel(game: GameId): number {
  if (isCatalogId(game)) return 0;
  return LAUNCH_START[game];
}
