import type { Mode, Tier } from "@/engine/difficulty";
import { MODE_CONFIG, median, quitRiskLevel, sessionFailed } from "@/engine/difficulty";
import type { SessionSummary } from "@/engine/session";
import { gradeCard, introduceCard, type VaultCard } from "@/engine/spaced";
import type { GameId } from "@/games/ids";
import { GAME_ORDER } from "@/games/ids";
import { foldLevels } from "@/games/fold-up/levels";
import { marketLevels } from "@/games/night-market/levels";
import { radarLevels } from "@/games/radar-rush/levels";
import { switchLevels } from "@/games/switchback/levels";
import { vaultLevels } from "@/games/vault/levels";
import { clamp } from "@/lib/number";
import { START_LEVEL, betterMetric, statForMetric, vaultStat, memoryStat } from "@/systems/metrics";
import { freshStreak, repairStreak, completeDaily, type StreakState } from "@/systems/streaks";

export interface GameProgress {
  currentLevel: number;
  correctRun: number;
  bestMetric: number | null;
  day1Metric: number | null;
  lastPlayed: string | null;
  sessionsCompleted: number;
  sharpHits: number;
  savageUnlocked: boolean;
  recentLengths: number[];
  consecutiveFailures: number;
  lastLength: number | null;
  trend: { date: string; stat: number }[];
  recentCorrect: boolean[];
  missedFoldSeed: number | null;
  lastResult: { tier: Tier; metric: number | null; hits: number; trials: number } | null;
}

export interface DailyGameTile {
  gameId: GameId;
  tier: Tier;
  metric: number | null;
}

export interface DailyResult {
  date: string;
  seed: number;
  games: DailyGameTile[];
}

export interface SubscriptionState {
  status: "free" | "trialing" | "active" | "canceled";
  plan?: "month" | "year";
  currentPeriodEnd?: string;
  customerId?: string;
}

export interface PlayerData {
  version: 1;
  anonId: string;
  createdAt: string;
  timezone: string;
  placementDone: boolean;
  savePromptSeen: boolean;
  revealSeen: boolean;
  npsDay7: number | null;
  npsDay30: number | null;
  modeByGame: Partial<Record<GameId, Mode>>;
  games: Record<GameId, GameProgress>;
  streak: StreakState;
  vault: VaultCard[];
  sevenDayKeys: string[];
  regular: { name: string; items: string[] } | null;
  regularLantern: boolean;
  dailyByDate: Record<string, DailyResult>;
  subscription: SubscriptionState;
  settings: { reducedMotion: boolean; sound: boolean };
  userId: string | null;
  pendingBest: { gameId: GameId; metric: number } | null;
  dailyDraft: { date: string; seed: number; tiles: DailyGameTile[] } | null;
}

export function levelMax(game: GameId): number {
  const table: Record<GameId, number> = {
    "radar-rush": radarLevels.length,
    "night-market": marketLevels.length,
    switchback: switchLevels.length,
    "fold-up": foldLevels.length,
    vault: vaultLevels.length,
  };
  return table[game] - 1;
}

export function freshGame(game: GameId): GameProgress {
  return {
    currentLevel: START_LEVEL[game],
    correctRun: 0,
    bestMetric: null,
    day1Metric: null,
    lastPlayed: null,
    sessionsCompleted: 0,
    sharpHits: 0,
    savageUnlocked: false,
    recentLengths: [],
    consecutiveFailures: 0,
    lastLength: null,
    trend: [],
    recentCorrect: [],
    missedFoldSeed: null,
    lastResult: null,
  };
}

export function freshPlayer(anonId: string, createdAt: string, timezone: string): PlayerData {
  const today = createdAt.slice(0, 10);
  return {
    version: 1,
    anonId,
    createdAt,
    timezone,
    placementDone: false,
    savePromptSeen: false,
    revealSeen: false,
    npsDay7: null,
    npsDay30: null,
    modeByGame: {},
    games: {
      "radar-rush": freshGame("radar-rush"),
      "night-market": freshGame("night-market"),
      switchback: freshGame("switchback"),
      "fold-up": freshGame("fold-up"),
      vault: freshGame("vault"),
    },
    streak: freshStreak(today),
    vault: [],
    sevenDayKeys: [],
    regular: null,
    regularLantern: false,
    dailyByDate: {},
    subscription: { status: "free" },
    settings: { reducedMotion: false, sound: true },
    userId: null,
    pendingBest: null,
    dailyDraft: null,
  };
}

export function modeFor(data: PlayerData, game: GameId): Mode {
  const chosen = data.modeByGame[game] ?? "sharp";
  if (chosen === "savage" && !data.games[game].savageUnlocked) return "sharp";
  return chosen;
}

export function openingLevel(progress: GameProgress, game: GameId): { level: number; eased: boolean } {
  return quitRiskLevel(
    progress.currentLevel,
    0,
    progress.consecutiveFailures,
    progress.lastLength,
    median(progress.recentLengths),
  );
}

function withTrend(trend: GameProgress["trend"], date: string, stat: number): GameProgress["trend"] {
  const next = trend.filter((point) => point.date !== date);
  next.push({ date, stat });
  return next.slice(-7);
}

function applyVault(data: PlayerData, summary: SessionSummary, today: string): PlayerData {
  let vault = data.vault.slice();
  const intro = summary.extras.vaultIntro ?? [];
  for (const item of intro) {
    if (vault.some((card) => card.itemKey === item.itemKey)) continue;
    vault = [...vault, introduceCard(`${data.anonId}-${item.itemKey}-${today}`, item.itemKey, item.pairKey, today)];
  }
  const keys = new Set(data.sevenDayKeys);
  for (const grade of summary.extras.vaultGrades ?? []) {
    vault = vault.map((card) => (card.id === grade.cardId ? gradeCard(card, grade.correct, today) : card));
    if (grade.sevenDay) keys.add(grade.itemKey);
  }
  return { ...data, vault, sevenDayKeys: [...keys] };
}

