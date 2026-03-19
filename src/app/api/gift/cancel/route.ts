import { differenceInDays, parseISO } from "date-fns";
import { apiError, apiOk } from "@/lib/api-response";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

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
    if (gift.status === "claimed") return apiError("Claimed gifts cannot be cancelled.", 400, "ALREADY_CLAIMED");

    const purchasedAt = gift.purchased_at ? parseISO(gift.purchased_at) : new Date();
    if (differenceInDays(new Date(), purchasedAt) > 30) {
      return apiError("Cancellation window has passed.", 400, "WINDOW_PASSED");
    }

    await admin
      .from("gift_purchases")
      .update({ status: "cancelled" })
      .eq("id", gift.id);

    return apiOk();
  } catch {
    return apiError("Could not cancel this gift.", 500, "GIFT_CANCEL_FAILED");
  }
}
