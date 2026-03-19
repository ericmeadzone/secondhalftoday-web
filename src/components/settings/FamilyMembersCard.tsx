"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { addFamilyMember, deleteFamilyMember } from "@/app/(app)/settings/actions";
import type { FamilyMember } from "@/types/family-member";

interface FamilyMembersCardProps {
  familyMembers: FamilyMember[];
}

export function FamilyMembersCard({ familyMembers }: FamilyMembersCardProps) {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsAdding(true);
    try {
      const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ") || undefined;
      await addFamilyMember({ email: email.trim(), name });
      setFirstName("");
      setLastName("");
      setEmail("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add family member");
    } finally {
      setIsAdding(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteFamilyMember(id);
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3">
        <div className="min-w-[120px] flex-1">
          <Input
            label="First name"
            type="text"
            placeholder="e.g. Jane"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </div>
        <div className="min-w-[120px] flex-1">
          <Input
            label="Last name"
            type="text"
            placeholder="e.g. Smith"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
        <div className="min-w-[200px] flex-1">
          <Input
            label="Email"
            type="email"
            placeholder="family@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <Button type="submit" isLoading={isAdding} size="md">
          Add
        </Button>
      </form>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      {familyMembers.length === 0 ? (
        <p className="text-sm text-slate-600">
          No family members yet. Add someone above to email your activities to them from the Dashboard.
        </p>
      ) : (
        <ul className="space-y-2">
          {familyMembers.map((member) => (
            <li
              key={member.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3"
            >
              <div>
                <p className="font-medium text-slate-900">
                  {member.name || member.email}
                </p>
                {member.name && (
                  <p className="text-sm text-slate-600">{member.email}</p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-slate-500 hover:text-red-600"
                aria-label={`Remove ${member.name || member.email}`}
                disabled={deletingId === member.id}
                onClick={() => handleDelete(member.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
