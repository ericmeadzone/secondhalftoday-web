"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/Card";

interface DashboardTipCardProps {
  className?: string;
}

const MONTHLY_TIPS: Record<number, string[]> = {
  0: [
    "Tax season tip: IRS and banks do not ask for payment by gift card or wire transfer.",
    "Start the year by checking your online account passwords and using strong, unique passphrases.",
  ],
  1: [
    "Love month reminder: be cautious with new online contacts asking for money quickly.",
    "Before clicking donation links, type the charity website yourself to avoid look-alike pages.",
  ],
  2: [
    "Spring-clean your inbox by deleting old suspicious emails and marking spam.",
    "Use a trusted contact list for doctors, banks, and utilities so you can verify requests fast.",
  ],
  3: [
    "Watch for fake package delivery messages during seasonal shopping periods.",
    "If a message creates urgency, pause first and verify through an official phone number.",
  ],
  4: [
    "Home repair season tip: get two estimates before paying deposits.",
    "Avoid sharing one-time passcodes with anyone, even if they sound official.",
  ],
  5: [
    "Travel season reminder: avoid public Wi-Fi for banking unless you use a trusted VPN.",
    "Double-check reservation emails by logging into your account directly, not from email links.",
  ],
  6: [
    "Mid-year security check: update recovery phone numbers and backup emails on key accounts.",
    "Never install remote access software because of an unsolicited support call.",
  ],
  7: [
    "Storm season warning: scammers may pose as insurance or relief workers.",
    "For urgent payment requests, call a known number before taking action.",
  ],
  8: [
    "Back-to-school scams increase in fall; verify shipping and tuition emails independently.",
    "Use two-factor authentication on email accounts to protect all connected services.",
  ],
  9: [
    "Medicare and benefits scams rise during enrollment periods; verify at official websites.",
    "Do not share Social Security or banking information by email text requests.",
  ],
  10: [
    "Holiday shopping tip: use credit cards for better fraud protection when possible.",
    "Beware of delivery issues asking for a small payment to release a package.",
  ],
  11: [
    "Year-end tip: review account statements for unfamiliar charges.",
    "If someone asks for secrecy around money transfers, treat it as a major warning sign.",
  ],
};

export function DashboardTipCard({ className = "" }: DashboardTipCardProps) {
  const [dismissed, setDismissed] = useState(false);
  const month = new Date().getMonth();

  useEffect(() => {
    const key = `dashboard-tip-dismissed-${month}`;
    setDismissed(sessionStorage.getItem(key) === "1");
  }, [month]);

  const tip = useMemo(() => {
    const options = MONTHLY_TIPS[month] ?? MONTHLY_TIPS[0];
    return options[month % options.length];
  }, [month]);

  function dismiss() {
    const key = `dashboard-tip-dismissed-${month}`;
    sessionStorage.setItem(key, "1");
    setDismissed(true);
  }

  if (dismissed) return null;

  return (
    <Card className={`border-amber-200 bg-amber-50 ${className}`}>
      <CardContent className="py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-amber-800">SEASONAL TIP</p>
            <p className="mt-1 text-base text-amber-900">{tip}</p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="text-sm text-amber-800 underline underline-offset-2 hover:text-amber-900"
          >
            Dismiss
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
