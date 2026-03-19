"use client";

import { useState } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  addDays,
  getDay,
  isSameDay,
  isSameMonth,
  parseISO,
} from "date-fns";
import { Modal } from "@/components/ui/Modal";
import type { Appointment } from "@/types/day";

interface DayPageHeaderProps {
  dateLabel: string;
  appointments: Appointment[];
}

function CalendarMonthView({ appointments, viewDate }: { appointments: Appointment[]; viewDate: Date }) {
  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const calendarStart = addDays(monthStart, -getDay(monthStart));
  const days = Array.from({ length: 42 }, (_, i) => addDays(calendarStart, i));

  const appointmentsByDay = appointments.reduce<Record<string, Appointment[]>>((acc, apt) => {
    const dayKey = format(parseISO(apt.starts_at), "yyyy-MM-dd");
    if (!acc[dayKey]) acc[dayKey] = [];
    acc[dayKey].push(apt);
    return acc;
  }, {});

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date();

  return (
    <div className="min-w-[280px]">
      <p className="mb-3 text-center text-lg font-semibold text-slate-900">
        {format(viewDate, "MMMM yyyy")}
      </p>
      <div className="grid grid-cols-7 gap-px text-center text-xs font-medium text-slate-500">
        {weekdays.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dayKey = format(day, "yyyy-MM-dd");
          const dayAppointments = appointmentsByDay[dayKey] ?? [];
          const isCurrentMonth = isSameMonth(day, viewDate);
          const isToday = isSameDay(day, today);

          return (
            <div
              key={dayKey}
              className={`min-h-[52px] rounded-md border p-1 ${
                isCurrentMonth ? "bg-white" : "bg-slate-50"
              } ${isToday ? "border-amber-500 ring-1 ring-amber-500" : "border-slate-200"}`}
            >
              <span
                className={`text-sm ${isCurrentMonth ? "text-slate-900" : "text-slate-400"} ${isToday ? "font-bold" : ""}`}
              >
                {format(day, "d")}
              </span>
              <div className="mt-0.5 space-y-0.5">
                {dayAppointments.slice(0, 3).map((apt) => (
                  <div
                    key={apt.id}
                    className="truncate rounded bg-amber-50 px-1 py-0.5 text-xs text-amber-900"
                    title={`${apt.title} – ${format(parseISO(apt.starts_at), "h:mm a")}`}
                  >
                    {format(parseISO(apt.starts_at), "h:mm a")} {apt.title}
                  </div>
                ))}
                {dayAppointments.length > 3 && (
                  <div className="text-xs text-slate-500">+{dayAppointments.length - 3} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DayPageHeader({ dateLabel, appointments }: DayPageHeaderProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const viewDate = new Date();

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Day</h1>
        <p className="mt-0.5 flex items-center gap-1.5 text-[15px] text-slate-600">
          <span>{dateLabel}</span>
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="rounded p-0.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="View monthly calendar"
          >
            <CalendarIcon className="h-4 w-4" />
          </button>
        </p>
      </div>

      <Modal
        isOpen={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        title="Appointments"
        contentClassName="max-w-xl"
      >
        <CalendarMonthView appointments={appointments} viewDate={viewDate} />
      </Modal>
    </>
  );
}
