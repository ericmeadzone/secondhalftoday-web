import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { apiError, apiOk } from "@/lib/api-response";

const schema = z.object({ email: z.string().email("Please enter a valid email") });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? "Invalid email",
        400,
        "INVALID_INPUT"
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      return apiError(
        "Waitlist is temporarily unavailable.",
        503,
        "SERVICE_UNAVAILABLE"
      );
    }
    const supabase = createClient(url, anonKey);

    const { error } = await supabase
      .from("waitlist_signups")
      .insert({ email: parsed.data.email.toLowerCase().trim() });

    if (error) {
      if (error.code === "23505") {
        return apiError(
          "This email is already on the waitlist.",
          409,
          "ALREADY_EXISTS"
        );
      }
      throw error;
    }

    return apiOk();
  } catch {
    return apiError(
      "Something went wrong. Please try again.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
