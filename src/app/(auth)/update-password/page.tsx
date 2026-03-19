"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [sessionExists, setSessionExists] = useState<boolean | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUpdated, setIsUpdated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        setSessionExists(!!data.session);
      })
      .catch(() => {
        if (!isMounted) return;
        setSessionExists(false);
      })
      .finally(() => {
        if (!isMounted) return;
        setIsCheckingSession(false);
      });

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    // Match the same constraints used by sign-up.
    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasNumber = /\d/.test(newPassword);
    if (!hasUpper || !hasLower || !hasNumber) {
      setError("Password must include uppercase, lowercase, and a number.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsUpdating(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setIsUpdated(true);
      router.push(ROUTES.login);
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-md">
        <h1 className="text-center text-2xl font-bold text-slate-900">Update password</h1>
        <p className="mt-3 text-center text-base text-slate-600">
          Set a new password to access {APP_NAME}.
        </p>

        <Card className="mt-10">
          <CardHeader>
            <h2 className="text-xl font-semibold text-slate-900">Choose a new password</h2>
          </CardHeader>
          <CardContent>
            {isCheckingSession ? (
              <p className="text-base text-slate-600">Verifying reset link...</p>
            ) : sessionExists ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                  label="New password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  required
                />
                <Input
                  label="Confirm password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  required
                />

                {error && (
                  <p className="text-base text-red-600" role="alert">
                    {error}
                  </p>
                )}

                <Button type="submit" className="w-full" size="lg" isLoading={isUpdating}>
                  Update password
                </Button>

                <div className="text-center text-base text-slate-600">
                  <Link
                    href={ROUTES.login}
                    className="font-medium text-amber-600 hover:text-amber-700 underline"
                  >
                    Back to sign in
                  </Link>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-base text-slate-700">
                  This password reset link is invalid or expired. Request a new one to continue.
                </p>
                <Link
                  href={ROUTES.forgotPassword}
                  className="text-[15px] font-medium text-amber-600 hover:text-amber-700 underline"
                >
                  Request a new reset link
                </Link>
              </div>
            )}

            {isUpdated ? (
              <p className="mt-4 text-base text-green-700">Password updated. Redirecting...</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

