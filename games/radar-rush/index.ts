import type { GameModule } from "@/games/types";
import { copy } from "@/content/copy";
import { RadarGame } from "@/games/radar-rush/Component";
import { generateRadar } from "@/games/radar-rush/generate";
import { radarLevels } from "@/games/radar-rush/levels";
import { scoreRadar, summarizeRadar } from "@/games/radar-rush/score";

export const radarRush: GameModule = {
  id: "radar-rush",
  stat: "reflex",
  levels: radarLevels,
  generateRound: generateRadar,
  score: scoreRadar,
  summarize: summarizeRadar,
  headlineMetric: { key: "flash_ms", unit: "ms", betterIs: "lower" },
  formatMetric: (value) => copy.radar.metric(Math.round(value)),
  Component: RadarGame,
};

export { generateRadar, scoreRadar, radarLevels };
