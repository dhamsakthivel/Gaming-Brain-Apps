import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { fireflyLevel } from "@/games/firefly-catch/levels";

export interface Firefly {
  id: string;
  x: number;
  y: number;
  gold: boolean;
}

export interface FireflyRound {
  lifeMs: number;
  drift: boolean;
  flies: Firefly[];
}

export function generateFirefly(level: number, seed: number, _ctx: RoundContext): FireflyRound {
  const params = fireflyLevel(level);
  const rng = mulberry32(seed);
  const flies: Firefly[] = [];
  const goldCount = Math.max(1, params.count - params.decoys);
  for (let i = 0; i < params.count; i += 1) {
    flies.push({
      id: `f${i}`,
      x: 12 + rng() * 76,
      y: 12 + rng() * 76,
      gold: i < goldCount,
    });
  }
  return { lifeMs: params.lifeMs, drift: params.drift, flies };
}
