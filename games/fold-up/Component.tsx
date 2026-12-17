"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PatternMark } from "@/components/Art";
import { copy } from "@/content/copy";
import { theme } from "@/theme/default";
import type { GameProps } from "@/games/types";
import type { FoldChoice, FoldFace, FoldRound } from "@/games/fold-up/generate";
import type { FoldTree, Hinge } from "@/games/fold-up/geometry";
import type { PatternId } from "@/theme/assets";

function isRound(value: unknown): value is FoldRound {
  return Boolean(value && typeof value === "object" && "choices" in value && "tree" in value);
}

export function FoldGame({ round, reducedMotion, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState<number | null>(stimulus?.timeLimitMs ?? null);
  const onTrialRef = useRef(onTrial);
  onTrialRef.current = onTrial;

  useEffect(() => {
    setPicked(null);
    setLeft(stimulus?.timeLimitMs ?? null);
  }, [stimulus]);

  useEffect(() => {
    if (left == null || picked != null) return;
    const timer = window.setInterval(() => {
      setLeft((value) => (value == null ? value : Math.max(0, value - 100)));
    }, 100);
    return () => window.clearInterval(timer);
  }, [left, picked]);

  useEffect(() => {
    if (left === 0 && picked == null) setPicked(-1);
  }, [left, picked]);

  useEffect(() => {
    if (picked == null || !stimulus) return;
    const wait = reducedMotion ? 400 : 1200;
    const timer = window.setTimeout(() => {
      onTrialRef.current({ choice: picked, timedOut: picked < 0 });
    }, wait);
    return () => window.clearTimeout(timer);
  }, [picked, stimulus, reducedMotion]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const index = Number(event.key) - 1;
      if (index >= 0 && index < 4 && picked == null) setPicked(index);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked]);

  if (!stimulus) return null;

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-gold">{copy.fold.name}</p>
          <h2 className="font-display text-3xl">{stimulus.remembered ? copy.fold.remember : copy.fold.prompt}</h2>
        </div>
        {left != null ? <p className="text-2xl tabular-nums text-hot">{(left / 1000).toFixed(1)}</p> : null}
      </div>
      {picked == null ? (
        <div className="card flex justify-center bg-sunk p-4">
          <div
            className="grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${stimulus.cols}, 52px)`,
              gridTemplateRows: `repeat(${stimulus.rows}, 52px)`,
            }}
          >
            {stimulus.cells.map((cell) => (
              <div
                key={`${cell.row}-${cell.col}`}
                className="grid h-[52px] w-[52px] place-items-center rounded-md border-2"
                style={{
                  gridColumn: cell.col + 1,
                  gridRow: cell.row + 1,
                  backgroundColor: theme.color.paper,
                  color: theme.color.inkOnPaper,
                  borderColor: theme.color.inkOnPaper,
                }}
              >
                <PatternMark kind={cell.pattern} rotation={cell.rotation} size={36} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card relative grid min-h-64 place-items-center overflow-hidden p-4">
          <FoldStage tree={stimulus.tree} reducedMotion={reducedMotion} />
          {picked !== stimulus.answer ? (
            <p className="absolute bottom-3 text-base text-muted">{picked < 0 ? copy.fold.timeout : copy.fold.miss}</p>
          ) : null}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        {stimulus.choices.map((choice, index) => (
          <button
            key={index}
            type="button"
            className={`min-h-28 rounded-card border p-2 ${picked === index ? "border-gold" : "border-line"}`}
            onClick={() => picked == null && setPicked(index)}
            aria-label={describeChoice(choice, index)}
            disabled={picked != null}
          >
            <IsoCube faces={choice.faces} />
          </button>
        ))}
      </div>
      <p className="text-base text-muted">{copy.fold.how}</p>
    </div>
  );
}

function describeChoice(choice: FoldChoice, index: number): string {
  const bits = choice.faces.map((face) => `${face.slot} ${face.pattern ?? "plain"}`).join(", ");
  return `${copy.fold.choice(index + 1)}: ${bits}`;
}

function IsoCube({ faces }: { faces: FoldFace[] }) {
  return (
    <svg viewBox="0 0 160 140" className="mx-auto h-28 w-full text-onpaper">
      {faces.map((face) => (
        <g key={face.slot}>
          <polygon points={facePoints(face.slot)} fill={slotFill(face.slot)} stroke="rgba(7,17,31,0.35)" />
          {face.pattern ? (
            <g transform={faceTransform(face)}>
              <foreignObject x={-16} y={-16} width="32" height="32">
                <PatternMark kind={face.pattern} rotation={0} size={32} />
              </foreignObject>
            </g>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

function facePoints(slot: FoldFace["slot"]): string {
  if (slot === "top") return "80,28 122,50 80,72 38,50";
  if (slot === "front") return "38,50 80,72 80,112 38,90";
  return "122,50 80,72 80,112 122,90";
}

function slotFill(slot: FoldFace["slot"]): string {
  if (slot === "top") return "var(--paper)";
  if (slot === "front") return "var(--ink)";
  return "var(--gold)";
}

function faceTransform(face: FoldFace): string {
  const centers: Record<FoldFace["slot"], string> = {
    top: "80 50",
    front: "59 81",
    right: "101 81",
  };
  const [x, y] = centers[face.slot].split(" ");
  return `translate(${x} ${y}) rotate(${face.rotation * 90})`;
}

function FoldStage({ tree, reducedMotion }: { tree: FoldTree; reducedMotion: boolean }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setGo(true), 40);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="relative h-64 w-64" style={{ perspective: 900 }}>
      <Branch node={tree} go={go && !reducedMotion} root />
    </div>
  );
}

function Branch({ node, go, root = false }: { node: FoldTree; go: boolean; root?: boolean }) {
  const hinge = hingeMotion(node.hinge);
  return (
    <motion.div
      className={root ? "absolute left-24 top-16 h-16 w-16" : "absolute h-16 w-16"}
      style={{ transformOrigin: hinge.origin, ...hinge.pos, transformStyle: "preserve-3d" }}
      animate={{
        rotateX: go && hinge.axis === "x" ? hinge.sign * 90 : 0,
        rotateY: go && hinge.axis === "y" ? hinge.sign * 90 : 0,
      }}
      transition={{ duration: 0.7, delay: node.depth * 0.06 }}
    >
      <div
        className="grid h-full w-full place-items-center border-2"
        style={{ backgroundColor: theme.color.paper, color: theme.color.inkOnPaper, borderColor: theme.color.inkOnPaper }}
      >
        <PatternMark kind={node.pattern as PatternId | null} rotation={node.rotation} size={36} />
      </div>
      {node.children.map((child) => (
        <Branch key={`${child.row}-${child.col}`} node={child} go={go} />
      ))}
    </motion.div>
  );
}

function hingeMotion(hinge: Hinge | null): { pos: { left?: string; top?: string }; origin: string; axis: "x" | "y"; sign: number } {
  if (hinge === "n") return { pos: { left: "0", top: "-100%" }, origin: "bottom center", axis: "x", sign: -1 };
  if (hinge === "s") return { pos: { left: "0", top: "100%" }, origin: "top center", axis: "x", sign: 1 };
  if (hinge === "e") return { pos: { left: "100%", top: "0" }, origin: "left center", axis: "y", sign: 1 };
  if (hinge === "w") return { pos: { left: "-100%", top: "0" }, origin: "right center", axis: "y", sign: -1 };
  return { pos: {}, origin: "center", axis: "x", sign: 0 };
}
