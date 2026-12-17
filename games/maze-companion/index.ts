import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { MazeGame } from "@/games/maze-companion/Component";
import { generateMaze } from "@/games/maze-companion/generate";
import { mazeLevels } from "@/games/maze-companion/levels";
import { scoreMaze, summarizeMaze } from "@/games/maze-companion/score";

export const mazeCompanion: GameModule = {
  id: "maze-companion",
  stat: "logic",
  levels: mazeLevels,
  generateRound: generateMaze,
  score: scoreMaze,
  summarize: summarizeMaze,
  headlineMetric: { key: "extra", unit: "moves", betterIs: "lower" },
  formatMetric: (value) => copy.maze.metric(Math.round(value)),
  Component: MazeGame,
};

export { generateMaze, scoreMaze, mazeLevels };
