"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { PlanRound } from "@/games/day-planner/generate";

function isRound(value: unknown): value is PlanRound {
  return Boolean(value && typeof value === "object" && "errands" in value);
}

function clock(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  const min = minutes % 60;
  return `${hour}:${String(min).padStart(2, "0")}`;
}

export function PlanGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [order, setOrder] = useState<string[]>([]);

  useEffect(() => setOrder([]), [stimulus]);
  if (!stimulus) return null;
  const left = stimulus.errands.filter((errand) => !order.includes(errand.id));
  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-base text-muted">{copy.planner.how}</p>
      <div className="grid gap-2">
        {left.map((errand) => (
          <button key={errand.id} type="button" className="min-h-14 rounded-2xl border border-line px-4 text-left" onClick={() => setOrder((value) => [...value, errand.id])}>
            {errand.name} · {errand.place} · {clock(errand.open)}–{clock(errand.close)}
          </button>
        ))}
      </div>
      <p className="text-muted">{copy.planner.day}: {order.map((id) => stimulus.errands.find((errand) => errand.id === id)?.name).filter(Boolean).join(" → ") || "—"}</p>
      <button type="button" className="min-h-14 rounded-2xl bg-lantern text-lg text-bg" disabled={order.length !== stimulus.errands.length} onClick={() => onTrial({ order })}>
        {copy.planner.done}
      </button>
    </div>
  );
}
