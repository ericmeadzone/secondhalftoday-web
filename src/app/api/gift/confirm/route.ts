import { apiError, apiOk } from "@/lib/api-response";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendGiftEmail } from "@/lib/gift-email";
import { getStripe } from "@/lib/stripe";
import type { GiftPlan } from "@/lib/gifts";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("session_id");
    if (!sessionId) return apiError("Missing session id", 400, "MISSING_SESSION");

    const stripe = getStripe();
    if (!stripe) return apiError("Checkout unavailable", 503, "CHECKOUT_UNAVAILABLE");

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      return apiError("Payment not completed yet.", 400, "PAYMENT_NOT_COMPLETE");
    }

    const giftId = session.metadata?.gift_purchase_id;
    if (!giftId) return apiError("Missing gift metadata", 400, "MISSING_GIFT_ID");

    const admin = createAdminClient();
    const { data: gift, error } = await admin
      .from("gift_purchases")
      .select("*")
      .eq("id", giftId)
      .single();
    if (error || !gift) return apiError("Gift not found", 404, "GIFT_NOT_FOUND");

    const nowIso = new Date().toISOString();

    if (gift.status === "pending_payment") {
      if (gift.delivery_type === "now") {
        // Mark as sent first (atomically, only if still pending) to prevent double-sending.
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
        // For scheduled email ('date') and 'code', just finalize as purchased. Email/code delivery happens separately.
        await admin
          .from("gift_purchases")
          .update({ status: "purchased", purchased_at: nowIso })
          .eq("id", gift.id)
          .eq("status", "pending_payment");
      }
    }

    return apiOk({
      gift: {
        id: gift.id,
        recipientName: gift.recipient_name,
        buyerEmail: gift.buyer_email,
        plan: gift.plan,
        deliveryType: gift.delivery_type,
        deliveryDate: gift.delivery_date,
        giftCode: gift.gift_code,
      },
    });
  } catch {
    return apiError("Could not confirm gift purchase.", 500, "GIFT_CONFIRM_FAILED");
  }
}
