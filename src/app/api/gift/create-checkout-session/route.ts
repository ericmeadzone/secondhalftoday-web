import { apiError, apiOk } from "@/lib/api-response";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { computeGiftExpiry, generateGiftCode, type GiftDeliveryType, type GiftPlan } from "@/lib/gifts";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      plan?: GiftPlan;
      buyerName?: string;
      buyerEmail?: string;
      recipientName?: string;
      recipientEmail?: string;
      message?: string;
      occasion?: string;
      deliveryType?: GiftDeliveryType;
      deliveryDate?: string | null;
    };
    const plan = body.plan === "family" ? "family" : "personal";
    const buyerName = body.buyerName?.trim() || "";
    const buyerEmail = body.buyerEmail?.trim().toLowerCase() || "";
    const recipientName = body.recipientName?.trim() || "";
    const recipientEmail = body.recipientEmail?.trim().toLowerCase() || null;
    const message = body.message?.trim() || null;
    const occasion = body.occasion?.trim() || null;
    const deliveryType: GiftDeliveryType =
      body.deliveryType === "date" || body.deliveryType === "code" ? body.deliveryType : "now";
    const deliveryDate = body.deliveryDate || null;

    if (!buyerName || !buyerEmail || !recipientName) {
      return apiError("Please fill in your details and recipient name.", 400, "INVALID_INPUT");
    }
    if ((deliveryType === "now" || deliveryType === "date") && !recipientEmail) {
      return apiError("Recipient email is required when sending by email.", 400, "RECIPIENT_EMAIL_REQUIRED");
    }
    if (deliveryType === "date" && !deliveryDate) {
      return apiError("Please choose a delivery date.", 400, "DELIVERY_DATE_REQUIRED");
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const admin = createAdminClient();
    const giftCode = generateGiftCode();
    const expiresAt = computeGiftExpiry();

    const { data: gift, error: giftError } = await admin
      .from("gift_purchases")
      .insert({
        buyer_user_id: user?.id ?? null,
        buyer_name: buyerName,
        buyer_email: buyerEmail,
        recipient_name: recipientName,
        recipient_email: recipientEmail,
        plan,
        occasion,
        message,
        delivery_type: deliveryType,
        delivery_date: deliveryDate,
        gift_code: giftCode,
        status: "pending_payment",
        expires_at: expiresAt,
      })
      .select("id")
      .single();
    if (giftError || !gift?.id) {
      return apiError("Could not start gift checkout.", 500, "GIFT_CREATE_FAILED");
    }

    const stripe = getStripe();
    if (!stripe) {
      return apiError("Checkout not configured.", 503, "CHECKOUT_UNAVAILABLE");
    }
    const priceId =
      plan === "family"
        ? process.env.STRIPE_PRICE_ID_GIFT_FAMILY || process.env.STRIPE_PRICE_ID_PLUS
        : process.env.STRIPE_PRICE_ID_GIFT_PERSONAL || process.env.STRIPE_PRICE_ID_PLUS;
    if (!priceId) {
      return apiError("Missing Stripe gift price configuration.", 503, "MISSING_PRICE_ID");
    }

    const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/gift/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/gift`,
      customer_email: buyerEmail,
      metadata: {
        gift_purchase_id: gift.id,
        gift_plan: plan,
      },
    });

    await admin
      .from("gift_purchases")
      .update({ stripe_session_id: session.id })
      .eq("id", gift.id);

    return apiOk({ url: session.url });
  } catch {
    return apiError("Could not start gift checkout.", 500, "GIFT_CHECKOUT_FAILED");
  }
}
