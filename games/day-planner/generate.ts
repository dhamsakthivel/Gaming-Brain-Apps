import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { planLevel } from "@/games/day-planner/levels";

export interface Errand {
  id: string;
  name: string;
  place: string;
  minutes: number;
  open: number;
  close: number;
}

export interface PlanRound {
  errands: Errand[];
  order: string[];
}

const PLACES = ["home", "bank", "market", "school"] as const;
const NAMES = ["Bank", "Market", "School", "Pharmacy", "Post", "Library"];

export const TRAVEL: Record<string, Record<string, number>> = {
  home: { home: 0, bank: 15, market: 10, school: 20, pharmacy: 15, post: 10, library: 20 },
  bank: { home: 15, bank: 0, market: 10, school: 15, pharmacy: 10, post: 10, library: 15 },
  market: { home: 10, bank: 10, market: 0, school: 15, pharmacy: 5, post: 10, library: 15 },
  school: { home: 20, bank: 15, market: 15, school: 0, pharmacy: 15, post: 20, library: 10 },
  pharmacy: { home: 15, bank: 10, market: 5, school: 15, pharmacy: 0, post: 10, library: 15 },
  post: { home: 10, bank: 10, market: 10, school: 20, pharmacy: 10, post: 0, library: 15 },
  library: { home: 20, bank: 15, market: 15, school: 10, pharmacy: 15, post: 15, library: 0 },
};

export function fits(order: readonly Errand[]): boolean {
  let time = 9 * 60;
  let place = "home";
  for (const errand of order) {
    time += TRAVEL[place]?.[errand.place] ?? 20;
    if (time < errand.open) time = errand.open;
    if (time + errand.minutes > errand.close) return false;
    time += errand.minutes;
    place = errand.place;
  }
  return true;
}

export function generatePlan(level: number, seed: number, _ctx: RoundContext): PlanRound {
  const params = planLevel(level);
  const rng = mulberry32(seed);
  const errands: Errand[] = [];
  let time = 9 * 60;
  let place = "home";
  for (let i = 0; i < params.errands; i += 1) {
    const nextPlace = PLACES[(i % (PLACES.length - 1)) + 1] ?? "bank";
    const travel = TRAVEL[place]?.[nextPlace] ?? 15;
    const minutes = 20;
    const open = time + travel;
    const close = open + minutes + (params.tight ? 15 : 40);
    errands.push({ id: `e${i}`, name: NAMES[i % NAMES.length] ?? "Errand", place: nextPlace, minutes, open, close });
    time = open + minutes;
    place = nextPlace;
  }
  if (params.surprise && errands[1]) {
    errands[1] = { ...errands[1], close: errands[1].open + errands[1].minutes };
  }
  const shown = [...errands];
  for (let i = shown.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const a = shown[i]!;
    const b = shown[j]!;
    shown[i] = b;
    shown[j] = a;
  }
  return { errands: shown, order: errands.map((errand) => errand.id) };
}
