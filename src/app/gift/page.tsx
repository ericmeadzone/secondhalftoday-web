import type { Metadata } from "next";
import Link from "next/link";
import { GiftFlowClient } from "./GiftFlowClient";

export const metadata: Metadata = {
  title: "Give Second Half Today as a Gift | Peace of Mind for Parents",
  description:
    "Give a parent or loved one the gift of organization and scam protection. Second Half Today helps older adults manage medications, appointments, home, and more.",
  openGraph: {
    title: "Give the gift of peace of mind — Second Half Today",
    description:
      "Help a parent stay organized, protected, and independent. Gift a year of Second Half Today.",
  },
};

export default function GiftPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg-page)]">
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <Link href="/" className="text-[16px] text-[var(--color-text-secondary)]">← Back</Link>
        <h1 className="mt-4 font-[var(--font-display)] text-[42px] leading-[1.2]">
          Give your parent peace of mind
        </h1>
        <p className="mt-3 text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
          Second Half Today helps older adults manage medications, appointments, home tasks, and stay protected from scams — all in one private place.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["🛡 Scam protection", "Checks suspicious emails instantly and explains what to watch out for, in plain English."],
            ["💊 Medication tracking", "All their medications, dosages, and refill dates in one place. Refill reminders included."],
            ["📁 Everything organized", "Appointments, home tasks, important documents, and family contacts — all private, all in one place."],
          ].map(([title, body]) => (
            <div key={title} className="rounded-[var(--radius-lg)] border border-[var(--color-border-light)] bg-white p-4">
              <p className="text-[20px] font-semibold">{title}</p>
              <p className="mt-2 text-[16px] text-[var(--color-text-secondary)]">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <GiftFlowClient />
        </div>
      </div>
    </div>
  );
}
