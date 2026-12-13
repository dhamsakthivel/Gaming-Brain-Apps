import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { LadderGame } from "@/games/word-ladder/Component";
import { generateLadder } from "@/games/word-ladder/generate";
import { ladderLevels } from "@/games/word-ladder/levels";
import { scoreLadder, summarizeLadder } from "@/games/word-ladder/score";

export const wordLadder: GameModule = {
  id: "word-ladder",
  stat: "words",
  levels: ladderLevels,
  generateRound: generateLadder,
  score: scoreLadder,
  summarize: summarizeLadder,
  headlineMetric: { key: "extra", unit: "steps", betterIs: "lower" },
  formatMetric: (value) => copy.ladder.metric(Math.round(value)),
  Component: LadderGame,
};

export { generateLadder, scoreLadder, ladderLevels };
