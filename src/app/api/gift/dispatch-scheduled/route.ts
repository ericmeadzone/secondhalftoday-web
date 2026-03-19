import { apiError, apiOk } from "@/lib/api-response";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendGiftEmail } from "@/lib/gift-email";
import type { GiftPlan } from "@/lib/gifts";

function dispatchErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    const m = (error as { message: unknown }).message;
    if (typeof m === "string" && m.length > 0) return m;
  }
  try {
    return JSON.stringify(error);
  } catch {
    return "Dispatch failed";
  }
}

export async function POST(request: Request) {
  try {
    const secret = request.headers.get("x-cron-secret");
    const forceRun = request.headers.get("x-force-run") === "1";
    if (!process.env.GIFT_DISPATCH_CRON_SECRET || secret !== process.env.GIFT_DISPATCH_CRON_SECRET) {
      return apiError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const admin = createAdminClient();
    const dispatchDateOverride = request.headers.get("x-dispatch-date");
    const today = (dispatchDateOverride && dispatchDateOverride.trim())
      ? dispatchDateOverride.trim()
      : new Date().toISOString().slice(0, 10);
    const { data: gifts, error } = await admin
      .from("gift_purchases")
      .select("*")
      .eq("delivery_type", "date")
      .eq("status", "purchased")
      .eq("delivery_date", today);
    if (error) throw error;

    let sentCount = 0;
    for (const gift of gifts ?? []) {
      if (!gift.recipient_email) continue;

      // Mark as sent atomically (only if still purchased) to prevent double-sends.
      const nowIso = new Date().toISOString();
      const { data: updatedRows, error: updateError } = await admin
        .from("gift_purchases")
        .update({ status: "sent", sent_at: nowIso })
        .eq("id", gift.id)
        .eq("status", "purchased")
        .select("id");
      if (updateError) throw updateError;
      if ((updatedRows ?? []).length === 0) {
        // Already sent by another runner.
        continue;
      }

      // Only after we "won" the transition do we actually send the email.
      await sendGiftEmail({
        to: gift.recipient_email,
        buyerName: gift.buyer_name,
        recipientName: gift.recipient_name,
        plan: gift.plan as GiftPlan,
        message: gift.message,
        code: gift.gift_code,
      });
      sentCount += 1;
    }

    return apiOk({ sentCount });
  } catch (error) {
    return apiError(dispatchErrorMessage(error), 500, "GIFT_DISPATCH_FAILED");
  }
}

