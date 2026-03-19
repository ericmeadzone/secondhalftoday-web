import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { addDays, addHours } from "date-fns";
import { apiError, apiOk } from "@/lib/api-response";

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return apiError("Sign in required", 401, "UNAUTHORIZED");
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Sample appointments (today + upcoming)
    const appointments = [
      {
        user_id: user.id,
        title: "Doctor appointment",
        starts_at: addHours(todayStart, 10).toISOString(),
        location: "City Medical Center",
        notes: "Annual checkup",
      },
      {
        user_id: user.id,
        title: "Lunch with Sarah",
        starts_at: addHours(todayStart, 12).toISOString(),
        location: "Main Street Cafe",
      },
      {
        user_id: user.id,
        title: "Dentist",
        starts_at: addHours(addDays(todayStart, 7), 14).toISOString(),
        location: "Family Dental",
      },
      {
        user_id: user.id,
        title: "HVAC tune-up",
        starts_at: addHours(addDays(todayStart, 14), 9).toISOString(),
        notes: "Spring maintenance",
      },
    ];

    // Sample home projects
    const homeProjects = [
      { user_id: user.id, name: "Electric bill", category: "bill" as const, due_date: addDays(now, 5).toISOString().slice(0, 10), completed: false },
      { user_id: user.id, name: "HVAC filter replacement", category: "maintenance" as const, notes: "Every 3 months", completed: false },
      { user_id: user.id, name: "Gutter cleaning", category: "maintenance" as const, due_date: addDays(now, 30).toISOString().slice(0, 10), completed: false },
      { user_id: user.id, name: "Smoke detector batteries", category: "maintenance" as const, notes: "Twice a year", completed: true },
    ];

    // Sample scam checks
    const scamChecks = [
      {
        user_id: user.id,
        text_preview: "Urgent: Your account has been suspended. Verify your identity immediately to avoid permanent closure...",
        sender: "support@paypal-verify.com",
        subject: "Urgent: Account suspended",
        flagged: true,
        matches: [{ category: "pressure", severity: "high" as const, message: "Creates urgency", match: "Urgent" }, { category: "phishing", severity: "high" as const, message: "May impersonate", match: "Verify your identity" }],
      },
      {
        user_id: user.id,
        text_preview: "Hi! Just confirming our lunch on Thursday at noon. See you at Main Street Cafe!",
        sender: "sarah@email.com",
        subject: "Lunch Thursday",
        flagged: false,
        matches: [],
      },
    ];

    const [{ error: appointmentsError }, { error: projectsError }, { error: scamError }] =
      await Promise.all([
        supabase.from("appointments").insert(appointments),
        supabase.from("home_projects").insert(homeProjects),
        supabase.from("scam_checks").insert(scamChecks),
      ]);

    if (appointmentsError || projectsError || scamError) {
      throw new Error(
        appointmentsError?.message || projectsError?.message || scamError?.message || "Failed to seed demo data"
      );
    }

    return apiOk();
  } catch {
    return apiError("Failed to load demo data", 500, "DEMO_SEED_FAILED");
  }
}
