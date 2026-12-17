"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { LadderRound } from "@/games/word-ladder/generate";
import { legalStep } from "@/games/word-ladder/score";

function isRound(value: unknown): value is LadderRound {
  return Boolean(value && typeof value === "object" && "start" in value);
}

export function LadderGame({ round, mode, phase, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [path, setPath] = useState<string[]>(stimulus ? [stimulus.start] : []);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!stimulus) return;
    setPath([stimulus.start]);
    setDraft("");
    setNote(null);
  }, [stimulus]);

  if (!stimulus) return null;
  const current = path[path.length - 1] ?? stimulus.start;
  const timed = stimulus.limitMs != null && mode !== "steady" && phase !== "warmup" && phase !== "cooldown";
  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-base text-muted">{copy.ladder.how}</p>
      <p className="font-display text-4xl">{current} → {stimulus.target}</p>
      <p className="text-muted">{path.join(" · ")}</p>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const next = draft.trim().toLowerCase();
          if (!legalStep(current, next)) {
            setNote(copy.ladder.notAWord);
            return;
          }
          const grown = [...path, next];
          setPath(grown);
          setDraft("");
          setNote(null);
          if (next === stimulus.target) onTrial({ path: grown, timed });
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={current.length}
          aria-label={copy.ladder.input}
          className="min-h-12 flex-1 rounded-2xl border border-line bg-sunk px-3 text-lg"
        />
        <button type="submit" className="min-h-12 rounded-2xl bg-lantern px-4 text-bg">{copy.ladder.step}</button>
      </form>
      {note ? <p>{note}</p> : null}
    </div>
  );
}
