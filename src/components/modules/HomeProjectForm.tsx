"use client";

import { useState } from "react";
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
  { value: "bill", label: "Bill" },
  { value: "maintenance", label: "Maintenance" },
  { value: "document", label: "Document" },
  { value: "other", label: "Other" },
];

export function HomeProjectForm({ onSubmit }: HomeProjectFormProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<HomeProjectCategory>("other");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit({ name, category, dueDate: dueDate || undefined, notes: notes || undefined });
      setName("");
      setCategory("other");
      setDueDate("");
      setNotes("");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g., Electric bill, HVAC service"
        required
      />
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as HomeProjectCategory)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <Input
        label="Due date"
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />
      <Textarea
        label="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Optional notes"
        rows={2}
      />
      <Button type="submit" isLoading={isLoading}>
        Add
      </Button>
    </form>
  );
}