export interface AppliedSession {
  data: PlayerData;
  personalBest: boolean;
}

export function applySession(data: PlayerData, summary: SessionSummary, today: string): AppliedSession {
  const game = data.games[summary.gameId];
  const metric = summary.metric;
  const hadBaseline = game.day1Metric != null;
  const isBetter = metric != null && betterMetric(summary.gameId, metric, game.bestMetric);
  const personalBest = hadBaseline && summary.kind !== "placement" && isBetter;
  const day1Metric = game.day1Metric ?? (summary.kind === "placement" ? metric : metric);
  const bestMetric = game.bestMetric == null ? metric : isBetter ? metric : game.bestMetric;
  const failed = sessionFailed(summary.successRate);
  const lengths = [...game.recentLengths, summary.trials.length].slice(-5);
  const recentCorrect = [...game.recentCorrect, ...summary.trials.filter((trial) => trial.phase === "core").map((trial) => trial.correct)].slice(-20);
  const sharpHit = summary.mode === "sharp" && summary.successRate + 1e-9 >= MODE_CONFIG.sharp.target - 0.05;
  const sharpHits = game.sharpHits + (sharpHit ? 1 : 0);
  const statMetric =
    summary.gameId === "vault"
      ? data.sevenDayKeys.length + (summary.extras.vaultGrades ?? []).filter((grade) => grade.sevenDay).length
      : metric;
  const stat =
    summary.gameId === "vault"
      ? vaultStat(statMetric ?? 0)
      : summary.gameId === "night-market"
        ? memoryStat(metric ?? 2)
        : metric == null
          ? null
          : statForMetric(summary.gameId, metric);
  let missedFoldSeed = game.missedFoldSeed;
  if (summary.gameId === "fold-up") {
    if (summary.extras.rememberedCleared) missedFoldSeed = null;
    else if (summary.extras.foldMissedSeed != null) missedFoldSeed = summary.extras.foldMissedSeed;
  }
  const nextGame: GameProgress = {
    ...game,
    currentLevel: clamp(summary.endLevel, 0, levelMax(summary.gameId)),
    correctRun: summary.correctRun,
    bestMetric: bestMetric ?? null,
    day1Metric: day1Metric ?? null,
    lastPlayed: today,
    sessionsCompleted: game.sessionsCompleted + 1,
    sharpHits,
    savageUnlocked: game.savageUnlocked || sharpHits >= 3,
    recentLengths: lengths,
    consecutiveFailures: failed ? game.consecutiveFailures + 1 : 0,
    lastLength: summary.trials.length,
    trend: stat == null ? game.trend : withTrend(game.trend, today, stat),
    recentCorrect,
    missedFoldSeed,
    lastResult: {
      tier: summary.tier,
      metric,
      hits: summary.trials.filter((trial) => trial.correct).length,
      trials: summary.trials.length,
    },
  };
  let next: PlayerData = {
    ...data,
    games: { ...data.games, [summary.gameId]: nextGame },
    pendingBest: personalBest && metric != null ? { gameId: summary.gameId, metric } : data.pendingBest,
  };
  if (!next.regular && summary.extras.regular) {
    next = { ...next, regular: summary.extras.regular };
  }
  if (summary.extras.regularServed) {
    next = { ...next, regularLantern: true };
  }
  if (summary.gameId === "vault") next = applyVault(next, summary, today);
  const placed = PLACEMENT_DONE_GAMES.every((id) => (id === summary.gameId ? true : next.games[id].sessionsCompleted > 0));
  if (summary.kind === "placement" && placed) next = { ...next, placementDone: true };
  return { data: next, personalBest };
}

const PLACEMENT_DONE_GAMES: readonly GameId[] = ["radar-rush", "night-market", "switchback", "fold-up"];

export function applyDaily(data: PlayerData, result: DailyResult, nowIso: string): { data: PlayerData; milestone: 3 | 7 | 30 | null; streakKind: string } {
  if (data.dailyByDate[result.date]?.games.length === GAME_ORDER.length) {
    return { data, milestone: null, streakKind: "same-day" };
  }
  const streak = completeDaily(data.streak, result.date, nowIso);
  return {
    data: { ...data, streak: streak.state, dailyByDate: { ...data.dailyByDate, [result.date]: result } },
    milestone: streak.milestone,
    streakKind: streak.kind,
  };
}

export function applyRepair(data: PlayerData, nowIso: string): PlayerData {
  const repaired = repairStreak(data.streak, nowIso);
  if (!repaired) return data;
  return { ...data, streak: repaired };
}

export function isPremium(sub: SubscriptionState, now = Date.now()): boolean {
  if (sub.status !== "active" && sub.status !== "trialing") return false;
  if (!sub.currentPeriodEnd) return true;
  return Date.parse(sub.currentPeriodEnd) > now;
}

export function memorySheetStat(data: PlayerData): number | null {
  const market = data.games["night-market"];
  const marketStat = market.trend.length > 0 ? market.trend[market.trend.length - 1]?.stat ?? null : null;
  if (data.sevenDayKeys.length === 0) return marketStat;
  const vault = vaultStat(data.sevenDayKeys.length);
  if (marketStat == null) return vault;
  return clamp(Math.round((marketStat + vault) / 2), 1, 100);
}
