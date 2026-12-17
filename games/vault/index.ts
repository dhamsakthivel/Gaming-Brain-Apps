import { copy } from "@/content/copy";
import type { GameModule } from "@/games/types";
import { VaultGame } from "@/games/vault/Component";
import { generateVault } from "@/games/vault/generate";
import { vaultLevels } from "@/games/vault/levels";
import { scoreVault, summarizeVault } from "@/games/vault/score";

export const vault: GameModule = {
  id: "vault",
  stat: "memory",
  levels: vaultLevels,
  generateRound: generateVault,
  score: scoreVault,
  summarize: summarizeVault,
  headlineMetric: { key: "seven_day_keys", unit: "keys", betterIs: "higher" },
  formatMetric: (value) => copy.vault.metric(Math.round(value)),
  Component: VaultGame,
};

export { generateVault, scoreVault, vaultLevels };
