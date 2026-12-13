import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { FireflyGame } from "@/games/firefly-catch/Component";
import { generateFirefly } from "@/games/firefly-catch/generate";
import { fireflyLevels } from "@/games/firefly-catch/levels";
import { scoreFirefly, summarizeFirefly } from "@/games/firefly-catch/score";

export const fireflyCatch: GameModule = {
  id: "firefly-catch",
  stat: "reflex",
  levels: fireflyLevels,
  generateRound: generateFirefly,
  score: scoreFirefly,
  summarize: summarizeFirefly,
  headlineMetric: { key: "jar", unit: "fireflies", betterIs: "higher" },
  formatMetric: (value) => copy.firefly.metric(Math.round(value)),
  Component: FireflyGame,
};

export { generateFirefly, scoreFirefly, fireflyLevels };
