"use client";

import Link from "next/link";
import { useEffect } from "react";
import { copy } from "@/content/copy";
import { journeyDay, localDateString } from "@/lib/dates";
import { markReveal, playerToday, usePlayer } from "@/lib/player";
import { track } from "@/systems/analytics";
import { reflexStat } from "@/systems/metrics";

export default function RevealPage() {
  const data = usePlayer();
  const ready =
    data.hydrated &&
    journeyDay(localDateString(new Date(data.createdAt), data.timezone || "UTC"), playerToday()) >= 7 &&
    data.games["radar-rush"].day1Metric != null;
  useEffect(() => {
    if (!ready) return;
    markReveal();
    track("day7_reveal_viewed", {});
  }, [ready]);
  if (!data.hydrated) return null;
  const day1 = data.games["radar-rush"].day1Metric;
  const now = data.games["radar-rush"].bestMetric;
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-5">
      <p className="text-sm uppercase tracking-[0.16em] text-iris">{ready ? copy.journey.day7 : copy.appName}</p>
      <h1 className="mt-2 font-display text-5xl">{ready ? copy.journey.revealTitle : copy.journey.revealLockedTitle}</h1>
      <p className="mt-3 text-lg text-muted">{ready ? copy.journey.revealBody : copy.journey.revealLockedBody}</p>
      {ready ? (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <article className="card p-4">
            <p className="text-muted">{copy.stats.day1}</p>
            <p className="font-display text-4xl">{day1 == null ? copy.stats.warming : copy.radar.metric(Math.round(day1))}</p>
            <p className="text-sm text-muted">{day1 == null ? "" : reflexStat(day1)}</p>
          </article>
          <article className="card p-4">
            <p className="text-muted">{copy.stats.now}</p>
            <p className="font-display text-4xl text-hot">{now == null ? copy.stats.warming : copy.radar.metric(Math.round(now))}</p>
            <p className="text-sm text-muted">{now == null ? "" : reflexStat(now)}</p>
          </article>
        </div>
      ) : null}
      {ready && day1 != null && now != null && now < day1 ? (
        <p className="mt-4 text-xl">{copy.radar.weekWow(Math.round(day1), Math.round(now))}</p>
      ) : null}
      <Link href="/" className="mt-6 inline-flex min-h-14 items-center justify-center rounded-2xl bg-ink text-lg text-bg">
        {copy.placement.home}
      </Link>
    </main>
  );
}
