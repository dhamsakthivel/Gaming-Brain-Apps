import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { StarRound } from "@/games/star-map/generate";

function isRound(value: unknown): value is StarRound {
  return Boolean(value && typeof value === "object" && "order" in value);
}

export function expectedOrder(round: StarRound): number[] {
  return round.reverse ? [...round.order].reverse() : round.order;
}

export function scoreStar(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const taps = response && typeof response === "object" && "order" in response && Array.isArray(response.order) ? response.order : [];
  const want = expectedOrder(round);
  const correct = want.length === taps.length && want.every((id, index) => id === taps[index]);
  return { correct, metricValue: correct ? want.length : 0, explanation: correct ? undefined : copy.star.miss };
}

export function summarizeStar(played: PlayedRound[], _endLevel: number): { metric: number | null } {
  const best = played.filter((trial) => trial.correct).reduce((max, trial) => Math.max(max, trial.metricValue), 0);
  return { metric: played.length === 0 ? null : best };
}
