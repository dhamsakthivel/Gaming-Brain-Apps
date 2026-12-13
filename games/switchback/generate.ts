import { mixSeed, mulberry32, pick } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { switchLevel } from "@/games/switchback/levels";

export type TrackColor = "amber" | "teal" | "iris";
export type TrackShape = "disc" | "diamond" | "bolt";
export type TrackDir = "left" | "right";
export type TrackRule = "color" | "shape";

export interface SwitchRound {
  color: TrackColor;
  shape: TrackShape;
  rule: TrackRule;
  correctDir: TrackDir;
  subtlety: 0 | 1 | 2;
  showCue: boolean;
  travelMs: number;
  switched: boolean;
  conflict: boolean;
}

function dirForColor(color: TrackColor): TrackDir {
  return color === "amber" ? "left" : "right";
}

function dirForShape(shape: TrackShape): TrackDir {
  return shape === "disc" ? "left" : "right";
}

export function generateSwitch(level: number, seed: number, ctx: RoundContext): SwitchRound {
  const params = switchLevel(level);
  const rng = mulberry32(mixSeed(seed, `switch-${ctx.trialIndex}`));
  const switched = ctx.trialIndex % params.every === 0;
  const rule: TrackRule = Math.floor(ctx.trialIndex / params.every) % 2 === 0 ? "color" : "shape";
  let color = pick(rng, ["amber", "teal", "iris"] as const);
  let shape = pick(rng, ["disc", "diamond", "bolt"] as const);
  if (!params.conflict) {
    const want = rule === "color" ? dirForColor(color) : dirForShape(shape);
    if (rule === "color") {
      shape = want === "left" ? "disc" : pick(rng, ["diamond", "bolt"] as const);
    } else {
      color = want === "left" ? "amber" : pick(rng, ["teal", "iris"] as const);
    }
  } else if (dirForColor(color) === dirForShape(shape)) {
    shape = shape === "disc" ? "diamond" : "disc";
  }
  const correctDir = rule === "color" ? dirForColor(color) : dirForShape(shape);
  return {
    color,
    shape,
    rule,
    correctDir,
    subtlety: params.subtlety,
    showCue: params.subtlety < 2 || switched,
    travelMs: params.travelMs,
    switched,
    conflict: params.conflict && dirForColor(color) !== dirForShape(shape),
  };
}

export function cueLabel(round: SwitchRound): string {
  if (round.rule === "color") {
    return round.color;
  }
  return round.shape;
}
