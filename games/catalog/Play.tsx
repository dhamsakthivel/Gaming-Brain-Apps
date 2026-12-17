"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content/copy";
import { theme } from "@/theme/default";
import type { GameProps } from "@/games/types";
import { isCatalogRound, type CatalogRound } from "@/games/catalog/round";
import { tapJuice } from "@/systems/juice";

export function CatalogPlay({ round, onTrial, reducedMotion, sound }: GameProps) {
  const stimulus = isCatalogRound(round) ? round : null;
  if (!stimulus) return null;
  return <RoundView key={`${stimulus.game}-${stimulus.prompt}-${stimulus.answer}`} round={stimulus} onTrial={onTrial} reducedMotion={reducedMotion} sound={sound} />;
}

function RoundView({
  round,
  onTrial,
  reducedMotion,
  sound,
}: {
  round: CatalogRound;
  onTrial: GameProps["onTrial"];
  reducedMotion: boolean;
  sound: boolean;
}) {
  const sent = useRef(false);
  const onTrialRef = useRef(onTrial);
  onTrialRef.current = onTrial;
  const finish = (choice: string) => {
    if (sent.current) return;
    sent.current = true;
    tapJuice(choice === round.answer, sound, !reducedMotion);
    onTrialRef.current({ choice, responseMs: round.windowMs });
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-sm uppercase tracking-[0.14em] text-lantern">{round.twist}</p>
      <p className="text-xl">{round.prompt}</p>
      {round.kind === "choice" ? <ChoiceView round={round} onPick={finish} motion={!reducedMotion} /> : null}
      {round.kind === "study" ? <StudyView round={round} onPick={finish} motion={!reducedMotion} /> : null}
      {round.kind === "multi" ? <MultiView round={round} onPick={finish} motion={!reducedMotion} /> : null}
      {round.kind === "order" ? <OrderView round={round} onPick={finish} motion={!reducedMotion} /> : null}
      {round.kind === "go" ? <GoView round={round} onPick={finish} /> : null}
      {round.kind === "wait" ? <WaitView round={round} onPick={finish} /> : null}
      {round.kind === "rhythm" ? <RhythmView round={round} onPick={finish} reducedMotion={reducedMotion} /> : null}
      {round.kind === "flash" ? <FlashView round={round} onPick={finish} /> : null}
      {round.kind === "dual" ? <DualView round={round} onPick={finish} motion={!reducedMotion} /> : null}
      {round.kind === "track" ? <TrackView round={round} onPick={finish} reducedMotion={reducedMotion} /> : null}
      {round.kind === "slide" ? <SlideView round={round} onPick={finish} /> : null}
    </div>
  );
}

function faceFor(label: string): { color: string; radius: string } {
  let hash = 0;
  for (const char of label) hash = (hash * 33 + char.charCodeAt(0)) % 997;
  const colors = theme.tile;
  const radii = ["999px", "18px", "40% 60% 50% 50%", "8px 28px"];
  return { color: colors[hash % colors.length] ?? colors[0]!, radius: radii[hash % radii.length] ?? "18px" };
}

function FaceButton({
  label,
  onClick,
  selected,
  motion,
  index,
  wide,
}: {
  label: string;
  onClick: () => void;
  selected?: boolean;
  motion: boolean;
  index: number;
  wide?: boolean;
}) {
  const face = faceFor(label);
  const long = label.length > 24 || wide === true;
  return (
    <button
      type="button"
      className={`play-press min-h-16 px-4 text-lg ${motion && !long ? "play-drift" : ""} ${long ? "w-full text-left" : "w-[46%]"}`}
      style={{
        background: selected ? "var(--lantern)" : face.color,
        color: "var(--bg)",
        borderRadius: long ? "18px" : face.radius,
        animationDelay: `${index * 0.18}s`,
      }}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function ChoiceView({ round, onPick, motion }: { round: CatalogRound; onPick: (choice: string) => void; motion: boolean }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {round.options.map((option, index) => (
        <FaceButton key={option.id} label={option.label} index={index} motion={motion} onClick={() => onPick(option.id)} />
      ))}
    </div>
  );
}

function StudyView({ round, onPick, motion }: { round: CatalogRound; onPick: (choice: string) => void; motion: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setShow(true), 1600);
    return () => window.clearTimeout(timer);
  }, []);
  if (!show) {
    return (
      <ul className="grid gap-2 text-lg">
        {round.study.map((line) => (
          <li key={line} className="rounded-2xl border border-line px-4 py-3">{line}</li>
        ))}
      </ul>
    );
  }
  return <ChoiceView round={round} onPick={onPick} motion={motion} />;
}

