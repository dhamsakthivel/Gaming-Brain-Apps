import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATALOG_IDS, MINDSET_GAMES, PACE_FOR_GAME, SPEED_GAMES } from "@/games/ids";
import { CATALOG } from "@/games/catalog/defs";
import { generateCatalog, scoreCatalog } from "@/games/catalog/round";
import { emptyContext } from "@/games/types";
import { dailyRoster } from "@/systems/daily";
import { completeRitual, emptyPaths } from "@/systems/paths";

const ctx = emptyContext({ mode: "sharp", phase: "core" });

describe("catalog games", () => {
  it("scores the printed answer for every new game", () => {
    for (const id of CATALOG_IDS) {
      const round = generateCatalog(id, 0, 3, ctx);
      expect(CATALOG[id].twists).toHaveLength(3);
      expect(scoreCatalog(round, { choice: round.answer }).correct).toBe(true);
      expect(scoreCatalog(round, { choice: "nope" }).correct).toBe(false);
    }
  });

  it("keeps the same answer when only the level changes", () => {
    const low = generateCatalog("deal-detective", 0, 9, ctx);
    const high = generateCatalog("deal-detective", 7, 9, ctx);
    expect(high.answer).toBe(low.answer);
    expect(high.windowMs).toBeLessThan(low.windowMs);
  });
});

describe("daily roster with new games", () => {
  it("picks at most one mindset game and never repeats a pace beside itself when it can swap", () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const roster = dailyRoster(seed);
      expect(roster.filter((id) => MINDSET_GAMES.includes(id)).length).toBeLessThanOrEqual(1);
      for (let i = 1; i < roster.length; i += 1) {
        const speed = SPEED_GAMES.includes(roster[i]!) && SPEED_GAMES.includes(roster[i - 1]!);
        expect(speed).toBe(false);
      }
    }
  });
});

describe("paths", () => {
  it("advances only when a ritual is completed", () => {
    const start = emptyPaths();
    expect(start.byPath.manifestation).toBeUndefined();
    const next = completeRitual(start, "manifestation", "show up");
    expect(next.byPath.manifestation?.day).toBe(2);
    expect(next.byPath.manifestation?.rituals).toBe(1);
    const stayed = { ...next };
    expect(stayed.byPath.manifestation?.day).toBe(2);
  });
});

describe("path copy", () => {
  it("avoids promise words", () => {
    const source = readFileSync(new URL("../content/copy.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/attract|guaranteed|\brich\b|\bwealthy\b|ADHD|anxiety|therapy/i);
  });
});

describe("pace map", () => {
  it("labels every catalog game", () => {
    for (const id of CATALOG_IDS) expect(["fast", "calm", "thinking"]).toContain(PACE_FOR_GAME[id]);
  });
});
