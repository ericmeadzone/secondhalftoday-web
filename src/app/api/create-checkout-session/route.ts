import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { apiError, apiOk } from "@/lib/api-response";

export async function POST() {
  try {
    if (!stripeConfigured) {
      return apiError("Checkout not configured", 503, "CHECKOUT_NOT_CONFIGURED");
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return apiError("Sign in required", 401, "UNAUTHORIZED");
    }

    const stripe = getStripe();
    if (!stripe) {
      return apiError("Checkout not available", 503, "CHECKOUT_UNAVAILABLE");
    }

    const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";
    const priceId = process.env.STRIPE_PRICE_ID_PLUS;
    if (!priceId) {
      return apiError("Missing STRIPE_PRICE_ID_PLUS", 503, "MISSING_PRICE_ID");
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/dashboard?checkout=success`,
      cancel_url: `${origin}/pricing`,
      client_reference_id: user.id,
      customer_email: user.email ?? undefined,
    });

    return apiOk({ url: session.url });
  } catch {
    return apiError("Failed to create checkout session", 500, "CHECKOUT_SESSION_FAILED");
  }
}