function MultiView({ round, onPick, motion }: { round: CatalogRound; onPick: (choice: string) => void; motion: boolean }) {
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {round.options.map((option, index) => {
        const on = picked.includes(option.id);
        return (
          <FaceButton
            key={option.id}
            label={option.label}
            index={index}
            motion={motion}
            selected={on}
            onClick={() => setPicked((current) => (current.includes(option.id) ? current.filter((id) => id !== option.id) : [...current, option.id]))}
          />
        );
      })}
      <button type="button" className="min-h-14 rounded-2xl border border-line text-lg" onClick={() => onPick([...picked].sort().join("|"))}>
        {copy.catalog.done}
      </button>
    </div>
  );
}

function OrderView({ round, onPick, motion }: { round: CatalogRound; onPick: (choice: string) => void; motion: boolean }) {
  const [order, setOrder] = useState<string[]>([]);
  const remaining = round.options.filter((option) => !order.includes(option.id));
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <p className="w-full text-base text-muted">{order.map((id) => round.options.find((option) => option.id === id)?.label).filter(Boolean).join(" · ") || copy.catalog.orderHint}</p>
      {remaining.map((option, index) => (
        <FaceButton key={option.id} label={option.label} index={index} motion={motion} onClick={() => setOrder((current) => [...current, option.id])} />
      ))}
      <button type="button" className="min-h-14 rounded-2xl border border-line text-lg" onClick={() => onPick(order.join("|"))}>
        {copy.catalog.done}
      </button>
    </div>
  );
}

function GoView({ round, onPick }: { round: CatalogRound; onPick: (choice: string) => void }) {
  const [stopped, setStopped] = useState(false);
  const pick = useRef(onPick);
  pick.current = onPick;
  useEffect(() => {
    const stop = round.answer === "wait" ? window.setTimeout(() => setStopped(true), round.delayMs) : 0;
    const end = window.setTimeout(() => pick.current("wait"), round.windowMs);
    return () => {
      window.clearTimeout(stop);
      window.clearTimeout(end);
    };
  }, [round.answer, round.delayMs, round.windowMs]);
  return (
    <button type="button" className="play-pulse min-h-40 rounded-3xl text-3xl" style={{ background: stopped ? "var(--lantern)" : "var(--mist)", color: "var(--bg)" }} onClick={() => onPick("tap")}>
      {stopped ? copy.catalog.stop : copy.catalog.go}
    </button>
  );
}

function WaitView({ round, onPick }: { round: CatalogRound; onPick: (choice: string) => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), Math.min(2200, round.windowMs));
    return () => window.clearTimeout(timer);
  }, [round.windowMs]);
  return (
    <div className="grid gap-3">
      <button type="button" className="min-h-14 rounded-2xl bg-ink text-lg text-bg" onClick={() => onPick("small")}>{copy.catalog.small}</button>
      <button type="button" className={`min-h-14 rounded-2xl bg-lantern text-lg text-bg disabled:opacity-40 ${ready ? "play-pulse" : ""}`} disabled={!ready} onClick={() => onPick("big")}>
        {ready ? copy.catalog.big : copy.catalog.waiting}
      </button>
    </div>
  );
}

function RhythmView({ round, onPick, reducedMotion }: { round: CatalogRound; onPick: (choice: string) => void; reducedMotion: boolean }) {
  const hits = useRef(0);
  const pick = useRef(onPick);
  pick.current = onPick;
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setBeat((value) => value + 1), reducedMotion ? 1200 : 900);
    const end = window.setTimeout(() => pick.current(hits.current >= 3 ? "on" : "off"), round.windowMs);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(end);
    };
  }, [reducedMotion, round.windowMs]);
  const open = beat % 2 === 0;
  return (
    <button
      type="button"
      className="play-pulse min-h-40 rounded-full text-2xl"
      style={{ background: open ? "var(--mist)" : "var(--bg-sunk)", color: open ? "var(--bg)" : "var(--ink)" }}
      onClick={() => {
        if (open) hits.current += 1;
      }}
    >
      {open ? copy.catalog.tapNow : copy.catalog.waitBeat}
    </button>
  );
}

