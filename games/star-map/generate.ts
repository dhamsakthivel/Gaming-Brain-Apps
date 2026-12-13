import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { starLevel } from "@/games/star-map/levels";

export interface Star {
  id: number;
  x: number;
  y: number;
}

export interface StarRound {
  stars: Star[];
  order: number[];
  reverse: boolean;
}

export function generateStar(level: number, seed: number, _ctx: RoundContext): StarRound {
  const params = starLevel(level);
  const rng = mulberry32(seed);
  const total = params.length + params.extras;
  const stars: Star[] = [];
  for (let i = 0; i < total; i += 1) {
    stars.push({ id: i, x: 10 + rng() * 80, y: 10 + rng() * 80 });
  }
  const pool = stars.map((star) => star.id);
  const order: number[] = [];
  for (let i = 0; i < params.length; i += 1) {
    const pick = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    if (pick != null) order.push(pick);
  }
  return { stars, order, reverse: params.reverse };
}
