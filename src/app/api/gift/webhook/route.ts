import { headers } from "next/headers";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { apiError, apiOk } from "@/lib/api-response";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendGiftEmail } from "@/lib/gift-email";
import type { GiftPlan } from "@/lib/gifts";

export async function POST(request: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return apiError("Stripe not configured", 500, "STRIPE_NOT_CONFIGURED");
  }

  const body = await request.text();
  const headerList = await headers();
  const signature = headerList.get("stripe-signature") || "";
  const secret = process.env.STRIPE_WEBHOOK_SECRET_GIFT;
  if (!secret) return apiError("Webhook secret not configured", 500, "MISSING_WEBHOOK_SECRET");

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch {
    return apiError("Invalid signature", 400, "INVALID_SIGNATURE");
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const giftId = session.metadata?.gift_purchase_id;
    if (!giftId) {
      return apiOk({ ignored: "no_gift_metadata" });
    }

    const admin = createAdminClient();
    const { data: gift, error } = await admin
      .from("gift_purchases")
      .select("*")
      .eq("id", giftId)
      .single();
    if (error || !gift) {
      return apiError("Gift not found", 404, "GIFT_NOT_FOUND");
    }

    if (gift.status === "pending_payment") {
      const nowIso = new Date().toISOString();

      if (gift.delivery_type === "now") {
        // Mark as sent atomically; only send if this webhook "won" the state transition.
        const { data: updatedRows, error: updateError } = await admin
          .from("gift_purchases")
          .update({ status: "sent", purchased_at: nowIso, sent_at: nowIso })
          .eq("id", gift.id)
          .eq("status", "pending_payment")
          .select("id");
        if (updateError) throw updateError;

        if ((updatedRows ?? []).length > 0 && gift.recipient_email) {
          await sendGiftEmail({
            to: gift.recipient_email,
            buyerName: gift.buyer_name,
            recipientName: gift.recipient_name,
            plan: gift.plan as GiftPlan,
            message: gift.message,
            code: gift.gift_code,
          });
        }
      } else {
        // For scheduled email ('date') and 'code', finalize as purchased.
        await admin
          .from("gift_purchases")
          .update({ status: "purchased", purchased_at: nowIso })
          .eq("id", gift.id)
          .eq("status", "pending_payment");
      }
    }
  }

  return apiOk();
}

