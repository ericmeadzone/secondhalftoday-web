"use client";

import { useState, useEffect } from "react";
import { addMinutes, format } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { buildIcsEvent, downloadIcs } from "@/lib/ics";
import type { Appointment } from "@/types/day";
import type { FamilyMember } from "@/types/family-member";

export interface AppointmentFormData {
  title: string;
  starts_at: string;
  location?: string;
  notes?: string;
}

interface AppointmentFormProps {
  onSubmit: (data: AppointmentFormData) => Promise<void>;
  appointment?: Appointment | null;
  onCancel?: () => void;
  submitLabel?: string;
  /** When set, show "Add to my calendar" option; family members kept for optional future use */
  familyMembers?: FamilyMember[];
  fullWidthSubmit?: boolean;
  mode?: "full" | "onboarding-mini";
}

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

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];
const AM_PM = ["AM", "PM"] as const;

export function AppointmentForm({
  onSubmit,
  appointment,
  onCancel,
  submitLabel = "Add appointment",
  familyMembers = [],
  fullWidthSubmit = false,
  mode = "full",
}: AppointmentFormProps) {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [addToCalendar, setAddToCalendar] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [month, setMonth] = useState<string>("");
  const [day, setDay] = useState<string>("");
  const [year, setYear] = useState<string>("");
  const [hour, setHour] = useState<string>("9");
  const [minute, setMinute] = useState<string>("00");
  const [ampm, setAmPm] = useState<(typeof AM_PM)[number]>("AM");

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 8 }, (_, i) => String(currentYear - 1 + i));
  const selectedMonthIndex = month ? Number(month) : -1;
  const selectedYear = year ? Number(year) : currentYear;
  const maxDaysInMonth =
    selectedMonthIndex >= 0
      ? new Date(selectedYear, selectedMonthIndex + 1, 0).getDate()
      : 31;
  const dayOptions = Array.from({ length: maxDaysInMonth }, (_, i) => String(i + 1));

  useEffect(() => {
    if (appointment) {
      const d = new Date(appointment.starts_at);
      setTitle(appointment.title);
      const monthIndex = d.getMonth();
      const rawHour = d.getHours();
      const twelveHour = rawHour % 12 || 12;
      setMonth(String(monthIndex));
      setDay(String(d.getDate()));
      setYear(String(d.getFullYear()));
      setHour(String(twelveHour));
      setMinute(format(d, "mm"));
      setAmPm(rawHour >= 12 ? "PM" : "AM");
      setLocation(appointment.location ?? "");
      setNotes(appointment.notes ?? "");
    } else {
      const roundedNow = addMinutes(new Date(), 30);
      setTitle("");
      setMonth(String(roundedNow.getMonth()));
      setDay(String(roundedNow.getDate()));
      setYear(String(roundedNow.getFullYear()));
      setHour(String(roundedNow.getHours() % 12 || 12));
      setMinute(format(roundedNow, "mm"));
      setAmPm(roundedNow.getHours() >= 12 ? "PM" : "AM");
      setLocation("");
      setNotes("");
    }
  }, [appointment]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      const numericMonth = Number(month);
      const numericDay = Number(day);
      const numericYear = Number(year);
      let numericHour = Number(hour) % 12;
      if (ampm === "PM") numericHour += 12;
      const numericMinute = Number(minute);
      const startsAtIso = new Date(
        numericYear,
        numericMonth,
        numericDay,
        numericHour,
        numericMinute
      ).toISOString();
      await onSubmit({
        title,
        starts_at: startsAtIso,
        location: location || undefined,
        notes: notes || undefined,
      });
      if (!appointment && addToCalendar) {
        const description = notes || undefined;
        const ics = buildIcsEvent({
          title,
          start: startsAtIso,
          durationMinutes: 60,
          location: location || undefined,
          description,
        });
        const safeTitle = title.replace(/[^\w\s-]/g, "").slice(0, 50) || "appointment";
        downloadIcs(ics, `${safeTitle}.ics`);
      }
      if (!appointment) {
        const roundedNow = addMinutes(new Date(), 30);
        setTitle("");
        setMonth(String(roundedNow.getMonth()));
        setDay(String(roundedNow.getDate()));
        setYear(String(roundedNow.getFullYear()));
        setHour(String(roundedNow.getHours() % 12 || 12));
        setMinute(format(roundedNow, "mm"));
        setAmPm(roundedNow.getHours() >= 12 ? "PM" : "AM");
        setLocation("");
        setNotes("");
      }
    } finally {
      setIsLoading(false);
    }
  }

  const isOnboardingMini = mode === "onboarding-mini";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-5">
        <Input
          label="Title"
          description="What is this appointment for?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Doctor appointment, Lunch with Sarah"
          className="min-h-[52px] text-[17px] focus:border-sky-500 focus:ring-sky-500/30"
          required
        />
        {isOnboardingMini ? (
          <Input
            label="Date & time"
            type="datetime-local"
            value={
              month !== "" && day !== "" && year !== ""
                ? `${year}-${String(Number(month) + 1).padStart(2, "0")}-${String(Number(day)).padStart(2, "0")}T${String(((Number(hour) % 12) + (ampm === "PM" ? 12 : 0)).toString()).padStart(2, "0")}:${minute}`
                : ""
            }
            onChange={(e) => {
              const value = e.target.value;
              if (!value) return;
              const d = new Date(value);
              setMonth(String(d.getMonth()));
              setDay(String(d.getDate()));
              setYear(String(d.getFullYear()));
              const rawHour = d.getHours();
              setHour(String(rawHour % 12 || 12));
              setMinute(format(d, "mm"));
              setAmPm(rawHour >= 12 ? "PM" : "AM");
            }}
            className="min-h-[52px] text-[17px] focus:border-sky-500 focus:ring-sky-500/30"
            required
          />
        ) : (
        <>
        <div>
          <p className="mb-1 block text-base font-medium text-slate-800">Date</p>
          <p className="mb-2 text-base text-slate-600">Choose month, day, and year</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              required
            >
              <option value="">Month</option>
              {MONTHS.map((m, idx) => (
                <option key={m} value={String(idx)}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              required
            >
              <option value="">Day</option>
              {dayOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              required
            >
              <option value="">Year</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <p className="mb-1 block text-base font-medium text-slate-800">Time</p>
          <p className="mb-2 text-base text-slate-600">Choose hour, minute, and AM/PM</p>
          <div className="grid grid-cols-3 gap-3">
            <select
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              className="min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              required
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
            <select
              value={minute}
              onChange={(e) => setMinute(e.target.value)}
              className="min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              required
            >
              {MINUTES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={ampm}
              onChange={(e) => setAmPm(e.target.value as (typeof AM_PM)[number])}
              className="min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              required
            >
              {AM_PM.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>
        </>
        )}
        {!isOnboardingMini && (
        <Input
          label="Location"
          description="Where will you be? (optional)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g., 123 Main St, City Clinic"
          className="min-h-[52px] text-[17px] focus:border-sky-500 focus:ring-sky-500/30"
        />
        )}
      </div>
      {!isOnboardingMini && (
      <Textarea
        label="Notes"
        description="Anything else to remember? (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="e.g., Bring insurance card, Ask about refill"
        rows={4}
        className="min-h-[100px] text-[17px] focus:border-sky-500 focus:ring-sky-500/30"
      />
      )}
      {!appointment && !isOnboardingMini && (
        <div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="add-to-calendar"
              checked={addToCalendar}
              onChange={(e) => setAddToCalendar(e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-amber-600 focus:ring-sky-500"
            />
            <label htmlFor="add-to-calendar" className="text-base font-medium text-slate-800">
              Save this to my calendar app (Outlook, Apple Calendar, etc.)
            </label>
          </div>
        </div>
      )}
      <div className={`flex gap-3 ${fullWidthSubmit ? "flex-col" : ""}`}>
        <Button
          type="submit"
          isLoading={isLoading}
          size="lg"
          className={fullWidthSubmit ? "min-h-[56px] w-full text-lg" : ""}
        >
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
