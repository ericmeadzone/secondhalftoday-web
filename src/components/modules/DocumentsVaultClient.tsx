"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { DOCUMENT_CATEGORIES, DOCUMENT_CATEGORY_LABELS } from "@/lib/document-categories";
import { DocumentRecordForm } from "./DocumentRecordForm";
import type { DocumentCategory, DocumentRecord } from "@/types/document-record";
import type { FamilyMember } from "@/types/family-member";
import type { DocumentRecordActionInput } from "@/app/(app)/documents/actions";

interface DocumentsVaultClientProps {
  records: DocumentRecord[];
  familyMembers: FamilyMember[];
  userFirstName: string;
  onCreate: (data: DocumentRecordActionInput) => Promise<void>;
  onUpdate: (id: string, data: DocumentRecordActionInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function recordsByCategory(records: DocumentRecord[]) {
  const grouped: Record<DocumentCategory, DocumentRecord[]> = {
    legal_estate: [],
    property: [],
    insurance: [],
    financial: [],
    medical: [],
    vehicle: [],
    access_accounts: [],
    other: [],
  };
  for (const record of records) grouped[record.category].push(record);
  return grouped;
}

export function DocumentsVaultClient({
  records,
  familyMembers,
  userFirstName,
  onCreate,
  onUpdate,
  onDelete,
}: DocumentsVaultClientProps) {
  const grouped = useMemo(() => recordsByCategory(records), [records]);
  const [openSections, setOpenSections] = useState<Record<DocumentCategory, boolean>>({
    legal_estate: grouped.legal_estate.length > 0,
    property: grouped.property.length > 0,
    insurance: grouped.insurance.length > 0,
    financial: grouped.financial.length > 0,
    medical: grouped.medical.length > 0,
    vehicle: grouped.vehicle.length > 0,
    access_accounts: grouped.access_accounts.length > 0,
    other: grouped.other.length > 0,
  });
  const [addCategory, setAddCategory] = useState<DocumentCategory | null>(null);
  const [editing, setEditing] = useState<DocumentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [selectedFamilyId, setSelectedFamilyId] = useState("");
  const [shareSentName, setShareSentName] = useState<string | null>(null);
  const selectedFamily = familyMembers.find((m) => m.id === selectedFamilyId);

  const filledCount = DOCUMENT_CATEGORIES.filter((category) => grouped[category.id].length > 0).length;
  const totalCount = DOCUMENT_CATEGORIES.length;
  const percent = Math.round((filledCount / totalCount) * 100);

  const shareBody = useMemo(() => {
    const header = `This is a summary of where ${userFirstName}'s important documents are stored. Shared privately via Second Half Today.`;
    const sections = DOCUMENT_CATEGORIES.map((category) => {
      const items = grouped[category.id];
      if (items.length === 0) return `\n${category.title}\n- Nothing recorded yet`;
      const lines = items
        .map(
          (item) =>
            `- ${item.name}\n  Stored: ${item.storage_location}${item.who_has_copy ? `\n  Copy holder: ${item.who_has_copy}` : ""}${item.notes ? `\n  Notes: ${item.notes}` : ""}`
        )
        .join("\n");
      return `\n${category.title}\n${lines}`;
    }).join("\n");
    return `${header}\n${sections}\n\n— Sent from Second Half Today`;
  }, [grouped, userFirstName]);

  function handleShare() {
    if (!selectedFamily) return;
    const mailto = `mailto:${encodeURIComponent(selectedFamily.email)}?subject=${encodeURIComponent("My Documents summary")}&body=${encodeURIComponent(shareBody)}`;
    setShareSentName(selectedFamily.name || selectedFamily.email);
    window.location.href = mailto;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1>My Documents</h1>
          <p className="mt-1 text-[16px] text-[var(--color-text-secondary)]">
            Record where your important documents are stored. Private until you choose to share.
          </p>
          <div className="mt-3 rounded-[var(--radius-md)] bg-[var(--color-bg-subtle)] px-3 py-2 text-[14px] text-[var(--color-text-secondary)]">
            🔒 This information is stored privately on your account and never shared unless you choose to.
          </div>
        </div>
        <div className="min-w-[280px]">
          <p className="mb-1 text-sm text-[var(--color-text-secondary)]">Share with family</p>
          <div className="flex items-center gap-2">
            <select
              value={selectedFamilyId}
              onChange={(e) => setSelectedFamilyId(e.target.value)}
              className="w-full min-h-[44px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] bg-white px-3 py-2 text-[16px] text-[var(--color-text-primary)]"
            >
              <option value="">Select family member...</option>
              {familyMembers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name || member.email}
                </option>
              ))}
            </select>
            <Button type="button" variant="outline" size="sm" onClick={handleShare} disabled={!selectedFamilyId}>
              ✉️ Share with family
            </Button>
          </div>
          {shareSentName && <p className="mt-1 text-sm text-[var(--color-success-text)]">Document summary sent to {shareSentName} ✓</p>}
        </div>
      </div>

