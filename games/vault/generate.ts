import { copy } from "@/content/copy";
import { mixSeed, mulberry32, pick, shuffle } from "@/engine/rng";
import type { VaultCard } from "@/engine/spaced";
import { dueCards } from "@/engine/spaced";
import type { RoundContext } from "@/games/types";
import { VAULT_GROUPS, VAULT_IDS } from "@/games/vault/catalog";
import { vaultLevel } from "@/games/vault/levels";
import type { VaultObjectId } from "@/theme/assets";

export interface VaultShown {
  id: VaultObjectId;
  name: string;
}

export interface VaultRound {
  kind: "reel" | "recognize" | "pair";
  items: VaultShown[];
  options: VaultShown[];
  answerId: VaultObjectId | null;
  prompt: string;
  cardId: string | null;
  pairKey: VaultObjectId | null;
  sevenDay: boolean;
  fromDay1: boolean;
}

function shown(id: VaultObjectId): VaultShown {
  return { id, name: copy.vault.objects[id] };
}

function isId(value: string): value is VaultObjectId {
  return (VAULT_IDS as readonly string[]).includes(value);
}

export function generateVault(level: number, seed: number, ctx: RoundContext): VaultRound {
  const params = vaultLevel(level);
  const rng = mulberry32(mixSeed(seed, `vault-${ctx.phase}-${ctx.trialIndex}`));
  const due = dueCards(ctx.vaultCards, ctx.today).filter((card) => isId(card.itemKey));
  const reviewing = ctx.phase !== "warmup" && due.length > 0;
  if (!reviewing) {
    const fresh = shuffle(rng, VAULT_IDS.filter((id) => !ctx.seenToday.includes(id) && !ctx.vaultCards.some((card) => card.itemKey === id)));
    const items = (fresh.length >= params.reel ? fresh : shuffle(rng, VAULT_IDS)).slice(0, params.reel);
    const paired = params.pairs && items.length >= 2;
    return {
      kind: "reel",
      items: items.map(shown),
      options: [],
      answerId: null,
      prompt: copy.vault.reel,
      cardId: null,
      pairKey: paired ? (items[1] ?? null) : null,
      sevenDay: false,
      fromDay1: false,
    };
  }
  const card = due[ctx.trialIndex % due.length] ?? due[0]!;
  const answer = card.itemKey as VaultObjectId;
  const askPair = params.pairs && card.pairKey && isId(card.pairKey) && ctx.phase === "boss";
  const target = askPair ? card.pairKey && isId(card.pairKey) ? card.pairKey : answer : answer;
  const group = VAULT_GROUPS[target];
  const lookalikePool = VAULT_IDS.filter((id) => id !== target && (params.lookalikes ? VAULT_GROUPS[id] === group : VAULT_GROUPS[id] !== group));
  const filler = VAULT_IDS.filter((id) => id !== target && !lookalikePool.includes(id));
  const decoySource = lookalikePool.length >= 3 ? lookalikePool : [...lookalikePool, ...filler];
  const decoys = shuffle(rng, decoySource).slice(0, 3);
  const options = shuffle(rng, [target, ...decoys]).map(shown);
  const gapDays = card.box >= 3;
  return {
    kind: askPair ? "pair" : "recognize",
    items: [shown(answer)],
    options,
    answerId: target,
    prompt: askPair ? copy.vault.pair(copy.vault.objects[answer]) : copy.vault.which,
    cardId: card.id,
    pairKey: null,
    sevenDay: gapDays,
    fromDay1: ctx.journeyDay >= 3 && card.introducedOn < ctx.today,
  };
}

export function reelPairs(round: VaultRound): { itemKey: string; pairKey: string | null }[] {
  if (round.kind !== "reel") return [];
  return round.items.map((item, index) => ({
    itemKey: item.id,
    pairKey: index === 0 ? round.pairKey : null,
  }));
}

export function cardSevenDay(card: VaultCard | undefined): boolean {
  return Boolean(card && card.box >= 3);
}

export { pick };
