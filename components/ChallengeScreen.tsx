"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PlayScreen } from "@/components/PlayScreen";
import { copy } from "@/content/copy";
import { GAME_ORDER } from "@/games/ids";
import type { GameId } from "@/games/ids";
import { isGameId } from "@/games/load";
import { commitSession, usePlayer } from "@/lib/player";
import { track } from "@/systems/analytics";
import { dailyGameSeeds } from "@/systems/daily";

export function ChallengeScreen({ seed, game, metric, betterIs }: { seed: number; game?: string; metric?: number; betterIs?: string }) {
  const data = usePlayer();
  const gameId: GameId = game && isGameId(game) ? game : "radar-rush";
  const [summary, setSummary] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    track("share_link_opened", { seed });
  }, [seed]);

  if (!data.hydrated) return <p className="p-8 text-muted">{copy.challenge.title}</p>;

  if (summary != null) {
    const higher = betterIs !== "lower";
    const theirs = metric;
    let line: string = copy.challenge.tie;
    if (theirs != null) {
      const youWin = higher ? summary > theirs : summary < theirs;
      const tie = summary === theirs;
      line = tie ? copy.challenge.tie : youWin ? (higher ? copy.challenge.higherYou : copy.challenge.ahead) : higher ? copy.challenge.higherThem : copy.challenge.behind;
    }
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="font-display text-5xl">{copy.challenge.result}</h1>
        <p className="mt-4 text-2xl">{line}</p>
        <p className="mt-2 text-muted">
          {copy.challenge.you}: {summary}
          {theirs != null ? ` · ${copy.challenge.them}: ${theirs}` : ""}
        </p>
        <Link href="/" className="mt-6 inline-flex min-h-12 items-center text-lantern">{copy.a11y.navHome}</Link>
      </main>
    );
  }

  if (!playing) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-5">
        <p className="text-sm uppercase tracking-[0.16em] text-iris">{copy.share.opened}</p>
        <h1 className="mt-2 font-display text-5xl">{copy.challenge.title}</h1>
        <p className="mt-3 text-lg text-muted">{copy.challenge.body}</p>
        <p className="mt-2 text-muted">{copy.games[gameId]}</p>
        <button
          type="button"
          className="mt-6 min-h-14 rounded-2xl bg-iris px-5 text-lg text-bg"
          onClick={() => {
            track("duel_started", { seed, game_id: gameId });
            setPlaying(true);
          }}
        >
          {copy.challenge.play}
        </button>
      </main>
    );
  }

  const seeds = dailyGameSeeds(seed);
  return (
    <PlayScreen
      gameId={gameId}
      seed={game ? seeds[gameId] : seed}
      kind="challenge"
      onExit={() => setPlaying(false)}
      onComplete={(result) => {
        commitSession(result);
        setSummary(result.metric ?? result.endLevel);
      }}
    />
  );
}

export { GAME_ORDER };
