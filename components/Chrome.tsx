"use client";

import Link from "next/link";
import { LanternLogo } from "@/components/Art";
import { copy } from "@/content/copy";
import { playerToday, setSetting, usePlayer } from "@/lib/player";

export function TopBar() {
  const streak = usePlayer((state) => state.streak.current);
  const sound = usePlayer((state) => state.settings.sound);
  const motion = usePlayer((state) => state.settings.reducedMotion);
  const hydrated = usePlayer((state) => state.hydrated);
  return (
    <header className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-x-2 gap-y-2 px-3 py-4">
      <Link href="/" className="flex items-center gap-2 text-lantern" aria-label={copy.a11y.navHome}>
        <LanternLogo />
        <span className="font-display text-2xl text-ink">{copy.appName}</span>
      </Link>
      <div className="flex items-center gap-2">
        <span className="rounded-full border border-line px-3 py-1 text-sm leading-tight text-hot">
          {hydrated && streak > 0 ? copy.streak.nights(streak) : copy.streak.none}
        </span>
        <Link href="/stats" className="min-h-11 rounded-full px-3 py-2 text-base text-muted" aria-label={copy.a11y.navStats}>
          {copy.stats.title}
        </Link>
        <button type="button" className="min-h-11 rounded-full px-2 text-base" aria-label={sound ? copy.a11y.soundOn : copy.a11y.soundOff} onClick={() => setSetting({ sound: !sound })}>
          {sound ? "♩" : "·"}
        </button>
        <button type="button" className="min-h-11 shrink-0 rounded-full px-2 text-sm" aria-label={motion ? copy.a11y.motionOff : copy.a11y.motionOn} onClick={() => setSetting({ reducedMotion: !motion })}>
          {motion ? "Calm" : "Motion"}
        </button>
      </div>
    </header>
  );
}

export function LegalLine() {
  return <p className="mx-auto max-w-3xl px-4 pb-8 text-sm leading-relaxed text-muted">{copy.legal}</p>;
}

export function useToday(): string {
  const hydrated = usePlayer((state) => state.hydrated);
  if (!hydrated) return "";
  return playerToday();
}
