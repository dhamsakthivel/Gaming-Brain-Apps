"use client";

import Link from "next/link";
import { useState } from "react";
import { PlayScreen } from "@/components/PlayScreen";
import { copy } from "@/content/copy";
import { mixSeed } from "@/engine/rng";
import type { GameId } from "@/games/ids";
import { PLACEMENT_GAMES } from "@/systems/journey";
import { commitSession, usePlayer } from "@/lib/player";
import { track } from "@/systems/analytics";
import { statForMetric } from "@/systems/metrics";

export function PlacementScreen() {
  const data = usePlayer();
  const [index, setIndex] = useState(() => {
    if (!data.hydrated) return 0;
    const done = PLACEMENT_GAMES.findIndex((id) => data.games[id].sessionsCompleted === 0);
    return done < 0 ? PLACEMENT_GAMES.length : done;
  });
  const [started, setStarted] = useState(false);

  if (!data.hydrated) return <p className="p-8 text-muted">{copy.placement.eyebrow}</p>;
  if (data.placementDone || index >= PLACEMENT_GAMES.length) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.placement.eyebrow}</p>
        <h1 className="mt-2 font-display text-5xl">{copy.placement.doneTitle}</h1>
        <p className="mt-3 text-lg text-muted">{copy.placement.doneBody}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {PLACEMENT_GAMES.map((id) => {
            const metric = data.games[id].day1Metric;
            return (
              <article key={id} className="card p-4">
                <p className="text-muted">{copy.games[id]}</p>
                <p className="font-display text-4xl">{openingLine(id, metric)}</p>
              </article>
            );
          })}
        </div>
        <Link href="/" className="mt-6 inline-flex min-h-14 items-center rounded-2xl bg-lantern px-5 text-lg text-bg">
          {copy.placement.home}
        </Link>
      </main>
    );
  }

  const gameId = PLACEMENT_GAMES[index];
  if (!gameId) return null;
  if (!started) {
    const fresh = index === 0 && data.games[gameId].sessionsCompleted === 0;
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-5">
        <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.placement.eyebrow}</p>
        <h1 className="mt-2 font-display text-5xl">{fresh ? copy.placement.title : copy.placement.next(copy.games[gameId])}</h1>
        <p className="mt-3 text-lg text-muted">{fresh ? copy.placement.body : copy.daily.breath}</p>
        <button
          type="button"
          className="mt-6 min-h-14 rounded-2xl bg-lantern px-5 text-lg text-bg"
          onClick={() => {
            if (fresh) track("placement_started", {});
            setStarted(true);
          }}
        >
          {fresh ? copy.placement.begin : copy.daily.skip}
        </button>
      </main>
    );
  }

  return (
    <PlayScreen
      gameId={gameId}
      seed={mixSeed(hashId(data.anonId), gameId)}
      kind="placement"
      onExit={() => {
        window.location.href = "/";
      }}
      onComplete={(summary) => {
        commitSession(summary);
        const next = index + 1;
        if (next >= PLACEMENT_GAMES.length) track("placement_completed", {});
        setIndex(next);
        setStarted(false);
      }}
    />
  );
}

function openingLine(id: GameId, metric: number | null): string {
  if (metric == null) return copy.stats.warming;
  const stat = statForMetric(id, metric);
  const raw =
    id === "radar-rush"
      ? copy.radar.metric(Math.round(metric))
      : id === "night-market"
        ? copy.market.metric(Math.round(metric))
        : id === "switchback"
          ? copy.switch.metric(Math.round(metric))
          : id === "fold-up"
            ? copy.fold.metric(Math.round(metric))
            : copy.vault.metric(Math.round(metric));
  return stat < 36 ? `${copy.stats.warming} · ${raw}` : raw;
}

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 33 + id.charCodeAt(i)) >>> 0;
  return h;
}
