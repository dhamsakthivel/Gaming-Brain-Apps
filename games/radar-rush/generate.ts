import { mixSeed, mulberry32, pick, randInt, shuffle } from "@/engine/rng";
import type { RoundContext } from "@/games/types";
import { sprites, type ShipId } from "@/theme/assets";
import { radarLevel } from "@/games/radar-rush/levels";

/** Most different pair first, near-twins last. One step of similarity moves one pair along. */
const PAIRS: readonly (readonly [ShipId, ShipId])[] = [
  ["kite", "crescent"],
  ["lantern", "diamond"],
  ["spear", "petal"],
  ["chevron", "bolt"],
  ["kite", "spear"],
  ["diamond", "petal"],
  ["bolt", "spear"],
  ["chevron", "kite"],
];

export interface RadarRound {
  flashMs: number;
  decoys: number;
  radius: number;
  similarity: number;
  signalIndex: number;
  shipId: ShipId;
  foilId: ShipId;
  leftShipId: ShipId;
  rightShipId: ShipId;
  decoyKinds: number[];
}

export function generateRadar(level: number, seed: number, _ctx: RoundContext): RadarRound {
  const params = radarLevel(level);
  const rng = mulberry32(mixSeed(seed, "radar"));
  const pairIndex = Math.min(PAIRS.length - 1, Math.round(params.similarity * (PAIRS.length - 1)));
  const pair = PAIRS[pairIndex] ?? PAIRS[0]!;
  const shipId = rng() < 0.5 ? pair[0] : pair[1];
  const foilId = shipId === pair[0] ? pair[1] : pair[0];
  const [leftShipId, rightShipId] = rng() < 0.5 ? [shipId, foilId] : [foilId, shipId];
  const decoyKinds = Array.from({ length: params.decoys }, () => randInt(rng, 0, sprites.decoy.length - 1));
  return {
    flashMs: params.flashMs,
    decoys: params.decoys,
    radius: params.radius,
    similarity: params.similarity,
    signalIndex: randInt(rng, 0, 7),
    shipId,
    foilId,
    leftShipId,
    rightShipId,
    decoyKinds,
  };
}

export function shipChoices(round: RadarRound): [ShipId, ShipId] {
  return [round.leftShipId, round.rightShipId];
}

export { pick, shuffle };
