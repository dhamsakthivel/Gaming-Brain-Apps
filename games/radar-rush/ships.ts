import type { ShipId } from "@/theme/assets";

/** Unit silhouettes, centred on 0,0. Shared by the flash and the answer buttons. */
export const SHIP_POINTS: Record<ShipId, readonly (readonly [number, number])[]> = {
  kite: [
    [0, -1],
    [0.42, -0.05],
    [0, 1],
    [-0.42, -0.05],
  ],
  spear: [
    [0, -1],
    [0.16, -0.35],
    [0.16, 1],
    [-0.16, 1],
    [-0.16, -0.35],
  ],
  lantern: [
    [0, -1],
    [0.48, -0.62],
    [0.34, 0.35],
    [0, 0.9],
    [-0.34, 0.35],
    [-0.48, -0.62],
  ],
  crescent: [
    [0.15, -0.95],
    [0.72, -0.35],
    [0.55, 0.45],
    [0.05, 0.9],
    [-0.15, 0.45],
    [0.05, 0],
    [-0.2, -0.45],
  ],
  chevron: [
    [0, 0.95],
    [0.78, -0.55],
    [0.42, -0.55],
    [0, 0.15],
    [-0.42, -0.55],
    [-0.78, -0.55],
  ],
  diamond: [
    [0, -0.9],
    [0.72, 0],
    [0, 0.9],
    [-0.72, 0],
  ],
  bolt: [
    [0.2, -1],
    [0.62, -0.12],
    [0.12, -0.12],
    [0.38, 1],
    [-0.5, 0.08],
    [0.02, 0.08],
  ],
  petal: [
    [0, -1],
    [0.58, -0.15],
    [0.32, 0.72],
    [0, 1],
    [-0.32, 0.72],
    [-0.58, -0.15],
  ],
};

export function scalePoints(id: ShipId, size: number): [number, number][] {
  return SHIP_POINTS[id].map(([x, y]) => [x * size, y * size]);
}
