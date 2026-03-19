"use client";

import { Shield } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { ScamCheckRecord } from "@/types/scam-check";
import { ScamScanHistoryDeleteButton } from "./ScamScanHistoryDeleteButton";

interface ScamScanHistoryProps {
  scans: ScamCheckRecord[];
  emptyAction?: React.ReactNode;
  onViewDetails?: (scan: ScamCheckRecord) => void;
}

export function ScamScanHistory({ scans, emptyAction, onViewDetails }: ScamScanHistoryProps) {
  return (
    <div className="mt-12">
      <h2 className="text-xl font-semibold text-slate-900">Scan history</h2>
      <p className="mt-2 text-base text-slate-600">
        Your last 10 scam checks. Your data stays private and is only used to
        show this history.
      </p>

      {scans.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 py-14 px-8">
          <Shield className="mb-5 h-16 w-16 text-slate-400" aria-hidden="true" />
          <p className="text-center text-xl font-semibold text-slate-900">
            No scans yet. Paste an email above to check it for scams.
          </p>
          {emptyAction && <div className="mt-6">{emptyAction}</div>}
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {scans.map((scan) => (
            <li
              key={scan.id}
              className={`min-h-[64px] rounded-xl border-2 bg-white p-5 shadow-sm transition ${
                scan.flagged
                  ? "border-l-4 border-l-red-600 border-red-200 hover:border-red-300"
                  : "border-l-4 border-l-green-600 border-green-200 hover:border-green-300"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  {scan.subject && (
                    <p className="text-[15px] font-semibold text-slate-900 line-clamp-1">
                      {scan.flagged ? "⚠️ " : "✅ "}
                      {scan.subject}
                    </p>
                  )}
                  {scan.sender && (
                    <p className="mt-1 text-[15px] text-slate-600 line-clamp-1">
                      From: {scan.sender}
                    </p>
                  )}
                  {!scan.subject && !scan.sender && (
                    <p className="line-clamp-2 text-[15px] text-slate-700">
                      {scan.text_preview}
                    </p>
                  )}
                  {(scan.subject || scan.sender) && (
                    <p className="mt-2 line-clamp-2 text-[15px] text-slate-500">
                      {scan.text_preview}
                    </p>
                  )}
                  <p className="mt-3 text-[15px] text-slate-500">
                    {formatDate(scan.created_at)}
                    {(scan.matches?.length ?? 0) > 0 &&
                      ` • ${scan.matches?.length ?? 0} concern${(scan.matches?.length ?? 0) > 1 ? "s" : ""} found`}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-3">
                  <p className={`text-[15px] font-bold ${scan.flagged ? "text-red-700" : "text-green-700"}`}>
                    {scan.flagged ? "High risk" : "Safe"}
                  </p>
                  {onViewDetails && (
                    <button
                      type="button"
                      onClick={() => onViewDetails(scan)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-[15px] font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      View details →
                    </button>
                  )}
                  <ScamScanHistoryDeleteButton scanId={scan.id} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
