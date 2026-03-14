import { NextResponse } from "next/server";
import { checkAgainstRules } from "@/lib/scam-rules";
import { scamCheckSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = scamCheckSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const matches = checkAgainstRules(parsed.data.text);
    const flagged = matches.length > 0;

    return NextResponse.json({
      flagged,
      matches: matches.map((m) => ({
        category: m.category,
        severity: m.severity,
        message: m.message,
        match: m.match,
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to check text" },
      { status: 500 }
    );
  }
}
