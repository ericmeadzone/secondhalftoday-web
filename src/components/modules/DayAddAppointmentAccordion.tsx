"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { SectionHeader } from "@/components/modules/SectionHeader";
import { AppointmentForm, type AppointmentFormData } from "@/components/modules/AppointmentForm";
import type { FamilyMember } from "@/types/family-member";

interface DayAddAppointmentAccordionProps {
  familyMembers: FamilyMember[];
  onSubmit: (data: AppointmentFormData) => Promise<void>;
}

export function DayAddAppointmentAccordion({
  familyMembers,
  onSubmit,
}: DayAddAppointmentAccordionProps) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="mt-4">
      <CardHeader className="px-4 py-3 sm:px-5">
        <SectionHeader
          title="Add appointment"
          description="Create a new appointment"
          compact
        />
      </CardHeader>
      <CardContent className="px-4 pt-0 pb-4 sm:px-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-[56px] w-full items-center justify-between rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-left text-lg font-semibold text-slate-900 transition hover:bg-slate-50 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          aria-expanded={open}
          aria-controls="add-appointment-panel"
        >
          <span>+ Add a new appointment</span>
          {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>

        {open && (
          <div id="add-appointment-panel" className="mt-5">
            <AppointmentForm
              onSubmit={async (data) => {
                await onSubmit(data);
                setOpen(false);
              }}
              familyMembers={familyMembers}
              submitLabel="Add appointment →"
              fullWidthSubmit
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
