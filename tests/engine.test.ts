import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { copy } from "@/content/copy";
import {
  MODE_CONFIG,
  applyAnswer,
  createStaircase,
  presentation,
  psychometric,
  quitRiskLevel,
  rollingSuccess,
  sawtoothPlan,
  skillForTarget,
  startRun,
  stepStaircase,
  tierFor,
} from "@/engine/difficulty";
import { dailySeed, mulberry32 } from "@/engine/rng";
import { gradeCard, introduceCard, dueCards } from "@/engine/spaced";
import { addDays } from "@/lib/dates";
import { CUBE_NETS, foldNet } from "@/games/fold-up/geometry";
import { foldLevels } from "@/games/fold-up/levels";
import { marketLevels } from "@/games/night-market/levels";
import { radarLevels } from "@/games/radar-rush/levels";
import { switchLevels } from "@/games/switchback/levels";
import { vaultLevels } from "@/games/vault/levels";
import { planFor, planForDay } from "@/systems/plans";
import { completeDaily, freshStreak, repairStreak } from "@/systems/streaks";
import { worldSeedFor } from "@/systems/daily";

describe("seeded randomness", () => {
  it("repeats a seed and changes with the date", () => {
    const a = mulberry32(dailySeed("2026-12-12"));
    const b = mulberry32(dailySeed("2026-12-12"));
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(dailySeed("2026-12-12")).not.toBe(dailySeed("2026-12-13"));
  });

  it("gives two clocks the same world seed for one UTC date", () => {
    const first = worldSeedFor(new Date("2026-12-12T01:00:00.000Z"));
    const second = worldSeedFor(new Date("2026-12-12T22:00:00.000Z"));
    expect(first).toEqual(second);
  });
});

describe("staircase", () => {
  it.each([
    ["steady", 0.841],
    ["sharp", 0.794],
    ["savage", 0.707],
  ] as const)("%s settles within 5 points of %s", (mode, target) => {
    const rates: number[] = [];
    for (let seed = 1; seed <= 80; seed += 1) {
      const start = 10;
      const skill = skillForTarget(start, target);
      const rng = mulberry32(seed);
      let stair = createStaircase(start, mode, 0, 30);
      const outcomes: boolean[] = [];
      for (let trial = 0; trial < 40; trial += 1) {
        const correct = rng() < psychometric(stair.level, skill);
        outcomes.push(correct);
        stair = stepStaircase(stair, correct);
      }
      const window = outcomes.slice(-20);
      rates.push(window.filter(Boolean).length / window.length);
    }
    const mean = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
    expect(Math.abs(mean - MODE_CONFIG[mode].target)).toBeLessThan(0.05);
    expect(rollingSuccess(rates.map((rate) => rate > 0))).not.toBeNull();
  });
});

describe("sessions", () => {
  it("ends on a success", () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      let state = startRun(8, "sharp", 0, 30, { warmup: 2, core: 4, boss: 2, cooldown: 2 });
      const rng = mulberry32(seed);
      let now = 0;
      while (!state.finished && now < 400_000) {
        const view = presentation(state);
        expect(view).not.toBeNull();
        now += 1000;
        const correct = rng() < 0.55;
        state = applyAnswer(state, correct, now);
      }
      expect(state.finished).toBe(true);
      expect(state.lastCorrect).toBe(true);
    }
  });

  it("keeps the sawtooth offsets and does not move level inside a phase", () => {
    const phases = sawtoothPlan(10, 0, 40, { warmup: 2, core: 3, boss: 1, cooldown: 1 });
    expect(phases.map((phase) => [phase.phase, phase.level])).toEqual([
      ["warmup", 8],
      ["core", 10],
      ["boss", 12],
      ["cooldown", 9],
    ]);
    let state = startRun(10, "sharp", 0, 40, { warmup: 2, core: 3, boss: 1, cooldown: 1 });
    const seen: number[] = [];
    let now = 0;
    while (!state.finished && seen.length < 6) {
      const view = presentation(state);
      if (!view) break;
      seen.push(view.level);
      now += 1000;
      state = applyAnswer(state, false, now);
    }
    expect(seen.slice(0, 2)).toEqual([8, 8]);
  });

  it("eases the next session by one level after two hard nights or a short one", () => {
    expect(quitRiskLevel(8, 0, 2, 10, 10).level).toBe(7);
    expect(quitRiskLevel(8, 0, 0, 3, 10).level).toBe(7);
    expect(quitRiskLevel(8, 0, 1, 10, 10).level).toBe(8);
    expect(quitRiskLevel(0, 0, 4, 1, 10).level).toBe(0);
  });

  it("makes a night-2 personal best likely for a sharp player", () => {
    let improved = 0;
    const runs = 200;
    for (let seed = 1; seed <= runs; seed += 1) {
      const skill = skillForTarget(12, MODE_CONFIG.sharp.target);
      const rng = mulberry32(seed);
      let placement = startRun(8, "sharp", 0, 40, planFor("radar-rush", "placement"));
      let now = 0;
      while (!placement.finished && now < 200_000) {
        const view = presentation(placement);
        if (!view) break;
        now += 800;
        placement = applyAnswer(placement, rng() < psychometric(view.level, skill), now);
      }
      const day2Plan = planForDay("radar-rush", "daily", 2, [], "2026-01-02");
      let day2 = startRun(placement.staircase.level, "sharp", 0, 40, day2Plan, placement.staircase.correctRun);
      while (!day2.finished && now < 400_000) {
        const view = presentation(day2);
        if (!view) break;
        now += 800;
        day2 = applyAnswer(day2, rng() < psychometric(view.level, skill), now);
      }
      if (day2.staircase.level > placement.staircase.level) improved += 1;
    }
    expect(improved / runs).toBeGreaterThan(0.7);
  });
});

