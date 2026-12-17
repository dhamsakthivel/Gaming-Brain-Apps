import { clamp } from "@/lib/number";

export type Mode = "steady" | "sharp" | "savage";

/** N-up / 1-down. Target is 0.5 ** (1 / N). */
export const MODE_CONFIG: Record<Mode, { up: number; target: number; label: string }> = {
  steady: { up: 4, target: 0.841, label: "Steady" },
  sharp: { up: 3, target: 0.794, label: "Sharp" },
  savage: { up: 2, target: 0.707, label: "Savage" },
};

export interface Staircase {
  level: number;
  min: number;
  max: number;
  up: number;
  correctRun: number;
  recent: boolean[];
}

export function createStaircase(
  level: number,
  mode: Mode,
  min: number,
  max: number,
  correctRun = 0,
): Staircase {
  return {
    level: clamp(level, min, max),
    min,
    max,
    up: MODE_CONFIG[mode].up,
    correctRun,
    recent: [],
  };
}

/** One step per trial. A step moves a single level, which is a single lever in every game. */
export function stepStaircase(state: Staircase, correct: boolean): Staircase {
  const recent = [...state.recent, correct].slice(-20);
  if (!correct) {
    return {
      ...state,
      level: clamp(state.level - 1, state.min, state.max),
      correctRun: 0,
      recent,
    };
  }
  const correctRun = state.correctRun + 1;
  if (correctRun >= state.up) {
    return {
      ...state,
      level: clamp(state.level + 1, state.min, state.max),
      correctRun: 0,
      recent,
    };
  }
  return { ...state, correctRun, recent };
}

export function rollingSuccess(recent: readonly boolean[]): number | null {
  if (recent.length === 0) return null;
  const window = recent.slice(-20);
  return window.filter(Boolean).length / window.length;
}

export type PhaseName = "warmup" | "core" | "boss" | "cooldown";

export interface PhasePlan {
  phase: PhaseName;
  level: number;
  trials: number;
  /** Boss rounds are capped. Measured when the player answers. */
  maxMs?: number;
  /** The closing phase stays up until a hit, so a session ends on a success. */
  untilSuccess?: boolean;
}

export interface PlanCounts {
  warmup: number;
  core: number;
  boss: number;
  cooldown: number;
}

export function sawtoothPlan(
  current: number,
  min: number,
  max: number,
  counts: PlanCounts,
): PhasePlan[] {
  const specs: PhasePlan[] = [
    { phase: "warmup", level: clamp(current - 2, min, max), trials: counts.warmup },
    { phase: "core", level: clamp(current, min, max), trials: counts.core },
    {
      phase: "boss",
      level: clamp(current + 2, min, max),
      trials: counts.boss,
      maxMs: 20_000,
    },
    {
      phase: "cooldown",
      level: clamp(current - 1, min, max),
      trials: counts.cooldown,
      untilSuccess: true,
    },
  ];
  return specs.filter((phase) => phase.trials > 0);
}

export interface RunState {
  phases: PhasePlan[];
  phaseIndex: number;
  trialsInPhase: number;
  phaseStartedMs: number;
  staircase: Staircase;
  coreCorrect: number;
  coreCount: number;
  lastCorrect: boolean | null;
  finished: boolean;
  total: number;
}

export function startRun(
  startLevel: number,
  mode: Mode,
  min: number,
  max: number,
  counts: PlanCounts,
  correctRun = 0,
): RunState {
  const phases = sawtoothPlan(startLevel, min, max, counts);
  return {
    phases,
    phaseIndex: 0,
    trialsInPhase: 0,
    phaseStartedMs: 0,
    staircase: createStaircase(startLevel, mode, min, max, correctRun),
    coreCorrect: 0,
    coreCount: 0,
    lastCorrect: null,
    finished: phases.length === 0,
    total: 0,
  };
}

