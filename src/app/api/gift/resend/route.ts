import { apiError, apiOk } from "@/lib/api-response";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendGiftEmail } from "@/lib/gift-email";
import type { GiftPlan } from "@/lib/gifts";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { giftId?: string };
    if (!body.giftId) return apiError("Missing gift id", 400, "MISSING_GIFT_ID");

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return apiError("Unauthorized", 401, "UNAUTHORIZED");

    const admin = createAdminClient();
    const { data: gift, error } = await admin
      .from("gift_purchases")
      .select("*")
      .eq("id", body.giftId)
      .eq("buyer_user_id", user.id)
      .single();
    if (error || !gift) return apiError("Gift not found", 404, "GIFT_NOT_FOUND");
    if (!gift.recipient_email) return apiError("No recipient email on this gift.", 400, "MISSING_RECIPIENT_EMAIL");
    if (gift.status === "claimed") return apiError("This gift is already claimed.", 400, "ALREADY_CLAIMED");

    await sendGiftEmail({
      to: gift.recipient_email,
      buyerName: gift.buyer_name,
      recipientName: gift.recipient_name,
      plan: gift.plan as GiftPlan,
      message: gift.message,
      code: gift.gift_code,
    });

    await admin
      .from("gift_purchases")
      .update({ sent_at: new Date().toISOString(), status: "sent" })
      .eq("id", gift.id);

    return apiOk();
  } catch {
    return apiError("Could not resend gift email.", 500, "RESEND_FAILED");
  }
}
