"use client";

import { UpgradeButton } from "./UpgradeButton";
import { Button } from "@/components/ui/Button";

interface PricingCTAProps {
  stripeConfigured: boolean;
  /** Stripe Payment Link URL – when set, button goes here instead of creating a session */
  paymentLinkUrl?: string | null;
  className?: string;
}

export function PricingCTA({
  stripeConfigured,
  paymentLinkUrl = null,
  className = "",
}: PricingCTAProps) {
  if (stripeConfigured) {
    return (
      <UpgradeButton
        className={className}
        size="lg"
        paymentLinkUrl={paymentLinkUrl}
      >
        Upgrade to Plus
      </UpgradeButton>
    );
  }

  return (
    <Button size="lg" className={className} disabled>
      Coming soon
    </Button>
  );
}
