import Link from "next/link";
import {
  CalendarDays,
  EyeOff,
  FolderOpen,
  Home,
  Lock,
  Pill,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

const FEATURE_BLOCKS = [
  {
    icon: CalendarDays,
    title: "My Day",
    description:
      "Track appointments and daily tasks. Never miss a doctor visit or important date.",
  },
  {
    icon: Pill,
    title: "My Medications",
    description:
      "All your medications, dosages, and refill dates in one list. Get reminders before you run out.",
  },
  {
    icon: Home,
    title: "My Home",
    description:
      "Stay on top of repairs, maintenance, and safety checks. Built-in seasonal checklists make it easy.",
  },
  {
    icon: ShieldCheck,
    title: "Scam Shield",
    description:
      "Paste any suspicious email and get an instant plain-English verdict. Protect yourself from scams targeting people your age.",
  },
  {
    icon: FolderOpen,
    title: "My Documents",
    description:
      "Record where your will, insurance, and important papers are stored. Share the list with family instantly.",
  },
  {
    icon: Users,
    title: "My People",
    description:
      "Your trusted family contacts, all in one place. One tap to share updates, results, or your emergency card.",
  },
] as const;

export default function MarketingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <header className="sticky top-0 z-20 border-b border-[var(--color-border-light)] bg-[var(--color-bg-card)]/95 backdrop-blur">
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href={ROUTES.home} className="font-[var(--font-display)] text-3xl font-semibold">
            {APP_NAME}
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            <a href="#features" className="text-[18px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              How it works
            </a>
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
                <a href="#features" className="text-[18px]">How it works</a>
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

      <main>
        <section className="border-b border-[var(--color-border-light)]">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h1 className="font-[var(--font-display)] text-[40px] leading-[1.2] text-[var(--color-text-primary)] sm:text-[48px]">
                Everything you need to manage the second half of your life. In one private place.
              </h1>
              <p className="mt-5 max-w-3xl text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
                Appointments, medications, home repairs, family contacts, and scam protection — all organized, all private, all yours.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={ROUTES.signup}>
                  <Button size="lg" className="w-full sm:w-auto">
                    Start free — no credit card needed →
                  </Button>
                </Link>
                <a href="#features" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full">
                    See how it works ↓
                  </Button>
                </a>
              </div>
              <p className="mt-4 text-[18px] text-[var(--color-text-muted)]">🔒 Your data is private and never sold. Cancel anytime.</p>
            </div>
            <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white p-6 shadow-[var(--shadow-card)]">
              <p className="font-[var(--font-display)] text-[26px]">Your dashboard, at a glance</p>
              <div className="mt-5 space-y-3">
                <div className="rounded-lg border border-[var(--color-border-light)] bg-[var(--color-bg-subtle)] p-4 text-[18px]">Up next: Doctor appointment on Tuesday at 10:00 AM</div>
                <div className="rounded-lg border border-[var(--color-border-light)] bg-[var(--color-bg-subtle)] p-4 text-[18px]">Medication refill due in 4 days</div>
                <div className="rounded-lg border border-[var(--color-border-light)] bg-[var(--color-bg-subtle)] p-4 text-[18px]">Scam Shield alert: suspicious email needs review</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-[var(--font-display)] text-center text-[38px]">Sound familiar?</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              "\"Where did I put that document?\" — Important papers spread across drawers, folders, and filing cabinets. No one knows where anything is.",
              "\"Was that email a scam?\" — Suspicious emails keep arriving. It&apos;s hard to know what&apos;s real and what&apos;s a trap.",
              "\"I need to keep the family in the loop\" — Adult children worry. Coordinating updates takes too many phone calls.",
            ].map((text) => (
              <article key={text} className="rounded-[var(--radius-lg)] border border-[var(--color-border-light)] border-l-4 border-l-[var(--color-brand-primary)] bg-white p-5">
                <p className="text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="border-y border-[var(--color-border-light)] bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="font-[var(--font-display)] text-center text-[38px]">Everything in one place</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {FEATURE_BLOCKS.map((item) => (
                <article key={item.title} className="rounded-[var(--radius-lg)] border border-[var(--color-border-light)] p-5">
                  <item.icon className="h-9 w-9 text-[var(--color-brand-primary)]" />
                  <h3 className="mt-3 text-[24px] font-semibold">{item.title}</h3>
                  <p className="mt-2 text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6">
          <h2 className="font-[var(--font-display)] text-[38px]">Built around your privacy</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "Your data belongs to you",
                body: "We never sell, share, or analyze your personal information. Everything you enter stays private.",
              },
              {
                icon: EyeOff,
                title: "No ads. Ever.",
                body: "Second Half Today is funded by membership fees, not advertising. We have no incentive to compromise your privacy.",
              },
              {
                icon: X,
                title: "Cancel any time",
                body: "No contracts, no cancellation fees. If it is not right for you, cancel in one tap from Settings.",
              },
            ].map((item) => (
              <article key={item.title} className="rounded-[var(--radius-lg)] border border-[var(--color-border-light)] bg-white p-6 text-center">
                <item.icon className="mx-auto h-8 w-8 text-[var(--color-brand-primary)]" />
                <h3 className="mt-3 text-[24px] font-semibold">{item.title}</h3>
                <p className="mt-2 text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-[var(--color-border-light)] bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="font-[var(--font-display)] text-center text-[38px]">What members are saying</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                {
                  quote: "I finally know where everything is. My daughter stopped worrying.",
                  by: "Barbara, 71, retired teacher",
                },
                {
                  quote: "It caught a scam email I almost fell for. Worth every penny.",
                  by: "Richard, 68, retired engineer",
                },
                {
                  quote: "Setting up my emergency card felt like a gift to my kids.",
                  by: "Carolyn, 74, grandmother of five",
                },
              ].map((item) => (
                <article key={item.by} className="rounded-[var(--radius-lg)] border border-[var(--color-border-light)] p-5">
                  <p className="font-[var(--font-display)] text-[24px] italic leading-[1.6]">"{item.quote}"</p>
                  <p className="mt-4 text-[18px] text-[var(--color-text-muted)]">{item.by}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center text-[18px] text-[var(--color-text-muted)]">
              Testimonials shown are illustrative placeholders and will be replaced with real member quotes.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6">
          <h2 className="font-[var(--font-display)] text-[38px]">Simple, honest pricing</h2>
          <p className="mx-auto mt-3 max-w-3xl text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
            One membership covers everything. No hidden fees, no upsells, no surprises.
          </p>
          <p className="mt-5 text-[24px] font-semibold">
            Free · Personal $19.99/mo · Family $29.99/mo
          </p>
          <div className="mt-6">
            <Link href={ROUTES.pricing}>
              <Button size="lg">See full pricing →</Button>
            </Link>
          </div>
        </section>

        <section className="border-t border-[var(--color-border-light)] bg-white">
          <div className="mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6">
            <h2 className="font-[var(--font-display)] text-[38px]">Ready to get organized?</h2>
            <p className="mt-3 text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
              Join thousands of people managing the second half of their life with confidence.
            </p>
            <div className="mt-6">
              <Link href={ROUTES.signup}>
                <Button size="lg">Start your free membership →</Button>
              </Link>
            </div>
            <p className="mt-4 text-[18px] text-[var(--color-text-muted)]">
              No credit card required · Cancel any time · Your data stays private
            </p>
            <div className="mt-8 rounded-[var(--radius-lg)] border border-[var(--color-border-light)] bg-[var(--color-bg-subtle)] px-5 py-5 text-left">
              <h3 className="font-[var(--font-display)] text-[30px]">Give the gift of peace of mind</h3>
              <p className="mt-2 text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
                Perfect for Mother&apos;s Day, Father&apos;s Day, birthdays, or any time you want to help a parent get organized and protected.
              </p>
              <div className="mt-4">
                <Link href="/gift">
                  <Button size="lg">Give Second Half Today as a gift →</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
