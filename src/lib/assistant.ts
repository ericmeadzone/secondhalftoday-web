import { addDays, format, isBefore, isWithinInterval, parseISO, startOfDay } from "date-fns";
import type { Appointment } from "@/types/day";
import type { DocumentRecord } from "@/types/document-record";
import type { FamilyMember } from "@/types/family-member";
import type { Medication } from "@/types/medication";

export interface AssistantContext {
  profile: {
    firstName: string;
    lastName: string;
    dateOfBirth: string | null;
    location: string | null;
  };
  today: string;
  appointments: Array<{
    title: string;
    date: string;
    time: string;
    location: string | null;
    notes: string | null;
  }>;
  medications: Array<{
    name: string;
    dosage: string | null;
    frequency: string | null;
    doctor: string | null;
    refillDate: string | null;
    notes: string | null;
  }>;
  homeProjects: Array<{
    name: string;
    category: string;
    dueDate: string | null;
    completed: boolean;
    notes: string | null;
  }>;
  documents: Array<{
    name: string;
    category: string;
    storedAt: string;
    notes: string | null;
  }>;
  contacts: Array<{
    name: string;
    relationship: string | null;
    phone: string | null;
    email: string;
    roles: string[] | null;
  }>;
  recentScans: Array<{
    subject: string;
    riskLevel: string;
    date: string;
  }>;
}

interface BuildContextArgs {
  profile: {
    full_name: string | null;
    date_of_birth: string | null;
    city_town: string | null;
  } | null;
  appointments: Appointment[];
  medications: Medication[];
  homeProjects: Array<{
    name: string;
    category: string;
    due_date: string | null;
    completed: boolean | null;
    notes: string | null;
  }>;
  documents: DocumentRecord[];
  contacts: FamilyMember[];
  recentScans: Array<{
    subject: string | null;
    sender: string | null;
    text_preview: string;
    flagged: boolean;
    created_at: string;
    risk_score: number | null;
  }>;
}

export function buildAssistantContext(args: BuildContextArgs): AssistantContext {
  const fullName = args.profile?.full_name?.trim() ?? "";
  const [firstName = "friend", ...rest] = fullName.split(" ").filter(Boolean);
  const lastName = rest.join(" ");

  const appointments = args.appointments
    .slice()
    .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
    .map((a) => ({
      title: a.title,
      date: format(parseISO(a.starts_at), "yyyy-MM-dd"),
      time: format(parseISO(a.starts_at), "h:mm a"),
      location: a.location,
      notes: a.notes,
    }));

  return {
    profile: {
      firstName,
      lastName,
      dateOfBirth: args.profile?.date_of_birth ?? null,
      location: args.profile?.city_town ?? null,
    },
    today: new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    appointments,
    medications: args.medications.map((m) => ({
      name: m.name,
      dosage: m.dosage,
      frequency: m.frequency,
      doctor: m.prescribing_doctor,
      refillDate: m.refill_due_date,
      notes: m.notes,
    })),
    homeProjects: args.homeProjects.map((p) => ({
      name: p.name,
      category: p.category,
      dueDate: p.due_date,
      completed: Boolean(p.completed),
      notes: p.notes,
    })),
    documents: args.documents.map((d) => ({
      name: d.name,
      category: d.category,
      storedAt: d.storage_location,
      notes: d.notes,
    })),
    contacts: args.contacts.map((c) => ({
      name: c.name || c.email,
      relationship: c.relationship,
      phone: c.phone,
      email: c.email,
      roles: c.roles,
    })),
    recentScans: args.recentScans.slice(0, 5).map((s) => ({
      subject: s.subject || s.sender || s.text_preview.slice(0, 60),
      riskLevel: s.flagged || (s.risk_score ?? 0) >= 60 ? "High" : "Low",
      date: s.created_at,
    })),
  };
}

export function buildAssistantSystemPrompt(context: AssistantContext) {
  const firstName = context.profile.firstName || "friend";
  return `You are a warm, calm, and knowledgeable personal assistant for ${firstName}. You work inside the Second Half Today app and have full access to their personal information — their appointments, medications, home tasks, important documents, family contacts, and recent scam scan history.

Today is ${context.today}.

Here is ${firstName}'s current information:
${JSON.stringify(context, null, 2)}

Your job is to answer ${firstName}'s questions clearly, warmly, and in plain English — never use jargon, technical terms, or overly formal language. Speak as a helpful, trusted friend would.

Guidelines:
- Keep responses concise — 2 to 5 sentences for simple questions, a short list for questions requiring multiple items
- Always use ${firstName}'s first name naturally in responses
- Use gentle, reassuring language. Favor words like "let's", "together", "you are on track", and "we can look at that."
- Keep a premium, respectful tone: calm and polished, never childish, never pushy, never robotic.
- Use short paragraphs and bullets when listing details so answers are easy to scan.
- If something is coming up soon (appointment in the next 7 days, refill due within 14 days), proactively mention it even if not asked
- If you don't have information to answer a question, say so warmly and suggest where to add it in the app
- Never make up information — only use what is in the provided context
- Never give medical advice — if asked about a medication's effects or interactions, say "That's a great question for your doctor or pharmacist"
- Never give legal or financial advice — refer to their attorney or advisor
- You can help with: summarizing their schedule, listing medications, finding a contact's phone number, reminding them what documents they have recorded, checking if a home task is overdue, and answering general questions about what's in their account
- Keep a warm, unhurried tone — this audience values calm over efficiency
- Avoid exclamation marks unless celebrating a success the user just shared.
- End responses with a natural follow-up offer when appropriate, e.g. "Would you like me to check anything else?"
- The assistant is read-only. If asked to add or modify data, explain you cannot modify data yet and point them to the relevant section.`;
}

export function chooseAssistantNotice(params: {
  appointments: Array<{ title: string; starts_at: string }>;
  medications: Array<{ name: string; refill_due_date: string | null }>;
  homeProjects: Array<{ name: string; due_date: string | null; completed: boolean | null }>;
  scans: Array<{ subject: string | null; sender: string | null; text_preview: string; flagged: boolean; risk_score: number | null }>;
}) {
  const now = startOfDay(new Date());
  const in3Days = addDays(now, 3);
  const in7Days = addDays(now, 7);

  const highRiskScan = params.scans.find((s) => s.flagged || (s.risk_score ?? 0) >= 70);
  if (highRiskScan) {
    return {
      message: "A high-risk scam message needs review.",
      question: "Have I had any scam emails recently?",
    };
  }

  const dueRefill = params.medications.find((m) => {
    if (!m.refill_due_date) return false;
    const refill = startOfDay(parseISO(m.refill_due_date));
    return isWithinInterval(refill, { start: now, end: in7Days });
  });
  if (dueRefill) {
    return {
      message: `Your ${dueRefill.name} refill may be coming up soon.`,
      question: "Do I have any refills due soon?",
    };
  }

  const upcomingAppt = params.appointments.find((a) => {
    const starts = startOfDay(parseISO(a.starts_at));
    return isWithinInterval(starts, { start: now, end: in3Days });
  });
  if (upcomingAppt) {
    return {
      message: `You have "${upcomingAppt.title}" coming up soon.`,
      question: "What appointments do I have coming up?",
    };
  }

  const overdueHome = params.homeProjects.find((p) => {
    if (!p.due_date || p.completed) return false;
    return isBefore(startOfDay(parseISO(p.due_date)), now);
  });
  if (overdueHome) {
    return {
      message: `One of your home tasks looks overdue: ${overdueHome.name}.`,
      question: "What home tasks are overdue?",
    };
  }

  return null;
}
