"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { DrawRound } from "@/games/quick-draw/generate";

function isRound(value: unknown): value is DrawRound {
  return Boolean(value && typeof value === "object" && "go" in value);
}

export function DrawGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const sent = useRef(false);
  const onTrialRef = useRef(onTrial);
  onTrialRef.current = onTrial;
  const born = useRef(0);
  const [left, setLeft] = useState(stimulus?.windowMs ?? 0);

  useEffect(() => {
    sent.current = false;
    born.current = performance.now();
    setLeft(stimulus?.windowMs ?? 0);
    if (!stimulus) return;
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - born.current;
      setLeft(Math.max(0, stimulus.windowMs - elapsed));
      if (elapsed >= stimulus.windowMs && !sent.current) {
        sent.current = true;
        onTrialRef.current({ tapped: false, responseMs: stimulus.windowMs });
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, [stimulus]);

  if (!stimulus) return null;
  const go = stimulus.go;
  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <p className="text-base text-muted">{stimulus.swapped ? copy.draw.swap : copy.draw.how}</p>
      <div
        className="grid h-40 w-40 place-items-center text-2xl"
        style={{
          borderRadius: go ? 999 : 12,
          background: go ? "var(--mist)" : "var(--lantern)",
          color: "var(--bg)",
        }}
      >
        {go ? copy.draw.green : copy.draw.red}
      </div>
      <p className="text-lg tabular-nums text-hot">{(left / 1000).toFixed(1)}</p>
      <button
        type="button"
        className="min-h-14 w-full max-w-xs rounded-2xl bg-ink text-lg text-bg"
        onClick={() => {
          if (sent.current) return;
          sent.current = true;
          onTrial({ tapped: true, responseMs: Math.round(performance.now() - born.current) });
        }}
      >
        {copy.draw.tap}
      </button>
    </div>
  );
}
