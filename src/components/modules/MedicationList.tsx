"use client";

import { useMemo, useState } from "react";
import { differenceInCalendarDays, format } from "date-fns";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { MedicationForm } from "./MedicationForm";
import type { Medication } from "@/types/medication";
import type { MedicationActionInput } from "@/app/(app)/medications/actions";

interface MedicationListProps {
  medications: Medication[];
  onUpdate: (id: string, data: MedicationActionInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function refillStatus(refillDueDate: string | null): "overdue" | "soon" | "normal" | null {
  if (!refillDueDate) return null;
  const daysUntil = differenceInCalendarDays(new Date(`${refillDueDate}T00:00:00`), new Date());
  if (daysUntil < 0) return "overdue";
  if (daysUntil <= 14) return "soon";
  return "normal";
}

export function MedicationList({ medications, onUpdate, onDelete }: MedicationListProps) {
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Medication | null>(null);

  const sorted = useMemo(
    () =>
      [...medications].sort((a, b) => {
        if (a.refill_due_date && b.refill_due_date) {
          return (
            new Date(a.refill_due_date).getTime() - new Date(b.refill_due_date).getTime()
          );
        }
        if (a.refill_due_date) return -1;
        if (b.refill_due_date) return 1;
        return a.name.localeCompare(b.name);
      }),
    [medications]
  );

  if (sorted.length === 0) return null;

  return (
    <>
      <ul className="space-y-3">
        {sorted.map((med) => {
          const status = refillStatus(med.refill_due_date);
          return (
            <li key={med.id} className="rounded-[var(--radius-lg)] border border-[var(--color-border-light)] bg-white p-4 shadow-[var(--shadow-card)]">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[18px] font-semibold text-[var(--color-text-primary)]">{med.name}</p>
                  {(med.dosage || med.frequency) && (
                    <p className="mt-1 text-[16px] text-[var(--color-text-secondary)]">
                      {med.dosage || "No dosage"} {med.dosage && med.frequency ? "·" : ""}{" "}
                      {med.frequency || "No frequency set"}
                    </p>
                  )}
                  {med.prescribing_doctor && (
                    <p className="mt-1 text-[16px] text-[var(--color-text-secondary)]">
                      {med.prescribing_doctor}
                    </p>
                  )}
                  {med.pharmacy && (
                    <p className="mt-1 text-[16px] text-[var(--color-text-secondary)]">
                      {med.pharmacy}
                    </p>
                  )}
                  {med.refill_due_date && (
                    <p
                      className={`mt-1 text-[16px] ${
                        status === "overdue"
                          ? "text-[var(--color-danger)] font-semibold"
                          : status === "soon"
                            ? "text-[var(--color-warning)] font-semibold"
                            : "text-[var(--color-text-secondary)]"
                      }`}
                    >
                      Refill due: {format(new Date(`${med.refill_due_date}T00:00:00`), "MMM d, yyyy")}
                    </p>
                  )}
                  {med.notes && (
                    <p className="mt-2 text-[16px] text-[var(--color-text-secondary)]">{med.notes}</p>
                  )}
                  {status === "soon" && <Badge className="mt-2">Refill due soon</Badge>}
                  {status === "overdue" && <Badge variant="danger" className="mt-2">Refill overdue</Badge>}
                </div>
                <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                  <Button type="button" variant="outline" size="sm" onClick={() => setEditingMedication(med)}>
                    ✏️ Edit
                  </Button>
                  <Button type="button" variant="outline" size="sm" className="text-[var(--color-danger)]" onClick={() => setDeleteTarget(med)}>
                    🗑 Remove
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <Modal isOpen={!!editingMedication} onClose={() => setEditingMedication(null)} title="Edit medication">
        {editingMedication && (
          <MedicationForm
            medication={editingMedication}
            submitLabel="Save changes →"
            onSubmit={async (data) => {
              await onUpdate(editingMedication.id, data);
              setEditingMedication(null);
            }}
            onCancel={() => setEditingMedication(null)}
          />
        )}
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove medication">
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-[15px] text-[var(--color-text-secondary)]">
              Remove {deleteTarget.name} from your list? Yes / Cancel
            </p>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="danger"
                onClick={async () => {
                  await onDelete(deleteTarget.id);
                  setDeleteTarget(null);
                }}
              >
                Yes
              </Button>
              <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
