import type { VaultObjectId } from "@/theme/assets";

export const VAULT_GROUPS: Record<VaultObjectId, string> = {
  "brass-key": "key",
  "red-key": "key",
  crane: "paper",
  map: "paper",
  marble: "round",
  bead: "round",
  coil: "metal",
  whistle: "metal",
  bottle: "glass",
  fox: "figure",
  ribbon: "cloth",
  compass: "metal",
};

export const VAULT_IDS = Object.keys(VAULT_GROUPS) as VaultObjectId[];
