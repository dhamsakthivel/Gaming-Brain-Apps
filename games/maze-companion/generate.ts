import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { mazeLevel } from "@/games/maze-companion/levels";

export interface MazeRound {
  size: number;
  open: boolean[];
  start: number;
  cheese: number;
  limit: number;
  shortest: number;
  hint: number | null;
}

const STEPS = [
  { dr: -1, dc: 0 },
  { dr: 1, dc: 0 },
  { dr: 0, dc: -1 },
  { dr: 0, dc: 1 },
];

function index(size: number, row: number, col: number): number {
  return row * size + col;
}

export function shortestPath(size: number, open: readonly boolean[], start: number, goal: number): number[] {
  const queue = [start];
  const prev = new Map<number, number>();
  const seen = new Set([start]);
  while (queue.length) {
    const current = queue.shift();
    if (current == null) break;
    if (current === goal) break;
    const row = Math.floor(current / size);
    const col = current % size;
    for (const step of STEPS) {
      const nr = row + step.dr;
      const nc = col + step.dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
      const next = index(size, nr, nc);
      if (!open[next] || seen.has(next)) continue;
      seen.add(next);
      prev.set(next, current);
      queue.push(next);
    }
  }
  const path = [goal];
  let cursor = goal;
  while (cursor !== start) {
    const before = prev.get(cursor);
    if (before == null) return [];
    path.push(before);
    cursor = before;
  }
  return path.reverse();
}

export function generateMaze(level: number, seed: number, ctx: RoundContext): MazeRound {
  const params = mazeLevel(level);
  const rng = mulberry32(seed);
  const size = params.size;
  const open = Array.from({ length: size * size }, () => false);
  const visited = Array.from({ length: size * size }, () => false);
  const stack = [0];
  visited[0] = true;
  open[0] = true;
  while (stack.length) {
    const current = stack[stack.length - 1] ?? 0;
    const row = Math.floor(current / size);
    const col = current % size;
    const options = STEPS.flatMap((step) => {
      const nr = row + step.dr * 2;
      const nc = col + step.dc * 2;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) return [];
      const next = index(size, nr, nc);
      return visited[next] ? [] : [{ next, between: index(size, row + step.dr, col + step.dc) }];
    });
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const choice = options[Math.floor(rng() * options.length)];
    if (!choice) break;
    open[choice.between] = true;
    open[choice.next] = true;
    visited[choice.next] = true;
    stack.push(choice.next);
  }
  const cheese = size * size - 1;
  const path = shortestPath(size, open, 0, cheese);
  const hint = ctx.journeyDay >= 3 && path.length > 2 ? path[1] ?? null : null;
  return { size, open, start: 0, cheese, limit: Math.max(path.length, path.length - 1 + params.slack), shortest: Math.max(0, path.length - 1), hint };
}
