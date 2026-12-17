export interface FoldLevel {
  index: number;
  patterned: number;
  orientation: boolean;
  rotationDistractors: boolean;
  timeLimitMs: number | null;
}

const ROWS: readonly Omit<FoldLevel, "index">[] = [
  { patterned: 2, orientation: false, rotationDistractors: false, timeLimitMs: null },
  { patterned: 3, orientation: false, rotationDistractors: false, timeLimitMs: null },
  { patterned: 4, orientation: false, rotationDistractors: false, timeLimitMs: null },
  { patterned: 4, orientation: true, rotationDistractors: false, timeLimitMs: null },
  { patterned: 5, orientation: true, rotationDistractors: false, timeLimitMs: null },
  { patterned: 5, orientation: true, rotationDistractors: true, timeLimitMs: null },
  { patterned: 6, orientation: true, rotationDistractors: true, timeLimitMs: null },
  { patterned: 6, orientation: true, rotationDistractors: true, timeLimitMs: 12000 },
  { patterned: 6, orientation: true, rotationDistractors: true, timeLimitMs: 8000 },
  { patterned: 6, orientation: true, rotationDistractors: true, timeLimitMs: 5500 },
  { patterned: 6, orientation: true, rotationDistractors: true, timeLimitMs: 4000 },
];

export const foldLevels: FoldLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function foldLevel(index: number): FoldLevel {
  const clamped = Math.min(foldLevels.length - 1, Math.max(0, index));
  return foldLevels[clamped] ?? foldLevels[0]!;
}
