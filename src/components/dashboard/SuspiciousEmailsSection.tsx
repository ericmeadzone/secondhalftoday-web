"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

interface SuspiciousEmailItem {
  id: string;
  subject: string;
  riskScore: number | null;
  concernsCount: number;
  relativeTime: string;
  href: string;
}

interface SuspiciousEmailsSectionProps {
  scans: SuspiciousEmailItem[];
  medicationAlerts?: Array<{
    id: string;
    message: string;
    href: string;
  }>;
  className?: string;
}

function riskLabel(score: number | null): string {
  if (score == null) return "Unknown";
  if (score >= 70) return "Critical";
  if (score >= 40) return "High";
  if (score >= 20) return "Medium";
  return "Low";
}

export function SuspiciousEmailsSection({
  scans,
  medicationAlerts = [],
  className = "",
}: SuspiciousEmailsSectionProps) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setDismissed(sessionStorage.getItem("dashboard-dismissed-suspicious-emails") === "1");
  }, []);

  function dismissAll() {
    sessionStorage.setItem("dashboard-dismissed-suspicious-emails", "1");
    setDismissed(true);
  }

  if (dismissed || (scans.length === 0 && medicationAlerts.length === 0)) return null;

  return (
    <Card className={`border-rose-300 bg-rose-50 ${className}`}>
      <CardHeader className="py-3">
        <h2 className="text-lg font-semibold text-rose-900">
          Alerts to review
        </h2>
      </CardHeader>
      <CardContent className="space-y-2 py-4">
        {scans.map((scan) => (
          <Link
            key={scan.id}
            href={scan.href}
            className="block rounded-lg border border-rose-200 bg-white px-4 py-3 transition hover:bg-rose-50"
          >
            <p className="text-[17px] font-semibold text-slate-900">{scan.subject}</p>
            <p className="mt-1 text-sm text-slate-700">
              Risk: {riskLabel(scan.riskScore)} | {scan.concernsCount} concern
              {scan.concernsCount === 1 ? "" : "s"} found | {scan.relativeTime}
            </p>
            <p className="mt-1 text-sm font-medium text-rose-700">See details -&gt;</p>
          </Link>
        ))}
        {medicationAlerts.map((alert) => (
          <Link
            key={alert.id}
            href={alert.href}
            className="block rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 transition hover:bg-amber-100"
          >
            <p className="text-[16px] text-[var(--color-text-primary)]">{alert.message}</p>
          </Link>
        ))}
        <div className="pt-2">
          <button
            type="button"
            onClick={dismissAll}
            className="text-sm text-rose-800 underline underline-offset-2 hover:text-rose-900"
          >
            Dismiss all - I&apos;ve reviewed these
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
