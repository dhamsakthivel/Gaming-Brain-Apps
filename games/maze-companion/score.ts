import { copy } from "@/content/copy";
import type { GameExtras } from "@/engine/session";
import type { PlayedRound, TrialScore } from "@/games/types";
import type { MazeRound } from "@/games/maze-companion/generate";

function isRound(value: unknown): value is MazeRound {
  return Boolean(value && typeof value === "object" && "cheese" in value && "open" in value);
}

export function scoreMaze(round: unknown, response: unknown): TrialScore {
  if (!isRound(round)) return { correct: false, metricValue: 0 };
  const moves = response && typeof response === "object" && "moves" in response && typeof response.moves === "number" ? response.moves : 99;
  const solved = Boolean(response && typeof response === "object" && "solved" in response && response.solved);
  const correct = solved && moves <= round.limit;
  const extra = Math.max(0, moves - round.shortest);
  return { correct, metricValue: correct ? extra : extra + 6, explanation: correct ? undefined : copy.maze.miss };
}

export function summarizeMaze(played: PlayedRound[], _endLevel: number): { metric: number | null } & GameExtras {
  const solved = played.filter((trial) => trial.correct);
  const metric = solved.length === 0 ? null : solved.reduce((sum, trial) => sum + trial.metricValue, 0) / solved.length;
  return { metric, companionLevel: Math.floor(solved.length / 5) };
}
