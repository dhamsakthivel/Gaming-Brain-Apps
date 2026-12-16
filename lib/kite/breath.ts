import { Tuning } from "@/lib/kite/tuning";

export type BreathPhase = "inhale" | "exhale";

export interface BreathReading {
  phase: BreathPhase;
  strength: number;
}

export function median(values: readonly number[]): number {
  if (values.length === 0) return -60;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? -60;
}

export function roomTooNoisy(floorDb: number): boolean {
  return floorDb > Tuning.noisyFloorDb;
}

/** Turns amplitude samples into inhale or exhale. Audio itself is never stored. */
export class BreathDetector {
  private ema = 0;
  private primed = false;
  private exhaling = false;
  private aboveSince: number | null = null;
  private belowSince: number | null = null;

  constructor(private readonly floorDb: number) {}

  push(db: number, tMs: number): BreathReading {
    this.ema = this.primed ? this.ema + 0.35 * (db - this.ema) : db;
    this.primed = true;
    const high = this.floorDb + Tuning.exhaleThresholdDb;
    const low = this.floorDb + Tuning.exhaleReleaseDb;
    if (!this.exhaling) {
      if (this.ema >= high) {
        if (this.aboveSince == null) this.aboveSince = tMs;
        if (tMs - this.aboveSince >= Tuning.exhaleHoldMs) this.exhaling = true;
      } else {
        this.aboveSince = null;
      }
    } else if (this.ema <= low) {
      if (this.belowSince == null) this.belowSince = tMs;
      if (tMs - this.belowSince >= Tuning.exhaleReleaseMs) {
        this.exhaling = false;
        this.aboveSince = null;
        this.belowSince = null;
      }
    } else {
      this.belowSince = null;
    }
    const strength = this.exhaling ? Math.min(1, Math.max(0, (this.ema - high) / 18)) : 0;
    return { phase: this.exhaling ? "exhale" : "inhale", strength };
  }
}
