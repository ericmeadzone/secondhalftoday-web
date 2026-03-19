import { apiError, apiOk } from "@/lib/api-response";
import { createClient } from "@/lib/supabase/server";
import { buildAssistantContext, buildAssistantSystemPrompt } from "@/lib/assistant";

type ChatRole = "user" | "assistant";

interface ChatMessage {
  role: ChatRole;
  content: string;
}

function truncateMessages(messages: ChatMessage[]) {
  return messages.slice(-10);
}

function hasFollowUpOffer(text: string) {
  const normalized = text.trim().toLowerCase();
  return (
    normalized.includes("would you like me to") ||
    normalized.includes("would you like me") ||
    normalized.includes("want me to check") ||
    normalized.includes("anything else")
  );
}

function trimTrailingFollowUpOffer(text: string) {
  const compact = text.trim();
  const match = compact.match(/([\s\S]*?)(\s*(Would you like me[\s\S]*|Want me to[\s\S]*|Is there anything else[\s\S]*))$/i);
  if (!match) return compact;
  const body = match[1].trim();
  return body.length > 0 ? body : compact;
}

function normalizeAssistantReply(reply: string, history: ChatMessage[]) {
  const previousAssistant = [...history].reverse().find((m) => m.role === "assistant");
  if (!previousAssistant) return reply.trim();
  if (hasFollowUpOffer(previousAssistant.content) && hasFollowUpOffer(reply)) {
    return trimTrailingFollowUpOffer(reply);
  }
  return reply.trim();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      messages?: ChatMessage[];
    };
    const incoming = Array.isArray(body?.messages) ? body.messages : [];
    const messages = truncateMessages(
      incoming.filter(
        (m): m is ChatMessage =>
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
    );

    if (messages.length === 0) {
      return apiError("Please enter a message first.", 400, "EMPTY_MESSAGES");
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return apiError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const [
      { data: profile },
      { data: appointments },
      { data: medications },
      { data: homeProjects },
      { data: documents },
      { data: contacts },
      { data: recentScans },
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, date_of_birth, city_town")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("appointments")
        .select("id, user_id, title, starts_at, location, notes, repeat_notes, created_at, updated_at")
        .eq("user_id", user.id),
      supabase
        .from("medications")
        .select("id, user_id, name, dosage, frequency, prescribing_doctor, pharmacy, refill_due_date, notes, created_at, updated_at")
        .eq("user_id", user.id),
      supabase
        .from("home_projects")
        .select("name, category, due_date, completed, notes")
        .eq("user_id", user.id),
      supabase
        .from("document_records")
        .select("id, user_id, name, category, storage_location, who_has_copy, notes, created_at, updated_at")
        .eq("user_id", user.id),
      supabase
        .from("family_members")
        .select("id, user_id, email, name, relationship, phone, roles, notes, created_at")
        .eq("user_id", user.id),
      supabase
        .from("scam_checks")
        .select("subject, sender, text_preview, flagged, created_at, risk_score")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    const context = buildAssistantContext({
      profile: profile ?? null,
      appointments: appointments ?? [],
      medications: medications ?? [],
      homeProjects: homeProjects ?? [],
      documents: documents ?? [],
      contacts: contacts ?? [],
      recentScans: recentScans ?? [],
    });

    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicKey) {
      return apiError("Assistant is not configured yet.", 500, "MISSING_API_KEY");
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": anthropicKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: buildAssistantSystemPrompt(context),
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!response.ok) {
      return apiError("I had trouble connecting just now. Please try again in a moment.", 500, "ASSISTANT_UPSTREAM_ERROR");
    }

    const data = (await response.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const rawReply =
      data.content?.find((item) => item.type === "text" && typeof item.text === "string")
        ?.text ?? "I had trouble connecting just now. Please try again in a moment.";
    const reply = normalizeAssistantReply(rawReply, messages);

    return apiOk({ reply });
  } catch {
    return apiError("I had trouble connecting just now. Please try again in a moment.", 500, "ASSISTANT_FAILED");
  }
}
