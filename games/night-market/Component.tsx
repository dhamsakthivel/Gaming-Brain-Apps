"use client";

import { useEffect, useRef, useState } from "react";
import { FoodMark } from "@/components/Art";
import { copy } from "@/content/copy";
import type { GameProps } from "@/games/types";
import type { MarketRound } from "@/games/night-market/generate";
import type { MenuId } from "@/theme/assets";

function isRound(value: unknown): value is MarketRound {
  return Boolean(value && typeof value === "object" && "customers" in value);
}

function label(id: string): string {
  return copy.market.menu[id as MenuId] ?? id;
}

export function MarketGame({ round, reducedMotion, onTrial }: GameProps) {
  const stimulus = isRound(round) ? round : null;
  const [step, setStep] = useState<"study" | "serve">("study");
  const [cursor, setCursor] = useState(0);
  const [plate, setPlate] = useState<string[]>([]);
  const [picks, setPicks] = useState<string[][]>([]);
  const [aside, setAside] = useState<string | null>(stimulus?.prompt ?? null);
  const sent = useRef(false);

  useEffect(() => {
    setStep("study");
    setCursor(0);
    setPlate([]);
    setPicks([]);
    setAside(stimulus?.prompt ?? null);
    sent.current = false;
  }, [stimulus]);

  useEffect(() => {
    if (!stimulus || step !== "study") return;
    const customer = stimulus.customers[cursor];
    if (!customer) {
      setStep("serve");
      setCursor(0);
      setAside(null);
      return;
    }
    const timers: number[] = [];
    setAside(customer.regular ? copy.market.regular(customer.name) : null);
    if (customer.changed) {
      timers.push(
        window.setTimeout(() => {
          const extra = customer.items.find((id) => !customer.spoken.includes(id));
          if (extra) setAside(copy.market.changed(label(extra)));
        }, stimulus.studyMs * 0.55),
      );
    }
    timers.push(
      window.setTimeout(() => {
        setCursor((value) => value + 1);
      }, stimulus.studyMs),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [stimulus, step, cursor]);

  if (!stimulus) return null;
  const customers = stimulus.customers;
  const studying = step === "study" ? customers[cursor] : null;
  const serving = step === "serve" ? stimulus.customers[cursor] : null;

  function toggle(id: string) {
    setPlate((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function confirm() {
    if (!serving || sent.current) return;
    const next = [...picks, plate];
    if (cursor + 1 >= customers.length) {
      sent.current = true;
      onTrial({ picks: next });
      return;
    }
    setPicks(next);
    setPlate([]);
    setCursor((value) => value + 1);
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-lantern">{copy.market.name}</p>
          <h2 className="font-display text-3xl">{step === "study" ? copy.market.study : serving ? copy.market.serve(serving.name) : copy.market.study}</h2>
        </div>
        <p className="text-base text-muted">
          {stimulus.customers.length} waiting
        </p>
      </div>
      {aside ? <p className="text-lg text-hot">{aside}</p> : null}
      {studying ? (
        <article className={`card p-5 ${reducedMotion ? "" : "transition-transform"}`}>
          <p className="text-sm text-muted">{studying.name}</p>
          <ul className="mt-3 flex flex-wrap gap-3">
            {studying.spoken.map((id) => (
              <li key={id} className="flex items-center gap-2 rounded-2xl bg-sunk px-3 py-2 text-lantern">
                <FoodMark id={id} />
                <span className="text-lg">{label(id)}</span>
              </li>
            ))}
          </ul>
        </article>
      ) : null}
      {serving ? (
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            {plate.length === 0 ? <p className="text-muted">Plate is clear.</p> : plate.map((id) => <span key={id} className="rounded-full bg-sunk px-3 py-1">{label(id)}</span>)}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {stimulus.counter.map((id) => {
              const on = plate.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  className={`flex min-h-16 items-center gap-2 rounded-2xl border px-3 text-left ${on ? "border-lantern text-lantern" : "border-line"}`}
                  onClick={() => toggle(id)}
                >
                  <FoodMark id={id} />
                  <span>{label(id)}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex gap-3">
            <button type="button" className="min-h-12 flex-1 rounded-2xl border border-line" onClick={() => setPlate([])}>
              {copy.market.clear}
            </button>
            <button type="button" className="min-h-12 flex-1 rounded-2xl bg-lantern text-bg" onClick={confirm}>
              {copy.market.confirm}
            </button>
          </div>
        </div>
      ) : null}
      <div className="mt-auto flex gap-2" aria-hidden="true">
        {stimulus.customers.map((customer, index) => (
          <span key={customer.id} className={`h-2 flex-1 rounded-full ${index < cursor || step === "serve" ? "bg-lantern" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}
