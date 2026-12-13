import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { DrawGame } from "@/games/quick-draw/Component";
import { generateDraw } from "@/games/quick-draw/generate";
import { drawLevels } from "@/games/quick-draw/levels";
import { scoreDraw, summarizeDraw } from "@/games/quick-draw/score";

export const quickDraw: GameModule = {
  id: "quick-draw",
  stat: "reflex",
  levels: drawLevels,
  generateRound: generateDraw,
  score: scoreDraw,
  summarize: summarizeDraw,
  headlineMetric: { key: "held", unit: "share", betterIs: "higher" },
  formatMetric: (value) => copy.draw.metric(Math.round(value * 100)),
  Component: DrawGame,
};

export { generateDraw, scoreDraw, drawLevels };
