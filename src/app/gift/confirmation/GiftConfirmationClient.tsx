"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/Button";

interface GiftConfirmationClientProps {
  gift: {
    recipientName: string;
    buyerEmail: string;
    plan: "personal" | "family";
    deliveryType: "now" | "date" | "code";
    deliveryDate: string | null;
    giftCode: string;
  };
}

export function GiftConfirmationClient({ gift }: GiftConfirmationClientProps) {
  const shareText = useMemo(
    () =>
      `I got you a gift — a year of Second Half Today to help you stay organized and protected. Here's your code: ${gift.giftCode} — claim it at ${
        (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001") + "/gift/redeem"
      }`,
    [gift.giftCode]
  );
  return (
    <div className="space-y-5">
      <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white p-6 text-center">
        <p className="text-5xl">✅</p>
        <h1 className="mt-2 font-[var(--font-display)] text-[40px]">Your gift is on its way! 🎉</h1>
      </div>
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-light)] bg-white p-5 text-[16px]">
        <p><strong>Gift for:</strong> {gift.recipientName}</p>
        <p><strong>Plan:</strong> {gift.plan === "family" ? "Family" : "Personal"}</p>
        <p><strong>Delivery:</strong> {gift.deliveryType === "now" ? "Now" : gift.deliveryType === "date" ? gift.deliveryDate || "Scheduled" : "Gift code"}</p>
        <p><strong>Confirmation sent to:</strong> {gift.buyerEmail}</p>
      </div>
      {gift.deliveryType === "code" && (
        <div className="rounded-[var(--radius-lg)] border border-amber-300 bg-amber-50 p-5">
          <p className="text-[14px] text-amber-900">Gift code</p>
          <p className="mt-1 text-[30px] font-bold tracking-wide text-amber-900">{gift.giftCode}</p>
          <div className="mt-3 flex gap-2">
            <Button
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(gift.giftCode);
              }}
            >
              Copy code
            </Button>
            <Button
              onClick={async () => {
                if (navigator.share) {
                  await navigator.share({ text: shareText });
                } else {
                  await navigator.clipboard.writeText(shareText);
                }
              }}
            >
              Share via text or email
            </Button>
          </div>
        </div>
      )}
      <p className="text-[14px] text-[var(--color-text-muted)]">Questions about your gift? Email hello@secondhalftoday.com</p>
    </div>
  );
}
