import { dailySeed, mixSeed, mulberry32 } from "@/engine/rng";
import { utcDateString } from "@/lib/dates";
import type { GameId } from "@/games/ids";
import { GAME_ORDER, MEMORY_GAMES, MINDSET_GAMES, PACE_FOR_GAME, REFLEX_GAMES, SPEED_GAMES, STAT_FOR_GAME } from "@/games/ids";

export function worldSeedFor(date = new Date()): { utcDate: string; seed: number } {
  const utcDate = utcDateString(date);
  return { utcDate, seed: dailySeed(utcDate) };
}

export function seededGame(world: number, game: GameId): number {
  return mixSeed(world, game);
}

export function dailyGameSeeds(world: number): Record<GameId, number> {
  return Object.fromEntries(GAME_ORDER.map((id) => [id, seededGame(world, id)])) as Record<GameId, number>;
}

function pickOne<T>(rng: () => number, rows: readonly T[]): T {
  return rows[Math.floor(rng() * rows.length)] ?? rows[0]!;
}

function shuffle<T>(rng: () => number, rows: readonly T[]): T[] {
  const copy = [...rows];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const a = copy[i]!;
    const b = copy[j]!;
    copy[i] = b;
    copy[j] = a;
  }
  return copy;
}

/** Five games for one UTC day. Same seed, same five, everywhere. */
export function dailyRoster(seed: number): GameId[] {
  const rng = mulberry32(seed);
  const reflex = pickOne(rng, REFLEX_GAMES);
  const memory = pickOne(rng, MEMORY_GAMES);
  const chosen: GameId[] = [reflex, memory];
  const pool = shuffle(rng, GAME_ORDER.filter((id) => id !== reflex && id !== memory));
  for (const candidate of pool) {
    if (chosen.length >= 5) break;
    const stat = STAT_FOR_GAME[candidate];
    const count = chosen.filter((id) => STAT_FOR_GAME[id] === stat).length;
    if (count >= 2) continue;
    const mindset = chosen.filter((id) => MINDSET_GAMES.includes(id)).length;
    if (MINDSET_GAMES.includes(candidate) && mindset >= 1) continue;
    chosen.push(candidate);
  }
  const order = shuffle(rng, chosen);
  const speed = order.filter((id) => SPEED_GAMES.includes(id));
  const rest = order.filter((id) => !SPEED_GAMES.includes(id));
  if (speed.length < 2) return separatePace(order);
  const first = speed[0]!;
  const second = speed[1]!;
  const bridge = rest[0];
  if (!bridge) return order;
  return separatePace([first, bridge, second, ...rest.slice(1)]);
}

function separatePace(order: GameId[]): GameId[] {
  const next = [...order];
  for (let i = 1; i < next.length; i += 1) {
    if (PACE_FOR_GAME[next[i]!] !== PACE_FOR_GAME[next[i - 1]!]) continue;
    const swap = next.findIndex((id, index) => index > i && PACE_FOR_GAME[id] !== PACE_FOR_GAME[next[i - 1]!]);
    if (swap < 0) continue;
    const moved = next[swap]!;
    next[swap] = next[i]!;
    next[i] = moved;
  }
  return next;
}

export const DAILY_COUNT = 5;

export { GAME_ORDER };
