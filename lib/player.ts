"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Mode } from "@/engine/difficulty";
import type { SessionSummary } from "@/engine/session";
import type { GameId } from "@/games/ids";
import { browserTimeZone, localDateString } from "@/lib/dates";
import {
  applyDaily,
  applyRepair,
  applySession,
  freshPlayer,
  withAllGames,
  type DailyResult,
  type PlayerData,
  type SubscriptionState,
} from "@/systems/progress";

interface PlayerStore extends PlayerData {
  hydrated: boolean;
}

const empty: PlayerStore = { ...freshPlayer("pending", new Date().toISOString(), "UTC"), hydrated: false };

export const usePlayer = create<PlayerStore>()(
  persist(
    (): PlayerStore => empty,
    {
      name: "vesper-lane",
      skipHydration: true,
      partialize: (state) => {
        const { hydrated: _hydrated, ...data } = state;
        return data;
      },
      onRehydrateStorage: () => (state) => {
        const current = state ?? usePlayer.getState();
        const first = !current.anonId || current.anonId === "pending";
        const filled = withAllGames(current);
        usePlayer.setState({
          ...filled,
          anonId: first ? crypto.randomUUID() : filled.anonId,
          createdAt: first ? new Date().toISOString() : filled.createdAt,
          timezone: first ? browserTimeZone() : filled.timezone || browserTimeZone(),
          hydrated: true,
        });
      },
    },
  ),
);

export function playerToday(now = new Date()): string {
  const zone = usePlayer.getState().timezone || "UTC";
  return localDateString(now, zone);
}

export function commitSession(summary: SessionSummary): boolean {
  const data = usePlayer.getState();
  const applied = applySession(data, summary, playerToday());
  usePlayer.setState({ ...applied.data, hydrated: true });
  return applied.personalBest;
}

export function commitDaily(result: DailyResult, nowIso: string) {
  const applied = applyDaily(usePlayer.getState(), result, nowIso);
  usePlayer.setState({ ...applied.data, hydrated: true });
  return applied;
}

export function commitRepair(nowIso: string): void {
  usePlayer.setState({ ...applyRepair(usePlayer.getState(), nowIso), hydrated: true });
}

export function saveDraft(date: string, seed: number, tiles: DailyResult["games"]): void {
  usePlayer.setState({ dailyDraft: { date, seed, tiles }, hydrated: true });
}

export function clearDraft(): void {
  usePlayer.setState({ dailyDraft: null, hydrated: true });
}

export function setNewToGames(value: boolean): void {
  usePlayer.setState({ newToGames: value, hydrated: true });
}

export function setGameMode(game: GameId, mode: Mode): void {
  const data = usePlayer.getState();
  usePlayer.setState({ modeByGame: { ...data.modeByGame, [game]: mode } });
}

export function setSetting(patch: Partial<PlayerData["settings"]>): void {
  const settings = usePlayer.getState().settings;
  usePlayer.setState({ settings: { ...settings, ...patch } });
}

export function markSavePrompt(): void {
  usePlayer.setState({ savePromptSeen: true });
}

export function markReveal(): void {
  usePlayer.setState({ revealSeen: true });
}

export function setNps(which: "day7" | "day30", score: number): void {
  if (which === "day7") usePlayer.setState({ npsDay7: score });
  else usePlayer.setState({ npsDay30: score });
}

export function setSubscription(subscription: SubscriptionState): void {
  usePlayer.setState({ subscription });
}

export function setUserId(userId: string | null): void {
  usePlayer.setState({ userId });
}

export function clearBest(): void {
  usePlayer.setState({ pendingBest: null });
}
