"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import { setSubscription, usePlayer } from "@/lib/player";
import { track } from "@/systems/analytics";
import { isPremium } from "@/systems/progress";

export function Paywall({ onClose }: { onClose?: () => void }) {
  const premium = usePlayer((state) => isPremium(state.subscription));
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState<"month" | "year" | null>(null);

  useEffect(() => {
    track("paywall_viewed", {});
  }, []);

  async function checkout(plan: "month" | "year") {
    setPending(plan);
    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const body = (await response.json()) as { url?: string; error?: string };
    if (body.url) {
      window.location.href = body.url;
      return;
    }
    setPending(null);
    setNote(copy.paywall.offline);
  }

  return (
    <div className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-black/60 px-4 py-8" role="dialog" aria-modal="true" aria-labelledby="paywall-title">
      <section className="card glow w-full max-w-lg p-6">
        {premium ? (
          <>
            <p id="paywall-title" className="text-lg text-hot">{copy.paywall.active}</p>
            <button
              type="button"
              className="mt-3 min-h-12 rounded-2xl border border-line px-4"
              onClick={() => {
                void fetch("/api/stripe/portal", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({}),
                })
                  .then((response) => response.json())
                  .then((body: { url?: string }) => {
                    if (body.url) window.location.href = body.url;
                    else setNote(copy.paywall.account);
                  })
                  .catch(() => setNote(copy.paywall.account));
              }}
            >
              {copy.paywall.portal}
            </button>
            {note ? <p className="mt-3 text-base">{note}</p> : null}
          </>
        ) : (
          <>
            <p className="text-sm uppercase tracking-[0.16em] text-lantern">{copy.paywall.eyebrow}</p>
            <h2 id="paywall-title" className="mt-2 font-display text-4xl">{copy.paywall.title}</h2>
            <p className="mt-2 text-lg text-muted">{copy.paywall.body}</p>
            <button type="button" className="mt-5 min-h-14 w-full rounded-2xl bg-lantern px-4 text-lg text-bg" disabled={pending != null} onClick={() => void checkout("month")}>
              {pending === "month" ? copy.paywall.restoring : copy.paywall.trial}
            </button>
            <p className="mt-2 text-center text-base text-muted">{copy.paywall.month}</p>
            <button type="button" className="mt-3 min-h-14 w-full rounded-2xl border border-hot px-4 text-lg text-hot" disabled={pending != null} onClick={() => void checkout("year")}>
              {copy.paywall.year}
            </button>
            <p className="mt-3 text-base text-muted">{copy.paywall.yearNote}</p>
            {note ? <p className="mt-3 text-base">{note}</p> : null}
          </>
        )}
        {onClose ? (
          <button type="button" className="mt-4 min-h-12 text-base text-muted" onClick={onClose}>
            {copy.paywall.later}
          </button>
        ) : null}
      </section>
    </div>
  );
}

export function unlockFromConfirm(
  status: "trialing" | "active",
  plan: "month" | "year",
  currentPeriodEnd?: string,
  customerId?: string,
) {
  setSubscription({ status, plan, currentPeriodEnd, customerId });
  if (status === "trialing") track("trial_started", { plan });
  track("subscribed", { plan, status });
}
