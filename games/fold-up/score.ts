import { copy } from "@/content/copy";
import type { GameExtras } from "@/engine/session";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { FoldRound } from "@/games/fold-up/generate";

export interface FoldResponse {
  choice: number;
  timedOut?: boolean;
}

function isRound(value: unknown): value is FoldRound {
  if (!value || typeof value !== "object") return false;
  return "answer" in value && "choices" in value && "seed" in value;
}

export function scoreFold(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0, explanation: copy.fold.miss };
  const choice = response && typeof response === "object" && "choice" in response ? response.choice : -1;
  const timedOut = Boolean(response && typeof response === "object" && "timedOut" in response && response.timedOut);
  const correct = choice === round.answer;
  if (correct) return { correct: true, metricValue: round.cells.filter((cell) => cell.pattern).length };
  return {
    correct: false,
    metricValue: 0,
    explanation: timedOut ? copy.fold.timeout : copy.fold.miss,
  };
}

export function summarizeFold(played: PlayedRound[], endLevel: number): { metric: number | null } & GameExtras {
  const missed = played.find((trial) => !trial.correct && isRound(trial.round));
  const rememberedHit = played.find(
    (trial) => trial.correct && isRound(trial.round) && trial.round.remembered,
  );
  return {
    metric: endLevel,
    foldMissedSeed: missed && isRound(missed.round) ? missed.round.seed : null,
    rememberedCleared: Boolean(rememberedHit),
  };
}
