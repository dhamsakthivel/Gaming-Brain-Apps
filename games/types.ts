import type { ComponentType } from "react";
import type { Mode, PhaseName } from "@/engine/difficulty";
import type { GameExtras } from "@/engine/session";
import type { VaultCard } from "@/engine/spaced";
import type { GameId, StatId } from "@/games/ids";

export type { GameId, StatId };
export { GAME_ORDER, STAT_FOR_GAME } from "@/games/ids";
export type { Mode, PhaseName };

export interface RoundContext {
  mode: Mode;
  phase: PhaseName;
  trialIndex: number;
  journeyDay: number;
  today: string;
  vaultCards: readonly VaultCard[];
  regular: { name: string; items: string[] } | null;
  missedFoldSeed: number | null;
  seenToday: readonly string[];
}

export interface TrialScore {
  correct: boolean;
  metricValue: number;
  explanation?: string;
}

export interface PlayedRound {
  round: unknown;
  response: unknown;
  correct: boolean;
  level: number;
  phase: PhaseName;
  responseMs: number;
  metricValue: number;
}

export interface GameProps {
  round: unknown;
  level: number;
  mode: Mode;
  phase: PhaseName;
  reducedMotion: boolean;
  sound: boolean;
  onTrial: (response: unknown) => void;
}

export interface GameModule {
  id: GameId;
  stat: StatId;
  levels: { index: number }[];
  generateRound: (level: number, seed: number, ctx: RoundContext) => unknown;
  score: (round: unknown, response: unknown) => TrialScore;
  summarize: (played: PlayedRound[], endLevel: number) => { metric: number | null } & GameExtras;
  headlineMetric: { key: string; unit: string; betterIs: "lower" | "higher" };
  formatMetric: (value: number) => string;
  Component: ComponentType<GameProps>;
}

export function emptyContext(partial: Partial<RoundContext> & Pick<RoundContext, "mode" | "phase">): RoundContext {
  return {
    trialIndex: 0,
    journeyDay: 1,
    today: "2026-01-01",
    vaultCards: [],
    regular: null,
    missedFoldSeed: null,
    seenToday: [],
    ...partial,
  };
}
