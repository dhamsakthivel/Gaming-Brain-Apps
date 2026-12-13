import { Graphics } from "pixi.js";
import type { RadarRound } from "@/games/radar-rush/generate";
import { scalePoints } from "@/games/radar-rush/ships";
import { colorInt, theme } from "@/theme/default";
import { mulberry32 } from "@/engine/rng";

const ANGLES = [0, 1, 2, 3, 4, 5, 6, 7].map((index) => -Math.PI / 2 + index * (Math.PI / 4));

export function signalPoint(index: number, radius: number, width: number, height: number): { x: number; y: number } {
  const reach = Math.min(width, height) * 0.46 * radius;
  const angle = ANGLES[index] ?? 0;
  return { x: width / 2 + Math.cos(angle) * reach, y: height / 2 + Math.sin(angle) * reach };
}

export function drawRadar(
  graphics: Graphics,
  width: number,
  height: number,
  round: RadarRound,
  showStimulus: boolean,
  noiseFrame: number,
  reducedMotion: boolean,
): void {
  graphics.clear();
  const cx = width / 2;
  const cy = height / 2;
  const reach = Math.min(width, height) * 0.46 * round.radius;
  graphics.circle(cx, cy, reach).stroke({ width: 2, color: colorInt(theme.color.line), alpha: 0.9 });
  graphics.circle(cx, cy, 18).stroke({ width: 2, color: colorInt(theme.color.iris), alpha: 0.45 });

  if (showStimulus) {
    drawShip(graphics, round.shipId, cx, cy, Math.min(width, height) * 0.11, colorInt(theme.color.ink));
    const signal = signalPoint(round.signalIndex, round.radius, width, height);
    graphics.circle(signal.x, signal.y, 11).fill({ color: colorInt(theme.color.lanternHot) });
    graphics.star(signal.x, signal.y, 4, 7, 3).fill({ color: colorInt(theme.color.lantern) });
    const rng = mulberry32(round.signalIndex * 97 + round.decoys * 13 + Math.round(round.radius * 100));
    for (let i = 0; i < round.decoys; i += 1) {
      const angle = rng() * Math.PI * 2;
      const dist = reach * (0.72 + rng() * 0.28);
      drawDecoy(graphics, round.decoyKinds[i] ?? 0, cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist);
    }
    return;
  }

  if (noiseFrame > 0 && !reducedMotion) {
    const rng = mulberry32(noiseFrame);
    for (let i = 0; i < 80; i += 1) {
      const shade = rng() > 0.5 ? theme.color.ink : theme.color.iris;
      graphics.rect(rng() * width, rng() * height, 6 + rng() * 18, 3 + rng() * 8).fill({
        color: colorInt(shade),
        alpha: 0.35,
      });
    }
  } else if (noiseFrame > 0) {
    graphics.rect(0, 0, width, height).fill({ color: colorInt(theme.color.bgSunk), alpha: 0.72 });
  }
}

function drawShip(graphics: Graphics, id: RadarRound["shipId"], x: number, y: number, size: number, color: number): void {
  const points = scalePoints(id, size).flatMap(([px, py]) => [x + px, y + py]);
  graphics.poly(points).fill({ color });
}

function drawDecoy(graphics: Graphics, kind: number, x: number, y: number): void {
  const color = colorInt(theme.color.muted);
  if (kind % 5 === 0) graphics.rect(x - 7, y - 7, 14, 14).fill({ color });
  else if (kind % 5 === 1) graphics.circle(x, y, 7).stroke({ width: 2, color });
  else if (kind % 5 === 2) graphics.poly([x, y - 9, x + 8, y + 7, x - 8, y + 7]).fill({ color });
  else if (kind % 5 === 3) graphics.rect(x - 10, y - 3, 20, 6).fill({ color });
  else graphics.circle(x, y, 5).fill({ color });
}

export { drawShip };
