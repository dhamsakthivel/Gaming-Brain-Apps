export interface VaultLevel {
  index: number;
  reel: number;
  lookalikes: boolean;
  pairs: boolean;
}

const ROWS: readonly Omit<VaultLevel, "index">[] = [
  { reel: 3, lookalikes: false, pairs: false },
  { reel: 4, lookalikes: false, pairs: false },
  { reel: 4, lookalikes: true, pairs: false },
  { reel: 5, lookalikes: true, pairs: false },
  { reel: 5, lookalikes: true, pairs: true },
  { reel: 6, lookalikes: true, pairs: true },
];

export const vaultLevels: VaultLevel[] = ROWS.map((row, index) => ({ ...row, index }));

export function vaultLevel(index: number): VaultLevel {
  const clamped = Math.min(vaultLevels.length - 1, Math.max(0, index));
  return vaultLevels[clamped] ?? vaultLevels[0]!;
}
