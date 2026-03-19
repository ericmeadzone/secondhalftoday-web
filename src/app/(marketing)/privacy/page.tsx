import Link from "next/link";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <Link href={ROUTES.home} className="text-xl font-semibold text-slate-900">
            {APP_NAME}
          </Link>
          <nav className="flex items-center gap-4">
            <Link href={ROUTES.login}>
              <Button variant="ghost" size="md">
                Sign in
              </Button>
            </Link>
            <Link href={ROUTES.signup}>
              <Button size="md">Get started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">
          Privacy Policy
        </h1>
        <p className="mt-4 text-lg text-slate-700">
          We want you to understand how we handle your information. This page explains it in simple terms.
        </p>

        <div className="mt-12 space-y-10 text-lg text-slate-700">
          <section>
            <h2 className="text-xl font-semibold text-slate-900">
              What information we collect
            </h2>
            <p className="mt-3">
              We only collect what we need to run the app. That includes:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 pl-2">
              <li>Your email address and password (for your account)</li>
              <li>Your appointments, home projects, and scam scan history (stored so you can see them when you sign in)</li>
              <li>Basic usage data to fix bugs and improve the app</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900">
              How we use your information
            </h2>
            <p className="mt-3">
              We use your information to:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 pl-2">
              <li>Let you sign in and keep your data secure</li>
              <li>Show you your appointments, home projects, and scam scan history</li>
              <li>Improve the app and fix problems</li>
            </ul>
            <p className="mt-4 font-medium">
              We do not sell your personal information. Ever.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900">
              Who can see your data
            </h2>
            <p className="mt-3">
              Only you can see your data. We use industry-standard security to keep it safe. Our hosting provider (Vercel) and database provider (Supabase) process your data to run the app, but they do not use it for their own purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900">
              Scam Shield
            </h2>
            <p className="mt-3">
              When you use Scam Shield, we save a preview of the text you check so you can see your scan history. We do not share your scans with anyone. Scam Shield gives guidance only—it is not a guarantee. Do not send money or share personal information until you have verified things independently.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900">
              Your choices
            </h2>
            <p className="mt-3">
              You can delete your account at any time through Settings. When you delete your account, we remove your data from our systems.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900">
              Changes to this policy
            </h2>
            <p className="mt-3">
              If we make changes to this policy, we will update this page and note the date. We encourage you to review it from time to time.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900">
              Questions
            </h2>
            <p className="mt-3">
              If you have questions about privacy, contact us at{" "}
              <a href="mailto:privacy@secondhalftoday.com" className="font-medium text-amber-700 underline hover:text-amber-800">
                privacy@secondhalftoday.com
              </a>
              . We will respond as soon as we can.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
