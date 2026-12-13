# Vesper Lane

Short night games for reflexes, memory, focus, and space. The free loop is one five-minute run a night. A lamp pass (when Stripe is connected) unlocks unlimited play.

## Run

```bash
npm install
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Progress stays on this device until Supabase is configured.

Copy `.env.example` to `.env.local` and fill in Supabase, PostHog, and Stripe when you want accounts, analytics, and billing. The games run without those keys.

## Shape

- `engine/` — staircase, seeded RNG, sawtooth sessions, Vault schedule
- `games/` — Radar Rush, Night Market, Switchback, Fold Up, Vault
- `content/copy.ts` — every player-facing sentence
- `theme/default.ts` — Night Lights colours and type
