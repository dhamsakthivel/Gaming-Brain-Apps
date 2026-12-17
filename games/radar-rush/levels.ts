export interface RadarLevel {
  index: number;
  flashMs: number;
  decoys: number;
  radius: number;
  similarity: number;
}

function build(): RadarLevel[] {
  const levels: RadarLevel[] = [];
  let last = -1;
  for (let step = 0; step < 40; step += 1) {
    const flashMs = Math.max(17, Math.round(500 * 0.85 ** step));
    if (flashMs === last) continue;
    last = flashMs;
    levels.push({ index: levels.length, flashMs, decoys: 0, radius: 0.56, similarity: 0 });
    if (flashMs === 17) break;
  }
  for (const decoys of [3, 6, 9, 12, 16, 20, 24]) {
    levels.push({ index: levels.length, flashMs: 17, decoys, radius: 0.56, similarity: 0 });
  }
  for (const radius of [0.68, 0.8, 0.92]) {
    levels.push({ index: levels.length, flashMs: 17, decoys: 24, radius, similarity: 0 });
  }
  for (const similarity of [0.34, 0.67, 1]) {
    levels.push({ index: levels.length, flashMs: 17, decoys: 24, radius: 0.92, similarity });
  }
  return levels;
}

export const radarLevels: RadarLevel[] = build();

export function radarLevel(index: number): RadarLevel {
  const clamped = Math.min(radarLevels.length - 1, Math.max(0, index));
  return radarLevels[clamped] ?? radarLevels[0]!;
}
