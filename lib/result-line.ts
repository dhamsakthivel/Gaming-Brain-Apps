import { copy } from "@/content/copy";
import type { GameId } from "@/games/ids";
import { statForMetric } from "@/systems/metrics";

export function resultLine(id: GameId, metric: number | null): string {
  if (metric == null) return copy.stats.warming;
  const stat = statForMetric(id, metric);
  const raw =
    id === "radar-rush"
      ? copy.radar.metric(Math.round(metric))
      : id === "night-market"
        ? copy.market.metric(Math.round(metric))
        : id === "switchback"
          ? copy.switch.metric(Math.round(metric))
          : id === "fold-up"
            ? copy.fold.metric(Math.round(metric))
            : copy.vault.metric(Math.round(metric));
  return stat < 36 ? `${copy.stats.warming} · ${raw}` : raw;
}
