export interface RearLevel {
  index: number;
  n: number;
  twoFeatures: boolean;
  lookalikes: boolean;
}

const ROWS: readonly Omit<RearLevel, "index">[] = [
  { n: 1, twoFeatures: false, lookalikes: false },
  { n: 1, twoFeatures: false, lookalikes: true },
  { n: 2, twoFeatures: false, lookalikes: true },
  { n: 2, twoFeatures: true, lookalikes: true },
  { n: 3, twoFeatures: true, lookalikes: true },
  { n: 4, twoFeatures: true, lookalikes: true },
];

export const rearLevels: RearLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function rearLevel(index: number): RearLevel {
  const clamped = Math.min(rearLevels.length - 1, Math.max(0, index));
  return rearLevels[clamped] ?? rearLevels[0]!;
}
