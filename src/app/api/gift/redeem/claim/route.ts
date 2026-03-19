import { apiError, apiOk } from "@/lib/api-response";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string; firstName?: string; lastName?: string };
    const code = body.code?.trim().toUpperCase();
    if (!code) return apiError("Missing gift code", 400, "MISSING_CODE");

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return apiError("Sign in required", 401, "UNAUTHORIZED");

    const admin = createAdminClient();
    const { data: gift, error } = await admin
      .from("gift_purchases")
      .select("*")
      .eq("gift_code", code)
      .single();
    if (error || !gift) return apiError("Gift code not found", 404, "GIFT_NOT_FOUND");
    if (gift.status === "claimed") return apiError("This gift has already been claimed.", 400, "ALREADY_CLAIMED");
    if (gift.status === "cancelled" || gift.status === "refunded")
      return apiError("This gift is no longer active.", 400, "GIFT_INACTIVE");

    const claimedAt = new Date().toISOString();
    await admin
      .from("gift_purchases")
      .update({ status: "claimed", claimed_at: claimedAt, claimed_by_user_id: user.id })
      .eq("id", gift.id);

    const first = body.firstName?.trim() || "";
    const last = body.lastName?.trim() || "";
    const fullName = [first, last].filter(Boolean).join(" ");
    await admin
      .from("profiles")
      .upsert(
        {
          id: user.id,
          email: user.email ?? null,
          full_name: fullName || gift.recipient_name || null,
          onboarding_complete: false,
          onboarding_step: 1,
        },
        { onConflict: "id" }
      );

    return apiOk({ buyerName: gift.buyer_name, plan: gift.plan });
  } catch {
    return apiError("Could not claim this gift right now.", 500, "GIFT_CLAIM_FAILED");
  }
}
