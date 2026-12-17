/** Space — the launch theme. Swap this file (and assets) to restyle the app. */

export const theme = {
  id: "space",
  name: "Space",
  color: {
    bg: "#0B1026",
    bgRaised: "#1B1F4B",
    bgSunk: "#080C1C",
    ink: "#F4F7FF",
    muted: "#B7C0D6",
    lantern: "#FFB547",
    lanternHot: "#FFE0A8",
    mist: "#5EE6FF",
    iris: "#C7B6FF",
    gold: "#FFB547",
    blossom: "#E7C6FF",
    line: "#2E3566",
    shadow: "#050814",
    paper: "#E8EEF8",
    inkOnPaper: "#0B1026",
  },
  tile: ["#5EE6FF", "#FFB547", "#FFE08A", "#C7B6FF", "#9AD7FF", "#E7C6FF"] as const,
  game: {
    "radar-rush": { accent: "#5EE6FF", soft: "#123046" },
    "night-market": { accent: "#FFB547", soft: "#3A2C14" },
    switchback: { accent: "#9AD7FF", soft: "#142838" },
    "fold-up": { accent: "#C7B6FF", soft: "#241C3A" },
    vault: { accent: "#FFE0A8", soft: "#332816" },
  },
  radius: {
    card: "28px",
    control: "18px",
    pill: "999px",
  },
  font: {
    display: "Space Grotesk",
    body: "Space Grotesk",
  },
  glow: "0 0 0 1px color-mix(in oklab, #FFB547 42%, transparent), 0 18px 50px color-mix(in oklab, #5EE6FF 18%, transparent)",
  motion: {
    fast: 0.16,
    base: 0.28,
    fold: 0.85,
    star: 80,
  },
} as const;

export type Theme = typeof theme;

export function colorInt(hex: string): number {
  return Number.parseInt(hex.replace("#", ""), 16);
}

/** CSS variables injected on <html>. Games read these — they do not hard-code colours. */
export function themeCssVars(): Record<string, string> {
  return {
    "--bg": theme.color.bg,
    "--bg-raised": theme.color.bgRaised,
    "--bg-sunk": theme.color.bgSunk,
    "--ink": theme.color.ink,
    "--muted": theme.color.muted,
    "--lantern": theme.color.lantern,
    "--lantern-hot": theme.color.lanternHot,
    "--mist": theme.color.mist,
    "--iris": theme.color.iris,
    "--gold": theme.color.gold,
    "--blossom": theme.color.blossom,
    "--line": theme.color.line,
    "--shadow": theme.color.shadow,
    "--paper": theme.color.paper,
    "--ink-on-paper": theme.color.inkOnPaper,
    "--radius-card": theme.radius.card,
    "--radius-control": theme.radius.control,
    "--glow": theme.glow,
    "--game-radar": theme.game["radar-rush"].accent,
    "--game-market": theme.game["night-market"].accent,
    "--game-switch": theme.game.switchback.accent,
    "--game-fold": theme.game["fold-up"].accent,
    "--game-vault": theme.game.vault.accent,
  };
}
