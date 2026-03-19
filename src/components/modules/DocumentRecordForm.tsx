"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { DOCUMENT_CATEGORIES } from "@/lib/document-categories";
import type { DocumentCategory, DocumentRecord } from "@/types/document-record";
import type { DocumentRecordActionInput } from "@/app/(app)/documents/actions";

interface DocumentRecordFormProps {
  onSubmit: (data: DocumentRecordActionInput) => Promise<void>;
  record?: DocumentRecord | null;
  defaultCategory?: DocumentCategory;
  submitLabel?: string;
  onCancel?: () => void;
}

export function DocumentRecordForm({
  onSubmit,
  record,
  defaultCategory = "other",
  submitLabel = "Save document →",
  onCancel,
}: DocumentRecordFormProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<DocumentCategory>(defaultCategory);
  const [storageLocation, setStorageLocation] = useState("");
  const [whoHasCopy, setWhoHasCopy] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (record) {
      setName(record.name);
      setCategory(record.category);
      setStorageLocation(record.storage_location);
      setWhoHasCopy(record.who_has_copy ?? "");
      setNotes(record.notes ?? "");
      return;
    }
    setName("");
    setCategory(defaultCategory);
    setStorageLocation("");
    setWhoHasCopy("");
    setNotes("");
  }, [record, defaultCategory]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit({
        name,
        category,
        storage_location: storageLocation,
        who_has_copy: whoHasCopy || undefined,
        notes: notes || undefined,
      });
      if (!record) {
        setName("");
        setStorageLocation("");
        setWhoHasCopy("");
        setNotes("");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Document name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g., Last Will & Testament"
        required
      />
      <div>
        <label className="mb-1 block text-[16px] font-medium text-[var(--color-text-primary)]">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as DocumentCategory)}
          className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] bg-white px-4 py-3 text-[17px] text-[var(--color-text-primary)] focus:border-[var(--color-brand-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(193,125,42,0.15)]"
        >
          {DOCUMENT_CATEGORIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.icon} {item.title}
            </option>
          ))}
        </select>
      </div>
      <Input
        label="Where it's stored"
        value={storageLocation}
        onChange={(e) => setStorageLocation(e.target.value)}
        placeholder="e.g., Filing cabinet in office, top drawer"
        required
      />
      <Input
        label="Who has a copy"
        value={whoHasCopy}
        onChange={(e) => setWhoHasCopy(e.target.value)}
        placeholder="e.g., Attorney James Walsh, daughter Susan"
      />
      <Textarea
        label="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="e.g., Attorney phone: 555-1234, Last updated 2023"
        rows={4}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" isLoading={isLoading} className="w-full min-h-[56px] text-[18px] font-bold">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" size="lg" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
