import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./games/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        raised: "var(--bg-raised)",
        sunk: "var(--bg-sunk)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        lantern: "var(--lantern)",
        hot: "var(--lantern-hot)",
        mist: "var(--mist)",
        iris: "var(--iris)",
        gold: "var(--gold)",
        blossom: "var(--blossom)",
        line: "var(--line)",
        paper: "var(--paper)",
        onpaper: "var(--ink-on-paper)",
      },
      fontFamily: {
        display: "var(--font-sans), sans-serif",
        body: "var(--font-sans), sans-serif",
      },
      borderRadius: {
        card: "var(--radius-card)",
        control: "var(--radius-control)",
        pill: "var(--radius-pill)",
      },
      boxShadow: {
        glow: "var(--glow)",
      },
      fontSize: {
        xs: ["1rem", "1.4"],
        sm: ["1rem", "1.45"],
        base: ["1rem", "1.55"],
      },
    },
  },
  plugins: [],
};

export default config;
