import { CATALOG_LIST } from "@/games/catalog/defs";
import type { CatalogId } from "@/games/ids";

export const catalogNames = Object.fromEntries(CATALOG_LIST.map((game) => [game.id, game.title])) as Record<CatalogId, string>;
export const catalogGoals = Object.fromEntries(CATALOG_LIST.map((game) => [game.id, game.goal])) as Record<CatalogId, string>;
export const catalogSteps = Object.fromEntries(CATALOG_LIST.map((game) => [game.id, game.steps])) as Record<CatalogId, readonly string[]>;
export const catalogExamples = Object.fromEntries(CATALOG_LIST.map((game) => [game.id, game.example])) as Record<CatalogId, string>;
export const catalogBlurbs = Object.fromEntries(CATALOG_LIST.map((game) => [game.id, game.blurb])) as Record<CatalogId, string>;
