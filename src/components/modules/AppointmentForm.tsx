"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface AppointmentFormProps {
  onSubmit: (data: {
    title: string;
    date: string;
    time?: string;
    location?: string;
    notes?: string;
  }) => Promise<void>;
}

export function AppointmentForm({ onSubmit }: AppointmentFormProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit({
        title,
        date,
        time: time || undefined,
        location: location || undefined,
        notes: notes || undefined,
      });
      setTitle("");
      setDate("");
      setTime("");
      setLocation("");
      setNotes("");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g., Doctor appointment"
        required
      />
      <Input
        label="Date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />
      <Input
        label="Time"
        type="time"
        value={time}
        onChange={(e) => setTime(e.target.value)}
      />
      <Input
        label="Location"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Address or place"
      />
      <Textarea
        label="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Optional notes"
        rows={2}
      />
      <Button type="submit" isLoading={isLoading}>
        Add appointment
      </Button>
    </form>
  );
}
