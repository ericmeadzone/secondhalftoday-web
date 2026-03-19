import Stripe from "stripe";

/** True if Stripe is configured via Payment Link URL or Checkout (secret + price id) */
export const stripeConfigured =
  !!process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_URL ||
  (!!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_PRICE_ID_PLUS);

/** When set, use this URL for Upgrade instead of creating a Checkout session */
export const stripePaymentLinkUrl =
  process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK_URL ?? null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, { typescript: true });
}
