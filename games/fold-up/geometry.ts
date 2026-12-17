/** The 11 cube nets. Answers are folded from this model — never stored by hand. */

export type Cell = readonly [number, number];
export type Vec3 = readonly [number, number, number];
export type Hinge = "n" | "e" | "s" | "w";

export interface Oriented {
  normal: Vec3;
  up: Vec3;
  right: Vec3;
}

export interface PlacedCell {
  index: number;
  row: number;
  col: number;
  parent: number | null;
  hinge: Hinge | null;
  face: Oriented;
}

export const CUBE_NETS: readonly (readonly Cell[])[] = [
  [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1], [3, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [1, 4]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 1]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 1], [3, 1]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 1]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]],
  [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]],
  [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]],
];

export function vkey(v: Vec3): string {
  return `${v[0]},${v[1]},${v[2]}`;
}

function vneg(a: Vec3): Vec3 {
  return [-a[0], -a[1], -a[2]];
}

function vcross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function vdot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

const HINGES: readonly Hinge[] = ["n", "e", "s", "w"];

function step(face: Oriented, hinge: Hinge): Oriented {
  if (hinge === "n") {
    const normal = face.up;
    const up = vneg(face.normal);
    return { normal, up, right: vcross(up, normal) };
  }
  if (hinge === "s") {
    const normal = vneg(face.up);
    const up = face.normal;
    return { normal, up, right: vcross(up, normal) };
  }
  if (hinge === "e") {
    const normal = face.right;
    const up = face.up;
    return { normal, up, right: vcross(up, normal) };
  }
  const normal = vneg(face.right);
  const up = face.up;
  return { normal, up, right: vcross(up, normal) };
}

export function chooseRoot(cells: readonly Cell[]): number {
  let best = 0;
  let score = -1;
  cells.forEach((cell, index) => {
    const neighbors = cells.filter(
      (other) => Math.abs(other[0] - cell[0]) + Math.abs(other[1] - cell[1]) === 1,
    ).length;
    if (neighbors > score) {
      score = neighbors;
      best = index;
    }
  });
  return best;
}

export function foldNet(cells: readonly Cell[], root = chooseRoot(cells)): PlacedCell[] | null {
  const indexOf = new Map(cells.map((cell, index) => [`${cell[0]},${cell[1]}`, index]));
  const placed = new Map<number, PlacedCell>();
  const rootFace: Oriented = { normal: [0, 0, 1], up: [0, 1, 0], right: [1, 0, 0] };
  const rootCell = cells[root];
  if (!rootCell) return null;
  placed.set(root, {
    index: root,
    row: rootCell[0],
    col: rootCell[1],
    parent: null,
    hinge: null,
    face: rootFace,
  });
  const queue = [root];
  while (queue.length > 0) {
    const current = queue.shift();
    if (current == null) break;
    const node = placed.get(current);
    const cell = cells[current];
    if (!node || !cell) return null;
    const neighbors: readonly (readonly [number, number, Hinge])[] = [
      [cell[0] - 1, cell[1], "n"],
      [cell[0], cell[1] + 1, "e"],
      [cell[0] + 1, cell[1], "s"],
      [cell[0], cell[1] - 1, "w"],
    ];
    for (const [row, col, hinge] of neighbors) {
      const nextIndex = indexOf.get(`${row},${col}`);
      if (nextIndex == null) continue;
      const nextFace = step(node.face, hinge);
      const existing = placed.get(nextIndex);
      if (existing) {
        if (vkey(existing.face.normal) !== vkey(nextFace.normal)) return null;
        continue;
      }
      for (const other of placed.values()) {
        if (vkey(other.face.normal) === vkey(nextFace.normal)) return null;
      }
      placed.set(nextIndex, {
        index: nextIndex,
        row,
        col,
        parent: current,
        hinge,
        face: nextFace,
      });
      queue.push(nextIndex);
    }
  }
  if (placed.size !== cells.length) return null;
  return cells.map((_, index) => {
    const cell = placed.get(index);
    if (!cell) throw new Error("Fold missed a cell");
    return cell;
  });
}

/** Quarters clockwise from the face's canonical up to the pattern's up. */
export function patternQuarters(face: Oriented): number {
  const canon = canonical(face.normal);
  const u = vdot(face.up, canon.right);
  const v = vdot(face.up, canon.up);
  const quarters = Math.round(Math.atan2(u, v) / (Math.PI / 2));
  return ((quarters % 4) + 4) % 4;
}

function canonical(normal: Vec3): { up: Vec3; right: Vec3 } {
  const key = vkey(normal);
  const table: Record<string, { up: Vec3; right: Vec3 }> = {
    "0,0,1": { up: [0, 1, 0], right: [1, 0, 0] },
    "0,0,-1": { up: [0, 1, 0], right: [-1, 0, 0] },
    "0,1,0": { up: [0, 0, -1], right: [1, 0, 0] },
    "0,-1,0": { up: [0, 0, 1], right: [1, 0, 0] },
    "1,0,0": { up: [0, 1, 0], right: [0, 0, -1] },
    "-1,0,0": { up: [0, 1, 0], right: [0, 0, 1] },
  };
  return table[key] ?? { up: [0, 1, 0], right: [1, 0, 0] };
}

export type ViewSlot = "front" | "top" | "right";

export function viewSlot(normal: Vec3): ViewSlot | null {
  const key = vkey(normal);
  if (key === "0,0,1") return "front";
  if (key === "0,1,0") return "top";
  if (key === "1,0,0") return "right";
  return null;
}

export function hingeOf(value: string): Hinge | null {
  return HINGES.find((hinge) => hinge === value) ?? null;
}

export interface FoldTree {
  row: number;
  col: number;
  pattern: string | null;
  rotation: number;
  hinge: Hinge | null;
  depth: number;
  children: FoldTree[];
}

export function buildTree(
  placed: readonly PlacedCell[],
  patternAt: (cell: PlacedCell) => { pattern: string | null; rotation: number },
): FoldTree {
  const byParent = new Map<number, PlacedCell[]>();
  let root: PlacedCell | null = null;
  for (const cell of placed) {
    if (cell.parent == null) root = cell;
    else {
      const list = byParent.get(cell.parent) ?? [];
      list.push(cell);
      byParent.set(cell.parent, list);
    }
  }
  if (!root) throw new Error("Fold has no root");
  const walk = (cell: PlacedCell, depth: number): FoldTree => {
    const paint = patternAt(cell);
    return {
      row: cell.row,
      col: cell.col,
      pattern: paint.pattern,
      rotation: paint.rotation,
      hinge: cell.hinge,
      depth,
      children: (byParent.get(cell.index) ?? []).map((child) => walk(child, depth + 1)),
    };
  };
  return walk(root, 0);
}
