"use client";

import { useState } from "react";
import { formatDate } from "@/lib/format";
import type { HomeProject } from "@/types/home";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface HomeProjectListProps {
  projects: HomeProject[];
  onToggleComplete?: (id: string, completed: boolean) => void;
  onDelete?: (id: string) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  bill: "Bills",
  maintenance: "Maintenance",
  document: "Documents",
  other: "Other",
};

const CATEGORY_PILL_CLASSES: Record<string, string> = {
  maintenance: "bg-emerald-100 text-emerald-800",
  bill: "bg-sky-100 text-sky-800",
  document: "bg-violet-100 text-violet-800",
  other: "bg-slate-100 text-slate-700",
};

export function HomeProjectList({
  projects,
  onToggleComplete,
  onDelete,
}: HomeProjectListProps) {
  const [confirmDelete, setConfirmDelete] = useState<HomeProject | null>(null);

  if (projects.length === 0) return null;
  const sortedProjects = [...projects].sort((a, b) => Number(a.completed) - Number(b.completed));

  return (
    <>
      <ul className="space-y-3">
        {sortedProjects.map((p) => (
          <li
            key={p.id}
            className={`min-h-[72px] rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${p.completed ? "opacity-60" : ""}`}
          >
            <div className="flex items-start gap-3">
              {onToggleComplete && (
                <input
                  type="checkbox"
                  checked={p.completed}
                  onChange={(e) => onToggleComplete(p.id, e.target.checked)}
                  className="mt-1 h-6 w-6 rounded border-slate-300 text-amber-600 focus:ring-sky-500"
                />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={`text-lg font-bold text-slate-900 ${p.completed ? "line-through text-slate-500" : ""}`}
                >
                  {p.name}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-sm font-medium ${CATEGORY_PILL_CLASSES[p.category] ?? CATEGORY_PILL_CLASSES.other}`}
                  >
                    {CATEGORY_LABELS[p.category]}
                  </span>
                  {p.due_date && (
                    <p className="text-[15px] text-slate-700">
                      Due {formatDate(p.due_date)}
                    </p>
                  )}
                </div>
              </div>
              {onDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(p)}
                  className="min-h-[44px] shrink-0 rounded-lg px-3 py-2 text-base text-red-700 transition hover:bg-red-50 hover:text-red-800"
                >
                  🗑 Remove
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Modal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Remove project"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-base text-slate-700">Remove this project? Yes / Cancel</p>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  onDelete?.(confirmDelete.id);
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
