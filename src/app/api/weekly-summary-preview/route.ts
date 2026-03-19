import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildWeeklySummaryForUser } from "@/lib/weekly-summary";
import { apiError, apiOk } from "@/lib/api-response";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return apiError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const displayName =
      user.user_metadata?.full_name ||
      user.user_metadata?.first_name ||
      user.email?.split("@")[0] ||
      "Your";
    const preview = await buildWeeklySummaryForUser(supabase, user.id, displayName);
    return apiOk(preview);
  } catch {
    return apiError("Failed to build preview", 500, "PREVIEW_FAILED");
  }
}
