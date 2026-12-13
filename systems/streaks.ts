import { addDays, daysBetween, isWeekend, isoWeekKey } from "@/lib/dates";

export interface StreakState {
  current: number;
  longest: number;
  freezesLeft: number;
  freezeWeek: string;
  lastRunDate: string | null;
  lastRunAt: string | null;
  pendingRepair: boolean;
  repairUntil: string | null;
  savedCurrent: number;
}

export type StreakKind =
  | "started"
  | "same-day"
  | "extended"
  | "freeze"
  | "weekend"
  | "repairable"
  | "broken";

export interface StreakUpdate {
  state: StreakState;
  kind: StreakKind;
  milestone: 3 | 7 | 30 | null;
}

export function freshStreak(today: string): StreakState {
  return {
    current: 0,
    longest: 0,
    freezesLeft: 1,
    freezeWeek: isoWeekKey(today),
    lastRunDate: null,
    lastRunAt: null,
    pendingRepair: false,
    repairUntil: null,
    savedCurrent: 0,
  };
}

function withWeek(state: StreakState, today: string): StreakState {
  const week = isoWeekKey(today);
  if (week === state.freezeWeek) return state;
  return { ...state, freezeWeek: week, freezesLeft: 1 };
}

function bump(state: StreakState, today: string, nowIso: string, kind: StreakKind): StreakUpdate {
  const current = state.current + 1;
  const next: StreakState = {
    ...state,
    current,
    longest: Math.max(state.longest, current),
    lastRunDate: today,
    lastRunAt: nowIso,
    pendingRepair: false,
    repairUntil: null,
  };
  const milestone = current === 3 || current === 7 || current === 30 ? current : null;
  return { state: next, kind, milestone };
}

/** Call when a daily loop is fully closed. One missed day can be frozen, passed, or repaired. */
export function completeDaily(state: StreakState, today: string, nowIso: string): StreakUpdate {
  const ready = withWeek(state, today);
  if (ready.lastRunDate == null) {
    const current = 1;
    return {
      state: {
        ...ready,
        current,
        longest: Math.max(ready.longest, current),
        lastRunDate: today,
        lastRunAt: nowIso,
        pendingRepair: false,
        repairUntil: null,
      },
      kind: "started",
      milestone: null,
    };
  }
  if (ready.lastRunDate === today) {
    return { state: { ...ready, lastRunAt: nowIso }, kind: "same-day", milestone: null };
  }
  const gap = daysBetween(ready.lastRunDate, today);
  if (gap <= 0) {
    return { state: ready, kind: "same-day", milestone: null };
  }
  if (gap === 1) {
    return bump(ready, today, nowIso, "extended");
  }
  if (gap === 2) {
    const missed = addDays(ready.lastRunDate, 1);
    if (isWeekend(missed)) {
      return bump(ready, today, nowIso, "weekend");
    }
    if (ready.freezesLeft > 0) {
      const frozen = bump({ ...ready, freezesLeft: ready.freezesLeft - 1 }, today, nowIso, "freeze");
      return frozen;
    }
  }
  const lastAt = ready.lastRunAt ? Date.parse(ready.lastRunAt) : Date.parse(`${ready.lastRunDate}T00:00:00.000Z`);
  const repairUntilMs = lastAt + 72 * 3_600_000;
  const now = Date.parse(nowIso);
  const repairable = now <= repairUntilMs;
  const next: StreakState = {
    ...ready,
    savedCurrent: ready.current,
    current: 1,
    longest: Math.max(ready.longest, 1),
    lastRunDate: today,
    lastRunAt: nowIso,
    pendingRepair: repairable,
    repairUntil: repairable ? new Date(repairUntilMs).toISOString() : null,
  };
  return { state: next, kind: repairable ? "repairable" : "broken", milestone: null };
}

export function repairStreak(state: StreakState, nowIso: string): StreakState | null {
  if (!state.pendingRepair || !state.repairUntil) return null;
  if (Date.parse(nowIso) > Date.parse(state.repairUntil)) return null;
  const current = state.savedCurrent + 1;
  return {
    ...state,
    current,
    longest: Math.max(state.longest, current),
    pendingRepair: false,
    repairUntil: null,
    savedCurrent: 0,
  };
}