describe("tiers and copy", () => {
  it("scores finish, strong, and perfect without failure language", () => {
    expect(tierFor(0.5, 4, 0.794)).toBe("finish");
    expect(tierFor(0.75, 4, 0.794)).toBe("strong");
    expect(tierFor(1, 4, 0.794)).toBe("perfect");
    const source = readFileSync(new URL("../content/copy.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/\bIQ\b/);
    expect(source).not.toMatch(/dementia|alzheimer|brain age/i);
    expect(source).not.toMatch(/work performance/i);
    expect(source).not.toMatch(/Game over/);
    expect(copy.legal.toLowerCase()).toContain("does not measure intelligence");
  });
});

describe("one lever per level", () => {
  function changes(rows: readonly object[], keys: string[]) {
    for (let i = 1; i < rows.length; i += 1) {
      const current = rows[i] as Record<string, unknown>;
      const previous = rows[i - 1] as Record<string, unknown>;
      const diff = keys.filter((key) => current[key] !== previous[key]);
      expect(diff, `${keys.join(",")} at ${i}`).toHaveLength(1);
    }
  }

  it("steps a single lever in each game", () => {
    changes(radarLevels, ["flashMs", "decoys", "radius", "similarity"]);
    changes(marketLevels, ["queue", "items", "similar", "changes"]);
    changes(switchLevels, ["travelMs", "every", "subtlety", "conflict"]);
    changes(foldLevels, ["patterned", "orientation", "rotationDistractors", "timeLimitMs"]);
    changes(vaultLevels, ["reel", "lookalikes", "pairs"]);
  });
});

describe("vault schedule", () => {
  it("surfaces a night-1 item on night 2 and sends a miss back to box 1", () => {
    const today = "2026-12-01";
    const card = introduceCard("k1", "red-key", "crane", today);
    expect(dueCards([card], today)).toHaveLength(0);
    expect(dueCards([card], addDays(today, 1)).map((item) => item.itemKey)).toEqual(["red-key"]);
    const hit = gradeCard(card, true, addDays(today, 1));
    expect(hit.box).toBe(2);
    expect(hit.nextDue).toBe(addDays(today, 4));
    const miss = gradeCard(hit, false, hit.nextDue);
    expect(miss.box).toBe(1);
    expect(miss.nextDue).toBe(addDays(hit.nextDue, 1));
  });
});

describe("streaks", () => {
  it("counts nights, spends a freeze, keeps a weekend, and repairs inside 48 hours", () => {
    let streak = freshStreak("2026-12-07");
    streak = completeDaily(streak, "2026-12-07", "2026-12-07T20:00:00.000Z").state;
    streak = completeDaily(streak, "2026-12-08", "2026-12-08T20:00:00.000Z").state;
    expect(streak.current).toBe(2);
    const frozen = completeDaily(streak, "2026-12-10", "2026-12-10T20:00:00.000Z");
    expect(frozen.kind).toBe("freeze");
    expect(frozen.state.current).toBe(3);
    expect(frozen.state.freezesLeft).toBe(0);
    expect(frozen.milestone).toBe(3);
    const weekend = completeDaily(freshStreak("2026-12-11").current === 0
      ? completeDaily(freshStreak("2026-12-11"), "2026-12-11", "2026-12-11T20:00:00.000Z").state
      : streak, "2026-12-13", "2026-12-13T20:00:00.000Z");
    expect(weekend.kind).toBe("weekend");
    let broken = freshStreak("2026-12-01");
    broken = completeDaily(broken, "2026-12-01", "2026-12-01T20:00:00.000Z").state;
    broken = { ...broken, freezesLeft: 0 };
    const snapped = completeDaily(broken, "2026-12-03", "2026-12-03T18:00:00.000Z");
    expect(snapped.kind).toBe("repairable");
    const repaired = repairStreak(snapped.state, "2026-12-03T19:00:00.000Z");
    expect(repaired?.current).toBe(2);
  });
});

describe("cube nets", () => {
  it("folds all 11 nets onto six unique faces", () => {
    expect(CUBE_NETS).toHaveLength(11);
    for (const net of CUBE_NETS) {
      const placed = foldNet(net);
      expect(placed).not.toBeNull();
      const faces = new Set(placed?.map((cell) => cell.face.normal.join(",")));
      expect(faces.size).toBe(6);
    }
  });
});
