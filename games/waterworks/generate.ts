import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { waterLevel } from "@/games/waterworks/levels";

export interface WaterRound {
  size: number;
  solved: number[];
  start: number[];
  houses: number[];
  limit: number;
}

const DIRS = [
  { bit: 1, dr: -1, dc: 0, opposite: 4 },
  { bit: 2, dr: 0, dc: 1, opposite: 8 },
  { bit: 4, dr: 1, dc: 0, opposite: 1 },
  { bit: 8, dr: 0, dc: -1, opposite: 2 },
];

export function rotateMask(mask: number, turns: number): number {
  let next = mask;
  for (let i = 0; i < ((turns % 4) + 4) % 4; i += 1) {
    next = ((next << 1) & 15) | ((next & 8) >> 3);
  }
  return next;
}

export function connected(size: number, masks: readonly number[], houses: readonly number[]): boolean {
  const seen = new Set<number>([0]);
  const queue = [0];
  while (queue.length) {
    const index = queue.shift();
    if (index == null) break;
    const row = Math.floor(index / size);
    const col = index % size;
    const mask = masks[index] ?? 0;
    for (const dir of DIRS) {
      if ((mask & dir.bit) === 0) continue;
      const nr = row + dir.dr;
      const nc = col + dir.dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
      const next = nr * size + nc;
      const other = masks[next] ?? 0;
      if ((other & dir.opposite) === 0 || seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return houses.every((house) => seen.has(house));
}

export function generateWater(level: number, seed: number, _ctx: RoundContext): WaterRound {
  const params = waterLevel(level);
  const rng = mulberry32(seed);
  const size = params.size;
  const masks = Array.from({ length: size * size }, () => 0);
  const parent = Array.from({ length: size * size }, (_, index) => index);
  const find = (id: number): number => (parent[id] === id ? id : (parent[id] = find(parent[id]!)));
  const edges: [number, number, number][] = [];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const index = row * size + col;
      if (col + 1 < size) edges.push([index, index + 1, 2]);
      if (row + 1 < size) edges.push([index, index + size, 4]);
    }
  }
  for (let i = edges.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const a = edges[i]!;
    const b = edges[j]!;
    edges[i] = b;
    edges[j] = a;
  }
  for (const [a, b, bit] of edges) {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) continue;
    parent[ra] = rb;
    masks[a] = (masks[a] ?? 0) | bit;
    const back = bit === 2 ? 8 : 1;
    masks[b] = (masks[b] ?? 0) | back;
  }
  const houses: number[] = [];
  for (let i = size * size - 1; i > 0 && houses.length < params.houses; i -= 1) houses.push(i);
  const start = masks.map((mask) => (mask === 0 ? 0 : 1 + Math.floor(rng() * 3)));
  const shown = masks.map((mask, index) => rotateMask(mask, start[index] ?? 0));
  const turns = start.reduce((sum, turn) => sum + Math.min(turn, 4 - turn), 0);
  return { size, solved: masks, start: shown, houses, limit: turns + params.slack };
}

export function turnsFrom(solved: readonly number[], current: readonly number[]): number {
  return solved.reduce((sum, mask, index) => {
    let turns = 0;
    let cursor = current[index] ?? 0;
    while (cursor !== mask && turns < 4) {
      cursor = rotateMask(cursor, 1);
      turns += 1;
    }
    return sum + Math.min(turns, 4 - turns);
  }, 0);
}
