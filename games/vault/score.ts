import { copy } from "@/content/copy";
import type { GameExtras } from "@/engine/session";
import type { PlayedRound, TrialScore } from "@/games/types";
import { reelPairs, type VaultRound } from "@/games/vault/generate";

export interface VaultResponse {
  encoded?: boolean;
  choiceId?: string;
}

function isRound(value: unknown): value is VaultRound {
  if (!value || typeof value !== "object") return false;
  return "kind" in value && "prompt" in value;
}

export function scoreVault(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  if (round.kind === "reel") {
    return { correct: true, metricValue: round.items.length };
  }
  const choice = response && typeof response === "object" && "choiceId" in response ? response.choiceId : null;
  const correct = choice === round.answerId;
  const answerName = round.options.find((option) => option.id === round.answerId)?.name ?? "";
  return {
    correct,
    metricValue: correct && round.sevenDay ? 1 : 0,
    explanation: correct ? undefined : copy.vault.miss(answerName),
  };
}

export function summarizeVault(played: PlayedRound[]): { metric: number | null } & GameExtras {
  const vaultIntro = played.flatMap((trial) => (isRound(trial.round) ? reelPairs(trial.round) : []));
  const vaultGrades: NonNullable<GameExtras["vaultGrades"]> = [];
  for (const trial of played) {
    if (!isRound(trial.round) || trial.round.kind === "reel" || !trial.round.cardId || !trial.round.items[0]) continue;
    vaultGrades.push({
      cardId: trial.round.cardId,
      itemKey: trial.round.items[0].id,
      correct: trial.correct,
      sevenDay: trial.correct && trial.round.sevenDay,
    });
  }
  return {
    metric: vaultGrades.filter((grade) => grade.sevenDay).length,
    vaultIntro,
    vaultGrades,
  };
}
