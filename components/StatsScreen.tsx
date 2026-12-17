"use client";

import Link from "next/link";
import { LegalLine, TopBar } from "@/components/Chrome";
import { copy } from "@/content/copy";
import { GAME_ORDER } from "@/games/ids";
import type { GameId } from "@/games/ids";
import { usePlayer, setGameMode } from "@/lib/player";
import type { Mode } from "@/engine/difficulty";
import { rollingSuccess } from "@/engine/difficulty";
import { loadGame } from "@/games/load";
import { useEffect, useState } from "react";

export function StatsScreen() {
  const data = usePlayer();
  const [labels, setLabels] = useState<Partial<Record<GameId, (value: number) => string>>>({});

  useEffect(() => {
    void Promise.all(GAME_ORDER.map(async (id) => [id, (await loadGame(id)).formatMetric] as const)).then((rows) => {
      setLabels(Object.fromEntries(rows));
    });
  }, []);

  if (!data.hydrated) return <p className="p-8 text-muted">{copy.stats.title}</p>;

  return (
    <main>
      <TopBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 pb-10">
        <h1 className="font-display text-5xl">{copy.stats.title}</h1>
        <p className="text-muted">{copy.stats.noRawFail}</p>
        {GAME_ORDER.map((id) => {
          const game = data.games[id];
          const format = labels[id] ?? ((value: number) => String(Math.round(value)));
          const rate = rollingSuccess(game.recentCorrect);
          return (
            <article key={id} className="card p-5">
              <h2 className="font-display text-3xl">{copy.games[id]}</h2>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <Metric label={copy.stats.day1} value={game.day1Metric} format={format} />
                <Metric label={copy.stats.best} value={game.bestMetric} format={format} />
                <Metric label={copy.stats.now} value={game.bestMetric != null ? game.trend.at(-1)?.stat ?? null : null} format={(value) => String(value)} />
              </div>
              <p className="mt-3 text-base text-muted">
                {copy.stats.accuracy}: {rate == null ? copy.stats.empty : rate < 0.6 ? copy.stats.warming : copy.stats.groove}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(["steady", "sharp", "savage"] as const).map((mode) => {
                  const locked = mode === "savage" && !game.savageUnlocked;
                  const on = (data.modeByGame[id] ?? "sharp") === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      disabled={locked}
                      className={`min-h-11 rounded-full px-4 ${on ? "bg-ink text-bg" : "border border-line"}`}
                      onClick={() => setGameMode(id, mode)}
                    >
                      {copy.modes[mode]}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-base text-muted">
                {game.savageUnlocked ? copy.modes.savageReady : copy.modes.savageLocked}
              </p>
            </article>
          );
        })}
        <p className="text-muted">{copy.modes.perGame}</p>
        <Link href="/" className="text-lantern">{copy.a11y.navHome}</Link>
      </div>
      <LegalLine />
    </main>
  );
}

function Metric({ label, value, format }: { label: string; value: number | null | undefined; format: (value: number) => string }) {
  return (
    <div>
      <p className="text-sm text-muted">{label}</p>
      <p className="font-display text-2xl">{value == null ? copy.stats.warming : format(value)}</p>
    </div>
  );
}

export type { Mode };
