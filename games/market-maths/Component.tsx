"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { MathsRound } from "@/games/market-maths/generate";

function isRound(value: unknown): value is MathsRound {
  return Boolean(value && typeof value === "object" && "prices" in value);
}

const COINS = [0.25, 1, 5];

export function MathsGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [change, setChange] = useState(0);
  const [totalGuess, setTotalGuess] = useState<number | null>(null);

  useEffect(() => {
    setChange(0);
    setTotalGuess(null);
  }, [stimulus]);

  if (!stimulus) return null;
  const options = [stimulus.total, stimulus.total + 1, Math.max(0, stimulus.total - 1), stimulus.total + 0.5]
    .map((value) => Math.round(value * 100) / 100);
  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-base text-muted">{copy.maths.how}</p>
      <ul>
        {stimulus.names.map((name, index) => (
          <li key={name} className="text-lg">{name} {stimulus.symbol}{stimulus.prices[index]?.toFixed(2)}</li>
        ))}
      </ul>
      <p>{copy.maths.paid(stimulus.symbol, stimulus.paid)}</p>
      <div className="grid grid-cols-2 gap-2">
        {options.map((value) => (
          <button key={value} type="button" className={`min-h-12 rounded-2xl border ${totalGuess === value ? "border-lantern" : "border-line"}`} onClick={() => setTotalGuess(value)}>
            {stimulus.symbol}{value.toFixed(2)}
          </button>
        ))}
      </div>
      <p>{copy.maths.change} {stimulus.symbol}{change.toFixed(2)}</p>
      <div className="flex gap-2">
        {COINS.map((coin) => (
          <button key={coin} type="button" className="min-h-12 flex-1 rounded-2xl border border-line" onClick={() => setChange((value) => Math.round((value + coin) * 100) / 100)}>
            {stimulus.symbol}{coin < 1 ? coin.toFixed(2) : coin}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="min-h-14 rounded-2xl bg-lantern text-lg text-bg"
        onClick={() => onTrial({ total: totalGuess ?? -1, change })}
      >
        {copy.maths.give}
      </button>
    </div>
  );
}
