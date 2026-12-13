export interface FireflyLevel {
  index: number;
  lifeMs: number;
  count: number;
  decoys: number;
  drift: boolean;
}

const ROWS: readonly Omit<FireflyLevel, "index">[] = [
  { lifeMs: 1200, count: 2, decoys: 0, drift: false },
  { lifeMs: 1000, count: 2, decoys: 0, drift: false },
  { lifeMs: 800, count: 3, decoys: 1, drift: false },
  { lifeMs: 700, count: 4, decoys: 1, drift: false },
  { lifeMs: 600, count: 5, decoys: 2, drift: false },
  { lifeMs: 500, count: 6, decoys: 2, drift: true },
  { lifeMs: 400, count: 8, decoys: 3, drift: true },
  { lifeMs: 300, count: 10, decoys: 4, drift: true },
];

export const fireflyLevels: FireflyLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function fireflyLevel(index: number): FireflyLevel {
  const clamped = Math.min(fireflyLevels.length - 1, Math.max(0, index));
  return fireflyLevels[clamped] ?? fireflyLevels[0]!;
}
