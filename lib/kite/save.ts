export interface KiteRoundLog {
  at: string;
  minutes: number;
  breathsPerMin: number | null;
  gates: number;
  mode: "breath" | "finger";
}

export interface ValleySave {
  sunstones: number;
  ribbons: number;
  mission: "accept" | "skip" | null;
  moods: { at: string; weather: number }[];
  rounds: KiteRoundLog[];
  avatar: { x: number; y: number } | null;
}

const KEY = "sunrise-valley";

export const emptyValley = (): ValleySave => ({
  sunstones: 0,
  ribbons: 0,
  mission: null,
  moods: [],
  rounds: [],
  avatar: null,
});

export function readValley(): ValleySave {
  if (typeof window === "undefined") return emptyValley();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyValley();
    const parsed = JSON.parse(raw) as Partial<ValleySave>;
    return { ...emptyValley(), ...parsed, rounds: parsed.rounds ?? [], moods: parsed.moods ?? [] };
  } catch {
    return emptyValley();
  }
}

export function writeValley(save: ValleySave): void {
  const next = { ...save, rounds: save.rounds.slice(-10) };
  window.localStorage.setItem(KEY, JSON.stringify(next));
}
