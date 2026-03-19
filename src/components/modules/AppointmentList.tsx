"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { formatStartsAtShort } from "@/lib/format";
import type { Appointment } from "@/types/day";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { AppointmentForm } from "./AppointmentForm";

interface AppointmentListProps {
  appointments: Appointment[];
  onUpdate: (id: string, data: { title: string; starts_at: string; location?: string; notes?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  editFormMode?: "full" | "onboarding-mini";
}

export function AppointmentList({
  appointments,
  onUpdate,
  onDelete,
  editFormMode = "full",
}: AppointmentListProps) {
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Appointment | null>(null);

  if (appointments.length === 0) return null;

  return (
    <>
      <ul className="space-y-3">
        {appointments.map((a) => (
          <li
            key={a.id}
            className="min-h-[80px] rounded-lg border border-slate-200 border-l-4 border-l-sky-500 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold text-slate-900">{a.title}</p>
                <p className="mt-1 text-base text-slate-700">
                  {formatStartsAtShort(a.starts_at)}
                </p>
                {a.location && (
                  <p className="mt-1 flex items-center gap-1.5 text-base text-slate-700">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {a.location}
                  </p>
                )}
                {a.notes && (
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{a.notes}</p>
                )}
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(a)}
                  className="min-h-[44px]"
                >
                  ✏️ Edit
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDelete(a)}
                  className="min-h-[44px] text-red-700 hover:bg-red-50 hover:text-red-800"
                >
                  🗑 Remove
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Modal
        isOpen={!!editing}
        onClose={() => setEditing(null)}
        title="Edit appointment"
      >
        {editing && (
          <AppointmentForm
            appointment={editing}
            onSubmit={async (data) => {
              await onUpdate(editing.id, data);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
            submitLabel="Save changes"
            mode={editFormMode}
          />
        )}
      </Modal>

      <Modal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Remove appointment"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-base text-slate-700">Remove this appointment? Yes / Cancel</p>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="danger"
                onClick={async () => {
                  await onDelete(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                Yes
              </Button>
              <Button type="button" variant="outline" onClick={() => setConfirmDelete(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
