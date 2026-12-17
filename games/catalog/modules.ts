import { copy } from "@/content/copy";
import type { CatalogId } from "@/games/ids";
import { CATALOG_STAT } from "@/games/ids";
import type { GameModule } from "@/games/types";
import { CatalogPlay } from "@/games/catalog/Play";
import { catalogDef } from "@/games/catalog/defs";
import { generateCatalog, scoreCatalog, summarizeCatalog } from "@/games/catalog/round";

const levels = Array.from({ length: 8 }, (_, index) => ({ index }));

export function catalogModule(id: CatalogId): GameModule {
  const def = catalogDef(id);
  return {
    id,
    stat: CATALOG_STAT[id],
    levels,
    generateRound: (level, seed, ctx) => generateCatalog(id, level, seed, ctx),
    score: scoreCatalog,
    summarize: (played) => summarizeCatalog(played),
    headlineMetric: { key: "hits", unit: "percent", betterIs: "higher" },
    formatMetric: (value) => copy.catalog.metric(Math.round(value)),
    Component: CatalogPlay,
  };
}

export { defTitle as catalogTitle };

function defTitle(id: CatalogId): string {
  return catalogDef(id).title;
}
