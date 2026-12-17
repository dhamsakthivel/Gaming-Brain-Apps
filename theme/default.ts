/** Night Lights — the default theme. Swap this file (and assets) to restyle the app. */

export const theme = {
  id: "night-lights",
  name: "Night Lights",
  color: {
    bg: "#07111F",
    bgRaised: "#141C2E",
    bgSunk: "#0C1524",
    ink: "#F6F0E8",
    muted: "#B7AA9E",
    lantern: "#F0A05A",
    lanternHot: "#FFD7A1",
    mist: "#7EE0C6",
    iris: "#A598FF",
    gold: "#F2C14E",
    blossom: "#F0A0C0",
    line: "#2C3A50",
    shadow: "#04080F",
    paper: "#F4E7D4",
    inkOnPaper: "#1C140E",
  },
  game: {
    "radar-rush": { accent: "#A598FF", soft: "#2A2548" },
    "night-market": { accent: "#F0A05A", soft: "#3A2A1C" },
    switchback: { accent: "#7EE0C6", soft: "#16352E" },
    "fold-up": { accent: "#F2C14E", soft: "#3A3114" },
    vault: { accent: "#F0A0C0", soft: "#3A2432" },
  },
  radius: {
    card: "28px",
    control: "18px",
    pill: "999px",
  },
  glow: "0 0 0 1px color-mix(in oklab, #F0A05A 45%, transparent), 0 20px 70px color-mix(in oklab, #F0A05A 18%, transparent)",
  font: {
    display: "Fraunces",
    body: "Outfit",
  },
  motion: {
    fast: 0.16,
    base: 0.28,
    fold: 0.85,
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
    "--radius-control": theme.radius.control,
    "--radius-pill": theme.radius.pill,
    "--glow": theme.glow,
    "--radius-card": theme.radius.card,
    "--game-radar": theme.game["radar-rush"].accent,
    "--game-market": theme.game["night-market"].accent,
    "--game-switch": theme.game.switchback.accent,
    "--game-fold": theme.game["fold-up"].accent,
    "--game-vault": theme.game.vault.accent,
  };
}
