import { NextResponse } from "next/server";
import { allowsBrowserWrite } from "@/lib/same-origin";
import { stripeClient } from "@/lib/stripe";

export async function POST(request: Request) {
  if (!allowsBrowserWrite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const stripe = stripeClient();
  if (!stripe) return NextResponse.json({ error: "unconfigured" }, { status: 503 });
  const body = (await request.json()) as { sessionId?: string };
  if (!body.sessionId) return NextResponse.json({ error: "missing" }, { status: 400 });
  const session = await stripe.checkout.sessions.retrieve(body.sessionId);
  if (session.status !== "complete") return NextResponse.json({ error: "incomplete" }, { status: 409 });
  const plan = session.metadata?.plan === "year" ? "year" : "month";
  const customerId = typeof session.customer === "string" ? session.customer : undefined;
  let status: "trialing" | "active" = "active";
  let currentPeriodEnd: string | undefined;
  if (typeof session.subscription === "string") {
    const subscription = await stripe.subscriptions.retrieve(session.subscription);
    status = subscription.status === "trialing" ? "trialing" : "active";
    const end = subscription.items.data[0]?.current_period_end ?? subscription.trial_end;
    if (end) currentPeriodEnd = new Date(end * 1000).toISOString();
  }
  return NextResponse.json({ status, plan, currentPeriodEnd, customerId });
}
