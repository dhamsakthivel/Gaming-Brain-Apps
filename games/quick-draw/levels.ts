export interface DrawLevel {
  index: number;
  windowMs: number;
  redRare: boolean;
  swap: boolean;
}

const ROWS: readonly Omit<DrawLevel, "index">[] = [
  { windowMs: 800, redRare: false, swap: false },
  { windowMs: 650, redRare: false, swap: false },
  { windowMs: 500, redRare: false, swap: false },
  { windowMs: 400, redRare: true, swap: false },
  { windowMs: 350, redRare: true, swap: false },
  { windowMs: 300, redRare: true, swap: true },
];

export const drawLevels: DrawLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function drawLevel(index: number): DrawLevel {
  const clamped = Math.min(drawLevels.length - 1, Math.max(0, index));
  return drawLevels[clamped] ?? drawLevels[0]!;
}
