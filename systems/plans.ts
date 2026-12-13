import type { PlanCounts } from "@/engine/difficulty";
import { dueCards } from "@/engine/spaced";
import type { VaultCard } from "@/engine/spaced";
import type { GameId } from "@/games/ids";

export type SessionKind = "placement" | "daily" | "free" | "challenge";

const STANDARD: Record<SessionKind, PlanCounts> = {
  daily: { warmup: 1, core: 3, boss: 1, cooldown: 1 },
  free: { warmup: 1, core: 4, boss: 1, cooldown: 1 },
  placement: { warmup: 1, core: 2, boss: 0, cooldown: 1 },
  challenge: { warmup: 0, core: 2, boss: 0, cooldown: 1 },
};

const PLANS: Partial<Record<GameId, Record<SessionKind, PlanCounts>>> = {
  "radar-rush": {
    daily: { warmup: 2, core: 5, boss: 2, cooldown: 2 },
    free: { warmup: 2, core: 6, boss: 2, cooldown: 2 },
    placement: { warmup: 1, core: 4, boss: 0, cooldown: 1 },
    challenge: { warmup: 1, core: 4, boss: 1, cooldown: 1 },
  },
  "night-market": {
    daily: { warmup: 1, core: 1, boss: 1, cooldown: 1 },
    free: { warmup: 1, core: 3, boss: 1, cooldown: 1 },
    placement: { warmup: 1, core: 2, boss: 0, cooldown: 1 },
    challenge: { warmup: 0, core: 1, boss: 0, cooldown: 1 },
  },
  switchback: {
    daily: { warmup: 2, core: 8, boss: 3, cooldown: 2 },
    free: { warmup: 2, core: 12, boss: 4, cooldown: 2 },
    placement: { warmup: 1, core: 10, boss: 0, cooldown: 2 },
    challenge: { warmup: 1, core: 6, boss: 2, cooldown: 1 },
  },
  "fold-up": {
    daily: { warmup: 1, core: 2, boss: 1, cooldown: 1 },
    free: { warmup: 1, core: 3, boss: 1, cooldown: 1 },
    placement: { warmup: 1, core: 3, boss: 0, cooldown: 1 },
    challenge: { warmup: 0, core: 2, boss: 1, cooldown: 1 },
  },
  "maze-companion": STANDARD,
  waterworks: STANDARD,
  "day-planner": STANDARD,
  "rule-detective": STANDARD,
};

export function planFor(
  game: GameId,
  kind: SessionKind,
  vault: readonly VaultCard[] = [],
  today = "2026-01-01",
): PlanCounts {
  if (game === "vault") {
    const due = dueCards(vault, today).length;
    if (due === 0) return { warmup: 1, core: 0, boss: 0, cooldown: 1 };
    const reviews = Math.min(4, due);
    if (kind === "placement") return { warmup: 1, core: reviews, boss: 0, cooldown: 1 };
    return { warmup: 1, core: Math.max(1, reviews - 1), boss: due > 2 ? 1 : 0, cooldown: 1 };
  }
  return PLANS[game]?.[kind] ?? STANDARD[kind];
}

/** Night 2 uses a slightly longer Radar core so a personal best is likely. */
export function planForDay(game: GameId, kind: SessionKind, journeyDay: number, vault: readonly VaultCard[], today: string): PlanCounts {
  const plan = planFor(game, kind, vault, today);
  if (kind === "daily" && journeyDay === 2 && game === "radar-rush") {
    return { ...plan, core: plan.core + 3 };
  }
  return plan;
}
