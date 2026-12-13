"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import { rotateMask, type WaterRound } from "@/games/waterworks/generate";

function isRound(value: unknown): value is WaterRound {
  return Boolean(value && typeof value === "object" && "start" in value);
}

export function WaterGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [masks, setMasks] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    setMasks(stimulus ? [...stimulus.start] : []);
    setMoves(0);
  }, [stimulus]);

  if (!stimulus) return null;
  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-base text-muted">{copy.water.how}</p>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${stimulus.size}, 52px)` }}>
        {masks.map((mask, index) => (
          <button
            key={index}
            type="button"
            aria-label={copy.water.tile}
            className="relative h-[52px] w-[52px] rounded-md bg-paper"
            onClick={() => {
              setMasks((current) => current.map((value, cell) => (cell === index ? rotateMask(value, 1) : value)));
              setMoves((value) => value + 1);
            }}
          >
            {(mask & 1) !== 0 ? <span className="absolute left-1/2 top-0 h-1/2 w-1 -translate-x-1/2 bg-mist" /> : null}
            {(mask & 2) !== 0 ? <span className="absolute right-0 top-1/2 h-1 w-1/2 -translate-y-1/2 bg-mist" /> : null}
            {(mask & 4) !== 0 ? <span className="absolute bottom-0 left-1/2 h-1/2 w-1 -translate-x-1/2 bg-mist" /> : null}
            {(mask & 8) !== 0 ? <span className="absolute left-0 top-1/2 h-1 w-1/2 -translate-y-1/2 bg-mist" /> : null}
            {stimulus.houses.includes(index) ? <span className="absolute inset-0 grid place-items-center text-xs text-onpaper">{copy.water.house}</span> : null}
          </button>
        ))}
      </div>
      <button type="button" className="min-h-14 rounded-2xl bg-lantern text-lg text-bg" onClick={() => onTrial({ masks, moves })}>
        {copy.water.flow} ({moves}/{stimulus.limit})
      </button>
    </div>
  );
}
