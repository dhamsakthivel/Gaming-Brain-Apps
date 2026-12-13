import { copy } from "@/content/copy";
import { mixSeed, mulberry32, pick, shuffle } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { marketLevel } from "@/games/night-market/levels";
import { sprites, type MenuId } from "@/theme/assets";

export interface MarketCustomer {
  id: string;
  name: string;
  items: MenuId[];
  spoken: MenuId[];
  regular: boolean;
  changed: boolean;
}

export interface MarketRound {
  customers: MarketCustomer[];
  studyMs: number;
  counter: MenuId[];
  prompt: string | null;
  captureRegular: { name: string; items: string[] } | null;
}

const GROUPS: Record<MenuId, string> = {
  bun: "steam",
  noodle: "noodle",
  "ink-noodle": "noodle",
  skewer: "grill",
  moon: "sweet",
  egg: "steam",
  coil: "sweet",
  plum: "drink",
  ginger: "drink",
  tart: "sweet",
};

function poolFor(similar: boolean): MenuId[] {
  return sprites.menu.filter((id) => similar || id !== "ink-noodle");
}

function takeItems(rng: () => number, source: readonly MenuId[], count: number): MenuId[] {
  const items: MenuId[] = [];
  const bag = shuffle(rng, source);
  for (const id of bag) {
    if (items.length >= count) break;
    if (!items.includes(id)) items.push(id);
  }
  return items;
}

export function generateMarket(level: number, seed: number, ctx: RoundContext): MarketRound {
  const params = marketLevel(level);
  const rng = mulberry32(mixSeed(seed, `market-${ctx.trialIndex}`));
  const menu = poolFor(params.similar);
  const customers: MarketCustomer[] = [];
  const bringRegular = ctx.regular != null && ctx.journeyDay >= 3 && ctx.phase === "core" && ctx.trialIndex === 0;

  for (let i = 0; i < params.queue; i += 1) {
    const regular = i === 0 ? ctx.regular : null;
    const isRegular = bringRegular && regular != null;
    let items = isRegular
      ? regular.items.filter((id): id is MenuId => (sprites.menu as readonly string[]).includes(id))
      : takeItems(rng, menu, params.items);
    if (items.length === 0) items = takeItems(rng, menu, params.items);
    while (items.length < params.items) {
      const extra = pick(rng, menu.filter((id) => !items.includes(id)));
      items = [...items, extra];
    }
    if (isRegular && items.length > params.items) {
      items = items.slice(0, params.items);
    }
    let spoken = items.slice();
    let changed = false;
    if (params.changes && i === 0 && !isRegular) {
      const extra = menu.find((id) => !items.includes(id));
      if (extra) {
        spoken = items.slice();
        items = [...items, extra];
        changed = true;
      }
    }
    const name = isRegular && ctx.regular ? ctx.regular.name : pick(rng, copy.market.names);
    customers.push({
      id: `c${i}`,
      name,
      items,
      spoken,
      regular: isRegular,
      changed,
    });
  }

  const needed = new Set<MenuId>(customers.flatMap((customer) => customer.items));
  const decoys = shuffle(rng, menu.filter((id) => !needed.has(id))).slice(0, 4);
  const counter = shuffle(rng, [...needed, ...decoys]);
  const first = customers[0];
  const prompt = first?.regular ? copy.market.regular(first.name) : null;
  const captureRegular =
    ctx.journeyDay <= 1 && ctx.regular == null && first
      ? { name: first.name, items: first.items.slice() }
      : null;

  return { customers, studyMs: params.studyMs, counter, prompt, captureRegular };
}

export function sameOrder(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((id, index) => id === right[index]);
}

export { GROUPS };
