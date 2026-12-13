"use client";

import { useEffect, useRef, useState } from "react";
import type { Application, Graphics } from "pixi.js";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { SwitchRound, TrackDir } from "@/games/switchback/generate";
import { colorInt, theme } from "@/theme/default";

function isRound(value: unknown): value is SwitchRound {
  return Boolean(value && typeof value === "object" && "correctDir" in value && "travelMs" in value);
}

export function SwitchGame({ round, reducedMotion, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const hostRef = useRef<HTMLDivElement>(null);
  const sent = useRef(false);
  const [cue, setCue] = useState(stimulus?.showCue ?? true);

  useEffect(() => {
    sent.current = false;
    setCue(Boolean(stimulus?.showCue));
    const host = hostRef.current;
    if (!host || !stimulus) return;
    if (reducedMotion) return;
    let dead = false;
    let app: Application | null = null;
    let raf = 0;
    const snapshot = stimulus;
    const started = performance.now();
    void (async () => {
      const { Application, Graphics } = await import("pixi.js");
      if (dead) return;
      const application = new Application();
      await application.init({ resizeTo: host, backgroundAlpha: 0, antialias: true, preference: "webgl" });
      if (dead) {
        application.destroy();
        return;
      }
      app = application;
      host.appendChild(application.canvas);
      application.canvas.setAttribute("aria-hidden", "true");
      const graphics = new Graphics();
      application.stage.addChild(graphics);
      const loop = (now: number) => {
        if (dead || sent.current) return;
        const progress = Math.min(1, (now - started) / snapshot.travelMs);
        paint(graphics, application.screen.width, application.screen.height, snapshot, progress);
        if (progress >= 1) {
          answer("left", snapshot.travelMs, true);
          return;
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    })();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      app?.destroy(true);
    };
  }, [stimulus, reducedMotion]);

  function answer(direction: TrackDir, responseMs: number, missed = false) {
    if (!stimulus || sent.current) return;
    sent.current = true;
    onTrial({ direction: missed ? (stimulus.correctDir === "left" ? "right" : "left") : direction, responseMs });
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") answer("left", elapsed());
      if (event.key === "ArrowRight") answer("right", elapsed());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const born = useRef(0);
  useEffect(() => {
    born.current = performance.now();
  }, [stimulus]);

  function elapsed(): number {
    return Math.round(performance.now() - born.current);
  }

  function swipe(startX: number, endX: number) {
    if (Math.abs(endX - startX) < 24) return;
    answer(endX < startX ? "left" : "right", elapsed());
  }

  if (!stimulus) return null;
  const ruleText = stimulus.rule === "color" ? copy.switch.colors[stimulus.color] : copy.switch.shapes[stimulus.shape];

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-mist">{stimulus.rule === "color" ? copy.switch.ruleColor : copy.switch.ruleShape}</p>
          <h2 className="font-display text-4xl">{cue ? ruleText : "…"}</h2>
        </div>
        <p className="max-w-[14rem] text-right text-base text-muted">{copy.switch.how}</p>
      </div>
      {reducedMotion ? (
        <div className="card flex flex-1 flex-col items-center justify-center gap-4 p-6">
          <ItemBadge round={stimulus} />
          <div className="grid w-full grid-cols-2 gap-3">
            <button type="button" className="min-h-14 rounded-2xl bg-ink text-bg" onClick={() => answer("left", elapsed())}>
              {copy.switch.left}
            </button>
            <button type="button" className="min-h-14 rounded-2xl bg-ink text-bg" onClick={() => answer("right", elapsed())}>
              {copy.switch.right}
            </button>
          </div>
        </div>
      ) : (
        <div
          ref={hostRef}
          className="relative min-h-[22rem] flex-1 overflow-hidden rounded-card border border-line bg-sunk"
          onPointerDown={(event) => {
            const startX = event.clientX;
            const target = event.currentTarget;
            const move = (ev: PointerEvent) => {
              if (Math.abs(ev.clientX - startX) > 36) {
                swipe(startX, ev.clientX);
                target.releasePointerCapture(ev.pointerId);
              }
            };
            target.setPointerCapture(event.pointerId);
            target.addEventListener("pointermove", move, { once: true });
          }}
        />
      )}
      {!reducedMotion ? (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="min-h-14 rounded-2xl border border-line" onClick={() => answer("left", elapsed())}>
            {copy.switch.left}
          </button>
          <button type="button" className="min-h-14 rounded-2xl border border-line" onClick={() => answer("right", elapsed())}>
            {copy.switch.right}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ItemBadge({ round }: { round: SwitchRound }) {
  const color = round.color === "amber" ? "text-lantern" : round.color === "teal" ? "text-mist" : "text-iris";
  return (
    <div className={`grid h-24 w-24 place-items-center rounded-full border border-line text-lg ${color}`}>
      {round.shape === "disc" ? "●" : round.shape === "diamond" ? "◆" : "⚡"}
      <span className="sr-only">
        {copy.switch.colors[round.color]} {copy.switch.shapes[round.shape]}
      </span>
    </div>
  );
}

function paint(graphics: Graphics, width: number, height: number, round: SwitchRound, progress: number) {
  graphics.clear();
  const y = height * 0.55;
  const split = width * 0.72;
  graphics.moveTo(24, y).lineTo(split, y).stroke({ width: 8, color: colorInt(theme.color.line), cap: "round" });
  graphics.moveTo(split, y).lineTo(width - 24, y - 70).stroke({ width: 8, color: colorInt(theme.color.line), cap: "round" });
  graphics.moveTo(split, y).lineTo(width - 24, y + 70).stroke({ width: 8, color: colorInt(theme.color.line), cap: "round" });
  const x = 36 + (split - 36) * progress;
  const fill =
    round.color === "amber" ? theme.color.lantern : round.color === "teal" ? theme.color.mist : theme.color.iris;
  if (round.shape === "disc") graphics.circle(x, y, 18).fill({ color: colorInt(fill) });
  else if (round.shape === "diamond") graphics.poly([x, y - 20, x + 16, y, x, y + 20, x - 16, y]).fill({ color: colorInt(fill) });
  else graphics.poly([x - 6, y - 20, x + 10, y - 4, x - 2, y - 4, x + 8, y + 18, x - 12, y + 2, x, y + 2]).fill({ color: colorInt(fill) });
}
