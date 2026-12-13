import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import { fits, type PlanRound } from "@/games/day-planner/generate";

function isRound(value: unknown): value is PlanRound {
  return Boolean(value && typeof value === "object" && "errands" in value);
}

export function scorePlan(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const ids = response && typeof response === "object" && "order" in response && Array.isArray(response.order) ? response.order : [];
  const ordered = ids.map((id) => round.errands.find((errand) => errand.id === id)).filter((errand): errand is PlanRound["errands"][number] => Boolean(errand));
  const correct = ordered.length === round.errands.length && fits(ordered);
  const waste = correct ? 0 : round.errands.length;
  return { correct, metricValue: waste, explanation: correct ? undefined : copy.planner.miss };
}

export function summarizePlan(played: PlayedRound[], _endLevel: number): { metric: number | null } {
  if (played.length === 0) return { metric: null };
  const solved = played.filter((trial) => trial.correct).length;
  return { metric: played.length - solved };
}
