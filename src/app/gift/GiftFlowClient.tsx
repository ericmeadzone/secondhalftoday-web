"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { GIFT_PLAN_DETAILS, OCCASION_MESSAGES, type GiftDeliveryType, type GiftPlan } from "@/lib/gifts";

interface GiftFlowClientProps {
  initialOccasion?: string | null;
}

export function GiftFlowClient({ initialOccasion = null }: GiftFlowClientProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [plan, setPlan] = useState<GiftPlan>("personal");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [occasion, setOccasion] = useState(initialOccasion || "");
  const [message, setMessage] = useState(
    initialOccasion && OCCASION_MESSAGES[initialOccasion] ? OCCASION_MESSAGES[initialOccasion] : ""
  );
  const [deliveryType, setDeliveryType] = useState<GiftDeliveryType>("now");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const total = GIFT_PLAN_DETAILS[plan].annualPrice;
  const months = useMemo(
    () => ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    []
  );
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [year, setYear] = useState("");

  function applyOccasion(value: string) {
    setOccasion(value);
    if (OCCASION_MESSAGES[value]) setMessage(OCCASION_MESSAGES[value]);
  }

  async function beginCheckout() {
    setError(null);
    setIsSubmitting(true);
    try {
      const chosenDate =
        deliveryType === "date" && month !== "" && day !== "" && year !== ""
          ? `${year}-${String(Number(month) + 1).padStart(2, "0")}-${String(Number(day)).padStart(2, "0")}`
          : null;
      const res = await fetch("/api/gift/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          buyerName,
          buyerEmail,
          recipientName,
          recipientEmail,
          message,
          occasion: occasion || null,
          deliveryType,
          deliveryDate: chosenDate || deliveryDate || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok || !data?.data?.url) {
        throw new Error(data?.error || "Could not start checkout.");
      }
      window.location.href = data.data.url as string;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start checkout.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-light)] bg-white px-4 py-3 text-[16px]">
        <p className="font-semibold">1. Choose plan → 2. Personalize → 3. Pay</p>
      </div>

      {step === 1 && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {(["personal", "family"] as GiftPlan[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlan(p)}
                className={`rounded-[var(--radius-lg)] border bg-white p-5 text-left ${
                  plan === p ? "border-amber-500 ring-2 ring-amber-200" : "border-[var(--color-border-light)]"
                }`}
              >
                <p className="text-[26px] font-semibold">{GIFT_PLAN_DETAILS[p].label}</p>
                <p className="mt-1 text-[22px] font-bold">{GIFT_PLAN_DETAILS[p].yearlyDisplay}</p>
                <p className="mt-2 text-[16px] text-[var(--color-text-secondary)]">{GIFT_PLAN_DETAILS[p].description}</p>
                <ul className="mt-3 list-disc pl-5 text-[16px] text-[var(--color-text-secondary)]">
                  <li>Scam Shield and medications</li>
                  <li>Appointments, home tasks, and documents</li>
                  <li>Emergency card and family sharing</li>
                </ul>
              </button>
            ))}
          </div>
          <Button size="lg" onClick={() => setStep(2)}>Continue →</Button>
        </>
      )}

      {step === 2 && (
        <>
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Your details</h2></CardHeader>
            <CardContent className="space-y-3">
              <Input label="Your name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} />
              <Input label="Your email" type="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Recipient details</h2></CardHeader>
            <CardContent className="space-y-3">
              <Input label="Recipient's name" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
              <Input label="Recipient's email (optional for gift code)" type="email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Occasion</h2></CardHeader>
            <CardContent>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {Object.keys(OCCASION_MESSAGES).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => applyOccasion(o)}
                    className={`h-9 shrink-0 rounded-full px-4 text-[14px] ${
                      occasion === o ? "bg-amber-200 text-amber-900" : "bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)]"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
              <Textarea
                label="Personal message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g., Happy birthday Mom — I set this up so you can stay organized and protected. Love, Susan"
              />
              <div className="mt-3 space-y-2 text-[16px]">
                <label className="flex items-center gap-2"><input type="radio" checked={deliveryType === "now"} onChange={() => setDeliveryType("now")} />Send the gift email to them now</label>
                <label className="flex items-center gap-2"><input type="radio" checked={deliveryType === "date"} onChange={() => setDeliveryType("date")} />Send on a specific date</label>
                {deliveryType === "date" && (
                  <div className="grid grid-cols-3 gap-2">
                    <select value={month} onChange={(e) => setMonth(e.target.value)} className="min-h-[44px] rounded border px-2"><option value="">Month</option>{months.map((m, i) => <option key={m} value={String(i)}>{m}</option>)}</select>
                    <select value={day} onChange={(e) => setDay(e.target.value)} className="min-h-[44px] rounded border px-2"><option value="">Day</option>{Array.from({ length: 31 }, (_, i) => i + 1).map((d) => <option key={d} value={String(d)}>{d}</option>)}</select>
                    <select value={year} onChange={(e) => setYear(e.target.value)} className="min-h-[44px] rounded border px-2"><option value="">Year</option>{Array.from({ length: 3 }, (_, i) => String(new Date().getFullYear() + i)).map((y) => <option key={y} value={y}>{y}</option>)}</select>
                  </div>
                )}
                <label className="flex items-center gap-2"><input type="radio" checked={deliveryType === "code"} onChange={() => setDeliveryType("code")} />Give me a gift code to share myself</label>
              </div>
              <Button variant="outline" className="mt-3" onClick={() => setShowPreview(true)}>Preview the gift email →</Button>
            </CardContent>
          </Card>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
            <Button onClick={() => setStep(3)}>Continue →</Button>
          </div>
        </>
      )}

      {step === 3 && (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Payment</h2></CardHeader>
            <CardContent className="space-y-3">
              <Input label="Cardholder name" placeholder="Name on card" />
              <Input label="Card number" placeholder="4242 4242 4242 4242" />
              <div className="grid grid-cols-3 gap-2">
                <Input label="Expiry" placeholder="MM/YY" />
                <Input label="CVV" placeholder="123" />
                <Input label="Billing zip" placeholder="90210" />
              </div>
              {error ? <p className="text-[15px] text-red-600">{error}</p> : null}
              <Button
                size="lg"
                className="w-full min-h-[56px] text-[18px] font-bold"
                isLoading={isSubmitting}
                onClick={beginCheckout}
              >
                Complete gift purchase →
              </Button>
              <p className="text-[14px] text-[var(--color-text-muted)]">🔒 Secure payment · Your card details are never stored</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><h3 className="text-lg font-semibold">Order summary</h3></CardHeader>
            <CardContent className="space-y-2 text-[16px]">
              <p><strong>Plan:</strong> {GIFT_PLAN_DETAILS[plan].label}</p>
              <p><strong>Recipient:</strong> {recipientName || "—"}</p>
              <p><strong>Delivery:</strong> {deliveryType === "now" ? "Sends immediately" : deliveryType === "code" ? "Gift code" : (deliveryDate || "Scheduled date")}</p>
              <p className="pt-2 text-[20px] font-bold">Total: ${total}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="w-full max-w-xl rounded-[var(--radius-lg)] border bg-white p-5">
            <h3 className="text-xl font-semibold">Gift email preview</h3>
            <p className="mt-2 text-[16px]"><strong>Subject:</strong> {buyerName || "Someone"} gave you a gift — Second Half Today</p>
            <p className="mt-3 text-[18px]">You've received a gift from {buyerName || "your loved one"}.</p>
            {message ? <blockquote className="mt-3 border-l-4 border-amber-400 bg-amber-50 px-3 py-2 text-[16px]">{message}</blockquote> : null}
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowPreview(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
