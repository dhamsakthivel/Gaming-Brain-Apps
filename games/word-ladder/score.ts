import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { LadderRound } from "@/games/word-ladder/generate";
import { cleanWords, neighbors } from "@/games/word-ladder/words";

function isRound(value: unknown): value is LadderRound {
  return Boolean(value && typeof value === "object" && "start" in value && "target" in value);
}

export function legalStep(from: string, to: string): boolean {
  const list = cleanWords();
  return list.includes(to) && neighbors(from, list).includes(to);
}

export function scoreLadder(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const path = response && typeof response === "object" && "path" in response && Array.isArray(response.path) ? response.path.filter((word): word is string => typeof word === "string") : [];
  let ok = path[0] === round.start && path[path.length - 1] === round.target && path.length > 1;
  for (let i = 1; i < path.length && ok; i += 1) {
    const prev = path[i - 1];
    const next = path[i];
    if (!prev || !next || !legalStep(prev, next)) ok = false;
  }
  const extra = Math.max(0, path.length - 1 - round.shortest);
  return { correct: ok, metricValue: ok ? extra : round.shortest + 4, explanation: ok ? undefined : copy.ladder.miss };
}

export function summarizeLadder(played: PlayedRound[], _endLevel: number): { metric: number | null } {
  const solved = played.filter((trial) => trial.correct);
  if (solved.length === 0) return { metric: null };
  return { metric: solved.reduce((sum, trial) => sum + trial.metricValue, 0) / solved.length };
}
