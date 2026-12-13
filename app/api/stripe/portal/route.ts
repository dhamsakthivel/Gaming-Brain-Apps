import { NextResponse } from "next/server";
import { allowsBrowserWrite, browserOrigin } from "@/lib/same-origin";
import { stripeClient } from "@/lib/stripe";

export async function POST(request: Request) {
  if (!allowsBrowserWrite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const stripe = stripeClient();
  if (!stripe) return NextResponse.json({ error: "unconfigured" }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { customerId?: string };
  if (!body.customerId) return NextResponse.json({ error: "missing" }, { status: 400 });
  const origin = browserOrigin(request);
  const portal = await stripe.billingPortal.sessions.create({
    customer: body.customerId,
    return_url: origin,
  });
  return NextResponse.json({ url: portal.url });
}
