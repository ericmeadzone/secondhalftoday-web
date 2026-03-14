import Link from "next/link";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href={ROUTES.home} className="font-semibold text-slate-900">
            {APP_NAME}
          </Link>
          <nav className="flex items-center gap-4">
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

      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Pricing</h1>
        <p className="mt-4 text-slate-600">
          Simple, transparent pricing. Start free and upgrade when you need more.
        </p>
        <div className="mt-12 rounded-xl border border-slate-200 bg-white p-8">
          <h2 className="text-xl font-semibold text-slate-900">Free tier</h2>
          <p className="mt-2 text-4xl font-bold text-amber-600">$0</p>
          <p className="mt-2 text-sm text-slate-600">
            Core features to help you stay organized and safe.
          </p>
          <ul className="mt-6 space-y-2 text-left text-slate-700">
            <li>• My Day – appointments and reminders</li>
            <li>• My Home – bills and maintenance</li>
            <li>• Scam Shield – basic scam detection</li>
          </ul>
          <Link href={ROUTES.signup} className="mt-8 block">
            <Button size="lg" className="w-full">
              Get started free
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
