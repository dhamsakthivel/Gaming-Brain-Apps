import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emptyContext } from "@/games/types";
import { dailyRoster } from "@/systems/daily";
import { GAME_ORDER, MEMORY_GAMES, REFLEX_GAMES, SPEED_GAMES, STAT_FOR_GAME } from "@/games/ids";
import { generateFirefly } from "@/games/firefly-catch/generate";
import { scoreFirefly } from "@/games/firefly-catch/score";
import { generateMaze, shortestPath } from "@/games/maze-companion/generate";
import { scoreMaze } from "@/games/maze-companion/score";
import { fits, generatePlan } from "@/games/day-planner/generate";
import { scorePlan } from "@/games/day-planner/score";
import { connected, generateWater } from "@/games/waterworks/generate";
import { scoreWater } from "@/games/waterworks/score";
import { generateLadder } from "@/games/word-ladder/generate";
import { scoreLadder } from "@/games/word-ladder/score";
import { BLOCKED, WORDS, cleanWords, shortestLadder } from "@/games/word-ladder/words";
import { generateMaths } from "@/games/market-maths/generate";
import { scoreMaths } from "@/games/market-maths/score";
import { generateRule } from "@/games/rule-detective/generate";
import { scoreRule } from "@/games/rule-detective/score";

const ctx = emptyContext({ mode: "sharp", phase: "core" });

describe("daily roster", () => {
  it("stays stable and obeys the five-game rules", () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const roster = dailyRoster(seed);
      expect(dailyRoster(seed)).toEqual(roster);
      expect(roster).toHaveLength(5);
      expect(roster.filter((id) => REFLEX_GAMES.includes(id)).length).toBeGreaterThanOrEqual(1);
      expect(roster.filter((id) => MEMORY_GAMES.includes(id)).length).toBeGreaterThanOrEqual(1);
      const counts = new Map<string, number>();
      for (const id of roster) counts.set(STAT_FOR_GAME[id], (counts.get(STAT_FOR_GAME[id]) ?? 0) + 1);
      for (const count of counts.values()) expect(count).toBeLessThanOrEqual(2);
      for (let i = 1; i < roster.length; i += 1) {
        const pair = SPEED_GAMES.includes(roster[i]!) && SPEED_GAMES.includes(roster[i - 1]!);
        expect(pair).toBe(false);
      }
      expect(new Set(roster).size).toBe(5);
      for (const id of roster) expect(GAME_ORDER).toContain(id);
    }
  });
});

describe("new games", () => {
  it("scores a gold-only firefly catch", () => {
    const round = generateFirefly(0, 7, ctx);
    const gold = round.flies.filter((fly) => fly.gold).map((fly) => fly.id);
    expect(scoreFirefly(round, { tapped: gold }).correct).toBe(true);
    expect(scoreFirefly(round, { tapped: [] }).correct).toBe(false);
  });

  it("builds a maze that reaches the cheese", () => {
    const round = generateMaze(0, 3, ctx);
    const path = shortestPath(round.size, round.open, round.start, round.cheese);
    expect(path.length).toBeGreaterThan(1);
    expect(scoreMaze(round, { solved: true, moves: round.shortest }).correct).toBe(true);
  });

  it("plans a day that fits in order", () => {
    const round = generatePlan(2, 11, ctx);
    const ordered = round.order.map((id) => round.errands.find((errand) => errand.id === id)!);
    expect(fits(ordered)).toBe(true);
    expect(scorePlan(round, { order: round.order }).correct).toBe(true);
  });

  it("connects water on the solved rotation", () => {
    const round = generateWater(0, 5, ctx);
    expect(connected(round.size, round.solved, round.houses)).toBe(true);
    expect(scoreWater(round, { masks: round.solved, moves: 0 }).correct).toBe(true);
  });

  it("accepts a legal word ladder and rejects blocked words", () => {
    const round = generateLadder(0, 2, ctx);
    const path = shortestLadder(round.start, round.target, cleanWords()) ?? [round.start, round.target];
    expect(scoreLadder(round, { path }).correct).toBe(true);
    expect(cleanWords(WORDS).some((word) => BLOCKED.includes(word as (typeof BLOCKED)[number]))).toBe(false);
    const file = readFileSync(new URL("../content/generated/ladders-en.json", import.meta.url), "utf8");
    expect(file).toContain("cat");
  });

  it("checks a market total and a named rule", () => {
    const round = generateMaths(0, 4, ctx);
    expect(scoreMaths(round, { total: round.total, change: round.change }).correct).toBe(true);
    const puzzle = generateRule(0, 9, ctx);
    expect(scoreRule(puzzle, { ruleId: puzzle.ruleId }).correct).toBe(true);
  });
});
