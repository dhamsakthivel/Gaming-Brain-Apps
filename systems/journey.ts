import type { GameId } from "@/games/types";
import { GAME_ORDER } from "@/games/types";
import { journeyDay } from "@/lib/dates";

export interface JourneyFlags {
  day: number;
  showDay2Hint: boolean;
  showCallbacks: boolean;
  showSavage: boolean;
  showDuel: boolean;
  showReveal: boolean;
}

export function journeyFlags(firstPlayed: string | null, today: string, revealSeen: boolean): JourneyFlags {
  if (!firstPlayed) {
    return {
      day: 1,
      showDay2Hint: false,
      showCallbacks: false,
      showSavage: false,
      showDuel: false,
      showReveal: false,
    };
  }
  const day = journeyDay(firstPlayed, today);
  return {
    day,
    showDay2Hint: day === 2,
    showCallbacks: day >= 3,
    showSavage: day >= 5,
    showDuel: day >= 6,
    showReveal: day >= 7 && !revealSeen,
  };
}

export const PLACEMENT_GAMES: readonly GameId[] = [
  "radar-rush",
  "night-market",
  "switchback",
  "fold-up",
];

export const DAILY_GAMES: readonly GameId[] = GAME_ORDER;
