"use client";

import { useEffect, useState } from "react";
import { VaultMark } from "@/components/Art";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { VaultRound } from "@/games/vault/generate";
import type { VaultObjectId } from "@/theme/assets";

function isRound(value: unknown): value is VaultRound {
  return Boolean(value && typeof value === "object" && "kind" in value && "items" in value);
}

export function VaultGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [cursor, setCursor] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCursor(0);
    setReady(false);
  }, [stimulus]);

  useEffect(() => {
    if (!stimulus || stimulus.kind !== "reel" || ready) return;
    if (cursor >= stimulus.items.length) {
      setReady(true);
      return;
    }
    const timer = window.setTimeout(() => setCursor((value) => value + 1), 1600);
    return () => window.clearTimeout(timer);
  }, [stimulus, cursor, ready]);

  if (!stimulus) return null;
  const showing = stimulus.kind === "reel" ? stimulus.items[Math.min(cursor, stimulus.items.length - 1)] : null;

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <p className="text-sm uppercase tracking-[0.16em] text-blossom">{copy.vault.name}</p>
        <h2 className="font-display text-3xl">{stimulus.prompt}</h2>
        {stimulus.fromDay1 ? <p className="mt-2 text-lg text-hot">{copy.vault.day1}</p> : null}
      </div>
      <div className="flex gap-2" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className={`h-16 flex-1 rounded-t-2xl border border-b-0 ${index < 2 ? "border-blossom bg-blossom/20" : "border-line bg-sunk"}`} />
        ))}
      </div>
      {stimulus.kind === "reel" && showing ? (
        <div className="card flex flex-1 flex-col items-center justify-center gap-3 p-6 text-blossom">
          <VaultMark id={showing.id} />
          <p className="text-2xl text-ink">{showing.name}</p>
          {ready ? (
            <button type="button" className="min-h-12 rounded-2xl bg-blossom px-5 text-bg" onClick={() => onTrial({ encoded: true })}>
              {copy.vault.reelDone}
            </button>
          ) : (
            <p className="text-muted">{copy.vault.reel}</p>
          )}
        </div>
      ) : (
        <div className="grid flex-1 grid-cols-2 gap-3">
          {stimulus.options.map((option) => (
            <button
              key={option.id}
              type="button"
              className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-card border border-line text-blossom"
              onClick={() => onTrial({ choiceId: option.id })}
            >
              <VaultMark id={option.id as VaultObjectId} />
              <span className="text-lg text-ink">{option.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
