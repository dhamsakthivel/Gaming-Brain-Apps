export interface LadderLevel {
  index: number;
  letters: 3 | 4;
  steps: number;
  limitMs: number | null;
}

const ROWS: readonly Omit<LadderLevel, "index">[] = [
  { letters: 3, steps: 3, limitMs: null },
  { letters: 3, steps: 4, limitMs: null },
  { letters: 3, steps: 4, limitMs: 45000 },
  { letters: 3, steps: 5, limitMs: 40000 },
  { letters: 4, steps: 4, limitMs: 50000 },
  { letters: 4, steps: 5, limitMs: 45000 },
];

export const ladderLevels: LadderLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function ladderLevel(index: number): LadderLevel {
  const clamped = Math.min(ladderLevels.length - 1, Math.max(0, index));
  return ladderLevels[clamped] ?? ladderLevels[0]!;
}
