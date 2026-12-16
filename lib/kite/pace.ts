import { Tuning } from "@/lib/kite/tuning";

/** Guides the sky-gate spacing toward a slower cycle. Does not store audio. */
export class PaceCoach {
  target = 6;
  private cycles: number[] = [];
  private listening = true;
  private recent: boolean[] = [];
  private hold = false;

  noteCycle(seconds: number): void {
    if (seconds <= 0.4 || seconds > 20) return;
    this.cycles.push(seconds);
    if (this.listening) {
      if (this.cycles.length >= Tuning.listenCycles) {
        const sample = [...this.cycles].sort((a, b) => a - b);
        this.target = sample[Math.floor(sample.length / 2)] ?? 6;
        this.listening = false;
      }
      return;
    }
    const success = seconds >= this.target * 0.85;
    const rate = this.passRate();
    if (rate != null && rate < Tuning.gatePassRatio) this.hold = true;
    if (rate != null && rate > Tuning.gateStretchRatio) this.hold = false;
    if (success && !this.hold) this.target = Math.min(Tuning.targetCycleSeconds, this.target + Tuning.paceStepSeconds);
  }

  noteGate(passed: boolean): void {
    this.recent.push(passed);
    if (this.recent.length > Tuning.gateWindow) this.recent.shift();
    const rate = this.passRate();
    if (rate == null) return;
    if (rate < Tuning.gatePassRatio) this.hold = true;
    if (rate > Tuning.gateStretchRatio) this.hold = false;
  }

  exhaleWasShort(seconds: number): boolean {
    return seconds < this.target * Tuning.exhaleShare * Tuning.shortExhaleRatio;
  }

  private passRate(): number | null {
    if (this.recent.length < Tuning.gateWindow) return null;
    return this.recent.filter(Boolean).length / this.recent.length;
  }
}
