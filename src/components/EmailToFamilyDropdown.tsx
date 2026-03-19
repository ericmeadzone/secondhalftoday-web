"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { FamilyMember } from "@/types/family-member";
import { getPreferredShareContacts } from "@/lib/contacts";

interface EmailToFamilyDropdownProps {
  familyMembers: FamilyMember[];
  subject: string;
  body: string;
  label?: string;
  contextLabel?: string;
  confirmationPrefix?: string;
}

export function EmailToFamilyDropdown({
  familyMembers,
  subject,
  body,
  label = "Email to family member",
  contextLabel = "Share my day with:",
  confirmationPrefix = "Summary sent to",
}: EmailToFamilyDropdownProps) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [sentToName, setSentToName] = useState<string | null>(null);
  const preferredContacts = getPreferredShareContacts(familyMembers);
  const selected = preferredContacts.find((m) => m.id === selectedId);

  function handleEmail() {
    if (!selected) return;
    const mailto = `mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSentToName(selected.name || selected.email);
    window.location.href = mailto;
  }

  if (familyMembers.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        Add a contact in{" "}
        <a href="/people" className="font-medium text-amber-700 underline hover:text-amber-800">
          My People
        </a>{" "}
        to enable sharing.
      </p>
    );
  }

  return (
    <div>
      <p className="mb-1 text-sm text-slate-700">{contextLabel}</p>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="email-family-select" className="sr-only">
          {label}
        </label>
        <select
          id="email-family-select"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="min-h-[44px] rounded-lg border-2 border-slate-300 bg-white px-2.5 py-1.5 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
        >
          <option value="">Select family member...</option>
          {preferredContacts.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name || m.email}
            </option>
          ))}
        </select>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          disabled={!selectedId}
          onClick={handleEmail}
        >
          <Mail className="h-4 w-4" />
          Email
        </Button>
      </div>
      {sentToName && (
        <p className="mt-1 text-sm text-green-700">{confirmationPrefix} {sentToName} ✓</p>
      )}
    </div>
  );
}
