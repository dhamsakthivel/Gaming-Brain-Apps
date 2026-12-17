"use client";

import { copy } from "@/content/copy";
import { Tuning } from "@/lib/kite/tuning";

export function HelpButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="fixed right-3 top-3 z-40 grid h-14 min-w-14 place-items-center rounded-full px-3 text-lg shadow"
      style={{ background: Tuning.palette.dawn, color: Tuning.palette.night }}
    >
      ? {copy.valley.help}
    </button>
  );
}

export function HelpSheet({ onClose, onCalm }: { onClose: () => void; onCalm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-4" style={{ background: "rgba(31,42,68,0.72)" }}>
      <section className="w-full max-w-md rounded-3xl p-6" style={{ background: Tuning.palette.cream, color: Tuning.palette.night }}>
        <h2 className="font-display text-4xl">{copy.valley.helpLine}</h2>
        <a className="mt-5 flex min-h-14 items-center rounded-2xl px-4 text-lg" style={{ background: Tuning.palette.leaf, color: Tuning.palette.cream }} href="tel:14416">
          {copy.valley.manas}
          <span className="ml-auto text-sm">{copy.valley.manasNote}</span>
        </a>
        <a className="mt-3 flex min-h-14 items-center rounded-2xl px-4 text-lg" style={{ background: Tuning.palette.sky, color: Tuning.palette.night }} href="tel:9152987821">
          {copy.valley.icall}
          <span className="ml-auto text-sm">{copy.valley.icallNote}</span>
        </a>
        <button type="button" className="mt-3 min-h-14 w-full rounded-2xl text-lg" style={{ background: Tuning.palette.dawn }} onClick={onCalm}>
          {copy.valley.calm}
        </button>
        <button type="button" className="mt-3 min-h-12 w-full text-base" onClick={onClose}>
          {copy.a11y.back}
        </button>
      </section>
    </div>
  );
}
