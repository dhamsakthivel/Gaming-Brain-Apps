import type { GameId } from "@/games/ids";
import type { GameModule } from "@/games/types";

export async function loadGame(id: GameId): Promise<GameModule> {
  switch (id) {
    case "radar-rush":
      return (await import("@/games/radar-rush")).radarRush;
    case "night-market":
      return (await import("@/games/night-market")).nightMarket;
    case "switchback":
      return (await import("@/games/switchback")).switchback;
    case "fold-up":
      return (await import("@/games/fold-up")).foldUp;
    case "vault":
      return (await import("@/games/vault")).vault;
    default: {
      const neverId: never = id;
      throw new Error(`Unknown game ${String(neverId)}`);
    }
  }
}

export function isGameId(value: string): value is GameId {
  return (
    value === "radar-rush" ||
    value === "night-market" ||
    value === "switchback" ||
    value === "fold-up" ||
    value === "vault"
  );
}
