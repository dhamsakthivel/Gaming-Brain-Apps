"use client";

import { useEffect, useState } from "react";
import { FoldLesson } from "@/components/FoldLesson";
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
  const [startedFor, setStartedFor] = useState<GameId | null>(null);
  const ready = startedFor === gameId;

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

  if (!ready) {
    return <HowTo gameId={gameId} onStart={() => setStartedFor(gameId)} onExit={onExit} />;
  }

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

function HowTo({ gameId, onStart, onExit }: { gameId: GameId; onStart: () => void; onExit: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 py-8">
      <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.games[gameId]}</p>
      <h1 className="mt-2 font-display text-5xl">{copy.instruct.title}</h1>
      <h2 className="mt-6 text-sm uppercase tracking-[0.16em] text-muted">{copy.instruct.goalLabel}</h2>
      <p className="mt-2 text-lg">{copy.instruct.goal[gameId]}</p>
      <h2 className="mt-6 text-sm uppercase tracking-[0.16em] text-muted">{copy.instruct.rulesLabel}</h2>
      <ol className="mt-3 list-decimal space-y-3 pl-5 text-lg">
        {copy.instruct.steps[gameId].map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {gameId === "fold-up" ? <FoldLesson /> : null}
      <h2 className="mt-6 text-sm uppercase tracking-[0.16em] text-muted">{copy.instruct.exampleLabel}</h2>
      <p className="mt-2 text-lg text-hot">{copy.instruct.example[gameId]}</p>
      <button type="button" className="mt-6 min-h-14 rounded-2xl bg-lantern px-5 text-lg text-bg" onClick={onStart}>
        {copy.instruct.start}
      </button>
      <button type="button" className="mt-3 min-h-12 text-base text-muted" onClick={onExit}>
        {copy.a11y.back}
      </button>
    </main>
  );
}
