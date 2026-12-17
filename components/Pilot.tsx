import { copy } from "@/content/copy";

/** Original robot-astronaut. Praise stays short and stays in the game world. */
export function Pilot({ line }: { line: string }) {
  return (
    <figure className="card flex items-center gap-3 px-4 py-3">
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" className="shrink-0 text-mist">
        <circle cx="28" cy="28" r="26" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
        <rect x="16" y="18" width="24" height="20" rx="8" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="2" />
        <circle cx="24" cy="27" r="2.2" fill="var(--lantern)" />
        <circle cx="32" cy="27" r="2.2" fill="var(--lantern)" />
        <path d="M22 33h12" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M28 10v6M12 28h4M40 28h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="28" cy="8" r="2" fill="var(--lantern)" />
      </svg>
      <figcaption>
        <p className="text-sm uppercase tracking-[0.16em] text-mist">{copy.pilot.name}</p>
        <p className="text-lg text-ink">{line}</p>
      </figcaption>
    </figure>
  );
}
