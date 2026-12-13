"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PlayScreen } from "@/components/PlayScreen";
import { copy } from "@/content/copy";
import type { SessionSummary } from "@/engine/session";
import { mixSeed } from "@/engine/rng";
import { GAME_ORDER } from "@/games/ids";
import { isGameId } from "@/games/load";
import { resultLine } from "@/lib/result-line";
import { commitSession, usePlayer } from "@/lib/player";
import { track } from "@/systems/analytics";

export default function FreePlayPage() {
  const params = useParams<{ game: string }>();
  const router = useRouter();
  const hydrated = usePlayer((state) => state.hydrated);
  const [seed] = useState(() => mixSeed(Date.now() >>> 0, "free"));
  const [finished, setFinished] = useState<SessionSummary | null>(null);

  const game = params.game;
  useEffect(() => {
    if (!hydrated) return;
    if (!isGameId(game)) router.replace("/");
  }, [hydrated, game, router]);

  if (!hydrated || !isGameId(game)) return <p className="p-8 text-muted">{copy.home.play}</p>;
  if (finished) return <GameResult summary={finished} />;

  return (
    <PlayScreen
      gameId={game}
      seed={seed}
      kind="free"
      onExit={() => router.push("/")}
      onComplete={(summary) => {
        const best = commitSession(summary);
        if (best && summary.metric != null) {
          track("personal_best", { game_id: summary.gameId, metric: summary.metric, seed: summary.seed });
        }
        setFinished(summary);
      }}
    />
  );
}

function GameResult({ summary }: { summary: SessionSummary }) {
  const index = GAME_ORDER.indexOf(summary.gameId);
  const next = index >= 0 ? GAME_ORDER[index + 1] : undefined;
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-5">
      <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.games[summary.gameId]}</p>
      <h1 className="font-display text-5xl">{copy.tier[summary.tier]}</h1>
      <p className="text-xl">{resultLine(summary.gameId, summary.metric)}</p>
      <p className="text-lg text-muted">
        {copy.home.hits(summary.trials.filter((trial) => trial.correct).length, summary.trials.length)}
      </p>
      {next ? (
        <Link href={`/play/${next}`} className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-lantern px-5 text-lg text-bg">
          {copy.home.nextGame(copy.games[next])}
        </Link>
      ) : null}
      <Link href="/" className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-line px-5 text-lg">
        {copy.home.allGames}
      </Link>
    </main>
  );
}
