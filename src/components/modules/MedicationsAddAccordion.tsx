"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { SectionHeader } from "@/components/modules/SectionHeader";
import { MedicationForm } from "@/components/modules/MedicationForm";
import type { MedicationActionInput } from "@/app/(app)/medications/actions";

interface MedicationsAddAccordionProps {
  onSubmit: (data: MedicationActionInput) => Promise<void>;
}

export function MedicationsAddAccordion({ onSubmit }: MedicationsAddAccordionProps) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="mt-6">
      <CardHeader>
        <SectionHeader title="Add medication" description="Add and manage your current medications" compact />
      </CardHeader>
      <CardContent className="pt-0">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-[56px] w-full items-center justify-between rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] bg-white px-4 py-3 text-left text-[18px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
          aria-expanded={open}
          aria-controls="add-medication-panel"
        >
          <span>+ Add a medication</span>
          {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>
        {open && (
          <div id="add-medication-panel" className="mt-5">
            <MedicationForm
              onSubmit={async (data) => {
                await onSubmit(data);
                setOpen(false);
              }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
