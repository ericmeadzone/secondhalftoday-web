"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function RedeemClient({
  code,
  buyerName,
  plan,
  prefillName,
  prefillEmail,
}: {
  code: string;
  buyerName?: string | null;
  plan?: "personal" | "family" | null;
  prefillName?: string | null;
  prefillEmail?: string | null;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState<1 | 2>(1);
  const [firstName, setFirstName] = useState(prefillName?.split(" ")[0] || "");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(prefillEmail || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function claim() {
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { first_name: firstName, full_name: [firstName, lastName].filter(Boolean).join(" ") },
        },
      });
      if (signUpError) throw signUpError;

      const claimRes = await fetch("/api/gift/redeem/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, firstName, lastName }),
      });
      const claimData = await claimRes.json();
      if (!claimRes.ok || !claimData?.ok) {
        throw new Error(claimData?.error || "Could not claim gift.");
      }
      const giftedFrom = claimData?.data?.buyerName
        ? `?gift_from=${encodeURIComponent(String(claimData.data.buyerName))}`
        : "";
      router.push(`/onboarding${giftedFrom}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not claim gift.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {step === 1 ? (
        <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white p-6">
          <h1 className="font-[var(--font-display)] text-[38px]">Welcome — you have a gift waiting</h1>
          <p className="mt-2 text-[18px] text-[var(--color-text-secondary)]">
            {buyerName || "Someone"} gave you 1 year of Second Half Today {plan === "family" ? "Family" : "Personal"}. Let&apos;s get you set up.
          </p>
          <Button className="mt-4" size="lg" onClick={() => setStep(2)}>Claim my gift →</Button>
        </div>
      ) : (
        <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white p-6">
          <h2 className="text-2xl font-semibold">Create your account</h2>
          <div className="mt-4 space-y-3">
            <Input label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            <Input label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Input label="Confirm password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            {error ? <p className="text-[15px] text-red-600">{error}</p> : null}
            <Button size="lg" isLoading={loading} onClick={claim}>Create my account →</Button>
          </div>
        </div>
      )}
    </div>
  );
}
