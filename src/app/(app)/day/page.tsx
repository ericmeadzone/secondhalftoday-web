import { format, startOfDay } from "date-fns";
import { Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { splitTodayUpcoming, formatStartsAtShort } from "@/lib/format";
import { SectionHeader } from "@/components/modules/SectionHeader";
import { EmptyState } from "@/components/modules/EmptyState";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { AppointmentList } from "@/components/modules/AppointmentList";
import { DayPageHeader } from "@/components/modules/DayPageHeader";
import { EmailToFamilyDropdown } from "@/components/EmailToFamilyDropdown";
import { DayAddAppointmentAccordion } from "@/components/modules/DayAddAppointmentAccordion";
import {
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from "./actions";
import { LoadDemoDataButton } from "@/components/LoadDemoDataButton";

export default async function DayPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const todayStart = startOfDay(new Date()).toISOString();

  const [
    { data: appointmentsData },
    { data: familyMembersData },
  ] = await Promise.all([
    user
      ? supabase
          .from("appointments")
          .select("*")
          .eq("user_id", user.id)
          .gte("starts_at", todayStart)
          .order("starts_at", { ascending: true })
      : { data: null },
    user
      ? supabase
          .from("family_members")
          .select("id, user_id, email, name, relationship, phone, roles, notes, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true })
      : { data: null },
  ]);

  const appointments = appointmentsData ?? [];
  const familyMembers = familyMembersData ?? [];
  const { today, upcoming } = splitTodayUpcoming(appointments);

  const dayEmailBody =
    appointments.length > 0
      ? "My appointments:\n\n" +
        appointments
          .map(
            (a) =>
              `• ${a.title} – ${formatStartsAtShort(a.starts_at)}${a.location ? ` (${a.location})` : ""}`
          )
          .join("\n") +
        "\n\n— Sent from Second Half Today"
      : "No upcoming appointments.\n\n— Sent from Second Half Today";

  return (
    <div>
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <DayPageHeader
          dateLabel={format(new Date(), "EEEE, MMMM d, yyyy")}
          appointments={appointments}
        />
        <EmailToFamilyDropdown
          familyMembers={familyMembers}
          subject="My Day – appointments"
          body={dayEmailBody}
          label="Email appointments to family member"
        />
      </div>

      {appointments.length === 0 ? (
        <Card className="mt-3">
          <CardContent className="py-5 px-4 sm:px-5">
            <EmptyState
              icon={<Calendar className="h-10 w-10 text-slate-400" />}
              title="No appointments yet. Tap below to add one."
              description="Your appointments will appear here as soon as you add them."
              action={<LoadDemoDataButton variant="outline" size="sm" />}
              compact
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {today.length > 0 && (
            <Card className="mt-3">
              <CardHeader className="px-4 py-2 sm:px-5">
                <SectionHeader
                  title="Upcoming appointments - Today"
                  description={`${today.length} appointment${today.length === 1 ? "" : "s"}`}
                  compact
                />
              </CardHeader>
              <CardContent className="px-4 py-3 sm:px-5">
                <AppointmentList
                  appointments={today}
                  onUpdate={updateAppointment}
                  onDelete={deleteAppointment}
                />
              </CardContent>
            </Card>
          )}

          {upcoming.length > 0 && (
            <Card className="mt-3">
              <CardHeader className="px-4 py-2 sm:px-5">
                <SectionHeader
                  title="Upcoming appointments"
                  description={`${upcoming.length} appointment${upcoming.length === 1 ? "" : "s"}`}
                  compact
                />
              </CardHeader>
              <CardContent className="px-4 py-3 sm:px-5">
                <AppointmentList
                  appointments={upcoming}
                  onUpdate={updateAppointment}
                  onDelete={deleteAppointment}
                />
              </CardContent>
            </Card>
          )}
        </>
      )}

      <DayAddAppointmentAccordion
        familyMembers={familyMembers}
        onSubmit={createAppointment}
      />
    </div>
  );
}
