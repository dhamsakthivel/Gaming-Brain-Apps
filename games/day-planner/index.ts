import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { PlanGame } from "@/games/day-planner/Component";
import { generatePlan } from "@/games/day-planner/generate";
import { planLevels } from "@/games/day-planner/levels";
import { scorePlan, summarizePlan } from "@/games/day-planner/score";

export const dayPlanner: GameModule = {
  id: "day-planner",
  stat: "logic",
  levels: planLevels,
  generateRound: generatePlan,
  score: scorePlan,
  summarize: summarizePlan,
  headlineMetric: { key: "missed", unit: "errands", betterIs: "lower" },
  formatMetric: (value) => copy.planner.metric(Math.round(value)),
  Component: PlanGame,
};

export { generatePlan, scorePlan, planLevels };
