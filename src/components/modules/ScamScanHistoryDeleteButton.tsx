"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteScamCheck } from "@/app/(app)/scam-shield/actions";

interface ScamScanHistoryDeleteButtonProps {
  scanId: string;
  className?: string;
}

export function ScamScanHistoryDeleteButton({ scanId, className = "" }: ScamScanHistoryDeleteButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    if (isDeleting) return;
    const confirmed = confirm("Remove this scan from history? Yes / Cancel");
    if (!confirmed) return;
    setIsDeleting(true);
    try {
      await deleteScamCheck(scanId);
      router.refresh();
    } catch {
      setIsDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 ${className}`}
      aria-label="Delete this scan"
    >
      <Trash2 className="h-4 w-4" aria-hidden />
      {isDeleting ? "Removing..." : "🗑 Remove"}
    </button>
  );
}
