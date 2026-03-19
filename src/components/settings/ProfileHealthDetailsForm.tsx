"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateProfileHealthDetails } from "@/app/(app)/settings/actions";
import { Modal } from "@/components/ui/Modal";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface ProfileHealthDetailsFormProps {
  dateOfBirth?: string | null;
  bloodType?: string | null;
  knownAllergies?: string | null;
  weeklySummaryEnabled?: boolean | null;
}

export function ProfileHealthDetailsForm({
  dateOfBirth,
  bloodType,
  knownAllergies,
  weeklySummaryEnabled,
}: ProfileHealthDetailsFormProps) {
  const [dob, setDob] = useState(dateOfBirth ?? "");
  const [blood, setBlood] = useState(bloodType ?? "");
  const [allergies, setAllergies] = useState(knownAllergies ?? "");
  const [weekly, setWeekly] = useState(!!weeklySummaryEnabled);
  const [originalWeekly] = useState(!!weeklySummaryEnabled);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewText, setPreviewText] = useState<string>("");
  const [previewSubject, setPreviewSubject] = useState<string>("");
  const [showEnableConfirm, setShowEnableConfirm] = useState(false);

  async function loadPreview() {
    setPreviewLoading(true);
    try {
      const res = await fetch("/api/weekly-summary-preview");
      const data = await res.json();
      if (!data?.error) {
        setPreviewSubject(data.subject ?? "");
        setPreviewText(data.body ?? "");
      }
    } finally {
      setPreviewLoading(false);
    }
  }

  async function persistSettings(forceWeekly?: boolean) {
    await updateProfileHealthDetails({
      date_of_birth: dob || undefined,
      blood_type: blood || undefined,
      known_allergies: allergies || undefined,
      weekly_summary_enabled: forceWeekly ?? weekly,
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!originalWeekly && weekly) {
      await loadPreview();
      setShowEnableConfirm(true);
      return;
    }
    setSaving(true);
    setSaved(false);
    try {
      await persistSettings();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <Input label="Date of birth" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
      <div>
        <label className="mb-1 block text-[16px] font-medium">Blood type</label>
        <select value={blood} onChange={(e) => setBlood(e.target.value)} className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 py-3 text-[17px]">
          <option value="">Select blood type</option>
          {BLOOD_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <Input label="Known allergies" value={allergies} onChange={(e) => setAllergies(e.target.value)} />
      <label className="flex items-center gap-2 text-[16px]">
        <input type="checkbox" checked={weekly} onChange={(e) => setWeekly(e.target.checked)} className="h-5 w-5" />
        Send weekly summary to family
      </label>
      <p className="text-[14px] text-[var(--color-text-muted)]">
        Weekly summary emails are sent Sundays to contacts marked &quot;Receives my updates.&quot;
      </p>
      <Button type="button" variant="outline" onClick={loadPreview} isLoading={previewLoading}>
        Preview weekly summary
      </Button>
      {previewSubject && (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border-light)] bg-white p-3">
          <p className="text-sm font-semibold">{previewSubject}</p>
          <pre className="mt-2 whitespace-pre-wrap text-sm text-[var(--color-text-secondary)]">{previewText}</pre>
        </div>
      )}
      <Button type="submit" isLoading={saving}>Save profile details →</Button>
      {saved && <p className="text-sm text-[var(--color-success-text)]">Saved ✓</p>}

      <Modal isOpen={showEnableConfirm} onClose={() => setShowEnableConfirm(false)} title="Enable weekly summary emails?">
        <div className="space-y-3">
          <p className="text-[15px] text-[var(--color-text-secondary)]">
            You are about to enable automatic Sunday summaries to your selected contacts.
          </p>
          {previewSubject && (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border-light)] bg-white p-3">
              <p className="text-sm font-semibold">{previewSubject}</p>
              <pre className="mt-2 whitespace-pre-wrap text-sm text-[var(--color-text-secondary)]">{previewText}</pre>
            </div>
          )}
          <div className="flex gap-3">
            <Button
              type="button"
              onClick={async () => {
                setSaving(true);
                try {
                  await persistSettings(true);
                  setSaved(true);
                  setShowEnableConfirm(false);
                } finally {
                  setSaving(false);
                }
              }}
            >
              Enable weekly summaries
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowEnableConfirm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </form>
  );
}
