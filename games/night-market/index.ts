import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { MarketGame } from "@/games/night-market/Component";
import { generateMarket } from "@/games/night-market/generate";
import { marketLevels } from "@/games/night-market/levels";
import { scoreMarket, summarizeMarket } from "@/games/night-market/score";

export const nightMarket: GameModule = {
  id: "night-market",
  stat: "memory",
  levels: marketLevels,
  generateRound: generateMarket,
  score: scoreMarket,
  summarize: summarizeMarket,
  headlineMetric: { key: "queue", unit: "customers", betterIs: "higher" },
  formatMetric: (value) => copy.market.metric(Math.round(value)),
  Component: MarketGame,
};

export { generateMarket, scoreMarket, marketLevels };
