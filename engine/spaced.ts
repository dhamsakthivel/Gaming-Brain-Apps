import { addDays } from "@/lib/dates";

/** Leitner-style gaps: 1, 3, 7, 14 days. A miss returns the card to box 1. */
export const BOX_INTERVALS = [1, 3, 7, 14] as const;
export type Box = 1 | 2 | 3 | 4;

export interface VaultCard {
  id: string;
  itemKey: string;
  pairKey: string | null;
  box: Box;
  nextDue: string;
  introducedOn: string;
  lastResult: "hit" | "miss" | null;
}

export function introduceCard(
  id: string,
  itemKey: string,
  pairKey: string | null,
  today: string,
): VaultCard {
  return {
    id,
    itemKey,
    pairKey,
    box: 1,
    nextDue: addDays(today, BOX_INTERVALS[0]),
    introducedOn: today,
    lastResult: null,
  };
}

export function dueCards(cards: readonly VaultCard[], today: string): VaultCard[] {
  return cards.filter((card) => card.nextDue <= today);
}

export function intervalForBox(box: Box): number {
  return BOX_INTERVALS[box - 1] ?? 1;
}

export function gradeCard(card: VaultCard, correct: boolean, today: string): VaultCard {
  if (!correct) {
    return { ...card, box: 1, nextDue: addDays(today, 1), lastResult: "miss" };
  }
  const nextBox = Math.min(4, card.box + 1) as Box;
  return {
    ...card,
    box: nextBox,
    nextDue: addDays(today, intervalForBox(nextBox)),
    lastResult: "hit",
  };
}

/** A hit on a card whose scheduled gap was at least 7 days. */
export function isSevenDayRecall(card: VaultCard, correct: boolean): boolean {
  return correct && intervalForBox(card.box) >= 7;
}
