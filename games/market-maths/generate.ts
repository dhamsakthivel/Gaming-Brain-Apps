import { mulberry32 } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { mathsLevel } from "@/games/market-maths/levels";

export interface MathsRound {
  names: string[];
  prices: number[];
  total: number;
  paid: number;
  change: number;
  patienceMs: number;
  symbol: string;
}

export function generateMaths(level: number, seed: number, _ctx: RoundContext): MathsRound {
  const params = mathsLevel(level);
  const rng = mulberry32(seed);
  const goods = ["Bun", "Tea", "Pear", "Soap", "Rice", "Milk"];
  const names: string[] = [];
  const prices: number[] = [];
  for (let i = 0; i < params.items; i += 1) {
    names.push(goods[i % goods.length] ?? "Bun");
    const whole = 1 + Math.floor(rng() * 8);
    const cents = params.decimals ? Math.floor(rng() * 4) * 25 : 0;
    prices.push(whole + cents / 100);
  }
  const raw = prices.reduce((sum, price) => sum + price, 0);
  const total = params.tax ? Math.round(raw * 1.05 * 100) / 100 : Math.round(raw * 100) / 100;
  const paid = Math.ceil(total / 5) * 5;
  const change = Math.round((paid - total) * 100) / 100;
  return { names, prices, total, paid, change, patienceMs: params.patienceMs, symbol: "$" };
}
