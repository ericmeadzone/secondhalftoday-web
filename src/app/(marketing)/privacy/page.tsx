import Link from "next/link";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

export default function PrivacyPage() {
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

      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
        <p className="mt-4 text-slate-600">
          Your privacy matters. This page will outline how we collect, use, and
          protect your data.
        </p>
        <div className="mt-8 space-y-4 text-slate-700">
          <section>
            <h2 className="font-semibold text-slate-900">Data we collect</h2>
            <p className="mt-1 text-sm">
              We collect only what’s needed to provide our services: account
              information, app usage data, and scam-check input (processed
              locally where possible).
            </p>
          </section>
          <section>
            <h2 className="font-semibold text-slate-900">How we use it</h2>
            <p className="mt-1 text-sm">
              Your data is used to run the app, improve our features, and keep
              your account secure. We do not sell your personal information.
            </p>
          </section>
          <section>
            <h2 className="font-semibold text-slate-900">Contact</h2>
            <p className="mt-1 text-sm">
              Questions about privacy? Contact us at privacy@secondhalftoday.com
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
