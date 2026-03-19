"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { HomeProjectCategory } from "@/types/home";

interface HomeProjectFormProps {
  onSubmit: (data: {
    name: string;
    category: HomeProjectCategory;
    dueDate?: string;
    notes?: string;
  }) => Promise<void>;
}

const CATEGORIES: { value: HomeProjectCategory; label: string }[] = [
  { value: "bill", label: "Bills" },
  { value: "maintenance", label: "Maintenance" },
  { value: "maintenance", label: "Repairs" },
  { value: "document", label: "Documents" },
  { value: "other", label: "Safety" },
  { value: "other", label: "Other" },
];

export function HomeProjectForm({ onSubmit }: HomeProjectFormProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<HomeProjectCategory>("other");
  const [dueMonth, setDueMonth] = useState("");
  const [dueDay, setDueDay] = useState("");
  const [dueYear, setDueYear] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(
    () => Array.from({ length: 8 }, (_, i) => String(currentYear - 1 + i)),
    [currentYear]
  );
  const monthOptions = useMemo(
    () => [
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
    ],
    []
  );
  const selectedMonth = dueMonth === "" ? -1 : Number(dueMonth);
  const selectedYear = dueYear ? Number(dueYear) : currentYear;
  const daysInMonth = selectedMonth >= 0 ? new Date(selectedYear, selectedMonth + 1, 0).getDate() : 31;
  const dayOptions = useMemo(() => Array.from({ length: daysInMonth }, (_, i) => String(i + 1)), [daysInMonth]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      const dueDate =
        dueMonth !== "" && dueDay !== "" && dueYear !== ""
          ? `${dueYear}-${String(Number(dueMonth) + 1).padStart(2, "0")}-${String(Number(dueDay)).padStart(2, "0")}`
          : undefined;
      await onSubmit({ name, category, dueDate: dueDate || undefined, notes: notes || undefined });
      setName("");
      setCategory("other");
      setDueMonth("");
      setDueDay("");
      setDueYear("");
      setNotes("");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-5">
        <Input
          label="Name"
          description="What do you want to track?"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Electric bill, HVAC service"
          className="min-h-[52px] text-[17px] focus:border-sky-500 focus:ring-sky-500/30"
          required
        />
        <div>
          <label className="mb-1 block text-base font-medium text-slate-800">
            Category
          </label>
          <p className="mb-1 text-base text-slate-600">
            Group and find later
          </p>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as HomeProjectCategory)}
            className="w-full min-h-[52px] rounded-lg border-2 border-slate-300 px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          >
            {CATEGORIES.map((c) => (
              <option key={`${c.value}-${c.label}`} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-base font-medium text-slate-800">
            Due date
          </label>
          <p className="mb-2 text-base text-slate-600">
            Choose month, day, and year (optional)
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={dueMonth}
              onChange={(e) => setDueMonth(e.target.value)}
              className="w-full min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            >
              <option value="">Month</option>
              {monthOptions.map((m, idx) => (
                <option key={m} value={String(idx)}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={dueDay}
              onChange={(e) => setDueDay(e.target.value)}
              className="w-full min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            >
              <option value="">Day</option>
              {dayOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={dueYear}
              onChange={(e) => setDueYear(e.target.value)}
              className="w-full min-h-[52px] rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-[17px] text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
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
      </div>
      <Textarea
        label="Notes"
        description="Any extra details? (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="e.g., Auto-pay on file, Call to schedule"
        rows={3}
        className="min-h-[90px] text-[17px] focus:border-sky-500 focus:ring-sky-500/30"
      />
      <Button
        type="submit"
        isLoading={isLoading}
        size="lg"
        className="min-h-[56px] w-full text-lg sm:w-full"
      >
        Add to My Home →
      </Button>
    </form>
  );
}
