export interface WaterLevel {
  index: number;
  size: number;
  slack: number;
  houses: number;
}

const ROWS: readonly Omit<WaterLevel, "index">[] = [
  { size: 3, slack: 6, houses: 1 },
  { size: 3, slack: 4, houses: 2 },
  { size: 4, slack: 6, houses: 2 },
  { size: 4, slack: 4, houses: 3 },
  { size: 5, slack: 5, houses: 3 },
];

export const waterLevels: WaterLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function waterLevel(index: number): WaterLevel {
  const clamped = Math.min(waterLevels.length - 1, Math.max(0, index));
  return waterLevels[clamped] ?? waterLevels[0]!;
}
