import { copy } from "@/content/copy";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { DrawRound } from "@/games/quick-draw/generate";

function isRound(value: unknown): value is DrawRound {
  return Boolean(value && typeof value === "object" && "go" in value && "windowMs" in value);
}

export function scoreDraw(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const tapped = Boolean(response && typeof response === "object" && "tapped" in response && response.tapped);
  const ms = response && typeof response === "object" && "responseMs" in response && typeof response.responseMs === "number" ? response.responseMs : round.windowMs + 1;
  const correct = round.go ? tapped && ms <= round.windowMs : !tapped;
  const held = !round.go && correct ? 1 : 0;
  return { correct, metricValue: held, explanation: correct ? undefined : copy.draw.miss(round.go ? copy.draw.green : copy.draw.red) };
}

export function summarizeDraw(played: PlayedRound[], _endLevel: number): { metric: number | null } {
  const reds = played.filter((trial) => {
    const round = trial.round;
    return Boolean(round && typeof round === "object" && "go" in round && round.go === false);
  });
  if (reds.length === 0) return { metric: played.length === 0 ? null : 0 };
  const held = reds.filter((trial) => trial.correct).length;
  return { metric: held / reds.length };
}
