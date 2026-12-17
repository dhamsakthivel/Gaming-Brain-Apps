import { mulberry32 } from "@/engine/rng";
import type { CatalogId } from "@/games/ids";
import type { RoundContext, TrialScore } from "@/games/types";
import { catalogDef, type CatalogKind, type CatalogTrial } from "@/games/catalog/defs";

export interface CatalogOption {
  id: string;
  label: string;
  mark?: "good" | "worry";
}

export interface CatalogRound {
  game: CatalogId;
  kind: CatalogKind;
  prompt: string;
  explain: string;
  options: CatalogOption[];
  answer: string;
  windowMs: number;
  twist: string;
  study: string[];
  delayMs: number;
}

function shuffle<T>(rng: () => number, rows: readonly T[]): T[] {
  const copy = [...rows];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const a = copy[i]!;
    const b = copy[j]!;
    copy[i] = b;
    copy[j] = a;
  }
  return copy;
}

export function generateCatalog(id: CatalogId, level: number, seed: number, _ctx: RoundContext): CatalogRound {
  const def = catalogDef(id);
  const rng = mulberry32(seed);
  const trial = def.trials[Math.floor(rng() * def.trials.length)] ?? def.trials[0]!;
  const step = Math.max(0, Math.min(7, level));
  let answer = trial.answer;
  let options = trial.options.map((option) => ({ ...option }));
  if (def.kind === "go") answer = rng() < 0.25 ? "wait" : "tap";
  if (def.kind === "choice" || def.kind === "study" || def.kind === "dual") options = shuffle(rng, options);
  return {
    game: id,
    kind: def.kind,
    prompt: trial.prompt,
    explain: trial.explain,
    options,
    answer,
    windowMs: Math.max(1400, trial.windowMs - step * 180),
    twist: def.twists[Math.floor(rng() * def.twists.length)] ?? def.twists[0]!,
    study: trial.study ?? [],
    delayMs: 220 + step * 30,
  };
}

export function scoreCatalog(round: unknown, response: unknown): TrialScore {
  if (!isCatalogRound(round)) return { correct: false, metricValue: 0 };
  const choice = readChoice(response);
  const correct = choice === round.answer;
  return { correct, metricValue: correct ? 100 : 0, explanation: correct ? undefined : round.explain };
}

export function summarizeCatalog(played: { correct: boolean }[]): { metric: number | null } {
  if (played.length === 0) return { metric: null };
  const hits = played.filter((trial) => trial.correct).length;
  return { metric: Math.round((hits / played.length) * 100) };
}

export function isCatalogRound(value: unknown): value is CatalogRound {
  return Boolean(value && typeof value === "object" && "kind" in value && "answer" in value && "game" in value);
}

function readChoice(response: unknown): string {
  if (!response || typeof response !== "object" || !("choice" in response)) return "";
  const choice = response.choice;
  return typeof choice === "string" ? choice : "";
}

export type { CatalogTrial };
