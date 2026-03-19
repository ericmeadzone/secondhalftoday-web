"use client";

import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buildIcsEvent, downloadIcs } from "@/lib/ics";

interface UpNextAddToCalendarButtonProps {
  title: string;
  startsAt: string;
}

export function UpNextAddToCalendarButton({
  title,
  startsAt,
}: UpNextAddToCalendarButtonProps) {
  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const ics = buildIcsEvent({
      title,
      start: startsAt,
      durationMinutes: 60,
    });
    const safeTitle = title.replace(/[^\w\s-]/g, "").slice(0, 50) || "appointment";
    downloadIcs(ics, `${safeTitle}.ics`);
  }

  return (
    <Button type="button" variant="outline" size="sm" className="gap-2" onClick={handleClick}>
      <CalendarPlus className="h-4 w-4" />
      + Add to calendar
    </Button>
  );
}
