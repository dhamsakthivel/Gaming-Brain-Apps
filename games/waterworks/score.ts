import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import { connected, turnsFrom, type WaterRound } from "@/games/waterworks/generate";

function isRound(value: unknown): value is WaterRound {
  return Boolean(value && typeof value === "object" && "solved" in value && "houses" in value);
}

export function scoreWater(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const masks = response && typeof response === "object" && "masks" in response && Array.isArray(response.masks) ? response.masks.filter((mask): mask is number => typeof mask === "number") : [];
  const moves = response && typeof response === "object" && "moves" in response && typeof response.moves === "number" ? response.moves : 99;
  const correct = masks.length === round.solved.length && connected(round.size, masks, round.houses) && moves <= round.limit;
  const extra = Math.max(0, moves - turnsFrom(round.solved, round.start));
  return { correct, metricValue: correct ? extra : extra + 4, explanation: correct ? undefined : copy.water.miss };
}

export function summarizeWater(played: PlayedRound[], _endLevel: number): { metric: number | null } {
  const solved = played.filter((trial) => trial.correct);
  if (solved.length === 0) return { metric: null };
  return { metric: solved.reduce((sum, trial) => sum + trial.metricValue, 0) / solved.length };
}
