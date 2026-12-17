import { copy } from "@/content/copy";
import { mean } from "@/lib/number";
import type { GameExtras } from "@/engine/session";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { SwitchRound, TrackDir } from "@/games/switchback/generate";

export interface SwitchResponse {
  direction: TrackDir;
  responseMs: number;
}

function isRound(value: unknown): value is SwitchRound {
  if (!value || typeof value !== "object") return false;
  return "correctDir" in value && "rule" in value;
}

export function scoreSwitch(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const direction =
    response && typeof response === "object" && "direction" in response ? response.direction : null;
  const responseMs =
    response && typeof response === "object" && "responseMs" in response && typeof response.responseMs === "number"
      ? response.responseMs
      : round.travelMs;
  const correct = direction === round.correctDir;
  if (correct) return { correct: true, metricValue: responseMs };
  const rule =
    round.rule === "color"
      ? copy.switch.colors[round.color]
      : copy.switch.shapes[round.shape];
  const dir = round.correctDir === "left" ? "left" : "right";
  return { correct: false, metricValue: responseMs, explanation: copy.switch.miss(rule, dir) };
}

export function switchCostFrom(played: readonly { round: unknown; correct: boolean; responseMs: number }[]): number | null {
  const switches: number[] = [];
  const base: number[] = [];
  for (const trial of played) {
    if (!trial.correct || !isRound(trial.round)) continue;
    if (trial.round.switched) switches.push(trial.responseMs);
    else base.push(trial.responseMs);
  }
  const switchMean = mean(switches);
  const baseMean = mean(base);
  if (switchMean == null || baseMean == null) return null;
  return Math.round(switchMean - baseMean);
}

export function summarizeSwitch(played: PlayedRound[], _endLevel: number): { metric: number | null } & GameExtras {
  return { metric: switchCostFrom(played) };
}
