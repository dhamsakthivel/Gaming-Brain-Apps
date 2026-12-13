"use client";

import { useEffect, useState } from "react";
import { SessionRunner } from "@/components/SessionRunner";
import { copy } from "@/content/copy";
import type { Mode } from "@/engine/difficulty";
import type { SessionSummary } from "@/engine/session";
import { loadGame } from "@/games/load";
import type { GameId } from "@/games/ids";
import type { GameModule } from "@/games/types";
import { usePlayer } from "@/lib/player";
import { levelMax, modeFor, openingLevel } from "@/systems/progress";
import { planForDay, type SessionKind } from "@/systems/plans";
import { journeyFlags } from "@/systems/journey";
import { localDateString } from "@/lib/dates";

export function PlayScreen({
  gameId,
  seed,
  kind,
  onComplete,
  onExit,
}: {
  gameId: GameId;
  seed: number;
  kind: SessionKind;
  onComplete: (summary: SessionSummary) => void;
  onExit: () => void;
}) {
  const data = usePlayer();
  const [game, setGame] = useState<GameModule | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    setGame(null);
    void loadGame(gameId)
      .then((loaded) => {
        if (live) setGame(loaded);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [gameId]);

  if (!data.hydrated || !game) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-lg text-muted">
        {failed ? "This game didn't load." : copy.games[gameId]}
      </div>
    );
  }

  const progress = data.games[gameId];
  const opening = openingLevel(progress, gameId);
  const zone = data.timezone || "UTC";
  const today = localDateString(new Date(), zone);
  const first = localDateString(new Date(data.createdAt), zone);
  const flags = journeyFlags(first, today, data.revealSeen);
  const mode: Mode = modeFor(data, gameId);
  const plan = planForDay(gameId, kind, flags.day, data.vault, today);

  return (
    <SessionRunner
      key={`${gameId}-${seed}-${kind}`}
      game={game}
      seed={seed}
      kind={kind}
      startLevel={Math.min(opening.level, levelMax(gameId))}
      correctRun={progress.correctRun}
      mode={mode}
      plan={plan}
      onComplete={onComplete}
      onExit={onExit}
    />
  );
}
