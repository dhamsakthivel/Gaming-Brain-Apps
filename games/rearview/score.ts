import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { RearRound } from "@/games/rearview/generate";

function isRound(value: unknown): value is RearRound {
  return Boolean(value && typeof value === "object" && "match" in value && "n" in value);
}

export function scoreRear(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const said = Boolean(response && typeof response === "object" && "match" in response && response.match);
  const correct = said === round.match;
  return { correct, metricValue: correct ? round.n : 0, explanation: correct ? undefined : copy.rear.miss(round.match) };
}

export function summarizeRear(played: PlayedRound[], _endLevel: number): { metric: number | null } {
  const best = played.filter((trial) => trial.correct).reduce((max, trial) => Math.max(max, trial.metricValue), 0);
  return { metric: played.length === 0 ? null : best };
}
