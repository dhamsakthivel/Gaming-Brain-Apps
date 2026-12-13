import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { StarGame } from "@/games/star-map/Component";
import { generateStar } from "@/games/star-map/generate";
import { starLevels } from "@/games/star-map/levels";
import { scoreStar, summarizeStar } from "@/games/star-map/score";

export const starMap: GameModule = {
  id: "star-map",
  stat: "memory",
  levels: starLevels,
  generateRound: generateStar,
  score: scoreStar,
  summarize: summarizeStar,
  headlineMetric: { key: "sequence", unit: "stars", betterIs: "higher" },
  formatMetric: (value) => copy.star.metric(Math.round(value)),
  Component: StarGame,
};

export { generateStar, scoreStar, starLevels };
