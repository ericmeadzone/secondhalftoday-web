"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

interface UpgradeButtonProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  children?: React.ReactNode;
  /** When set, button redirects directly to this URL (e.g. Stripe Payment Link) */
  paymentLinkUrl?: string | null;
}

export function UpgradeButton({
  className = "",
  size = "lg",
  children = "Upgrade to Plus",
  paymentLinkUrl = null,
}: UpgradeButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleClick() {
    if (paymentLinkUrl) {
      window.location.href = paymentLinkUrl;
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }

      if (data.stripeConfigured === false) {
        window.location.href = "/pricing";
      }
    } catch {
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button
      type="button"
      size={size}
      className={className}
      onClick={handleClick}
      isLoading={isLoading}
    >
      {children}
    </Button>
  );
}
