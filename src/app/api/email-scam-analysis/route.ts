import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { emailScamAnalysisSchema } from "@/lib/validations";
import { scoreEmailScam } from "@/lib/email-scam-scoring";
import { apiError, apiOk } from "@/lib/api-response";

const TEXT_PREVIEW_MAX_LENGTH = 500;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = emailScamAnalysisSchema.safeParse(body);

    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? "Invalid input",
        400,
        "INVALID_INPUT"
      );
    }

    const result = scoreEmailScam(parsed.data);
    const flagged = result.risk_level !== "Low";

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const textPreview =
        parsed.data.body.length > TEXT_PREVIEW_MAX_LENGTH
          ? parsed.data.body.slice(0, TEXT_PREVIEW_MAX_LENGTH) + "..."
          : parsed.data.body;
      const matchesForDb = result.matched_terms.map((t) => ({
        category: t.category,
        severity: t.weight >= 20 ? "high" : t.weight >= 10 ? "medium" : "low",
        message: t.term,
        match: t.evidence,
      }));

      const row = {
        user_id: user.id,
        text_preview: textPreview,
        sender: parsed.data.fromAddress?.trim() || null,
        subject: parsed.data.subject?.trim() || null,
        flagged,
        matches: matchesForDb,
        risk_score: result.risk_score,
      };
      const { error } = await supabase.from("scam_checks").insert(row);
      if (error?.code === "42703" || error?.message?.includes("risk_score")) {
        const { risk_score: _, ...rowWithoutScore } = row;
        await supabase.from("scam_checks").insert(rowWithoutScore);
      } else if (error) {
        throw error;
      }
    }

    return apiOk(result);
  } catch {
    return apiError("Failed to analyze email", 500, "ANALYSIS_FAILED");
  }
}
