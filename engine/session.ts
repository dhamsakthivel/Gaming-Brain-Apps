import type { Mode, PhaseName, PlanCounts, RunState, Tier } from "@/engine/difficulty";
import { applyAnswer, coreRate, presentation, startRun, tierFor, MODE_CONFIG } from "@/engine/difficulty";
import type { GameId } from "@/games/ids";

export interface TrialRecord {
  level: number;
  phase: PhaseName;
  correct: boolean;
  metricValue: number;
  responseMs: number;
  shownMs?: number;
  afterSwitch?: boolean;
}

export interface SessionSummary {
  gameId: GameId;
  mode: Mode;
  seed: number;
  kind: "placement" | "daily" | "free" | "challenge";
  startLevel: number;
  endLevel: number;
  correctRun: number;
  successRate: number;
  trials: TrialRecord[];
  metric: number | null;
  tier: Tier;
  durationMs: number;
  endedOnSuccess: boolean;
  extras: GameExtras;
}

export interface GameExtras {
  regular?: { name: string; items: string[] };
  regularServed?: boolean;
  foldMissedSeed?: number | null;
  rememberedCleared?: boolean;
  vaultIntro?: { itemKey: string; pairKey: string | null }[];
  vaultGrades?: { cardId: string; itemKey: string; correct: boolean; sevenDay: boolean }[];
  companionLevel?: number;
}

export interface PlayedTrial {
  round: unknown;
  response: unknown;
  correct: boolean;
  level: number;
  phase: PhaseName;
  responseMs: number;
  metricValue: number;
  shownMs?: number;
  afterSwitch?: boolean;
}

export function bootstrapRun(
  startLevel: number,
  mode: Mode,
  bounds: { min: number; max: number },
  counts: PlanCounts,
  correctRun: number,
): RunState {
  return startRun(startLevel, mode, bounds.min, bounds.max, counts, correctRun);
}

export function view(state: RunState): { phase: PhaseName; level: number } | null {
  return presentation(state);
}

export function pushTrial(state: RunState, correct: boolean, nowMs: number): RunState {
  return applyAnswer(state, correct, nowMs);
}

export function finishSummary(input: {
  state: RunState;
  gameId: GameId;
  mode: Mode;
  seed: number;
  kind: SessionSummary["kind"];
  startLevel: number;
  trials: TrialRecord[];
  metric: number | null;
  durationMs: number;
  extras: GameExtras;
}): SessionSummary {
  const rate = coreRate(input.state);
  return {
    gameId: input.gameId,
    mode: input.mode,
    seed: input.seed,
    kind: input.kind,
    startLevel: input.startLevel,
    endLevel: input.state.staircase.level,
    correctRun: input.state.staircase.correctRun,
    successRate: rate,
    trials: input.trials,
    metric: input.metric,
    tier: tierFor(rate, input.state.coreCount, MODE_CONFIG[input.mode].target),
    durationMs: input.durationMs,
    endedOnSuccess: input.state.lastCorrect === true,
    extras: input.extras,
  };
}
