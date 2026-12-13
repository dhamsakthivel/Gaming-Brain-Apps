import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { MathsRound } from "@/games/market-maths/generate";

function isRound(value: unknown): value is MathsRound {
  return Boolean(value && typeof value === "object" && "total" in value && "change" in value);
}

export function scoreMaths(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const total = response && typeof response === "object" && "total" in response && typeof response.total === "number" ? response.total : NaN;
  const change = response && typeof response === "object" && "change" in response && typeof response.change === "number" ? response.change : NaN;
  const correct = Math.abs(total - round.total) < 0.001 && Math.abs(change - round.change) < 0.001;
  return { correct, metricValue: correct ? 1 : 0, explanation: correct ? undefined : copy.maths.miss(round.symbol, round.total, round.change) };
}

export function summarizeMaths(played: PlayedRound[], _endLevel: number): { metric: number | null } {
  if (played.length === 0) return { metric: null };
  const hits = played.filter((trial) => trial.correct).length;
  const minutes = Math.max(0.5, played.reduce((sum, trial) => sum + trial.responseMs, 0) / 60000);
  return { metric: hits / minutes };
}
