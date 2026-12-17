"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { MazeRound } from "@/games/maze-companion/generate";
import { track } from "@/systems/analytics";

function isRound(value: unknown): value is MazeRound {
  return Boolean(value && typeof value === "object" && "open" in value);
}

export function MazeGame({ round, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [cell, setCell] = useState(0);
  const [moves, setMoves] = useState(0);
  const [hinted, setHinted] = useState(false);

  useEffect(() => {
    setCell(stimulus?.start ?? 0);
    setMoves(0);
    setHinted(false);
  }, [stimulus]);

  if (!stimulus) return null;
  const size = stimulus.size;
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-base text-muted">{copy.maze.how}</p>
      {stimulus.hint != null && cell === stimulus.start ? <p className="text-hot">{copy.maze.hint}</p> : null}
      <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1.4rem))` }}>
        {stimulus.open.map((open, index) => {
          const here = index === cell;
          const cheese = index === stimulus.cheese;
          const hint = index === stimulus.hint && cell === stimulus.start;
          return (
            <button
              key={index}
              type="button"
              disabled={!open}
              aria-label={cheese ? copy.maze.cheese : copy.maze.cell}
              className="h-6 w-full"
              style={{ background: open ? (here ? "var(--lantern)" : hint ? "var(--gold)" : "var(--bg-raised)") : "var(--bg)" }}
              onClick={() => {
                if (!open) return;
                const row = Math.floor(cell / size);
                const col = cell % size;
                const nrow = Math.floor(index / size);
                const ncol = index % size;
                const adjacent = Math.abs(row - nrow) + Math.abs(col - ncol) === 1;
                if (!adjacent && index !== cell) return;
                if (hint && !hinted) {
                  setHinted(true);
                  track("companion_shortcut_shown", { game_id: "maze-companion" });
                }
                const nextMoves = index === cell ? moves : moves + 1;
                setCell(index);
                setMoves(nextMoves);
                if (index === stimulus.cheese) onTrial({ solved: true, moves: nextMoves });
              }}
            >
              {cheese ? "·" : ""}
            </button>
          );
        })}
      </div>
      <p className="text-muted">{copy.maze.moves(moves, stimulus.limit)}</p>
    </div>
  );
}
