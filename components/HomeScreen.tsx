"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LegalLine, TopBar } from "@/components/Chrome";
import { Pilot } from "@/components/Pilot";
import { Paywall, unlockFromConfirm } from "@/components/Paywall";
import { copy } from "@/content/copy";
import { localDateString } from "@/lib/dates";
import { commitRepair, markReveal, markSavePrompt, playerToday, setNewToGames, setNps, usePlayer } from "@/lib/player";
import { CATALOG_IDS, GAME_ORDER, LAUNCH_ORDER, STAT_FOR_GAME, STAT_ORDER } from "@/games/ids";
import { CATALOG, CATALOG_CATEGORIES } from "@/games/catalog/defs";
import type { GameId, StatId } from "@/games/ids";
import { journeyFlags } from "@/systems/journey";
import { dailyRoster, worldSeedFor } from "@/systems/daily";
import { isPremium, memorySheetStat } from "@/systems/progress";
import { track } from "@/systems/analytics";
import { theme } from "@/theme/default";
import { resultLine } from "@/lib/result-line";

const ACCENT: Record<StatId, string> = {
  reflex: theme.game["radar-rush"].accent,
  memory: theme.game["night-market"].accent,
  focus: theme.game.switchback.accent,
  space: theme.game["fold-up"].accent,
  logic: theme.color.mist,
  words: theme.color.gold,
  numbers: theme.color.lantern,
  mind: theme.color.iris,
  courage: theme.color.gold,
  vision: theme.color.lantern,
  money: theme.color.mist,
};

