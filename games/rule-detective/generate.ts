import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { ruleLevel } from "@/games/rule-detective/levels";

export interface DetectiveCard {
  count: number;
  color: "gold" | "mist" | "iris";
  shape: "star" | "round" | "square";
  stamp: boolean;
}

export interface RuleRound {
  ruleId: string;
  cards: DetectiveCard[];
  options: string[];
}

const RULES: { id: string; complexity: 1 | 2 | 3; test: (card: DetectiveCard) => boolean }[] = [
  { id: "two-stars", complexity: 1, test: (card) => card.shape === "star" && card.count === 2 },
  { id: "gold", complexity: 1, test: (card) => card.color === "gold" },
  { id: "round", complexity: 1, test: (card) => card.shape === "round" },
  { id: "gold-or-round", complexity: 2, test: (card) => card.color === "gold" || card.shape === "round" },
  { id: "mist-and-square", complexity: 2, test: (card) => card.color === "mist" && card.shape === "square" },
  { id: "not-iris", complexity: 3, test: (card) => card.color !== "iris" },
  { id: "not-one", complexity: 3, test: (card) => card.count !== 1 },
];

export function ruleById(id: string): (typeof RULES)[number] | undefined {
  return RULES.find((rule) => rule.id === id);
}

export function generateRule(level: number, seed: number, _ctx: RoundContext): RuleRound {
  const params = ruleLevel(level);
  const rng = mulberry32(seed);
  const pool = RULES.filter((rule) => rule.complexity <= params.complexity);
  const rule = pool[Math.floor(rng() * pool.length)] ?? RULES[0]!;
  const colors = ["gold", "mist", "iris"] as const;
  const shapes = ["star", "round", "square"] as const;
  const cards: DetectiveCard[] = [];
  for (let i = 0; i < params.cards; i += 1) {
    const card: DetectiveCard = {
      count: 1 + Math.floor(rng() * 3),
      color: colors[Math.floor(rng() * colors.length)] ?? "gold",
      shape: shapes[Math.floor(rng() * shapes.length)] ?? "star",
      stamp: false,
    };
    card.stamp = rule.test(card);
    cards.push(card);
  }
  const options = [rule.id];
  const others = RULES.filter((item) => item.id !== rule.id);
  while (options.length < 4 && others.length) {
    const next = others.splice(Math.floor(rng() * others.length), 1)[0];
    if (next) options.push(next.id);
  }
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const a = options[i]!;
    const b = options[j]!;
    options[i] = b;
    options[j] = a;
  }
  return { ruleId: rule.id, cards, options };
}
