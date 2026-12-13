import { copy } from "@/content/copy";
import type { GameExtras } from "@/engine/session";
import type { PlayedRound, TrialScore } from "@/games/types";
import { sameOrder, type MarketRound } from "@/games/night-market/generate";
import type { MenuId } from "@/theme/assets";

export interface MarketResponse {
  picks: string[][];
}

function isRound(value: unknown): value is MarketRound {
  if (!value || typeof value !== "object") return false;
  return "customers" in value;
}

function listNames(ids: readonly string[]): string {
  return ids
    .map((id) => copy.market.menu[id as MenuId] ?? id)
    .join(", ");
}

export function scoreMarket(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const picks = response && typeof response === "object" && "picks" in response ? response.picks : [];
  const rows = Array.isArray(picks) ? picks : [];
  let correct = round.customers.length > 0;
  let explanation: string | undefined;
  let prefix = 0;
  round.customers.forEach((customer, index) => {
    const chosen = Array.isArray(rows[index]) ? rows[index].filter((id): id is string => typeof id === "string") : [];
    const hit = sameOrder(chosen, customer.items);
    if (hit && correct) prefix += 1;
    if (!hit && correct) {
      correct = false;
      const overlap = chosen.filter((id) => customer.items.includes(id as MenuId));
      explanation =
        overlap.length > 0
          ? copy.market.partial(customer.name, listNames(overlap), listNames(customer.items))
          : copy.market.miss(customer.name, listNames(customer.items));
    }
  });
  return {
    correct,
    metricValue: correct ? round.customers.length : prefix,
    explanation,
  };
}

export function summarizeMarket(played: PlayedRound[], _endLevel: number): { metric: number | null } & GameExtras {
  let best = 0;
  let regular: GameExtras["regular"];
  let regularServed = false;
  for (const trial of played) {
    if (trial.correct) best = Math.max(best, trial.metricValue);
    if (!isRound(trial.round)) continue;
    if (trial.round.captureRegular && !regular) regular = trial.round.captureRegular;
    if (trial.correct && trial.round.customers.some((customer) => customer.regular)) regularServed = true;
  }
  return { metric: best > 0 ? best : null, regular, regularServed };
}
