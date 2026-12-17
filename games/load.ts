import type { CatalogId, GameId } from "@/games/ids";
import { GAME_ORDER, isCatalogId } from "@/games/ids";
import type { GameModule } from "@/games/types";

export async function loadGame(id: GameId): Promise<GameModule> {
  if (isCatalogId(id)) {
    const mod = await import("@/games/catalog/modules");
    return mod.catalogModule(id);
  }
  const launch: Exclude<GameId, CatalogId> = id;
  switch (launch) {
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
    case "firefly-catch":
      return (await import("@/games/firefly-catch")).fireflyCatch;
    case "star-map":
      return (await import("@/games/star-map")).starMap;
    case "maze-companion":
      return (await import("@/games/maze-companion")).mazeCompanion;
    case "waterworks":
      return (await import("@/games/waterworks")).waterworks;
    case "word-ladder":
      return (await import("@/games/word-ladder")).wordLadder;
    case "market-maths":
      return (await import("@/games/market-maths")).marketMaths;
    case "day-planner":
      return (await import("@/games/day-planner")).dayPlanner;
    case "quick-draw":
      return (await import("@/games/quick-draw")).quickDraw;
    case "rearview":
      return (await import("@/games/rearview")).rearview;
    case "rule-detective":
      return (await import("@/games/rule-detective")).ruleDetective;
    default: {
      const neverId: never = launch;
      throw new Error(`Unknown game ${String(neverId)}`);
    }
  }
}

export function isGameId(value: string): value is GameId {
  return (GAME_ORDER as readonly string[]).includes(value);
}
