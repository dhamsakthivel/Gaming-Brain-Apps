import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { RuleGame } from "@/games/rule-detective/Component";
import { generateRule } from "@/games/rule-detective/generate";
import { ruleLevels } from "@/games/rule-detective/levels";
import { scoreRule, summarizeRule } from "@/games/rule-detective/score";

export const ruleDetective: GameModule = {
  id: "rule-detective",
  stat: "logic",
  levels: ruleLevels,
  generateRound: generateRule,
  score: scoreRule,
  summarize: summarizeRule,
  headlineMetric: { key: "cards", unit: "cards", betterIs: "lower" },
  formatMetric: (value) => copy.detective.metric(Math.round(value)),
  Component: RuleGame,
};

export { generateRule, scoreRule, ruleLevels };
