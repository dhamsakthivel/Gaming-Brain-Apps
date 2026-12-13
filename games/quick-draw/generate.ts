import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { drawLevel } from "@/games/quick-draw/levels";

export interface DrawRound {
  go: boolean;
  windowMs: number;
  swapped: boolean;
}

export function generateDraw(level: number, seed: number, ctx: RoundContext): DrawRound {
  const params = drawLevel(level);
  const rng = mulberry32(seed);
  const goBias = params.redRare ? 0.75 : 0.5;
  const go = rng() < goBias;
  const swapped = params.swap && ctx.trialIndex > 0 && ctx.trialIndex % 6 === 0;
  return { go: swapped ? !go : go, windowMs: params.windowMs, swapped };
}
