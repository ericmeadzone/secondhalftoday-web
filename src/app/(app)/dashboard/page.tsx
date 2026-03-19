import Link from "next/link";
import { Calendar, Folder, Home, Pill, Shield } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { addDays, endOfWeek, format, parseISO, startOfDay } from "date-fns";
import { MODULES } from "@/lib/modules";
import { ModuleCard } from "@/components/modules/ModuleCard";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { LoadDemoDataButton } from "@/components/LoadDemoDataButton";
import { DashboardRecentActivity, type ActivityItem } from "@/components/dashboard/DashboardRecentActivity";
import { EmailActivitiesButton } from "@/components/dashboard/EmailActivitiesButton";
import { formatDate, formatStartsAtShort, formatRelative } from "@/lib/format";
import { DashboardTipCard } from "@/components/dashboard/DashboardTipCard";
import { UpNextAddToCalendarButton } from "@/components/dashboard/UpNextAddToCalendarButton";
import { SuspiciousEmailsSection } from "@/components/dashboard/SuspiciousEmailsSection";
import { DashboardAssistantNotice } from "@/components/assistant/DashboardAssistantNotice";
import { chooseAssistantNotice } from "@/lib/assistant";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const todayStart = startOfDay(new Date()).toISOString();

  const [
    { count: appointmentsCount },
    { count: openProjectsCount },
    { count: scamScansCount },
    { count: dueThisWeekCount },
    { count: flaggedCount },
    { data: recentAppointments },
    { data: recentProjects },
    { data: recentScans },
    { data: flaggedScansData },
    { data: medicationAlertsData },
    { data: familyMembersData },
  ] = await Promise.all([
    supabase
      .from("appointments")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("starts_at", todayStart),
    supabase
      .from("home_projects")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("completed", false),
    supabase
      .from("scam_checks")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("home_projects")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("completed", false)
      .not("due_date", "is", null)
      .gte("due_date", new Date().toISOString())
      .lte("due_date", endOfWeek(new Date(), { weekStartsOn: 0 }).toISOString()),
    supabase
      .from("scam_checks")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("flagged", true),
    supabase
      .from("appointments")
      .select("id, title, starts_at")
      .eq("user_id", user.id)
      .gte("starts_at", todayStart)
      .order("starts_at", { ascending: true })
      .limit(5),
    supabase
      .from("home_projects")
      .select("id, name, due_date, created_at")
      .eq("user_id", user.id)
      .eq("completed", false)
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true })
      .limit(5),
    supabase
      .from("scam_checks")
      .select("id, subject, sender, text_preview, flagged, created_at, risk_score, matches")
      .eq("user_id", user.id)
      .eq("flagged", false)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("scam_checks")
      .select("id, subject, sender, text_preview, flagged, created_at, risk_score, matches")
      .eq("user_id", user.id)
      .eq("flagged", true)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("medications")
      .select("id, name, refill_due_date")
      .eq("user_id", user.id)
      .not("refill_due_date", "is", null)
      .lte("refill_due_date", addDays(new Date(), 14).toISOString().slice(0, 10))
      .order("refill_due_date", { ascending: true })
      .limit(5),
    supabase
      .from("family_members")
      .select("id, user_id, email, name, relationship, phone, roles, notes, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
  ]);

  const familyMembers = familyMembersData ?? [];
  const flaggedScans = flaggedScansData ?? [];
  const medicationAlerts = medicationAlertsData ?? [];
  const nextAppointment = (recentAppointments ?? [])[0] ?? null;

  const now = new Date();
  const hour = now.getHours();
  const greetingPrefix =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName =
    user.user_metadata?.first_name ||
    user.user_metadata?.full_name?.split(" ")?.[0] ||
    user.email?.split("@")[0] ||
    "there";
  const formattedToday = format(now, "EEEE, MMMM d, yyyy");

  const nextAppointmentSubtitle = nextAppointment
    ? `${nextAppointment.title} - ${format(parseISO(nextAppointment.starts_at), "MMM d")}`
    : "No upcoming appointments";

  const projectsDueThisWeek = dueThisWeekCount ?? 0;
  const homeSubtitle =
    projectsDueThisWeek > 0
      ? `${projectsDueThisWeek} due this week`
      : "Nothing due this week";

  const emailsProtectedSubtitle =
    (flaggedCount ?? 0) > 0
      ? `${flaggedCount} flagged for review`
      : "No flagged emails right now";

  const activities: ActivityItem[] = [
    ...(recentAppointments ?? []).map((a) => ({
      type: "appointment" as const,
      id: a.id,
      title: a.title,
      date: a.starts_at,
      href: "/day",
    })),
    ...(recentProjects ?? []).map((p) => ({
      type: "home" as const,
      id: p.id,
      title: p.name,
      date: p.due_date ?? p.created_at,
      href: "/home",
    })),
    ...(recentScans ?? []).map((s) => ({
      type: "scam" as const,
      id: s.id,
      title: s.subject || s.sender || s.text_preview.slice(0, 40) + "...",
      date: s.created_at,
      href: "/scam-shield",
      flagged: s.flagged,
    })),
  ].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  ).slice(0, 10);

  const iconMap = { Calendar, Pill, Home, Folder, Shield };
  const assistantNotice = chooseAssistantNotice({
    appointments: recentAppointments ?? [],
    medications: medicationAlerts ?? [],
    homeProjects: (recentProjects ?? []).map((p) => ({
      name: p.name,
      due_date: p.due_date,
      completed: false,
    })),
    scans: flaggedScans.map((scan) => ({
      subject: scan.subject,
      sender: scan.sender,
      text_preview: scan.text_preview,
      flagged: scan.flagged,
      risk_score: scan.risk_score,
    })),
  });

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">
        {greetingPrefix}, {firstName} {"\u{1F44B}"}
      </h1>
      <p className="mt-2 text-lg text-slate-700">{formattedToday}</p>
      <p className="mt-1 text-base text-slate-700">
        Everything here is yours and stays private.
      </p>
      {assistantNotice ? (
        <DashboardAssistantNotice
          message={assistantNotice.message}
          question={assistantNotice.question}
        />
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Link href="/day">
          <Card className="transition hover:border-amber-200 hover:shadow-md">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">
                  {appointmentsCount ?? 0}
                </p>
                <p className="text-base text-slate-700">
                  Upcoming appointments
                </p>
                <p className="mt-1 text-sm text-slate-500">{nextAppointmentSubtitle}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/home">
          <Card className="transition hover:border-amber-200 hover:shadow-md">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Home className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">
                  {openProjectsCount ?? 0}
                </p>
                <p className="text-base text-slate-700">
                  Open home projects
                </p>
                <p className="mt-1 text-sm text-slate-500">{homeSubtitle}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/scam-shield">
          <Card className="transition hover:border-amber-200 hover:shadow-md">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">
                  {scamScansCount ?? 0}
                </p>
                <p className="text-base text-slate-700">
                  Emails protected
                </p>
                <p className="mt-1 text-sm text-slate-500">{emailsProtectedSubtitle}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {nextAppointment && (
        <Link href="/day" className="mt-4 block">
          <Card className="border-l-4 border-l-sky-500">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-sky-700">UP NEXT</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{nextAppointment.title}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {formatStartsAtShort(nextAppointment.starts_at)}
                </p>
              </div>
              <UpNextAddToCalendarButton
                title={nextAppointment.title}
                startsAt={nextAppointment.starts_at}
              />
            </CardContent>
          </Card>
        </Link>
      )}

      <DashboardTipCard className="mt-4" />

      <Card className="mt-4">
        <CardHeader className="py-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Recent activity
              </h2>
              <p className="mt-0.5 text-base text-slate-600">
                Latest from My Day, My Home, and Scam Shield
              </p>
            </div>
            <EmailActivitiesButton activities={activities} familyMembers={familyMembers} />
          </div>
        </CardHeader>
        <CardContent className="py-4">
          {activities.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-base text-slate-600 leading-relaxed">
                No recent activity yet. Add an appointment in My Day, a project in My Home, or run a
                scam check in Scam Shield to get started.
              </p>
              <p className="mt-3 text-base text-slate-600">
                Or try sample data to see how it works:
              </p>
              <div className="mt-3 flex justify-center">
                <LoadDemoDataButton />
              </div>
            </div>
          ) : (
            <DashboardRecentActivity activities={activities} />
          )}
        </CardContent>
      </Card>

      <SuspiciousEmailsSection
        className="mt-4"
        scans={flaggedScans.map((scan) => ({
          id: scan.id,
          subject: scan.subject || scan.sender || scan.text_preview,
          riskScore: scan.risk_score,
          concernsCount: Array.isArray(scan.matches) ? scan.matches.length : 0,
          href: "/scam-shield",
          relativeTime: formatRelative(scan.created_at),
        }))}
        medicationAlerts={medicationAlerts
          .filter((med) => med.refill_due_date)
          .map((med) => ({
            id: med.id,
            message: `💊 ${med.name} refill is due on ${formatDate(med.refill_due_date as string)} - View My Medications`,
            href: "/medications",
          }))}
      />

      <div className="mt-5">
        <h2 className="text-lg font-semibold text-slate-900">Modules</h2>
        <p className="mt-1 text-base text-slate-600">
          Jump to a module
        </p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = iconMap[mod.icon as keyof typeof iconMap];
            return (
              <ModuleCard
                key={mod.id}
                id={mod.id}
                title={mod.title}
                description={mod.description}
                href={mod.href}
                icon={Icon ? <Icon className="h-6 w-6" /> : null}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
