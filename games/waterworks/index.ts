import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { WaterGame } from "@/games/waterworks/Component";
import { generateWater } from "@/games/waterworks/generate";
import { waterLevels } from "@/games/waterworks/levels";
import { scoreWater, summarizeWater } from "@/games/waterworks/score";

export const waterworks: GameModule = {
  id: "waterworks",
  stat: "logic",
  levels: waterLevels,
  generateRound: generateWater,
  score: scoreWater,
  summarize: summarizeWater,
  headlineMetric: { key: "extra", unit: "turns", betterIs: "lower" },
  formatMetric: (value) => copy.water.metric(Math.round(value)),
  Component: WaterGame,
};

export { generateWater, scoreWater, waterLevels };
