import { describe, expect, it } from "vitest";
import { BreathDetector, median, roomTooNoisy } from "@/lib/kite/breath";
import { PaceCoach } from "@/lib/kite/pace";
import { createRope, ropeLength, stepRope } from "@/lib/kite/rope";

describe("kite breath", () => {
  it("ignores a cough and keeps a steady exhale", () => {
    const detector = new BreathDetector(-50);
    const quiet = detector.push(-48, 0);
    expect(quiet.phase).toBe("inhale");
    detector.push(-20, 100);
    const cough = detector.push(-48, 200);
    expect(cough.phase).toBe("inhale");
    let reading = detector.push(-30, 300);
    reading = detector.push(-30, 700);
    expect(reading.phase).toBe("exhale");
    expect(reading.strength).toBeGreaterThan(0);
  });

  it("treats a loud room as too noisy", () => {
    expect(roomTooNoisy(-20)).toBe(true);
    expect(roomTooNoisy(median([-55, -52, -54]))).toBe(false);
  });
});

describe("kite pace", () => {
  it("listens for three cycles, then lengthens toward ten seconds", () => {
    const coach = new PaceCoach();
    coach.noteCycle(4);
    coach.noteCycle(4);
    expect(coach.target).toBe(6);
    coach.noteCycle(4);
    expect(coach.target).toBe(4);
    coach.noteCycle(4);
    expect(coach.target).toBeGreaterThan(4);
    expect(coach.target).toBeLessThanOrEqual(10);
  });

  it("stops lengthening when gates are missed", () => {
    const coach = new PaceCoach();
    coach.noteCycle(5);
    coach.noteCycle(5);
    coach.noteCycle(5);
    const before = coach.target;
    for (let i = 0; i < 6; i += 1) coach.noteGate(false);
    coach.noteCycle(6);
    expect(coach.target).toBe(before);
  });

  it("calls a clipped exhale short", () => {
    const coach = new PaceCoach();
    expect(coach.exhaleWasShort(0.4)).toBe(true);
    expect(coach.exhaleWasShort(5)).toBe(false);
  });
});

describe("kite string", () => {
  it("keeps the rope near its resting length", () => {
    const rope = createRope(0, 0, 200, 40, 20);
    const rest = ropeLength(rope) / 19;
    for (let i = 0; i < 30; i += 1) stepRope(rope, 0, 0, 180, 80, rest);
    const length = ropeLength(rope);
    expect(length).toBeGreaterThan(rest * 19 * 0.95);
    expect(length).toBeLessThan(rest * 19 * 1.05);
  });
});
