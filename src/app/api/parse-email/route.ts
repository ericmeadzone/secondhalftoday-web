import { NextResponse } from "next/server";
import { parseEml } from "@/lib/parse-eml";
import { apiError, apiOk } from "@/lib/api-response";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return apiError("No file provided. Upload an .eml file.", 400, "MISSING_FILE");
    }
    const name = (file.name || "").toLowerCase();
    if (!name.endsWith(".eml")) {
      return apiError("File must be an .eml email file.", 400, "INVALID_FILE_TYPE");
    }
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return apiError(
        "File is too large. Please upload an .eml file under 5MB.",
        400,
        "FILE_TOO_LARGE"
      );
    }
    const text = await file.text();
    const parsed = parseEml(text);
    if (!parsed.body || parsed.body.length < 1) {
      return apiError(
        "Could not extract email body from this file.",
        400,
        "PARSE_FAILED"
      );
    }
    return apiOk(parsed);
  } catch {
    return apiError("Failed to parse email file.", 500, "INTERNAL_ERROR");
  }
}
