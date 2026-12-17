"use client";

import { useEffect, useRef, useState } from "react";
import type { Application } from "pixi.js";
import { copy } from "@/content/copy";
import { ShipMark } from "@/components/Art";
import type { GameProps } from "@/games/types";
import { drawRadar, signalPoint } from "@/games/radar-rush/draw";
import type { RadarRound } from "@/games/radar-rush/generate";
import type { RadarResponse } from "@/games/radar-rush/score";
import type { ShipId } from "@/theme/assets";

const RING_KEYS = ["w", "e", "d", "c", "x", "z", "a", "q"];

function isRound(value: unknown): value is RadarRound {
  return Boolean(value && typeof value === "object" && "shipId" in value && "flashMs" in value);
}

export function RadarGame({ round, reducedMotion, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 320, height: 256 });
  const shownMs = useRef(stimulus?.flashMs ?? 0);
  const started = useRef(0);
  const [phase, setPhase] = useState<"flash" | "ship" | "signal">("flash");
  const [shipPick, setShipPick] = useState<ShipId | null>(null);
  const sent = useRef(false);

  useEffect(() => {
    setPhase("flash");
    setShipPick(null);
    sent.current = false;
    started.current = performance.now();
    const host = stageRef.current;
    if (!host || !stimulus) return;
    let dead = false;
    let app: Application | null = null;
    let raf = 0;
    const snapshot = stimulus;
    void (async () => {
      const { Application, Graphics } = await import("pixi.js");
      if (dead) return;
      const application = new Application();
      await application.init({
        resizeTo: host,
        backgroundAlpha: 0,
        antialias: true,
        preference: "webgl",
      });
      if (dead) {
        application.destroy();
        return;
      }
      app = application;
      host.appendChild(application.canvas);
      application.canvas.setAttribute("aria-hidden", "true");
      const graphics = new Graphics();
      application.stage.addChild(graphics);
      let visibleAt = 0;
      let hiddenAt = 0;
      const loop = (now: number) => {
        if (dead) return;
        const width = application.screen.width;
        const height = application.screen.height;
        if (visibleAt === 0) visibleAt = now;
        if (now - visibleAt < snapshot.flashMs) {
          drawRadar(graphics, width, height, snapshot, true, 0, reducedMotion);
          raf = requestAnimationFrame(loop);
          return;
        }
        if (hiddenAt === 0) {
          hiddenAt = now;
          shownMs.current = Math.round(now - visibleAt);
        }
        if (now - hiddenAt < 300) {
          drawRadar(graphics, width, height, snapshot, false, Math.round(now), reducedMotion);
          raf = requestAnimationFrame(loop);
          return;
        }
        drawRadar(graphics, width, height, snapshot, false, 0, reducedMotion);
        setPhase("ship");
      };
      raf = requestAnimationFrame(loop);
    })();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      app?.destroy(true);
    };
  }, [stimulus, reducedMotion]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const measure = () => setBox({ width: host.clientWidth || 320, height: host.clientHeight || 256 });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!stimulus) return;
    const onKey = (event: KeyboardEvent) => {
      if (phase === "ship") {
        if (event.key === "1" || event.key === "ArrowLeft") chooseShip(stimulus.leftShipId);
        if (event.key === "2" || event.key === "ArrowRight") chooseShip(stimulus.rightShipId);
      }
      if (phase === "signal") {
        const index = RING_KEYS.indexOf(event.key.toLowerCase());
        if (index >= 0) chooseSignal(index);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function chooseShip(id: ShipId) {
    setShipPick(id);
    setPhase("signal");
    started.current = performance.now();
  }

  function chooseSignal(index: number) {
    if (!stimulus || !shipPick || sent.current) return;
    sent.current = true;
    const response: RadarResponse = {
      shipId: shipPick,
      position: index,
      responseMs: Math.round(performance.now() - started.current),
      shownMs: shownMs.current,
    };
    onTrial(response);
  }

  if (!stimulus) return null;

  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-base text-muted">{phase === "flash" ? copy.radar.how : phase === "ship" ? copy.radar.pickShip : copy.radar.pickSignal}</p>
      <div ref={hostRef} className="relative min-h-64 flex-1 rounded-card border border-line bg-sunk">
        <div ref={stageRef} className="absolute inset-0 overflow-hidden rounded-card" />
        {phase === "signal"
          ? copy.radar.clocks.map((label, index) => {
              const point = signalPoint(index, stimulus.radius, box.width, box.height);
              return (
                <button
                  key={label}
                  type="button"
                  className="absolute grid h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line bg-raised px-1 text-xs"
                  style={{ left: point.x, top: point.y }}
                  onClick={() => chooseSignal(index)}
                  aria-label={label}
                >
                  {copy.radar.clockShort[index]}
                </button>
              );
            })
          : null}
      </div>
      {phase === "ship" ? (
        <div className="grid grid-cols-2 gap-3">
          {[stimulus.leftShipId, stimulus.rightShipId].map((id, index) => (
            <button
              key={id}
              type="button"
              className={`flex min-h-16 flex-col items-center justify-center rounded-card border ${shipPick === id ? "border-iris text-iris" : "border-line"}`}
              onClick={() => chooseShip(id)}
            >
              <ShipMark id={id} size={48} />
              <span className="text-base">
                {index + 1}. {copy.radar.ships[id]}
              </span>
            </button>
          ))}
        </div>
      ) : phase === "signal" ? (
        <button type="button" className="min-h-11 text-base text-muted" onClick={() => setPhase("ship")}>
          {copy.radar.changeShip}
        </button>
      ) : (
        <p className="text-base text-muted">{copy.radar.keys}</p>
      )}
    </div>
  );
}
