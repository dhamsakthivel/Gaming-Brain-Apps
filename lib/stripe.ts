import Stripe from "stripe";

export function stripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export function priceFor(plan: "month" | "year"): string | null {
  return plan === "year" ? process.env.STRIPE_PRICE_YEAR || null : process.env.STRIPE_PRICE_MONTH || null;
}
