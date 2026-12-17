import { copy } from "@/content/copy";
import type { GameId } from "@/games/ids";
import { isCatalogId } from "@/games/ids";
import { statForMetric } from "@/systems/metrics";

export function resultLine(id: GameId, metric: number | null): string {
  if (metric == null) return copy.stats.warming;
  const stat = statForMetric(id, metric);
  const raw = formatRaw(id, metric);
  return stat < 36 ? `${copy.stats.warming} · ${raw}` : raw;
}

function formatRaw(id: GameId, metric: number): string {
  const n = Math.round(metric);
  switch (id) {
    case "radar-rush":
      return copy.radar.metric(n);
    case "night-market":
      return copy.market.metric(n);
    case "switchback":
      return copy.switch.metric(n);
    case "fold-up":
      return copy.fold.metric(n);
    case "vault":
      return copy.vault.metric(n);
    case "firefly-catch":
      return copy.firefly.metric(n);
    case "star-map":
      return copy.star.metric(n);
    case "maze-companion":
      return copy.maze.metric(n);
    case "waterworks":
      return copy.water.metric(n);
    case "word-ladder":
      return copy.ladder.metric(n);
    case "market-maths":
      return copy.maths.metric(Math.round(metric * 10) / 10);
    case "day-planner":
      return copy.planner.metric(n);
    case "quick-draw":
      return copy.draw.metric(Math.round(metric * 100));
    case "rearview":
      return copy.rear.metric(n);
    case "rule-detective":
      return copy.detective.metric(n);
    default: {
      if (isCatalogId(id)) return copy.catalog.metric(n);
      const neverId: never = id;
      return String(neverId);
    }
  }
}
