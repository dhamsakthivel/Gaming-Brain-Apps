import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { MathsGame } from "@/games/market-maths/Component";
import { generateMaths } from "@/games/market-maths/generate";
import { mathsLevels } from "@/games/market-maths/levels";
import { scoreMaths, summarizeMaths } from "@/games/market-maths/score";

export const marketMaths: GameModule = {
  id: "market-maths",
  stat: "numbers",
  levels: mathsLevels,
  generateRound: generateMaths,
  score: scoreMaths,
  summarize: summarizeMaths,
  headlineMetric: { key: "rate", unit: "per minute", betterIs: "higher" },
  formatMetric: (value) => copy.maths.metric(Math.round(value * 10) / 10),
  Component: MathsGame,
};

export { generateMaths, scoreMaths, mathsLevels };
