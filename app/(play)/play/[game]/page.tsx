"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Paywall } from "@/components/Paywall";
import { PlayScreen } from "@/components/PlayScreen";
import { copy } from "@/content/copy";
import { mixSeed } from "@/engine/rng";
import { isGameId } from "@/games/load";
import { commitSession, usePlayer } from "@/lib/player";
import { isPremium } from "@/systems/progress";
import { track } from "@/systems/analytics";

export default function FreePlayPage() {
  const params = useParams<{ game: string }>();
  const router = useRouter();
  const hydrated = usePlayer((state) => state.hydrated);
  const premium = usePlayer((state) => isPremium(state.subscription));
  const placementDone = usePlayer((state) => state.placementDone);
  const [seed] = useState(() => mixSeed(Date.now() >>> 0, "free"));

  const game = params.game;
  useEffect(() => {
    if (!hydrated) return;
    if (!isGameId(game)) router.replace("/");
    else if (!placementDone) router.replace("/placement");
  }, [hydrated, game, placementDone, router]);

  if (!hydrated || !isGameId(game) || !placementDone) return <p className="p-8 text-muted">{copy.home.freePlay}</p>;
  if (!premium) {
    return (
      <main className="mx-auto max-w-xl px-4 py-8">
        <Paywall onClose={() => router.push("/")} />
      </main>
    );
  }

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
        router.push("/stats");
      }}
    />
  );
}
