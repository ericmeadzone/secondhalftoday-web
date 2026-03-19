"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSending(true);

    try {
      const supabase = createClient();
      const origin =
        typeof window !== "undefined" ? window.location.origin : "http://localhost:3001";

      const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}${ROUTES.updatePassword}`,
      });

      if (authError) {
        setError(authError.message);
        setIsSent(false);
        return;
      }

      // Do not reveal whether the account exists; just show a generic message.
      setIsSent(true);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-md">
        <h1 className="text-center text-2xl font-bold text-slate-900">Reset password</h1>
        <p className="mt-3 text-center text-base text-slate-600">
          Enter your email to receive a password reset link for {APP_NAME}.
        </p>

        <Card className="mt-10">
          <CardHeader>
            <h2 className="text-xl font-semibold text-slate-900">Forgot password</h2>
          </CardHeader>
          <CardContent>
            {isSent ? (
              <div className="space-y-4">
                <p className="text-base text-slate-700">
                  If an account exists for this email, we&apos;ll send a reset link shortly.
                </p>
                <div>
                  <Link
                    href={ROUTES.login}
                    className="text-[15px] font-medium text-amber-600 hover:text-amber-700 underline"
                  >
                    Back to sign in
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />

                {error && (
                  <p className="text-base text-red-600" role="alert">
                    {error}
                  </p>
                )}

                <Button type="submit" className="w-full" size="lg" isLoading={isSending}>
                  Send reset link
                </Button>

                <div className="text-center text-base text-slate-600">
                  Remembered it?{" "}
                  <Link href={ROUTES.login} className="font-medium text-amber-600 hover:text-amber-700">
                    Sign in
                  </Link>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

