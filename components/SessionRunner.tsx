"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { copy } from "@/content/copy";
import type { Mode, PlanCounts } from "@/engine/difficulty";
import { presentation } from "@/engine/difficulty";
import { mixSeed } from "@/engine/rng";
import { finishSummary, type SessionSummary } from "@/engine/session";
import { bootstrapRun, pushTrial } from "@/engine/session";
import type { RunState } from "@/engine/difficulty";
import type { GameModule, PlayedRound, RoundContext } from "@/games/types";
import { playSound } from "@/lib/sound";
import { usePlayer } from "@/lib/player";
import { journeyDay, localDateString } from "@/lib/dates";
import type { SessionKind } from "@/systems/plans";
import { track } from "@/systems/analytics";

export function SessionRunner({
  game,
  seed,
  kind,
  startLevel,
  correctRun,
  mode,
  plan,
  onComplete,
  onExit,
}: {
  game: GameModule;
  seed: number;
  kind: SessionKind;
  startLevel: number;
  correctRun: number;
  mode: Mode;
  plan: PlanCounts;
  onComplete: (summary: SessionSummary) => void;
  onExit: () => void;
}) {
  const data = usePlayer();
  const [run, setRun] = useState<RunState>(() =>
    bootstrapRun(startLevel, mode, { min: 0, max: Math.max(0, game.levels.length - 1) }, plan, correctRun),
  );
  const [round, setRound] = useState<unknown>(null);
  const [note, setNote] = useState<string | null>(null);
  const [cheer, setCheer] = useState<string>(copy.session.lure);
  const [lights, setLights] = useState(0);
  const [leave, setLeave] = useState(false);
  const streak = useRef(0);
  const played = useRef<PlayedRound[]>([]);
  const origin = useRef(0);
  const busy = useRef(false);
  const done = useRef(false);

  const ctx = useMemo<Omit<RoundContext, "phase" | "trialIndex">>(() => {
    const zone = data.timezone || "UTC";
    const today = localDateString(new Date(), zone);
    const first = localDateString(new Date(data.createdAt), zone);
    return {
      mode,
      journeyDay: journeyDay(first, today),
      today,
      vaultCards: data.vault,
      regular: data.regular,
      missedFoldSeed: data.games[game.id].missedFoldSeed,
      seenToday: data.vault.filter((card) => card.introducedOn === today).map((card) => card.itemKey),
    };
  }, [data, game.id, mode]);

  useEffect(() => {
    origin.current = performance.now();
    track("session_started", { game_id: game.id, mode, seed, level: startLevel, kind });
  }, [game.id, mode, seed, startLevel, kind]);

  useEffect(() => {
    const current = presentation(run);
    if (!current || run.finished) return;
    const today = ctx.today;
    setRound(
      game.generateRound(current.level, mixSeed(seed, String(run.total)), {
        ...ctx,
        today,
        phase: current.phase,
        trialIndex: run.total,
      }),
    );
    busy.current = false;
  }, [run, game, seed, ctx]);

  function clock(): number {
    return origin.current === 0 ? 0 : performance.now() - origin.current;
  }

  function advance(next: RunState) {
    if (next.finished) {
      if (done.current) return;
      done.current = true;
      const summarized = game.summarize(played.current, next.staircase.level);
      const summary = finishSummary({
        state: next,
        gameId: game.id,
        mode,
        seed,
        kind,
        startLevel,
        trials: played.current.map((trial) => ({
          level: trial.level,
          phase: trial.phase,
          correct: trial.correct,
          metricValue: trial.metricValue,
          responseMs: trial.responseMs,
        })),
        metric: summarized.metric,
        durationMs: clock(),
        extras: summarized,
      });
      track("session_completed", {
        game_id: game.id,
        mode,
        seed,
        level: summary.endLevel,
        kind,
      });
      onComplete(summary);
      return;
    }
    setRun(next);
  }

  function answer(response: unknown) {
    const current = presentation(run);
    if (!current || !round || busy.current || done.current) return;
    busy.current = true;
    const scored = game.score(round, response);
    const responseMs =
      response && typeof response === "object" && "responseMs" in response && typeof response.responseMs === "number"
        ? response.responseMs
        : clock();
    played.current.push({
      round,
      response,
      correct: scored.correct,
      level: current.level,
      phase: current.phase,
      responseMs,
      metricValue: scored.metricValue,
    });
    track("trial_completed", {
      game_id: game.id,
      mode,
      level: current.level,
      seed,
      correct: scored.correct,
    });
    playSound(scored.correct ? "ok" : "close", data.settings.sound);
    const next = pushTrial(run, scored.correct, clock());
    if (!scored.correct) {
      streak.current = 0;
      setLights(0);
      setCheer(copy.session.lure);
      if (scored.explanation) {
        setNote(scored.explanation);
        window.setTimeout(() => {
          setNote(null);
          advance(next);
        }, 1000);
        return;
      }
    } else {
      streak.current += 1;
      setLights(streak.current);
      setCheer(streak.current >= 3 ? copy.session.run(streak.current) : copy.session.nice);
      if (streak.current >= 3 && streak.current % 3 === 0) playSound("combo", data.settings.sound);
    }
    advance(next);
  }

  const view = presentation(run);
  const View = game.Component;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 py-4">
      <header className="mb-3 flex items-center justify-between gap-3">
        <button type="button" className="min-h-11 rounded-full px-3 text-base text-muted" onClick={() => setLeave(true)}>
          {copy.a11y.back}
        </button>
        <p className="text-base text-hot">{cheer}</p>
        <p className="text-base capitalize text-muted">{mode}</p>
      </header>
      <div className="mb-3 flex items-center gap-2" aria-label={copy.session.lights}>
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} className={`h-3 w-3 rounded-full ${index < Math.min(lights, 8) ? "bg-lantern" : "bg-line"}`} />
        ))}
      </div>
      {note ? (
        <div className="card mb-3 px-4 py-3 text-center text-lg" role="status">
          {note}
        </div>
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col">
        {round && view ? (
          <View
            round={round}
            level={view.level}
            mode={mode}
            phase={view.phase}
            reducedMotion={data.settings.reducedMotion}
            sound={data.settings.sound}
            onTrial={answer}
          />
        ) : null}
      </div>
      {leave ? (
        <div className="fixed inset-0 z-20 grid place-items-center bg-black/60 px-5" role="dialog" aria-modal="true" aria-labelledby="leave-title">
          <div className="card w-full max-w-md p-6">
            <h2 id="leave-title" className="font-display text-3xl">
              {copy.session.leave}
            </h2>
            <p className="mt-2 text-muted">{copy.session.leaveBody}</p>
            <div className="mt-5 flex gap-3">
              <button type="button" className="min-h-12 flex-1 rounded-2xl bg-ink text-bg" onClick={() => setLeave(false)}>
                {copy.session.stay}
              </button>
              <button
                type="button"
                className="min-h-12 flex-1 rounded-2xl border border-line"
                onClick={() => {
                  track("round_abandoned", { game_id: game.id, mode, seed, level: view?.level ?? startLevel });
                  onExit();
                }}
              >
                {copy.session.exit}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