export function presentation(state: RunState): { phase: PhaseName; level: number } | null {
  if (state.finished) return null;
  const phase = state.phases[state.phaseIndex];
  if (!phase) return null;
  return { phase: phase.phase, level: phase.level };
}

/**
 * Advance after one answer.
 * Only core trials move the staircase, so a deliberately hard boss miss
 * cannot knock the player down. Warm-up and cool-down are pacing, not measurement.
 * Difficulty never changes inside a phase.
 */
export function applyAnswer(state: RunState, correct: boolean, nowMs: number): RunState {
  if (state.finished) return state;
  const phase = state.phases[state.phaseIndex];
  if (!phase) return { ...state, finished: true, lastCorrect: correct };

  let staircase = state.staircase;
  let coreCorrect = state.coreCorrect;
  let coreCount = state.coreCount;
  if (phase.phase === "core") {
    staircase = stepStaircase(staircase, correct);
    coreCount += 1;
    if (correct) coreCorrect += 1;
  }

  const trialsInPhase = state.trialsInPhase + 1;
  const elapsed = nowMs - state.phaseStartedMs;
  const timedOut = phase.maxMs != null && elapsed >= phase.maxMs && trialsInPhase >= 1;
  const plannedDone = trialsInPhase >= phase.trials;
  let advance = false;
  if (phase.untilSuccess) {
    advance = plannedDone && correct;
  } else {
    advance = plannedDone || timedOut;
  }

  const total = state.total + 1;
  if (!advance) {
    return {
      ...state,
      staircase,
      coreCorrect,
      coreCount,
      trialsInPhase,
      lastCorrect: correct,
      total,
    };
  }

  const nextIndex = state.phaseIndex + 1;
  const finished = nextIndex >= state.phases.length;
  return {
    ...state,
    staircase,
    coreCorrect,
    coreCount,
    phaseIndex: finished ? state.phaseIndex : nextIndex,
    trialsInPhase: finished ? trialsInPhase : 0,
    phaseStartedMs: finished ? state.phaseStartedMs : nowMs,
    lastCorrect: correct,
    total,
    finished,
  };
}

export function coreRate(state: RunState): number {
  if (state.coreCount === 0) return 1;
  return state.coreCorrect / state.coreCount;
}

/** A session "fails" when the measured (core) rate drops under 60%. */
export function sessionFailed(rate: number): boolean {
  return rate < 0.6;
}

export function isShortSession(lastTrials: number, typicalTrials: number): boolean {
  return typicalTrials > 0 && lastTrials < typicalTrials / 2;
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid] ?? null;
  const left = sorted[mid - 1];
  const right = sorted[mid];
  if (left == null || right == null) return null;
  return (left + right) / 2;
}

/** Next session starts one level lower. Never more than one, never mid-round. */
export function quitRiskLevel(
  level: number,
  min: number,
  consecutiveFailures: number,
  lastTrials: number | null,
  typicalTrials: number | null,
): { level: number; eased: boolean } {
  const short =
    lastTrials != null && typicalTrials != null && isShortSession(lastTrials, typicalTrials);
  const eased = consecutiveFailures >= 2 || short;
  return { level: eased ? clamp(level - 1, min, level) : level, eased };
}

export type Tier = "finish" | "strong" | "perfect";

export function tierFor(rate: number, count: number, target: number): Tier {
  if (count > 0 && rate >= 0.999) return "perfect";
  if (count > 0 && rate + 1e-9 >= target - 0.05) return "strong";
  return "finish";
}

/** Logistic player used by the staircase convergence test. */
export function psychometric(level: number, skill: number, slope = 1.4): number {
  return 1 / (1 + Math.exp((level - skill) / slope));
}

/** Skill at which P(correct | startLevel) equals the mode target. */
export function skillForTarget(startLevel: number, target: number, slope = 1.4): number {
  const logOdds = Math.log((1 - target) / target);
  return startLevel - logOdds * slope;
}
