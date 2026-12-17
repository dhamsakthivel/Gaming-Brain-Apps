export interface MazeLevel {
  index: number;
  size: number;
  slack: number;
  shift: boolean;
}

const ROWS: readonly Omit<MazeLevel, "index">[] = [
  { size: 7, slack: 8, shift: false },
  { size: 9, slack: 8, shift: false },
  { size: 11, slack: 6, shift: false },
  { size: 13, slack: 6, shift: false },
  { size: 15, slack: 4, shift: true },
  { size: 17, slack: 4, shift: true },
];

export const mazeLevels: MazeLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function mazeLevel(index: number): MazeLevel {
  const clamped = Math.min(mazeLevels.length - 1, Math.max(0, index));
  return mazeLevels[clamped] ?? mazeLevels[0]!;
}
