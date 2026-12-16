"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content/copy";
import { BreathDetector, median, roomTooNoisy, type BreathReading } from "@/lib/kite/breath";
import { PaceCoach } from "@/lib/kite/pace";
import { createRope, ropeLength, stepRope } from "@/lib/kite/rope";
import { Tuning } from "@/lib/kite/tuning";

type Minutes = 1 | 3 | 5;
type InputMode = "breath" | "finger";

export interface FlightResult {
  minutes: Minutes;
  gates: number;
  breathsPerMin: number | null;
  mode: InputMode;
  ribbons: number;
}

export function KiteView({ calm, onDone }: { calm?: boolean; onDone: (result: FlightResult) => void }) {
  const [minutes, setMinutes] = useState<Minutes>(calm ? 1 : 3);
  const [mode, setMode] = useState<InputMode>("finger");
  const [started, setStarted] = useState(false);
  const [note, setNote] = useState<string>(calm ? copy.valley.blow : copy.valley.hold);
  const [paused, setPaused] = useState(false);
  const [ribbons, setRibbons] = useState(0);
  const scene = useRef<HTMLDivElement>(null);
  const kite = useRef<HTMLDivElement>(null);
  const string = useRef<SVGPathElement>(null);
  const gates = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const breath = useRef<BreathReading>({ phase: "inhale", strength: 0 });
  const stopMic = useRef<(() => void) | null>(null);
  const ribbonsRef = useRef(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => () => stopMic.current?.(), []);

  useEffect(() => {
    if (!started || paused) return;
    const coach = new PaceCoach();
    const rope = createRope(80, 420, 220, 220, 20);
    const rest = ropeLength(rope) / 19;
    let world = 0;
    let altitude = 0.4;
    let wobble = 0;
    let last = performance.now();
    let elapsed = 0;
    let exhaleStart: number | null = null;
    let lastExhaleStart: number | null = null;
    let exhales = 0;
    let phase: BreathReading["phase"] = "inhale";
    const limit = minutes * 60;
    const marks: { x: number; used: boolean }[] = [];
    let nextX = 320;
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      const reading = mode === "finger" ? { phase: held.current ? "inhale" as const : "exhale" as const, strength: held.current ? 0 : 1 } : breath.current;
      if (reading.phase === "exhale" && phase !== "exhale") {
        if (lastExhaleStart != null) coach.noteCycle(elapsed - lastExhaleStart);
        exhaleStart = elapsed;
        lastExhaleStart = elapsed;
        exhales += 1;
      }
      if (reading.phase === "inhale" && phase === "exhale" && exhaleStart != null && coach.exhaleWasShort(elapsed - exhaleStart)) {
        wobble = 0.7;
        setNote(copy.valley.gust);
      }
      phase = reading.phase;
      if (reading.phase === "inhale") altitude = Math.min(0.92, altitude + dt * 0.28);
      else altitude = Math.max(0.18, altitude - dt * (0.12 + reading.strength * 0.2));
      if (wobble > 0) wobble = Math.max(0, wobble - dt);
      const speed = reading.phase === "exhale" ? 78 + reading.strength * 70 : 42;
      world += speed * dt;
      while (nextX < world + 900) {
        marks.push({ x: nextX, used: false });
        nextX += Math.max(180, coach.target * 70);
      }
      const box = scene.current?.getBoundingClientRect();
      const width = box?.width ?? 800;
      const height = box?.height ?? 500;
      const kiteX = width * 0.62;
      const kiteY = height * (0.78 - altitude * 0.62) + (wobble > 0 ? Math.sin(elapsed * 24) * 10 : 0);
      if (kite.current) kite.current.style.transform = `translate(${kiteX}px, ${kiteY}px)`;
      const handX = width * 0.22;
      const handY = height * 0.78;
      stepRope(rope, handX, handY, kiteX, kiteY, rest);
      if (string.current) string.current.setAttribute("d", rope.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" "));
      if (gates.current) {
        gates.current.replaceChildren();
        for (const mark of marks) {
          const screen = mark.x - world + width * 0.2;
          if (screen < -40 || screen > width + 40) continue;
          if (!mark.used && Math.abs(screen - kiteX) < 36 && altitude > 0.62) {
            mark.used = true;
            coach.noteGate(true);
            ribbonsRef.current += 1;
            setRibbons(ribbonsRef.current);
          } else if (!mark.used && screen < kiteX - 48) {
            mark.used = true;
            coach.noteGate(false);
          }
          const ring = document.createElement("div");
          ring.style.position = "absolute";
          ring.style.left = `${screen}px`;
          ring.style.top = `${height * 0.28}px`;
          ring.style.width = "54px";
          ring.style.height = "54px";
          ring.style.borderRadius = "999px";
          ring.style.border = `4px solid ${mark.used ? "transparent" : Tuning.palette.cream}`;
          ring.setAttribute("aria-label", copy.valley.gate);
          gates.current.appendChild(ring);
        }
      }
      if (elapsed >= limit) {
        const bpm = elapsed > 0 ? (exhales / elapsed) * 60 : null;
        onDoneRef.current({ minutes, gates: ribbonsRef.current, breathsPerMin: bpm, mode, ribbons: ribbonsRef.current });
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, paused, minutes, mode]);

  async function begin() {
    if (mode === "breath") {
      setNote(copy.valley.listen);
      const samples: number[] = [];
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const context = new AudioContext();
        const source = context.createMediaStreamSource(stream);
        const analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);
        const data = new Float32Array(analyser.fftSize);
        const startedAt = performance.now();
        await new Promise<void>((resolve) => {
          const sample = () => {
            analyser.getFloatTimeDomainData(data);
            let sum = 0;
            for (const value of data) sum += value * value;
            const rms = Math.sqrt(sum / data.length);
            samples.push(20 * Math.log10(Math.max(rms, 1e-8)));
            if (performance.now() - startedAt < Tuning.calibrateMs) requestAnimationFrame(sample);
            else resolve();
          };
          sample();
        });
        const floor = median(samples);
        if (roomTooNoisy(floor)) {
          stream.getTracks().forEach((track) => track.stop());
          void context.close();
          setMode("finger");
          setNote(copy.valley.fingerToday);
        } else {
          const detector = new BreathDetector(floor);
          let live = true;
          const loop = () => {
            if (!live) return;
            analyser.getFloatTimeDomainData(data);
            let sum = 0;
            for (const value of data) sum += value * value;
            const db = 20 * Math.log10(Math.max(Math.sqrt(sum / data.length), 1e-8));
            breath.current = detector.push(db, performance.now());
            requestAnimationFrame(loop);
          };
          loop();
          stopMic.current = () => {
            live = false;
            stream.getTracks().forEach((track) => track.stop());
            void context.close();
          };
          setNote(copy.valley.blow);
        }
      } catch {
        setMode("finger");
        setNote(copy.valley.fingerToday);
      }
    }
    setStarted(true);
  }

  return (
    <div ref={scene} className="relative min-h-dvh overflow-hidden" style={{ background: `linear-gradient(${Tuning.palette.sky}, ${Tuning.palette.dawn})`, color: Tuning.palette.night }}>
      <svg className="pointer-events-none absolute inset-0 h-full w-full">
        <path ref={string} d="" fill="none" stroke={Tuning.palette.cream} strokeWidth="2" />
      </svg>
      <div ref={gates} className="pointer-events-none absolute inset-0" />
      <div ref={kite} className="absolute left-0 top-0 h-10 w-10" style={{ background: Tuning.palette.dawn, clipPath: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)" }} />
      <p className="absolute left-4 top-20 max-w-sm rounded-2xl px-3 py-2 text-lg" style={{ background: Tuning.palette.cream }}>{note}</p>
      <p className="absolute bottom-4 left-4 text-lg" style={{ color: Tuning.palette.cream }}>{copy.valley.ribbons(ribbons)}</p>
      {started ? (
        <button type="button" className="absolute bottom-4 right-4 min-h-12 rounded-2xl px-4" style={{ background: Tuning.palette.cream }} onClick={() => setPaused(true)}>
          {copy.valley.pause}
        </button>
      ) : (
        <div className="absolute inset-x-4 bottom-6 grid gap-3">
          <div className="grid grid-cols-3 gap-2">
            {([1, 3, 5] as const).map((value) => (
              <button key={value} type="button" className="min-h-14 rounded-2xl text-lg" style={{ background: minutes === value ? Tuning.palette.dawn : Tuning.palette.cream }} onClick={() => setMinutes(value)}>
                {value === 1 ? copy.valley.short : value === 3 ? copy.valley.medium : copy.valley.long}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="min-h-14 rounded-2xl" style={{ background: mode === "breath" ? Tuning.palette.leaf : Tuning.palette.cream, color: mode === "breath" ? Tuning.palette.cream : Tuning.palette.night }} onClick={() => setMode("breath")}>{copy.valley.withBreath}</button>
            <button type="button" className="min-h-14 rounded-2xl" style={{ background: mode === "finger" ? Tuning.palette.leaf : Tuning.palette.cream, color: mode === "finger" ? Tuning.palette.cream : Tuning.palette.night }} onClick={() => setMode("finger")}>{copy.valley.withFinger}</button>
          </div>
          <button type="button" className="min-h-14 rounded-2xl text-lg" style={{ background: Tuning.palette.night, color: Tuning.palette.cream }} onClick={() => void begin()}>
            {copy.instruct.start}
          </button>
        </div>
      )}
      {started && mode === "finger" ? (
        <button
          type="button"
          className="absolute inset-x-0 bottom-20 mx-auto h-16 w-40 rounded-full"
          style={{ background: Tuning.palette.cream }}
          onPointerDown={() => { held.current = true; }}
          onPointerUp={() => { held.current = false; }}
          onPointerLeave={() => { held.current = false; }}
        >
          {copy.valley.hold}
        </button>
      ) : null}
      {paused ? (
        <div className="absolute inset-0 grid place-items-center" style={{ background: "rgba(31,42,68,0.45)" }}>
          <div className="grid w-64 gap-3 rounded-3xl p-5" style={{ background: Tuning.palette.cream }}>
            <button type="button" className="min-h-12 rounded-2xl" style={{ background: Tuning.palette.dawn }} onClick={() => setPaused(false)}>{copy.valley.resume}</button>
            <button type="button" className="min-h-12 rounded-2xl" onClick={() => onDoneRef.current({ minutes, gates: ribbonsRef.current, breathsPerMin: null, mode, ribbons: ribbonsRef.current })}>{copy.valley.leave}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
