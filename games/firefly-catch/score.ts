import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { FireflyRound } from "@/games/firefly-catch/generate";

export interface FireflyResponse {
  tapped: string[];
}

function isRound(value: unknown): value is FireflyRound {
  return Boolean(value && typeof value === "object" && "flies" in value);
}

export function scoreFirefly(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const tapped = response && typeof response === "object" && "tapped" in response && Array.isArray(response.tapped) ? response.tapped : [];
  const gold = round.flies.filter((fly) => fly.gold);
  const caught = gold.every((fly) => tapped.includes(fly.id));
  const decoy = round.flies.some((fly) => !fly.gold && tapped.includes(fly.id));
  const correct = caught && !decoy;
  const jar = gold.filter((fly) => tapped.includes(fly.id)).length;
  return {
    correct,
    metricValue: jar,
    explanation: correct ? undefined : copy.firefly.miss,
  };
}

export function summarizeFirefly(played: PlayedRound[], endLevel: number): { metric: number | null } {
  const jars = played.filter((trial) => trial.correct).reduce((sum, trial) => sum + trial.metricValue, 0);
  return { metric: played.length === 0 ? null : jars + endLevel };
}
