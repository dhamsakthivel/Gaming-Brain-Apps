import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { rearLevel } from "@/games/rearview/levels";

const SHAPES = ["circle", "square", "diamond"] as const;
const COLORS = ["gold", "mist", "iris"] as const;

export interface Sign {
  shape: (typeof SHAPES)[number];
  color: (typeof COLORS)[number];
}

export interface RearRound {
  n: number;
  current: Sign;
  back: Sign | null;
  match: boolean;
}

function same(a: Sign, b: Sign, two: boolean): boolean {
  if (!two) return a.shape === b.shape;
  return a.shape === b.shape && a.color === b.color;
}

export function generateRear(level: number, seed: number, _ctx: RoundContext): RearRound {
  const params = rearLevel(level);
  const rng = mulberry32(seed);
  const history: Sign[] = [];
  let current: Sign = { shape: "circle", color: "gold" };
  let match = false;
  for (let i = 0; i < params.n + 4; i += 1) {
    const back = history[history.length - params.n];
    const wantMatch = back != null && rng() < 0.45;
    if (wantMatch && back) current = { ...back };
    else {
      current = {
        shape: SHAPES[Math.floor(rng() * SHAPES.length)] ?? "circle",
        color: COLORS[Math.floor(rng() * COLORS.length)] ?? "gold",
      };
      if (params.lookalikes && back && rng() < 0.4) current = { ...back, color: current.color };
    }
    match = back != null && same(current, back, params.twoFeatures);
    history.push(current);
  }
  const back = history[history.length - 1 - params.n] ?? null;
  return { n: params.n, current, back, match };
}
