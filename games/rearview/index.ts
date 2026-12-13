import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { RearGame } from "@/games/rearview/Component";
import { generateRear } from "@/games/rearview/generate";
import { rearLevels } from "@/games/rearview/levels";
import { scoreRear, summarizeRear } from "@/games/rearview/score";

export const rearview: GameModule = {
  id: "rearview",
  stat: "memory",
  levels: rearLevels,
  generateRound: generateRear,
  score: scoreRear,
  summarize: summarizeRear,
  headlineMetric: { key: "n", unit: "back", betterIs: "higher" },
  formatMetric: (value) => copy.rear.metric(Math.round(value)),
  Component: RearGame,
};

export { generateRear, scoreRear, rearLevels };
