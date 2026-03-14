import Link from "next/link";
import { Calendar, Home, Shield } from "lucide-react";
import { APP_NAME, APP_TAGLINE, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

export default function MarketingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <span className="font-semibold text-slate-900">{APP_NAME}</span>
          <nav className="flex items-center gap-4">
            <Link
              href={ROUTES.pricing}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Pricing
            </Link>
            <Link
              href={ROUTES.privacy}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Privacy
            </Link>
            <Link href={ROUTES.login}>
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href={ROUTES.signup}>
              <Button size="sm">Get started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-16">
        <section className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Stay independent, organized, and protected
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-xl text-slate-600">
            {APP_TAGLINE}
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href={ROUTES.signup}>
              <Button size="lg">Get started free</Button>
            </Link>
            <Link href={ROUTES.login}>
              <Button variant="outline" size="lg">
                Sign in
              </Button>
            </Link>
          </div>
        </section>

        <section className="mt-24 grid gap-8 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <Calendar className="h-10 w-10 text-amber-600" />
            <h2 className="mt-4 font-semibold text-slate-900">My Day</h2>
            <p className="mt-2 text-sm text-slate-600">
              Track appointments, tasks, and reminders in one place.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <Home className="h-10 w-10 text-amber-600" />
            <h2 className="mt-4 font-semibold text-slate-900">My Home</h2>
            <p className="mt-2 text-sm text-slate-600">
              Bills, maintenance, and home responsibilities made simple.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <Shield className="h-10 w-10 text-amber-600" />
            <h2 className="mt-4 font-semibold text-slate-900">Scam Shield</h2>
            <p className="mt-2 text-sm text-slate-600">
              Check emails and messages for common scam patterns.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
