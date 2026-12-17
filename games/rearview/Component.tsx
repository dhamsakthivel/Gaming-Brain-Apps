"use client";

import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { RearRound } from "@/games/rearview/generate";

function isRound(value: unknown): value is RearRound {
  return Boolean(value && typeof value === "object" && "current" in value);
}

const FILL: Record<string, string> = { gold: "var(--gold)", mist: "var(--mist)", iris: "var(--iris)" };

export function RearGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  if (!stimulus) return null;
  const sign = stimulus.current;
  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <p className="text-base text-muted">{copy.rear.how(stimulus.n)}</p>
      <div
        className="grid h-36 w-36 place-items-center"
        style={{
          borderRadius: sign.shape === "circle" ? 999 : sign.shape === "diamond" ? 8 : 16,
          background: FILL[sign.color] ?? "var(--gold)",
          transform: sign.shape === "diamond" ? "rotate(45deg)" : undefined,
        }}
        aria-label={`${sign.color} ${sign.shape}`}
      />
      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        <button type="button" className="min-h-14 rounded-2xl bg-ink text-lg text-bg" onClick={() => onTrial({ match: true })}>
          {copy.rear.match}
        </button>
        <button type="button" className="min-h-14 rounded-2xl border border-line text-lg" onClick={() => onTrial({ match: false })}>
          {copy.rear.fresh}
        </button>
      </div>
    </div>
  );
}
