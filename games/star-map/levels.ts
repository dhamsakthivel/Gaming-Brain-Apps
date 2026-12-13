export interface StarLevel {
  index: number;
  length: number;
  reverse: boolean;
  extras: number;
}

const ROWS: readonly Omit<StarLevel, "index">[] = [
  { length: 3, reverse: false, extras: 0 },
  { length: 4, reverse: false, extras: 0 },
  { length: 5, reverse: false, extras: 1 },
  { length: 6, reverse: false, extras: 2 },
  { length: 6, reverse: true, extras: 2 },
  { length: 8, reverse: true, extras: 3 },
  { length: 10, reverse: true, extras: 4 },
  { length: 12, reverse: true, extras: 4 },
];

export const starLevels: StarLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function starLevel(index: number): StarLevel {
  const clamped = Math.min(starLevels.length - 1, Math.max(0, index));
  return starLevels[clamped] ?? starLevels[0]!;
}
