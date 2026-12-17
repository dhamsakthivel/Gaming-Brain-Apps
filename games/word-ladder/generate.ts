import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { ladderLevel } from "@/games/word-ladder/levels";
import { cleanWords, shortestLadder } from "@/games/word-ladder/words";

export interface LadderRound {
  start: string;
  target: string;
  shortest: number;
  limitMs: number | null;
}

export function generateLadder(level: number, seed: number, _ctx: RoundContext): LadderRound {
  const params = ladderLevel(level);
  const rng = mulberry32(seed);
  const list = cleanWords().filter((word) => word.length === params.letters);
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const start = list[Math.floor(rng() * list.length)] ?? "cat";
    const target = list[Math.floor(rng() * list.length)] ?? "dog";
    if (start === target) continue;
    const path = shortestLadder(start, target, list);
    if (!path) continue;
    const steps = path.length - 1;
    if (steps < 2 || steps > params.steps) continue;
    return { start, target, shortest: steps, limitMs: params.limitMs };
  }
  return { start: "cat", target: "dog", shortest: 3, limitMs: params.limitMs };
}
