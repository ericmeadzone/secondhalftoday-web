import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildWeeklySummaryForUser, sendEmailViaResend } from "@/lib/weekly-summary";
import { apiError, apiOk } from "@/lib/api-response";

export async function POST(request: Request) {
  try {
    const secret = request.headers.get("x-cron-secret");
    if (!process.env.WEEKLY_SUMMARY_CRON_SECRET || secret !== process.env.WEEKLY_SUMMARY_CRON_SECRET) {
      return apiError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const admin = createAdminClient();
    const forceRun = request.headers.get("x-force-run") === "1";
    const dayOfWeek = new Date().getUTCDay(); // 0 = Sunday
    if (!forceRun && dayOfWeek !== 0) {
      return apiOk({ skipped: "not_sunday_utc" });
    }
    const today = new Date().toISOString().slice(0, 10);
    const { data: enabledProfiles, error: profilesError } = await admin
      .from("profiles")
      .select("id, full_name, weekly_summary_enabled")
      .eq("weekly_summary_enabled", true);
    if (profilesError) throw profilesError;

    let sentCount = 0;
    for (const profile of enabledProfiles ?? []) {
      const { data: alreadySent } = await admin
        .from("weekly_summary_sends")
        .select("id")
        .eq("user_id", profile.id)
        .eq("sent_for_date", today)
        .maybeSingle();
      if (alreadySent) continue;

      const summary = await buildWeeklySummaryForUser(admin, profile.id, profile.full_name || "Your");
      if (summary.recipients.length === 0) continue;

      await sendEmailViaResend(summary.recipients, summary.subject, summary.body);
      await admin.from("weekly_summary_sends").insert({
        user_id: profile.id,
        sent_for_date: today,
      });
      sentCount += 1;
    }

    return apiOk({ sentCount });
  } catch (error) {
    return apiError(
      error instanceof Error ? error.message : "Dispatch failed",
      500,
      "DISPATCH_FAILED"
    );
  }
}
