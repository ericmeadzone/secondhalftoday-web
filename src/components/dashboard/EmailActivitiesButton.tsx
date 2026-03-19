"use client";

import { Mail } from "lucide-react";
import { formatRelative, formatStartsAtShort } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import type { ActivityItem } from "./DashboardRecentActivity";
import type { FamilyMember } from "@/types/family-member";

interface EmailActivitiesButtonProps {
  activities: ActivityItem[];
  familyMembers: FamilyMember[];
}

function formatActivityLine(item: ActivityItem): string {
  const dateStr =
    item.type === "appointment"
      ? formatStartsAtShort(item.date)
      : formatRelative(item.date);
  const label = item.type === "appointment" ? "My Day" : item.type === "home" ? "My Home" : "Scam Shield";
  if (item.type === "scam") {
    return `• Scam Shield check (${label}, ${dateStr})`;
  }
  return `• ${item.title} (${label}, ${dateStr})`;
}

export function EmailActivitiesButton({ activities, familyMembers }: EmailActivitiesButtonProps) {
  if (familyMembers.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        Add family members in{" "}
        <a href="/settings" className="font-medium text-amber-700 underline hover:text-amber-800">
          Settings
        </a>{" "}
        to email your activities to them.
      </p>
    );
  }

  const to = familyMembers.map((m) => m.email).join(",");
  const lines = activities.length
    ? activities.map(formatActivityLine).join("\n")
    : "No recent activities right now.";
  const body = `Here's what I have going on:\n\n${lines}\n\n— Sent from Second Half Today`;
  const subject = "My activities";
  const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="gap-1.5"
      onClick={() => window.location.href = mailto}
    >
      <Mail className="h-4 w-4" />
      ✉️ Email to family
    </Button>
  );
}
