import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAgainstRules } from "@/lib/scam-rules";
import { scamCheckSchema } from "@/lib/validations";
import { apiError, apiOk } from "@/lib/api-response";

const TEXT_PREVIEW_MAX_LENGTH = 500;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = scamCheckSchema.safeParse(body);

    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? "Invalid input",
        400,
        "INVALID_INPUT"
      );
    }

    const matches = checkAgainstRules(parsed.data.text);
    const flagged = matches.length > 0;
    const matchesData = matches.map((m) => ({
      category: m.category,
      severity: m.severity,
      message: m.message,
      match: m.match,
    }));

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const textPreview =
        parsed.data.text.length > TEXT_PREVIEW_MAX_LENGTH
          ? parsed.data.text.slice(0, TEXT_PREVIEW_MAX_LENGTH) + "..."
          : parsed.data.text;

      const { error } = await supabase.from("scam_checks").insert({
        user_id: user.id,
        text_preview: textPreview,
        sender: parsed.data.sender?.trim() || null,
        subject: parsed.data.subject?.trim() || null,
        flagged,
        matches: matchesData,
      });
      if (error) throw error;
    }

    return apiOk({
      flagged,
      matches: matchesData,
    });
  } catch {
    return apiError("Failed to check text", 500, "SCAM_CHECK_FAILED");
  }
}
