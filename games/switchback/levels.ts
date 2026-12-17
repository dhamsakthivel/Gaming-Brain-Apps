export interface SwitchLevel {
  index: number;
  travelMs: number;
  every: number;
  subtlety: 0 | 1 | 2;
  conflict: boolean;
}

const ROWS: readonly Omit<SwitchLevel, "index">[] = [
  { travelMs: 2600, every: 8, subtlety: 0, conflict: false },
  { travelMs: 2200, every: 8, subtlety: 0, conflict: false },
  { travelMs: 1800, every: 8, subtlety: 0, conflict: false },
  { travelMs: 1500, every: 8, subtlety: 0, conflict: false },
  { travelMs: 1200, every: 8, subtlety: 0, conflict: false },
  { travelMs: 1200, every: 6, subtlety: 0, conflict: false },
  { travelMs: 1200, every: 4, subtlety: 0, conflict: false },
  { travelMs: 1100, every: 4, subtlety: 0, conflict: false },
  { travelMs: 1100, every: 3, subtlety: 0, conflict: false },
  { travelMs: 1000, every: 3, subtlety: 0, conflict: false },
  { travelMs: 1000, every: 2, subtlety: 0, conflict: false },
  { travelMs: 1000, every: 2, subtlety: 1, conflict: false },
  { travelMs: 1000, every: 2, subtlety: 2, conflict: false },
  { travelMs: 1000, every: 2, subtlety: 2, conflict: true },
  { travelMs: 850, every: 2, subtlety: 2, conflict: true },
  { travelMs: 700, every: 2, subtlety: 2, conflict: true },
];

export const switchLevels: SwitchLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function switchLevel(index: number): SwitchLevel {
  const clamped = Math.min(switchLevels.length - 1, Math.max(0, index));
  return switchLevels[clamped] ?? switchLevels[0]!;
}
