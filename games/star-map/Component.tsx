"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { StarRound } from "@/games/star-map/generate";

function isRound(value: unknown): value is StarRound {
  return Boolean(value && typeof value === "object" && "order" in value);
}

export function StarGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [cursor, setCursor] = useState(0);
  const [recall, setRecall] = useState(false);
  const [taps, setTaps] = useState<number[]>([]);

  useEffect(() => {
    setCursor(0);
    setRecall(false);
    setTaps([]);
  }, [stimulus]);

  useEffect(() => {
    if (!stimulus || recall) return;
    if (cursor >= stimulus.order.length) {
      setRecall(true);
      return;
    }
    const timer = window.setTimeout(() => setCursor((value) => value + 1), 700);
    return () => window.clearTimeout(timer);
  }, [stimulus, cursor, recall]);

  if (!stimulus) return null;
  const showing = recall ? null : stimulus.order[cursor];
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-base text-muted">{recall ? (stimulus.reverse ? copy.star.reverse : copy.star.draw) : copy.star.watch}</p>
      <div className="relative min-h-80 flex-1 rounded-card border border-line bg-sunk">
        {stimulus.stars.map((star) => {
          const on = showing === star.id || taps.includes(star.id);
          return (
            <button
              key={star.id}
              type="button"
              aria-label={copy.star.star}
              disabled={!recall}
              className="absolute h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line"
              style={{ left: `${star.x}%`, top: `${star.y}%`, background: on ? "var(--gold)" : "var(--bg-raised)" }}
              onClick={() => {
                if (!recall || taps.includes(star.id)) return;
                const next = [...taps, star.id];
                setTaps(next);
                if (next.length >= stimulus.order.length) onTrial({ order: next });
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
