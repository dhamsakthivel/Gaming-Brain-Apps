"use client";

import Link from "next/link";
import { useState } from "react";
import { copy } from "@/content/copy";
import { Paywall } from "@/components/Paywall";
import { isPremium } from "@/systems/progress";
import { completeRitual, PATH_ORDER, readPaths, rowFor, setAdult, writePaths, type PathId, type PathSave } from "@/systems/paths";
import { usePlayer } from "@/lib/player";

export function PathsScreen() {
  const [save, setSave] = useState<PathSave>(() => readPaths());
  const [open, setOpen] = useState<PathId | null>(save.active);
  const premium = usePlayer((state) => isPremium(state.subscription));
  const [paywall, setPaywall] = useState(false);

  function store(next: PathSave) {
    writePaths(next);
    setSave(next);
  }

  if (open) {
    return (
      <PathDay
        id={open}
        save={save}
        premium={premium}
        onBack={() => setOpen(null)}
        onSave={store}
        onPaywall={() => setPaywall(true)}
        paywall={paywall}
        closePaywall={() => setPaywall(false)}
      />
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-4 px-5 py-8">
      <Link href="/" className="text-base text-muted">{copy.a11y.navHome}</Link>
      <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.paths.eyebrow}</p>
      <h1 className="font-display text-5xl">{copy.paths.title}</h1>
      <p className="text-lg text-muted">{copy.paths.body}</p>
      {PATH_ORDER.map((id) => {
        const row = rowFor(save, id);
        return (
          <button key={id} type="button" className="card px-4 py-4 text-left" onClick={() => setOpen(id)}>
            <span className="block text-xl">{copy.paths.names[id]}</span>
            <span className="mt-1 block text-base text-muted">{copy.paths.day(Math.min(row.day, 21))}</span>
          </button>
        );
      })}
    </main>
  );
}

function PathDay({
  id,
  save,
  premium,
  onBack,
  onSave,
  onPaywall,
  paywall,
  closePaywall,
}: {
  id: PathId;
  save: PathSave;
  premium: boolean;
  onBack: () => void;
  onSave: (next: PathSave) => void;
  onPaywall: () => void;
  paywall: boolean;
  closePaywall: () => void;
}) {
  const row = rowFor(save, id);
  const [note, setNote] = useState("");
  const [year, setYear] = useState("");
  const locked = row.day >= 4 && !premium;
  const needsAdult = id === "money" && row.adult !== true;

  function finish() {
    if (locked) {
      onPaywall();
      return;
    }
    if (needsAdult) return;
    onSave(completeRitual(save, id, note.slice(0, 80)));
    onBack();
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-4 px-5 py-8">
      <button type="button" className="text-left text-base text-muted" onClick={onBack}>{copy.paths.back}</button>
      <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.paths.names[id]}</p>
      <h1 className="font-display text-5xl">{copy.paths.day(Math.min(row.day, 21))}</h1>
      <p className="text-lg">{copy.paths.resume}</p>
      {id === "money" ? <p className="text-base text-muted">{copy.paths.advice}</p> : null}
      {id === "courage" ? <p className="text-base text-muted">{copy.paths.nerves}</p> : null}
      {id === "money" && row.adult == null ? (
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const born = Number(year);
            const adult = Number.isFinite(born) && born > 1900 && born <= new Date().getFullYear() - 18;
            onSave(setAdult(save, id, adult));
          }}
        >
          <label className="text-lg" htmlFor="year">{copy.paths.adult}</label>
          <input id="year" inputMode="numeric" maxLength={4} className="min-h-14 rounded-2xl border border-line bg-transparent px-4 text-lg" value={year} onChange={(event) => setYear(event.target.value)} />
          <button type="submit" className="min-h-14 rounded-2xl bg-lantern text-lg text-bg">{copy.catalog.done}</button>
        </form>
      ) : null}
      {id === "money" && row.adult === false ? <p className="text-lg">{copy.paths.adultNo}</p> : null}
      {needsAdult ? null : (
        <>
          <label className="text-lg" htmlFor="note">{promptFor(id)}</label>
          <input id="note" maxLength={80} className="min-h-14 rounded-2xl border border-line bg-transparent px-4 text-lg" value={note} onChange={(event) => setNote(event.target.value)} />
          {id === "money" ? <Garden day={row.rituals} /> : null}
          <button type="button" className="min-h-14 rounded-2xl bg-lantern text-lg text-bg" onClick={finish}>
            {locked ? copy.paths.premium : copy.paths.done}
          </button>
        </>
      )}
      {paywall ? <Paywall onClose={closePaywall} /> : null}
    </main>
  );
}

function promptFor(id: PathId): string {
  if (id === "manifestation") return copy.paths.goal;
  if (id === "money") return copy.paths.win;
  if (id === "focus") return copy.paths.task;
  if (id === "attention") return copy.paths.distractor;
  if (id === "perseverance") return copy.paths.kept;
  if (id === "attitude") return copy.paths.well;
  if (id === "mind") return copy.paths.urge;
  return copy.paths.ladder;
}

function Garden({ day }: { day: number }) {
  const height = 12 + Math.min(21, day) * 4;
  return (
    <div>
      <p className="text-base text-muted">{copy.paths.garden}</p>
      <div className="mt-2 w-8 rounded-t-full bg-lantern" style={{ height }} />
    </div>
  );
}
