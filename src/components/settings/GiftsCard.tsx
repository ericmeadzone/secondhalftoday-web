"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

interface GiftRow {
  id: string;
  recipient_name: string;
  plan: "personal" | "family";
  status: string;
  delivery_type: "now" | "date" | "code";
  created_at: string;
}

export function GiftsCard({ gifts }: { gifts: GiftRow[] }) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function call(endpoint: string, giftId: string) {
    setBusyId(giftId);
    setMessage(null);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ giftId }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Request failed");
      setMessage("Done.");
      window.location.reload();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusyId(null);
    }
  }

  if (gifts.length === 0) {
    return <p className="text-[16px] text-[var(--color-text-secondary)]">No gifts purchased yet.</p>;
  }

  return (
    <div className="space-y-3">
      {gifts.map((gift) => (
        <div key={gift.id} className="rounded-[var(--radius-md)] border border-[var(--color-border-light)] bg-white p-4">
          <p className="text-[16px] font-semibold">{gift.recipient_name}</p>
          <p className="text-[14px] text-[var(--color-text-muted)]">
            {gift.plan === "family" ? "Family" : "Personal"} · {gift.status} · {gift.delivery_type}
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={busyId === gift.id || gift.status === "claimed"}
              onClick={() => call("/api/gift/resend", gift.id)}
            >
              Resend
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busyId === gift.id || gift.status === "claimed"}
              onClick={() => call("/api/gift/cancel", gift.id)}
            >
              Cancel
            </Button>
          </div>
        </div>
      ))}
      {message ? <p className="text-[14px] text-[var(--color-text-secondary)]">{message}</p> : null}
    </div>
  );
}
