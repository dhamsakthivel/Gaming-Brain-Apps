export interface RuleLevel {
  index: number;
  complexity: 1 | 2 | 3;
  cards: number;
  changes: boolean;
}

const ROWS: readonly Omit<RuleLevel, "index">[] = [
  { complexity: 1, cards: 8, changes: false },
  { complexity: 1, cards: 6, changes: false },
  { complexity: 2, cards: 8, changes: false },
  { complexity: 2, cards: 6, changes: false },
  { complexity: 3, cards: 8, changes: false },
  { complexity: 3, cards: 6, changes: true },
];

export const ruleLevels: RuleLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function ruleLevel(index: number): RuleLevel {
  const clamped = Math.min(ruleLevels.length - 1, Math.max(0, index));
  return ruleLevels[clamped] ?? ruleLevels[0]!;
}
