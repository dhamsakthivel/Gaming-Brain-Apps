export interface MarketLevel {
  index: number;
  queue: number;
  items: number;
  similar: boolean;
  changes: boolean;
  studyMs: number;
}

/** Each step changes a single lever: queue, items, similar dishes, or a changed order. */
const ROWS: readonly Omit<MarketLevel, "index" | "studyMs">[] = [
  { queue: 2, items: 1, similar: false, changes: false },
  { queue: 3, items: 1, similar: false, changes: false },
  { queue: 4, items: 1, similar: false, changes: false },
  { queue: 5, items: 1, similar: false, changes: false },
  { queue: 5, items: 2, similar: false, changes: false },
  { queue: 5, items: 2, similar: true, changes: false },
  { queue: 6, items: 2, similar: true, changes: false },
  { queue: 6, items: 2, similar: true, changes: true },
  { queue: 6, items: 3, similar: true, changes: true },
  { queue: 7, items: 3, similar: true, changes: true },
  { queue: 8, items: 3, similar: true, changes: true },
  { queue: 8, items: 4, similar: true, changes: true },
  { queue: 9, items: 4, similar: true, changes: true },
];

export const marketLevels: MarketLevel[] = ROWS.map((row, index) => ({
  ...row,
  index,
  studyMs: 2200,
}));

export function marketLevel(index: number): MarketLevel {
  const clamped = Math.min(marketLevels.length - 1, Math.max(0, index));
  return marketLevels[clamped] ?? marketLevels[0]!;
}
