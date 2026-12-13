import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { RuleRound } from "@/games/rule-detective/generate";

function isRound(value: unknown): value is RuleRound {
  return Boolean(value && typeof value === "object" && "ruleId" in value);
}

export function scoreRule(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const guess = response && typeof response === "object" && "ruleId" in response && typeof response.ruleId === "string" ? response.ruleId : "";
  const correct = guess === round.ruleId;
  return {
    correct,
    metricValue: correct ? round.cards.length : round.cards.length + 4,
    explanation: correct ? undefined : copy.detective.miss,
  };
}

export function summarizeRule(played: PlayedRound[], _endLevel: number): { metric: number | null } {
  const solved = played.filter((trial) => trial.correct);
  if (solved.length === 0) return { metric: played.length === 0 ? null : null };
  const mean = solved.reduce((sum, trial) => sum + trial.metricValue, 0) / solved.length;
  return { metric: mean };
}