      <Card>
        <CardContent>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[16px] text-[var(--color-text-secondary)]">
                {filledCount} of {totalCount} categories filled in
              </p>
              <p className="text-[14px] text-[var(--color-text-muted)]">
                Filling in all categories helps your family if they ever need to find something quickly.
              </p>
            </div>
            <Button type="button" onClick={() => setAddCategory("other")}>+ Add a document</Button>
          </div>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[var(--color-bg-subtle)]">
            <div className="h-full bg-[var(--color-brand-primary)]" style={{ width: `${percent}%` }} />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {DOCUMENT_CATEGORIES.map((category) => {
          const items = grouped[category.id];
          const isOpen = openSections[category.id];
          return (
            <Card key={category.id}>
              <CardHeader>
                <button
                  type="button"
                  onClick={() => setOpenSections((prev) => ({ ...prev, [category.id]: !prev[category.id] }))}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <p className="text-[20px] font-semibold text-[var(--color-text-primary)]">
                      {category.icon} {category.title}
                    </p>
                    <p className="text-[14px] text-[var(--color-text-muted)]">{items.length} item{items.length === 1 ? "" : "s"}</p>
                  </div>
                  {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
              </CardHeader>
              {isOpen && (
                <CardContent>
                  {items.length === 0 ? (
                    <p className="text-[16px] text-[var(--color-text-muted)]">
                      Nothing added yet. Tap &quot;+ Add document&quot; to record where this is stored.
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {items.map((item) => (
                        <li key={item.id} className="rounded-[var(--radius-md)] border border-[var(--color-border-light)] bg-white p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-[18px] font-semibold text-[var(--color-text-primary)]">{item.name}</p>
                              <p className="mt-1 text-[16px] text-[var(--color-text-secondary)]">{item.storage_location}</p>
                              {item.who_has_copy && (
                                <p className="mt-1 text-[15px] text-[var(--color-text-secondary)]">Copy with: {item.who_has_copy}</p>
                              )}
                              {item.notes && (
                                <p className="mt-1 text-[15px] text-[var(--color-text-muted)]">{item.notes}</p>
                              )}
                              <p className="mt-2 text-[13px] text-[var(--color-text-muted)]">
                                Last updated {format(new Date(item.updated_at), "MMM d, yyyy")}
                              </p>
                            </div>
                            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(item)}>
                                ✏️ Edit
                              </Button>
                              <Button type="button" variant="outline" size="sm" onClick={() => setDeleteTarget(item)}>
                                🗑 Remove
                              </Button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4">
                    <Button type="button" variant="outline" onClick={() => setAddCategory(category.id)}>
                      + Add document
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      <p className="text-[14px] text-[var(--color-text-muted)]">
        Second Half Today does not store copies of your documents. This page records locations and notes only.
      </p>

      <Modal isOpen={!!addCategory} onClose={() => setAddCategory(null)} title="Add document">
        {addCategory && (
          <DocumentRecordForm
            defaultCategory={addCategory}
            onSubmit={async (data) => {
              await onCreate(data);
              setAddCategory(null);
            }}
          />
        )}
      </Modal>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="Edit document">
        {editing && (
          <DocumentRecordForm
            record={editing}
            submitLabel="Save document →"
            onSubmit={async (data) => {
              await onUpdate(editing.id, data);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove document">
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-[15px] text-[var(--color-text-secondary)]">
              Remove this document record? Yes / Cancel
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
    </div>
  );
}
