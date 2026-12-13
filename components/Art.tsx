import type { ReactNode } from "react";
import { SHIP_POINTS } from "@/games/radar-rush/ships";
import type { MenuId, PatternId, ShipId, VaultObjectId } from "@/theme/assets";

export function ShipMark({ id, size = 72 }: { id: ShipId; size?: number }) {
  const points = SHIP_POINTS[id].map(([x, y]) => `${size / 2 + x * size * 0.38},${size / 2 + y * size * 0.38}`).join(" ");
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <polygon points={points} fill="currentColor" />
    </svg>
  );
}

export function PatternMark({ kind, rotation = 0, size = 42 }: { kind: PatternId | null; rotation?: number; size?: number }) {
  if (!kind) return <span className="block h-full w-full" aria-hidden="true" />;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={{ transform: `rotate(${rotation * 90}deg)` }}>
      {patternShape(kind)}
    </svg>
  );
}

function patternShape(kind: PatternId): ReactNode {
  if (kind === "bars") {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="3">
        <path d="M8 12h24M8 20h24M8 28h24" />
      </g>
    );
  }
  if (kind === "dot") return <circle cx="20" cy="20" r="7" fill="currentColor" />;
  if (kind === "chevron") return <path d="M8 26 L20 10 L32 26" fill="none" stroke="currentColor" strokeWidth="3" />;
  if (kind === "arc") return <path d="M10 28a14 14 0 0 1 20 0" fill="none" stroke="currentColor" strokeWidth="3" />;
  if (kind === "diamond") return <polygon points="20,6 34,20 20,34 6,20" fill="currentColor" />;
  return <path d="M6 16c6 8 10-8 14 0s8-8 14 0M6 26c6 8 10-8 14 0s8-8 14 0" fill="none" stroke="currentColor" strokeWidth="2.4" />;
}

export function FoodMark({ id }: { id: MenuId }) {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      {foodShape(id)}
    </svg>
  );
}

function foodShape(id: MenuId): ReactNode {
  const common = { fill: "currentColor" };
  if (id === "bun") return <ellipse cx="18" cy="20" rx="12" ry="8" {...common} />;
  if (id === "noodle") return <path d="M8 12c8 4 4 10 12 10s4-6 8-4" fill="none" stroke="currentColor" strokeWidth="2.5" />;
  if (id === "ink-noodle") return <path d="M7 14c6 2 4 8 10 8s6-8 12-4M9 22c6 2 6 6 10 4" fill="none" stroke="currentColor" strokeWidth="2.5" />;
  if (id === "skewer") return <path d="M8 26 L28 8M14 20h.1M18 16h.1M22 12h.1" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />;
  if (id === "moon") {
    return <path d="M25 6C15 8 8 16 8 22c0 7 7 12 16 12 2 0 4-.3 6-.8-5-2-8-6-8-11 0-4 2-8 6-10.4C26.7 8 25.8 6.6 25 6z" {...common} />;
  }
  if (id === "egg") return <ellipse cx="18" cy="19" rx="8" ry="11" {...common} />;
  if (id === "coil") return <path d="M18 8a10 10 0 1 1-6 16M18 14a4 4 0 1 1-2 6" fill="none" stroke="currentColor" strokeWidth="2.4" />;
  if (id === "plum") return <circle cx="18" cy="20" r="8" {...common} />;
  if (id === "ginger") return <path d="M10 24c2-10 14-12 16-4-6 2-8 6-16 4z" {...common} />;
  return <polygon points="18,6 30,18 18,30 6,18" fill="none" stroke="currentColor" strokeWidth="2.4" />;
}

export function VaultMark({ id }: { id: VaultObjectId }) {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      {vaultShape(id)}
    </svg>
  );
}

function vaultShape(id: VaultObjectId): ReactNode {
  if (id === "brass-key" || id === "red-key") {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="2.4">
        <circle cx="16" cy="18" r="6" />
        <path d="M21 18h14M30 18v5M34 18v4" />
      </g>
    );
  }
  if (id === "crane") return <path d="M8 30 L22 12 L36 20 L24 22 L28 32 Z" fill="currentColor" />;
  if (id === "map") return <path d="M10 12h24v20H10zM16 12v20M28 12v20" fill="none" stroke="currentColor" strokeWidth="2.2" />;
  if (id === "marble") return <circle cx="22" cy="22" r="10" fill="currentColor" />;
  if (id === "bead") return <circle cx="22" cy="22" r="8" fill="none" stroke="currentColor" strokeWidth="3" />;
  if (id === "coil") return <path d="M14 28c0-10 16-10 16 0s-16 8-16 0" fill="none" stroke="currentColor" strokeWidth="2.4" />;
  if (id === "whistle") return <path d="M10 24h16l8-6v10l-8-4H10z" fill="currentColor" />;
  if (id === "bottle") return <path d="M18 8h8v6l4 6v14H14V20l4-6z" fill="currentColor" />;
  if (id === "fox") return <path d="M8 18 L16 12 L22 20 L28 12 L36 18 L30 34 H14 Z" fill="currentColor" />;
  if (id === "ribbon") return <path d="M12 14h20l-4 8 4 8H12l4-8z" fill="currentColor" />;
  return (
    <g fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="22" cy="22" r="10" />
      <path d="M22 16v6l4 3" />
    </g>
  );
}

export function LanternLogo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
      <path d="M18 3v4M12 8h12l2 6-8 16-8-16z" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="16" r="2" fill="currentColor" />
    </svg>
  );
}
