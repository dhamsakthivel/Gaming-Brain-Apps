export interface MathsLevel {
  index: number;
  items: number;
  decimals: boolean;
  tax: boolean;
  patienceMs: number;
}

const ROWS: readonly Omit<MathsLevel, "index">[] = [
  { items: 2, decimals: false, tax: false, patienceMs: 20000 },
  { items: 3, decimals: false, tax: false, patienceMs: 18000 },
  { items: 3, decimals: true, tax: false, patienceMs: 18000 },
  { items: 4, decimals: true, tax: false, patienceMs: 16000 },
  { items: 4, decimals: true, tax: true, patienceMs: 16000 },
  { items: 5, decimals: true, tax: true, patienceMs: 14000 },
];

export const mathsLevels: MathsLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function mathsLevel(index: number): MathsLevel {
  const clamped = Math.min(mathsLevels.length - 1, Math.max(0, index));
  return mathsLevels[clamped] ?? mathsLevels[0]!;
}
