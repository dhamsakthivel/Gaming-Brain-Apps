import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { SwitchGame } from "@/games/switchback/Component";
import { generateSwitch } from "@/games/switchback/generate";
import { switchLevels } from "@/games/switchback/levels";
import { scoreSwitch, summarizeSwitch } from "@/games/switchback/score";

export const switchback: GameModule = {
  id: "switchback",
  stat: "focus",
  levels: switchLevels,
  generateRound: generateSwitch,
  score: scoreSwitch,
  summarize: summarizeSwitch,
  headlineMetric: { key: "switch_cost_ms", unit: "ms", betterIs: "lower" },
  formatMetric: (value) => copy.switch.metric(Math.round(value)),
  Component: SwitchGame,
};

export { generateSwitch, scoreSwitch, switchLevels };
