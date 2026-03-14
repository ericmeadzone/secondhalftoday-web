import { format } from "date-fns";
import { Calendar } from "lucide-react";
import { SectionHeader } from "@/components/modules/SectionHeader";
import { EmptyState } from "@/components/modules/EmptyState";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { AppointmentForm } from "@/components/modules/AppointmentForm";
import { AppointmentList } from "@/components/modules/AppointmentList";

export default async function DayPage() {
  // TODO: Fetch appointments from Supabase
  const appointments: Array<{
    id: string;
    user_id: string;
    title: string;
    date: string;
    time: string | null;
    location: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
  }> = [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Day</h1>
      <p className="mt-1 text-slate-600">
        {format(new Date(), "EEEE, MMMM d, yyyy")}
      </p>

      <Card className="mt-8">
        <CardHeader>
          <SectionHeader
            title="Appointments"
            description="Manage your appointments and reminders"
          />
        </CardHeader>
        <CardContent className="space-y-6">
          <AppointmentForm
            onSubmit={async (/* data */) => {
              "use server";
              // TODO: Insert into Supabase
            }}
          />
          {appointments.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-12 w-12" />}
              title="No appointments yet"
              description="Add an appointment above to keep track of your schedule"
            />
          ) : (
            <AppointmentList appointments={appointments} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
