export interface RopePoint {
  x: number;
  y: number;
  px: number;
  py: number;
}

export function createRope(ax: number, ay: number, kx: number, ky: number, count = 20): RopePoint[] {
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    const x = ax + (kx - ax) * t;
    const y = ay + (ky - ay) * t;
    return { x, y, px: x, py: y };
  });
}

export function ropeLength(points: readonly RopePoint[]): number {
  let length = 0;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1]!;
    const b = points[i]!;
    length += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return length;
}

export function stepRope(points: RopePoint[], ax: number, ay: number, kx: number, ky: number, rest: number): void {
  const gravity = 0.35;
  for (let i = 1; i < points.length - 1; i += 1) {
    const point = points[i]!;
    const vx = (point.x - point.px) * 0.98;
    const vy = (point.y - point.py) * 0.98;
    point.px = point.x;
    point.py = point.y;
    point.x += vx;
    point.y += vy + gravity;
  }
  const first = points[0]!;
  const last = points[points.length - 1]!;
  first.x = ax;
  first.y = ay;
  last.x = kx;
  last.y = ky;
  for (let pass = 0; pass < 8; pass += 1) {
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i]!;
      const b = points[i + 1]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const diff = (dist - rest) / dist;
      const ox = dx * diff * 0.5;
      const oy = dy * diff * 0.5;
      if (i > 0) {
        a.x += ox;
        a.y += oy;
      }
      if (i + 1 < points.length - 1) {
        b.x -= ox;
        b.y -= oy;
      }
    }
    first.x = ax;
    first.y = ay;
    last.x = kx;
    last.y = ky;
  }
}
