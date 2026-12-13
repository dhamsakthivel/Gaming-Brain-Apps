export interface PlanLevel {
  index: number;
  errands: number;
  tight: boolean;
  surprise: boolean;
}

const ROWS: readonly Omit<PlanLevel, "index">[] = [
  { errands: 3, tight: false, surprise: false },
  { errands: 4, tight: false, surprise: false },
  { errands: 4, tight: true, surprise: false },
  { errands: 5, tight: true, surprise: false },
  { errands: 5, tight: true, surprise: true },
  { errands: 6, tight: true, surprise: true },
];

export const planLevels: PlanLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function planLevel(index: number): PlanLevel {
  const clamped = Math.min(planLevels.length - 1, Math.max(0, index));
  return planLevels[clamped] ?? planLevels[0]!;
}