export function HomeScreen() {
  const data = usePlayer();
  const params = useSearchParams();
  const [paywall, setPaywall] = useState(false);
  const [nps, setScore] = useState<number | null>(null);

  useEffect(() => {
    const sessionId = params.get("session_id");
    if (params.get("checkout") !== "success" || !sessionId) return;
    void fetch("/api/stripe/confirm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then((response) => response.json())
      .then((body: { status?: "trialing" | "active"; plan?: "month" | "year"; currentPeriodEnd?: string; customerId?: string }) => {
        if ((body.status === "trialing" || body.status === "active") && body.plan) {
          unlockFromConfirm(body.status, body.plan, body.currentPeriodEnd, body.customerId);
        }
      })
      .catch(() => undefined);
  }, [params]);

  if (!data.hydrated) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="font-display text-4xl text-lantern">{copy.appName}</p>
      </main>
    );
  }

  const today = playerToday();
  const first = localDateString(new Date(data.createdAt), data.timezone || "UTC");
  const flags = journeyFlags(first, today, data.revealSeen);
  const world = worldSeedFor();
  const roster = dailyRoster(world.seed);
  const done = (data.dailyByDate[today]?.games.length ?? 0) >= roster.length;
  const premium = isPremium(data.subscription);
  const memory = memorySheetStat(data);

  return (
    <main>
      <a href="#loop" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:bg-raised focus:px-3 focus:py-2">
        {copy.a11y.skip}
      </a>
      <TopBar />
      <div id="loop" className="mx-auto flex max-w-3xl flex-col gap-5 px-4 pb-6">
        {data.newToGames == null ? (
          <section className="card p-5">
            <p className="text-lg">{copy.newPlayer.ask}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" className="min-h-12 rounded-2xl bg-lantern px-4 text-bg" onClick={() => setNewToGames(true)}>
                {copy.newPlayer.yes}
              </button>
              <button type="button" className="min-h-12 rounded-2xl border border-line px-4" onClick={() => setNewToGames(false)}>
                {copy.newPlayer.no}
              </button>
            </div>
          </section>
        ) : null}

        <section className="grid gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-lantern">{copy.home.pick}</p>
            <h1 className="mt-2 font-display text-5xl leading-none">{copy.home.games}</h1>
            <p className="mt-3 max-w-xl text-lg text-muted">{copy.home.testBody}</p>
            <div className="mt-4">
              <Pilot line={copy.pilot.lines[new Date().getUTCDate() % copy.pilot.lines.length] ?? copy.pilot.lines[0]!} />
            </div>
          </div>
          {LAUNCH_ORDER.map((id) => {
            const last = data.games[id].lastResult;
            return (
              <Link key={id} href={`/play/${id}`} className="card flex items-center justify-between gap-4 px-4 py-4">
                <span>
                  <span className="block text-xl">{copy.games[id]}</span>
                  <span className="block text-base text-muted">{blurb(id)}</span>
                  {last ? (
                    <span className="mt-2 block text-lg text-hot">
                      {copy.tier[last.tier]} · {resultLine(id, last.metric)} · {copy.home.hits(last.hits, last.trials)}
                    </span>
                  ) : (
                    <span className="mt-2 block text-base text-muted">{copy.home.noResult}</span>
                  )}
                </span>
                <span className="shrink-0 rounded-2xl bg-lantern px-4 py-2 text-lg text-bg">{last ? copy.home.again : copy.home.play}</span>
              </Link>
            );
          })}
        </section>

        <section className="card p-5">
          <p className="text-sm uppercase tracking-[0.18em] text-lantern">{copy.paths.eyebrow}</p>
          <h2 className="mt-2 font-display text-4xl">{copy.paths.title}</h2>
          <p className="mt-2 text-lg text-muted">{copy.paths.body}</p>
          <Link href="/paths" className="mt-4 inline-flex min-h-14 items-center rounded-2xl bg-lantern px-5 text-lg text-bg">
            {copy.paths.open}
          </Link>
        </section>

        {CATALOG_CATEGORIES.map((category) => (
          <section key={category} className="grid gap-3">
            <h2 className="font-display text-4xl">{copy.catalog.categories[category]}</h2>
            {CATALOG_IDS.filter((id) => CATALOG[id].category === category).map((id) => {
              const last = data.games[id].lastResult;
              return (
                <Link key={id} href={`/play/${id}`} className="card flex items-center justify-between gap-4 px-4 py-4">
                  <span>
                    <span className="block text-xl">{copy.games[id]}</span>
                    <span className="block text-base text-muted">{blurb(id)}</span>
                    {last ? (
                      <span className="mt-2 block text-lg text-hot">
                        {copy.tier[last.tier]} · {resultLine(id, last.metric)} · {copy.home.hits(last.hits, last.trials)}
                      </span>
                    ) : (
                      <span className="mt-2 block text-base text-muted">{copy.home.noResult}</span>
                    )}
                  </span>
                  <span className="shrink-0 rounded-2xl bg-lantern px-4 py-2 text-lg text-bg">{last ? copy.home.again : copy.home.play}</span>
                </Link>
              );
            })}
          </section>
        ))}

        <section className="card p-5">
          <p className="text-sm uppercase tracking-[0.18em] text-lantern">{copy.valley.eyebrow}</p>
          <h2 className="mt-2 font-display text-4xl">{copy.valley.title}</h2>
          <p className="mt-2 text-lg text-muted">{copy.valley.body}</p>
          <Link href="/valley" className="mt-4 inline-flex min-h-14 items-center rounded-2xl bg-lantern px-5 text-lg text-bg">
            {copy.valley.open}
          </Link>
        </section>

        <section className="card glow p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-lantern">{done ? copy.home.doneTitle : copy.home.eyebrow}</p>
          <h2 className="mt-2 font-display text-4xl leading-none">{done ? copy.home.doneBody : data.placementDone ? copy.home.title : copy.home.placement}</h2>
          <p className="mt-3 max-w-xl text-lg text-muted">{data.placementDone ? copy.home.body : copy.home.placementBody}</p>
          <p className="mt-2 text-base text-muted">{copy.home.worldSeed(world.utcDate)}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {roster.map((id) => {
              const tile = data.dailyByDate[today]?.games.find((game) => game.gameId === id);
              return <GamePip key={id} id={id} tier={tile?.tier} />;
            })}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {!data.placementDone ? (
              <Link href="/placement" className="inline-flex min-h-14 items-center rounded-2xl bg-lantern px-5 text-lg text-bg">
                {copy.home.placement}
              </Link>
            ) : done ? (
              <Link href={`/c/${world.seed}`} className="inline-flex min-h-14 items-center rounded-2xl bg-ink px-5 text-lg text-bg">
                {copy.home.share}
              </Link>
            ) : (
              <Link href="/daily" className="inline-flex min-h-14 items-center rounded-2xl bg-lantern px-5 text-lg text-bg">
                {data.dailyDraft?.date === today ? copy.home.continue : copy.home.start}
              </Link>
            )}
            <button
              type="button"
              className="min-h-14 rounded-2xl border border-line px-5 text-lg"
              onClick={() => {
                if (premium) window.location.href = "/play/radar-rush";
                else setPaywall(true);
              }}
            >
              {copy.home.freePlay}
            </button>
          </div>
        </section>

        {flags.showReveal ? (
          <Link href="/reveal" className="card block p-5" onClick={() => { markReveal(); track("day7_reveal_viewed", {}); }}>
            <p className="text-sm text-iris">{copy.journey.day7}</p>
            <p className="mt-1 font-display text-3xl">{copy.journey.revealTitle}</p>
          </Link>
        ) : null}
        {flags.showDuel ? <p className="text-lg text-hot">{copy.journey.duelInvite}</p> : null}
        {flags.showDay2Hint ? <p className="text-lg text-muted">{copy.journey.day2}</p> : null}
        {flags.showCallbacks ? <p className="text-lg text-muted">{copy.journey.day3}</p> : null}

        <section>
          <h2 className="font-display text-3xl">{copy.home.sheet}</h2>
          {!data.placementDone ? <p className="mt-2 text-muted">{copy.home.sheetEmpty}</p> : null}
          <div className="mt-3 grid grid-cols-2 gap-3">
            {STAT_ORDER.flatMap((stat) => {
              const games = GAME_ORDER.filter((id) => STAT_FOR_GAME[id] === stat && data.games[id].sessionsCompleted > 0);
              const primary = games[0];
              if (!primary) return [];
              const trend = data.games[primary].trend;
              const value = stat === "memory" && data.games["night-market"].sessionsCompleted > 0 ? memory : lastStat(trend);
              return [
                <article key={stat} className="card p-4">
                  <p className="text-sm uppercase tracking-[0.14em]" style={{ color: ACCENT[stat] }}>
                    {copy.statsNames[stat]}
                  </p>
                  <p className="mt-2 font-display text-4xl">{value == null ? "—" : value < 36 ? copy.stats.warming : value}</p>
                  <Spark points={trend.map((point) => point.stat)} color={ACCENT[stat]} />
                </article>,
              ];
            })}
          </div>
        </section>

        {data.streak.pendingRepair ? (
          <button
            type="button"
            className="min-h-14 rounded-2xl bg-hot px-4 text-lg text-bg"
            onClick={() => {
              commitRepair(new Date().toISOString());
              track("streak_repaired", {});
            }}
          >
            {copy.streak.repair}
          </button>
        ) : null}

        {data.regularLantern ? <p className="text-lg text-lantern">{copy.market.remembered}</p> : null}

        {(flags.day >= 7 && data.npsDay7 == null) || (flags.day >= 30 && data.npsDay30 == null) ? (
          <section className="card p-5">
            <h2 className="font-display text-3xl">{copy.nps.title}</h2>
            <p className="mt-1 text-muted">{copy.nps.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {Array.from({ length: 11 }, (_, score) => (
                <button key={score} type="button" className={`h-11 w-11 rounded-full border ${nps === score ? "border-lantern text-lantern" : "border-line"}`} onClick={() => setScore(score)}>
                  {score}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="mt-3 min-h-12 rounded-2xl bg-ink px-4 text-bg"
              disabled={nps == null}
              onClick={() => {
                if (nps == null) return;
                const which = flags.day >= 30 && data.npsDay30 == null ? "day30" : "day7";
                setNps(which, nps);
                track("nps_submitted", { score: nps, which });
              }}
            >
              {copy.nps.send}
            </button>
          </section>
        ) : null}

        {!data.savePromptSeen && data.placementDone ? <SaveNote onClose={markSavePrompt} /> : null}
        {paywall ? <Paywall onClose={() => setPaywall(false)} /> : null}
      </div>
      <LegalLine />
    </main>
  );
}

function lastStat(trend: { stat: number }[]): number | null {
  return trend.length > 0 ? trend[trend.length - 1]?.stat ?? null : null;
}

function blurb(id: GameId): string {
  if (id in copy.blurbs) return copy.blurbs[id as keyof typeof copy.blurbs];
  if (id === "radar-rush") return copy.radar.blurb;
  if (id === "night-market") return copy.market.blurb;
  if (id === "switchback") return copy.switch.blurb;
  if (id === "fold-up") return copy.fold.blurb;
  return copy.vault.blurb;
}

function GamePip({ id, tier }: { id: GameId; tier?: "finish" | "strong" | "perfect" }) {
  const color = tier === "perfect" ? "bg-mist" : tier === "strong" ? "bg-lantern" : tier === "finish" ? "bg-iris" : "bg-line";
  return <span className={`h-3 w-10 rounded-full ${color}`} title={`${copy.games[id]} ${tier ? copy.tier[tier] : ""}`} />;
}

function Spark({ points, color }: { points: number[]; color: string }) {
  if (points.length < 2) return null;
  const max = Math.max(...points, 1);
  const d = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * 100;
      const y = 28 - (point / max) * 24;
      return `${index === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 32" className="mt-3 h-8 w-full" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="3" />
    </svg>
  );
}

function SaveNote({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  return (
    <section className="card p-5">
      <h2 className="font-display text-3xl">{copy.save.title}</h2>
      <p className="mt-2 text-muted">{configured ? copy.save.body : copy.save.local}</p>
      {configured ? (
        <form
          className="mt-3 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            void fetch("/api/auth/magic", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ email }),
            }).then(() => setSent(true));
          }}
        >
          <label className="sr-only" htmlFor="email">
            {copy.save.email}
          </label>
          <input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder={copy.save.email} className="min-h-12 flex-1 rounded-2xl border border-line bg-sunk px-3" />
          <button type="submit" className="min-h-12 rounded-2xl bg-ink px-4 text-bg">
            {copy.save.send}
          </button>
        </form>
      ) : null}
      {sent ? <p className="mt-2">{copy.save.sent}</p> : null}
      <button type="button" className="mt-3 text-base text-muted" onClick={onClose}>
        {copy.save.later}
      </button>
    </section>
  );
}
