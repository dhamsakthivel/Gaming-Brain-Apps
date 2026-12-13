"use client";

import Link from "next/link";
import { useState } from "react";
import { LegalLine, TopBar } from "@/components/Chrome";
import { Paywall } from "@/components/Paywall";
import { PlayScreen } from "@/components/PlayScreen";
import { copy } from "@/content/copy";
import type { GameId } from "@/games/ids";
import { clearDraft, commitDaily, commitSession, playerToday, saveDraft, usePlayer } from "@/lib/player";
import { dailyGameSeeds, dailyRoster, worldSeedFor } from "@/systems/daily";
import { track } from "@/systems/analytics";
import type { DailyGameTile } from "@/systems/progress";
import { isPremium } from "@/systems/progress";

export function DailyScreen() {
  const data = usePlayer();
  const today = data.hydrated ? playerToday() : "";
  const world = worldSeedFor();
  const existing = data.dailyDraft?.date === today ? data.dailyDraft.tiles : [];
  const [index, setIndex] = useState(existing.length);
  const [tiles, setTiles] = useState<DailyGameTile[]>(existing);
  const [breath, setBreath] = useState(false);
  const roster = dailyRoster(world.seed);
  const [done, setDone] = useState((data.dailyByDate[today]?.games.length ?? 0) >= roster.length);

  if (!data.hydrated) return <p className="p-8 text-lg text-muted">{copy.daily.eyebrow}</p>;
  if (!data.placementDone) {
    return (
      <main className="min-h-dvh">
        <TopBar />
        <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-6">
          <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.daily.eyebrow}</p>
          <h1 className="font-display text-5xl">{copy.home.placement}</h1>
          <p className="text-lg text-muted">{copy.daily.locked}</p>
          <Link href="/placement" className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-lantern px-5 text-lg text-bg">
            {copy.placement.begin}
          </Link>
        </div>
        <LegalLine />
      </main>
    );
  }
  if (done) return <DailyDone tiles={data.dailyByDate[today]?.games ?? tiles} seed={world.seed} roster={roster} premium={isPremium(data.subscription)} />;

  const gameId = roster[index];
  if (!gameId) return <DailyDone tiles={tiles} seed={world.seed} roster={roster} premium={isPremium(data.subscription)} />;
  if (breath) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-5">
        <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.daily.breath}</p>
        <h1 className="mt-2 font-display text-5xl">{copy.daily.next(copy.games[gameId])}</h1>
        <button type="button" className="mt-6 min-h-14 rounded-2xl bg-lantern px-5 text-lg text-bg" onClick={() => setBreath(false)}>
          {copy.daily.skip}
        </button>
      </main>
    );
  }

  const seeds = dailyGameSeeds(world.seed);
  return (
    <PlayScreen
      gameId={gameId}
      seed={seeds[gameId]}
      kind="daily"
      onExit={() => {
        window.location.href = "/";
      }}
      onComplete={(summary) => {
        const best = commitSession(summary);
        if (best && summary.metric != null) track("personal_best", { game_id: summary.gameId, metric: summary.metric, seed: summary.seed });
        const tile: DailyGameTile = { gameId: summary.gameId, tier: summary.tier, metric: summary.metric };
        const nextTiles = [...tiles, tile];
        setTiles(nextTiles);
        if (index + 1 >= roster.length) {
          const result = commitDaily({ date: today, seed: world.seed, games: nextTiles }, new Date().toISOString());
          clearDraft();
          track("daily_run_completed", { seed: world.seed });
          if (result.streakKind === "extended" || result.streakKind === "started") track("streak_extended", { current: result.data.streak.current });
          if (result.streakKind === "freeze") track("streak_freeze_used", {});
          setDone(true);
          return;
        }
        saveDraft(today, world.seed, nextTiles);
        setIndex((value) => value + 1);
        setBreath(true);
      }}
    />
  );
}

function DailyDone({ tiles, seed, roster, premium }: { tiles: DailyGameTile[]; seed: number; roster: GameId[]; premium: boolean }) {
  const [offer, setOffer] = useState(!premium);
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-8">
      <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.daily.eyebrow}</p>
      <h1 className="font-display text-5xl">{copy.daily.doneTitle}</h1>
      <p className="text-lg text-muted">{copy.daily.doneBody}</p>
      <div className="grid grid-cols-5 gap-2">
        {roster.map((id) => {
          const tile = tiles.find((item) => item.gameId === id);
          return (
            <div key={id} className="card flex aspect-square flex-col items-center justify-center p-2 text-center">
              <span className={`h-3 w-3 rounded-full ${tile?.tier === "perfect" ? "bg-mist" : tile?.tier === "strong" ? "bg-lantern" : "bg-iris"}`} />
              <span className="mt-2 text-xs">{copy.games[id].split(" ")[0]}</span>
              <span className="text-sm text-hot">{tile ? copy.tier[tile.tier] : ""}</span>
            </div>
          );
        })}
      </div>
      <Link href={`/c/${seed}`} className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-ink text-lg text-bg">
        {copy.daily.share}
      </Link>
      <ShareRow seed={seed} tiles={tiles} roster={roster} />
      {offer && !premium ? <Paywall onClose={() => setOffer(false)} /> : null}
      <Link href="/" className="text-center text-muted">{copy.a11y.navHome}</Link>
    </main>
  );
}

function ShareRow({ seed, tiles, roster }: { seed: number; tiles: DailyGameTile[]; roster: GameId[] }) {
  const tiers = roster.map((id) => tiles.find((tile) => tile.gameId === id)?.tier ?? "finish").join(",");
  const href = `/api/og/daily?seed=${seed}&t=${tiers}&size=wide`;
  return (
    <a href={href} className="text-center text-hot" onClick={() => track("share_card_created", { card: "daily", seed })}>
      {copy.share.daily}
    </a>
  );
}

export type { GameId };
