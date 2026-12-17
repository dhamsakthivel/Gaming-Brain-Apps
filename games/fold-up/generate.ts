import { mixSeed, mulberry32, randInt, shuffle } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import {
  CUBE_NETS,
  buildTree,
  foldNet,
  patternQuarters,
  viewSlot,
  type FoldTree,
  type PlacedCell,
  type ViewSlot,
} from "@/games/fold-up/geometry";
import { foldLevel } from "@/games/fold-up/levels";
import { sprites, type PatternId } from "@/theme/assets";

export interface FoldFace {
  slot: ViewSlot;
  pattern: PatternId | null;
  rotation: number;
}

export interface FoldChoice {
  faces: FoldFace[];
}

export interface FoldRound {
  seed: number;
  rows: number;
  cols: number;
  cells: { row: number; col: number; pattern: PatternId | null; rotation: number }[];
  choices: FoldChoice[];
  answer: number;
  timeLimitMs: number | null;
  remembered: boolean;
  tree: FoldTree;
}

const INVARIANT: readonly PatternId[] = ["dot", "diamond", "arc"];

function signature(choice: FoldChoice): string {
  return choice.faces
    .map((face) => `${face.slot}:${face.pattern ?? "-"}:${face.rotation}`)
    .join("|");
}

function paintFaces(placed: readonly PlacedCell[], levelPatterned: number, orientation: boolean, rng: () => number) {
  const order = [...placed].sort((a, b) => vRank(a) - vRank(b) || a.index - b.index);
  const visibleFirst = [
    ...order.filter((cell) => viewSlot(cell.face.normal)),
    ...order.filter((cell) => !viewSlot(cell.face.normal)),
  ];
  const pool = orientation ? sprites.pattern : INVARIANT;
  const map = new Map<number, { pattern: PatternId | null; rotation: number }>();
  visibleFirst.forEach((cell, index) => {
    if (index >= levelPatterned) {
      map.set(cell.index, { pattern: null, rotation: 0 });
      return;
    }
    const pattern = pool[index % pool.length] ?? "dot";
    const rotation = orientation ? randInt(rng, 0, 3) : 0;
    map.set(cell.index, { pattern, rotation });
  });
  return map;
}

function vRank(cell: PlacedCell): number {
  return viewSlot(cell.face.normal) ? 0 : 1;
}

function visibleFaces(
  placed: readonly PlacedCell[],
  paint: Map<number, { pattern: PatternId | null; rotation: number }>,
  orientation: boolean,
): FoldFace[] {
  const slots: ViewSlot[] = ["front", "top", "right"];
  return slots.map((slot) => {
    const cell = placed.find((item) => viewSlot(item.face.normal) === slot);
    const painted = cell ? paint.get(cell.index) : undefined;
    const orient = cell ? patternQuarters(cell.face) : 0;
    const rotation = orientation ? ((painted?.rotation ?? 0) + orient) % 4 : 0;
    return { slot, pattern: painted?.pattern ?? null, rotation: painted?.pattern ? rotation : 0 };
  });
}

function mutate(base: FoldFace[], kind: number, rng: () => number, allowRotation: boolean): FoldFace[] {
  const next = base.map((face) => ({ ...face }));
  const patterned = next.filter((face) => face.pattern);
  if (patterned.length === 0) return next;
  if (kind === 0 && allowRotation) {
    const face = patterned[randInt(rng, 0, patterned.length - 1)]!;
    face.rotation = (face.rotation + 1) % 4;
    return next;
  }
  if (kind === 1 && patterned.length >= 2) {
    const a = randInt(rng, 0, patterned.length - 1);
    let b = randInt(rng, 0, patterned.length - 1);
    if (b === a) b = (b + 1) % patterned.length;
    const left = patterned[a]!;
    const right = patterned[b]!;
    const pattern = left.pattern;
    left.pattern = right.pattern;
    right.pattern = pattern;
    return next;
  }
  if (allowRotation) {
    const face = patterned[randInt(rng, 0, patterned.length - 1)]!;
    face.rotation = (face.rotation + 2) % 4;
    return next;
  }
  const face = patterned[0]!;
  const others = sprites.pattern.filter((pattern) => pattern !== face.pattern);
  face.pattern = others[randInt(rng, 0, others.length - 1)] ?? "bars";
  return next;
}

export function generateFold(level: number, seed: number, ctx: RoundContext): FoldRound {
  const remembered = ctx.missedFoldSeed != null && ctx.journeyDay >= 3 && ctx.phase === "core" && ctx.trialIndex === 0;
  const usedSeed = remembered && ctx.missedFoldSeed != null ? ctx.missedFoldSeed : seed;
  const params = foldLevel(level);
  const rng = mulberry32(mixSeed(usedSeed, "fold"));
  const net = CUBE_NETS[randInt(rng, 0, CUBE_NETS.length - 1)] ?? CUBE_NETS[0]!;
  const placed = foldNet(net);
  if (!placed) throw new Error("Cube net failed to fold");
  const paint = paintFaces(placed, params.patterned, params.orientation, rng);
  const correct = visibleFaces(placed, paint, params.orientation);
  const choices: FoldChoice[] = [{ faces: correct }];
  const seen = new Set([signature({ faces: correct })]);
  let guard = 0;
  while (choices.length < 4 && guard < 40) {
    guard += 1;
    const faces = mutate(correct, guard % 3, rng, params.orientation && params.rotationDistractors);
    const sig = signature({ faces });
    if (seen.has(sig)) continue;
    seen.add(sig);
    choices.push({ faces });
  }
  while (choices.length < 4) {
    const faces = correct.map((face, index) =>
      index === choices.length - 1 && face.pattern
        ? { ...face, pattern: face.pattern === "dot" ? ("bars" as const) : ("dot" as const) }
        : { ...face },
    );
    choices.push({ faces });
  }
  const ordered = shuffle(rng, choices.map((choice, index) => ({ choice, index }))).slice(0, 4);
  const answer = ordered.findIndex((item) => item.index === 0);
  const rows = Math.max(...net.map((cell) => cell[0])) + 1;
  const cols = Math.max(...net.map((cell) => cell[1])) + 1;
  const timed = ctx.mode !== "steady" && (ctx.phase === "core" || ctx.phase === "boss");
  const tree = buildTree(placed, (cell) => paint.get(cell.index) ?? { pattern: null, rotation: 0 });
  return {
    seed: usedSeed,
    rows,
    cols,
    cells: placed.map((cell) => {
      const painted = paint.get(cell.index);
      return {
        row: cell.row,
        col: cell.col,
        pattern: painted?.pattern ?? null,
        rotation: painted?.rotation ?? 0,
      };
    }),
    choices: ordered.map((item) => item.choice),
    answer: answer < 0 ? 0 : answer,
    timeLimitMs: timed ? params.timeLimitMs : null,
    remembered,
    tree,
  };
}
