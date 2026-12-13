"use client";

import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { RuleRound } from "@/games/rule-detective/generate";

function isRound(value: unknown): value is RuleRound {
  return Boolean(value && typeof value === "object" && "cards" in value);
}

export function RuleGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  if (!stimulus) return null;
  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-base text-muted">{copy.detective.how}</p>
      <div className="grid grid-cols-4 gap-2">
        {stimulus.cards.map((card, index) => (
          <div key={index} className="card p-2 text-center text-sm">
            <p>{card.count} {copy.detective.shapes[card.shape]}</p>
            <p className="text-muted">{copy.detective.colors[card.color]}</p>
            <p className={card.stamp ? "text-mist" : "text-hot"}>{card.stamp ? copy.detective.yes : copy.detective.no}</p>
          </div>
        ))}
      </div>
      <p className="text-lg">{copy.detective.nameIt}</p>
      <div className="grid gap-2">
        {stimulus.options.map((id) => (
          <button key={id} type="button" className="min-h-12 rounded-2xl border border-line text-left px-4" onClick={() => onTrial({ ruleId: id })}>
            {copy.detective.rules[id as keyof typeof copy.detective.rules] ?? id}
          </button>
        ))}
      </div>
    </div>
  );
}
