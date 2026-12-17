export type PathId = "manifestation" | "money" | "focus" | "attention" | "perseverance" | "attitude" | "mind" | "courage";

export const PATH_ORDER: readonly PathId[] = [
  "manifestation",
  "money",
  "focus",
  "attention",
  "perseverance",
  "attitude",
  "mind",
  "courage",
];

export interface PathRow {
  day: number;
  rituals: number;
  adult: boolean | null;
  note: string;
}

export interface PathSave {
  active: PathId | null;
  byPath: Partial<Record<PathId, PathRow>>;
}

const KEY = "vesper-paths";

export function emptyPaths(): PathSave {
  return { active: null, byPath: {} };
}

export function readPaths(): PathSave {
  if (typeof window === "undefined") return emptyPaths();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyPaths();
    const parsed = JSON.parse(raw) as Partial<PathSave>;
    return { active: parsed.active ?? null, byPath: parsed.byPath ?? {} };
  } catch {
    return emptyPaths();
  }
}

export function writePaths(save: PathSave): void {
  window.localStorage.setItem(KEY, JSON.stringify(save));
}

export function rowFor(save: PathSave, id: PathId): PathRow {
  return save.byPath[id] ?? { day: 1, rituals: 0, adult: null, note: "" };
}

/** Day advances only when a ritual is completed, never because the calendar moved. */
export function completeRitual(save: PathSave, id: PathId, note: string): PathSave {
  const row = rowFor(save, id);
  if (row.day >= 21) return { ...save, active: id };
  return {
    active: id,
    byPath: {
      ...save.byPath,
      [id]: { ...row, day: row.day + 1, rituals: row.rituals + 1, note },
    },
  };
}

export function setAdult(save: PathSave, id: PathId, adult: boolean): PathSave {
  const row = rowFor(save, id);
  return { ...save, byPath: { ...save.byPath, [id]: { ...row, adult } } };
}
