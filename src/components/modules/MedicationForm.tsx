"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { Medication, MedicationFrequency } from "@/types/medication";
import type { MedicationActionInput } from "@/app/(app)/medications/actions";

const FREQUENCY_OPTIONS: MedicationFrequency[] = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "Every other day",
  "Weekly",
  "As needed",
  "Other",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface MedicationFormProps {
  onSubmit: (data: MedicationActionInput) => Promise<void>;
  medication?: Medication | null;
  onCancel?: () => void;
  submitLabel?: string;
}

export function MedicationForm({
  onSubmit,
  medication,
  onCancel,
  submitLabel = "Add medication →",
}: MedicationFormProps) {
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [prescribingDoctor, setPrescribingDoctor] = useState("");
  const [pharmacy, setPharmacy] = useState("");
  const [refillMonth, setRefillMonth] = useState("");
  const [refillDay, setRefillDay] = useState("");
  const [refillYear, setRefillYear] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(
    () => Array.from({ length: 8 }, (_, i) => String(currentYear - 1 + i)),
    [currentYear]
  );
  const selectedMonth = refillMonth === "" ? -1 : Number(refillMonth);
  const selectedYear = refillYear ? Number(refillYear) : currentYear;
  const daysInMonth =
    selectedMonth >= 0
      ? new Date(selectedYear, selectedMonth + 1, 0).getDate()
      : 31;
  const dayOptions = useMemo(
    () => Array.from({ length: daysInMonth }, (_, i) => String(i + 1)),
    [daysInMonth]
  );

  useEffect(() => {
    if (medication) {
      setName(medication.name);
      setDosage(medication.dosage ?? "");
      setFrequency(medication.frequency ?? "");
      setPrescribingDoctor(medication.prescribing_doctor ?? "");
      setPharmacy(medication.pharmacy ?? "");
      setNotes(medication.notes ?? "");
      if (medication.refill_due_date) {
        const d = new Date(`${medication.refill_due_date}T00:00:00`);
        setRefillMonth(String(d.getMonth()));
        setRefillDay(String(d.getDate()));
        setRefillYear(String(d.getFullYear()));
      } else {
        setRefillMonth("");
        setRefillDay("");
        setRefillYear("");
      }
      return;
    }
    setName("");
    setDosage("");
    setFrequency("");
    setPrescribingDoctor("");
    setPharmacy("");
    setRefillMonth("");
    setRefillDay("");
    setRefillYear("");
    setNotes("");
  }, [medication]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      const refillDate =
        refillMonth !== "" && refillDay !== "" && refillYear !== ""
          ? `${refillYear}-${String(Number(refillMonth) + 1).padStart(2, "0")}-${String(Number(refillDay)).padStart(2, "0")}`
          : undefined;
      await onSubmit({
        name,
        dosage: dosage || undefined,
        frequency: (frequency || undefined) as MedicationFrequency | undefined,
        prescribing_doctor: prescribingDoctor || undefined,
        pharmacy: pharmacy || undefined,
        refill_due_date: refillDate,
        notes: notes || undefined,
      });
      if (!medication) {
        setName("");
        setDosage("");
        setFrequency("");
        setPrescribingDoctor("");
        setPharmacy("");
        setRefillMonth("");
        setRefillDay("");
        setRefillYear("");
        setNotes("");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-5">
        <Input
          label="Medication name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Lisinopril, Metformin, Vitamin D"
          required
        />
        <Input
          label="Dosage"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          placeholder="e.g., 10mg, 500mg"
        />
        <div>
          <label className="mb-1 block text-[16px] font-medium text-[var(--color-text-primary)]">
            Frequency
          </label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] bg-white px-4 py-3 text-[17px] text-[var(--color-text-primary)] focus:border-[var(--color-brand-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(193,125,42,0.15)]"
          >
            <option value="">Select frequency</option>
            {FREQUENCY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <Input
          label="Prescribing doctor"
          value={prescribingDoctor}
          onChange={(e) => setPrescribingDoctor(e.target.value)}
          placeholder="e.g., Dr. Johnson"
        />
        <Input
          label="Pharmacy"
          value={pharmacy}
          onChange={(e) => setPharmacy(e.target.value)}
          placeholder="e.g., Walgreens - Main St"
        />
        <div>
          <label className="mb-1 block text-[16px] font-medium text-[var(--color-text-primary)]">
            Refill due date
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={refillMonth}
              onChange={(e) => setRefillMonth(e.target.value)}
              className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] bg-white px-4 py-3 text-[17px] text-[var(--color-text-primary)] focus:border-[var(--color-brand-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(193,125,42,0.15)]"
            >
              <option value="">Month</option>
              {MONTHS.map((month, idx) => (
                <option key={month} value={String(idx)}>
                  {month}
                </option>
              ))}
            </select>
            <select
              value={refillDay}
              onChange={(e) => setRefillDay(e.target.value)}
              className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] bg-white px-4 py-3 text-[17px] text-[var(--color-text-primary)] focus:border-[var(--color-brand-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(193,125,42,0.15)]"
            >
              <option value="">Day</option>
              {dayOptions.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
            <select
              value={refillYear}
              onChange={(e) => setRefillYear(e.target.value)}
              className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] bg-white px-4 py-3 text-[17px] text-[var(--color-text-primary)] focus:border-[var(--color-brand-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(193,125,42,0.15)]"
            >
              <option value="">Year</option>
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <Textarea
        label="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="e.g., Take with food, Avoid grapefruit"
        rows={4}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" isLoading={isLoading} className="w-full min-h-[56px] text-[18px] font-bold">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" size="lg" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
