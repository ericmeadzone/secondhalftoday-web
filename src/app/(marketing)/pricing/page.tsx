"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, X } from "lucide-react";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

const FAQS = [
  {
    q: "Is my information private?",
    a: "Yes — completely. Your data is stored privately on your account and never sold, shared, or used for advertising. We make money from membership fees, not your data.",
  },
  {
    q: "What happens after the 30-day trial?",
    a: "After your trial ends, you will be asked to choose a plan. If you do not, your account switches to the Free plan automatically — you will not be charged anything.",
  },
  {
    q: "Can I cancel any time?",
    a: "Yes. Cancel with one tap from your Settings page. No cancellation fees, no phone calls required.",
  },
  {
    q: "What does the Family plan cover?",
    a: "The Family plan gives two people their own separate, private accounts under one billing. Perfect for couples — each person has their own medications, appointments, and documents, but you share one subscription.",
  },
  {
    q: "Do you offer a discount for veterans or seniors?",
    a: "We are working on it. Email us at hello@secondhalftoday.com and we will let you know when discount programs are available.",
  },
  {
    q: "What if I need help using the app?",
    a: "We offer email support with real human responses — no bots. We also have a simple help guide written in plain English, not tech-speak.",
  },
] as const;

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <header className="sticky top-0 z-20 border-b border-[var(--color-border-light)] bg-[var(--color-bg-card)]/95 backdrop-blur">
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href={ROUTES.home} className="font-[var(--font-display)] text-3xl font-semibold">
            {APP_NAME}
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            <Link href={ROUTES.home} className="text-[18px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              How it works
            </Link>
            <Link href={ROUTES.pricing} className="text-[18px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              Pricing
            </Link>
            <Link href={ROUTES.login} className="text-[18px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              Sign in
            </Link>
            <Link href="/gift" className="text-[18px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              Give a gift
            </Link>
            <Link href={ROUTES.signup}>
              <Button size="md">Start free →</Button>
            </Link>
          </nav>
          <details className="md:hidden">
            <summary className="cursor-pointer list-none rounded-md border border-[var(--color-border-medium)] px-3 py-2 text-[18px]">
              Menu
            </summary>
            <div className="absolute right-4 top-20 w-[260px] rounded-lg border border-[var(--color-border-light)] bg-white p-4 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-3">
                <Link href={ROUTES.home} className="text-[18px]">How it works</Link>
                <Link href={ROUTES.pricing} className="text-[18px]">Pricing</Link>
                <Link href={ROUTES.login} className="text-[18px]">Sign in</Link>
                <Link href="/gift" className="text-[18px]">Give a gift</Link>
                <Link href={ROUTES.signup}>
                  <Button className="w-full">Start free →</Button>
                </Link>
              </div>
            </div>
          </details>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <section className="text-center">
          <h1 className="font-[var(--font-display)] text-[42px]">Simple, honest pricing</h1>
          <p className="mx-auto mt-3 max-w-3xl text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
            Everything you need to manage the second half of your life. No hidden fees. Cancel any time.
          </p>
          <div className="mt-6 inline-flex rounded-full border border-[var(--color-border-medium)] p-1">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`rounded-full px-5 py-2 text-[18px] ${!isAnnual ? "bg-[var(--color-brand-primary)] text-white" : "text-[var(--color-text-secondary)]"}`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`rounded-full px-5 py-2 text-[18px] ${isAnnual ? "bg-[var(--color-brand-primary)] text-white" : "text-[var(--color-text-secondary)]"}`}
            >
              Annually (save 2 months)
            </button>
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-3">
          <article className="rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white p-6">
            <h2 className="text-[28px] font-semibold">Free</h2>
            <p className="mt-3 text-[42px] font-bold">$0</p>
            <p className="text-[18px] text-[var(--color-text-secondary)]">forever</p>
            <p className="mt-3 text-[18px] text-[var(--color-text-secondary)]">Try it with no commitment</p>
            <ul className="mt-5 space-y-2 text-[18px]">
              {([
                [true, "My Day — appointments & tasks"],
                [true, "Scam Shield — 5 email checks per month"],
                [true, "My People — up to 2 contacts"],
                [false, "My Medications"],
                [false, "My Home"],
                [false, "My Documents"],
                [false, "Emergency card"],
                [false, "Family sharing & weekly summaries"],
              ] as Array<[boolean, string]>).map(([enabled, text]) => (
                <li key={text} className="flex items-start gap-2">
                  {enabled ? (
                    <Check className="mt-1 h-5 w-5 shrink-0 text-[var(--color-success-text)]" />
                  ) : (
                    <X className="mt-1 h-5 w-5 shrink-0 text-[var(--color-text-muted)]" />
                  )}
                  <span className={enabled ? "" : "text-[var(--color-text-muted)]"}>{text}</span>
                </li>
              ))}
            </ul>
            <Link href={ROUTES.signup} className="mt-6 block">
              <Button variant="outline" size="lg" className="w-full">Get started free →</Button>
            </Link>
          </article>

          <article className="relative rounded-[var(--radius-xl)] border-2 border-[var(--color-brand-primary)] bg-white p-6 shadow-[var(--shadow-card)]">
            <span className="absolute -top-3 left-5 rounded-full bg-[var(--color-brand-primary)] px-3 py-1 text-[14px] font-semibold text-white">
              Most popular
            </span>
            <h2 className="text-[28px] font-semibold">Personal</h2>
            <p className="mt-3 text-[42px] font-bold">{isAnnual ? "$159 / year" : "$19.99 / month"}</p>
            {isAnnual ? (
              <p className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[16px] font-semibold text-amber-900">Save $81</p>
            ) : null}
            <p className="mt-3 text-[18px] text-[var(--color-text-secondary)]">Everything, for one person</p>
            <ul className="mt-5 space-y-2 text-[18px]">
              {[
                "Everything in Free",
                "Unlimited scam checks",
                "My Medications — full tracker + refill reminders",
                "My Home — projects, checklists & maintenance",
                "My Documents — location vault",
                "Emergency card — print & share",
                "My People — unlimited contacts",
                "Weekly family summary emails",
                "30-day free trial",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-[var(--color-success-text)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link href={ROUTES.signup} className="mt-6 block">
              <Button size="lg" className="w-full">Start 30-day free trial →</Button>
            </Link>
            <p className="mt-3 text-center text-[15px]">
              <Link href="/gift" className="text-amber-800 underline underline-offset-2 hover:text-amber-900">
                Buying for a parent or loved one? Give as a gift →
              </Link>
            </p>
            <p className="mt-3 text-center text-[18px] text-[var(--color-text-muted)]">No credit card required for trial</p>
          </article>

          <article className="rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white p-6">
            <h2 className="text-[28px] font-semibold">Family</h2>
            <p className="mt-3 text-[42px] font-bold">{isAnnual ? "$239 / year" : "$29.99 / month"}</p>
            {isAnnual ? (
              <p className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[16px] font-semibold text-amber-900">Save $121</p>
            ) : null}
            <p className="mt-3 text-[18px] text-[var(--color-text-secondary)]">Everything, for two people</p>
            <ul className="mt-5 space-y-2 text-[18px]">
              {[
                "Everything in Personal",
                "2 separate private accounts",
                "Shared family contact list",
                "Both accounts on one billing",
                "30-day free trial",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-[var(--color-success-text)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link href={ROUTES.signup} className="mt-6 block">
              <Button size="lg" className="w-full">Start 30-day free trial →</Button>
            </Link>
            <p className="mt-3 text-center text-[15px]">
              <Link href="/gift" className="text-amber-800 underline underline-offset-2 hover:text-amber-900">
                Buying for a parent or loved one? Give as a gift →
              </Link>
            </p>
            <p className="mt-3 text-center text-[18px] text-[var(--color-text-muted)]">No credit card required for trial</p>
          </article>
        </section>

        <section className="mt-16">
          <h2 className="font-[var(--font-display)] text-[38px]">Common questions</h2>
          <div className="mt-4 divide-y divide-[var(--color-border-light)] rounded-[var(--radius-lg)] border border-[var(--color-border-light)] bg-white">
            {FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-[18px] font-semibold">{faq.q}</span>
                    {open ? <Minus className="h-5 w-5 shrink-0" /> : <Plus className="h-5 w-5 shrink-0" />}
                  </button>
                  {open ? (
                    <p className="px-5 pb-5 text-[16px] leading-[1.7] text-[var(--color-text-secondary)]">{faq.a}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-16 rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white p-8 text-center">
          <h2 className="font-[var(--font-display)] text-[38px]">Try it free for 30 days</h2>
          <div className="mt-5">
            <Link href={ROUTES.signup}>
              <Button size="lg">Start your free trial →</Button>
            </Link>
          </div>
          <p className="mt-4 text-[18px] text-[var(--color-text-muted)]">No credit card · Cancel any time · Private by design</p>
        </section>
      </main>
    </div>
  );
}