function FlashView({ round, onPick }: { round: CatalogRound; onPick: (choice: string) => void }) {
  const [index, setIndex] = useState(0);
  const hits = useRef(0);
  const misses = useRef(0);
  const pick = useRef(onPick);
  pick.current = onPick;
  const item = round.options[index] ?? round.options[0]!;
  useEffect(() => {
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      if (step >= round.options.length) {
        window.clearInterval(timer);
        const goods = round.options.filter((option) => option.mark === "good").length;
        pick.current(hits.current === goods && misses.current === 0 ? "clean" : "miss");
        return;
      }
      setIndex(step);
    }, 700);
    return () => window.clearInterval(timer);
  }, [round.options]);
  return (
    <button
      type="button"
      className="play-pulse min-h-40 rounded-3xl text-3xl"
      style={{ background: item.mark === "good" ? "var(--gold)" : "var(--bg-sunk)", color: "var(--ink)" }}
      onClick={() => {
        if (item.mark === "good") hits.current += 1;
        else misses.current += 1;
      }}
    >
      {item.label}
    </button>
  );
}

function DualView({ round, onPick, motion }: { round: CatalogRound; onPick: (choice: string) => void; motion: boolean }) {
  const left = round.options.filter((option) => option.id.startsWith("L:"));
  const right = round.options.filter((option) => option.id.startsWith("R:"));
  const [pick, setPick] = useState<{ left?: string; right?: string }>({});
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-2">
        {left.map((option, index) => (
          <FaceButton wide key={option.id} label={option.label} index={index} motion={motion} selected={pick.left === option.id} onClick={() => setPick((current) => ({ ...current, left: option.id }))} />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {right.map((option, index) => (
          <FaceButton wide key={option.id} label={option.label} index={index + 2} motion={motion} selected={pick.right === option.id} onClick={() => setPick((current) => ({ ...current, right: option.id }))} />
        ))}
      </div>
      <button type="button" className="min-h-14 rounded-2xl border border-line text-lg" onClick={() => onPick(`${pick.left ?? ""}|${pick.right ?? ""}`)}>
        {copy.catalog.done}
      </button>
    </div>
  );
}

function TrackView({ round, onPick, reducedMotion }: { round: CatalogRound; onPick: (choice: string) => void; reducedMotion: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const pointer = useRef(50);
  const hits = useRef(0);
  const samples = useRef(0);
  const [target, setTarget] = useState(50);
  const pick = useRef(onPick);
  pick.current = onPick;
  const edge = round.game === "edge-walk";
  useEffect(() => {
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const t = (now - started) / 1000;
      const next = edge ? (t * 28) % 100 : 50 + Math.sin(t * 1.6) * 34;
      setTarget(next);
      samples.current += 1;
      if (!edge && Math.abs(pointer.current - next) < 14) hits.current += 1;
      if (now - started >= round.windowMs) {
        pick.current(!edge && hits.current / Math.max(1, samples.current) >= 0.55 ? "held" : "miss");
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [edge, round.windowMs]);
  return (
    <div
      ref={box}
      className="relative h-36 rounded-3xl bg-night"
      onPointerMove={(event) => {
        const rect = box.current?.getBoundingClientRect();
        if (!rect) return;
        pointer.current = ((event.clientX - rect.left) / rect.width) * 100;
      }}
    >
      <div className="absolute top-1/2 h-16 w-16 -translate-y-1/2 rounded-full" style={{ left: `${target}%`, background: edge ? "var(--mist)" : "var(--gold)", transform: reducedMotion ? "translate(-50%, -50%)" : undefined }} />
      {edge ? (
        <button type="button" className="absolute bottom-3 left-1/2 min-h-12 -translate-x-1/2 rounded-2xl bg-cream px-4 text-night" onClick={() => onPick(target > 42 && target < 62 ? "held" : "miss")}>
          {copy.catalog.step}
        </button>
      ) : (
        <p className="absolute bottom-3 left-3 text-cream">{copy.catalog.follow}</p>
      )}
    </div>
  );
}

function SlideView({ round, onPick }: { round: CatalogRound; onPick: (choice: string) => void }) {
  const [tiles, setTiles] = useState(round.options.map((option) => option.id));
  const empty = tiles.indexOf("0");
  function swap(index: number) {
    const row = Math.floor(empty / 2);
    const col = empty % 2;
    const nextRow = Math.floor(index / 2);
    const nextCol = index % 2;
    if (Math.abs(row - nextRow) + Math.abs(col - nextCol) !== 1) return;
    const next = [...tiles];
    next[empty] = next[index]!;
    next[index] = "0";
    setTiles(next);
    if (next.join("|") === round.answer) onPick(round.answer);
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {tiles.map((id, index) => (
        <button key={`${id}-${index}`} type="button" className="min-h-20 rounded-2xl text-lg" style={{ background: id === "0" ? "transparent" : "var(--paper)", color: "var(--ink-on-paper)" }} onClick={() => swap(index)}>
          {id === "0" ? "" : round.options.find((option) => option.id === id)?.label}
        </button>
      ))}
    </div>
  );
}
