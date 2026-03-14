import { formatDate } from "@/lib/format";
import type { Appointment } from "@/types/day";

interface AppointmentListProps {
  appointments: Appointment[];
  onDelete?: (id: string) => void;
}

export function AppointmentList({ appointments, onDelete }: AppointmentListProps) {
  if (appointments.length === 0) return null;

  return (
    <ul className="space-y-2">
      {appointments.map((a) => (
        <li
          key={a.id}
          className="flex items-start justify-between rounded-lg border border-slate-200 bg-white px-4 py-3"
        >
          <div>
            <span className="font-medium text-slate-900">{a.title}</span>
            <div className="mt-0.5 text-sm text-slate-600">
              {formatDate(a.date)}
              {a.time && ` at ${a.time}`}
              {a.location && ` • ${a.location}`}
            </div>
            {a.notes && (
              <p className="mt-1 text-sm text-slate-500">{a.notes}</p>
            )}
          </div>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(a.id)}
              className="text-sm text-slate-400 hover:text-red-600"
            >
              Remove
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
