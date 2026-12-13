import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { FoldGame } from "@/games/fold-up/Component";
import { generateFold } from "@/games/fold-up/generate";
import { foldLevels } from "@/games/fold-up/levels";
import { scoreFold, summarizeFold } from "@/games/fold-up/score";

export const foldUp: GameModule = {
  id: "fold-up",
  stat: "space",
  levels: foldLevels,
  generateRound: generateFold,
  score: scoreFold,
  summarize: summarizeFold,
  headlineMetric: { key: "tier", unit: "tier", betterIs: "higher" },
  formatMetric: (value) => copy.fold.metric(Math.round(value)),
  Component: FoldGame,
};

export { generateFold, scoreFold, foldLevels };
