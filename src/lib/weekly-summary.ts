import { addDays, format, subDays } from "date-fns";

interface SummaryPayload {
  subject: string;
  body: string;
  recipients: string[];
}

export async function buildWeeklySummaryForUser(
  supabase: any,
  userId: string,
  fallbackName = "Your"
): Promise<SummaryPayload> {
  const now = new Date();
  const weekStart = subDays(now, 7).toISOString();
  const today = new Date().toISOString().slice(0, 10);
  const refillBy = addDays(now, 14).toISOString().slice(0, 10);

  const [
    { data: appointments },
    { count: completedHomeCount },
    { count: scamChecksCount },
    { data: refillMeds },
    { data: receivesUpdatesContacts },
    { data: allContacts },
  ] = await Promise.all([
    supabase
      .from("appointments")
      .select("title, starts_at")
      .eq("user_id", userId)
      .gte("starts_at", weekStart)
      .order("starts_at", { ascending: true }),
    supabase
      .from("home_projects")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("completed", true)
      .gte("updated_at", weekStart),
    supabase
      .from("scam_checks")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", weekStart),
    supabase
      .from("medications")
      .select("name, refill_due_date")
      .eq("user_id", userId)
      .not("refill_due_date", "is", null)
      .gte("refill_due_date", today)
      .lte("refill_due_date", refillBy)
      .order("refill_due_date", { ascending: true }),
    supabase
      .from("family_members")
      .select("email, roles")
      .eq("user_id", userId)
      .contains("roles", ["receives_updates"]),
    supabase
      .from("family_members")
      .select("email")
      .eq("user_id", userId),
  ]);

  const appointmentLines =
    appointments && appointments.length > 0
      ? appointments
          .map((a: any) => `- ${a.title} (${format(new Date(a.starts_at), "EEE, MMM d h:mm a")})`)
          .join("\n")
      : "- None";
  const refillLines =
    refillMeds && refillMeds.length > 0
      ? refillMeds
          .map((m: any) => `- ${m.name} (due ${format(new Date(`${m.refill_due_date}T00:00:00`), "MMM d, yyyy")})`)
          .join("\n")
      : "- None";

  const firstName = fallbackName.split(" ")[0] || "Your";
  const subject = `${firstName}'s weekly update from Second Half Today`;
  const body = `Weekly summary from Second Half Today\n\nAppointments from the past week:\n${appointmentLines}\n\nHome tasks completed: ${completedHomeCount ?? 0}\n\nScam emails checked: ${scamChecksCount ?? 0}\n\nMedication refills coming due:\n${refillLines}\n\n— Sent privately from Second Half Today`;

  const recipients =
    (receivesUpdatesContacts ?? []).map((c: any) => c.email).filter(Boolean);
  const fallbackRecipients = (allContacts ?? []).map((c: any) => c.email).filter(Boolean);
  return { subject, body, recipients: recipients.length > 0 ? recipients : fallbackRecipients };
}

export async function sendEmailViaResend(to: string[], subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.WEEKLY_SUMMARY_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Missing RESEND_API_KEY or WEEKLY_SUMMARY_FROM_EMAIL");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      text,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Email send failed: ${errorText}`);
  }
}
