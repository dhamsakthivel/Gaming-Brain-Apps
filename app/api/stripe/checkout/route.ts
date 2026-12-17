import { NextResponse } from "next/server";
import { allowsBrowserWrite, browserOrigin } from "@/lib/same-origin";
import { priceFor, stripeClient } from "@/lib/stripe";

export async function POST(request: Request) {
  if (!allowsBrowserWrite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const stripe = stripeClient();
  const body = (await request.json()) as { plan?: string };
  const plan = body.plan === "year" ? "year" : "month";
  const price = priceFor(plan);
  if (!stripe || !price) return NextResponse.json({ error: "unconfigured" }, { status: 503 });
  const origin = browserOrigin(request);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    subscription_data: { trial_period_days: 7 },
    success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/`,
    metadata: { plan },
  });
  return NextResponse.json({ url: session.url });
}
