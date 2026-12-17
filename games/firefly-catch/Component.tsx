"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { FireflyRound } from "@/games/firefly-catch/generate";

function isRound(value: unknown): value is FireflyRound {
  return Boolean(value && typeof value === "object" && "flies" in value);
}

export function FireflyGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const tapped = useRef<string[]>([]);
  const sent = useRef(false);
  const onTrialRef = useRef(onTrial);
  onTrialRef.current = onTrial;
  const [lit, setLit] = useState<string[]>([]);

  useEffect(() => {
    tapped.current = [];
    sent.current = false;
    setLit([]);
    if (!stimulus) return;
    const fade = window.setTimeout(() => {
      if (sent.current) return;
      sent.current = true;
      onTrialRef.current({ tapped: tapped.current });
    }, stimulus.lifeMs);
    return () => window.clearTimeout(fade);
  }, [stimulus]);

  if (!stimulus) return null;
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-base text-muted">{copy.firefly.how}</p>
      <div className="relative min-h-80 flex-1 overflow-hidden rounded-card border border-line bg-sunk">
        {stimulus.flies.map((fly) => {
          const on = lit.includes(fly.id);
          return (
            <button
              key={fly.id}
              type="button"
              aria-label={fly.gold ? copy.firefly.gold : copy.firefly.leave}
              className="absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${fly.x}%`,
                top: `${fly.y}%`,
                background: fly.gold ? "var(--gold)" : fly.id.charCodeAt(1) % 2 === 0 ? "var(--mist)" : "var(--ink)",
                opacity: on ? 0.35 : 1,
              }}
              onClick={() => {
                if (sent.current || tapped.current.includes(fly.id)) return;
                tapped.current = [...tapped.current, fly.id];
                setLit(tapped.current);
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
