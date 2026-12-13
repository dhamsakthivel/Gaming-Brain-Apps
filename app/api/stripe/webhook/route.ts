import { NextResponse } from "next/server";
import { stripeClient } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(request: Request) {
  const stripe = stripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: "unconfigured" }, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "missing" }, { status: 400 });
  const payload = await request.text();
  const event = stripe.webhooks.constructEvent(payload, signature, secret);
  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted" || event.type === "customer.subscription.created") {
    const subscription = event.data.object;
    const admin = supabaseAdmin();
    if (admin) {
      const customer = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
      const status = subscription.status === "trialing" || subscription.status === "active" || subscription.status === "canceled" ? subscription.status : "canceled";
      const end = subscription.items.data[0]?.current_period_end;
      await admin.from("subscriptions").upsert({
        user_id: subscription.metadata?.user_id ?? customer,
        status,
        plan: subscription.metadata?.plan ?? "month",
        provider: "stripe",
        current_period_end: end ? new Date(end * 1000).toISOString() : null,
      });
    }
  }
  return NextResponse.json({ received: true });
}
