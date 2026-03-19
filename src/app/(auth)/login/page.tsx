"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { loginSchema } from "@/lib/validations";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setIsLoading(true);
    const supabase = createClient();

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setIsLoading(false);
      return;
    }

    router.push(ROUTES.dashboard);
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-md">
        <h1 className="text-center text-2xl font-bold text-slate-900">
          Sign in to {APP_NAME}
        </h1>
        <p className="mt-3 text-center text-base text-slate-600">
          Enter your email and password to continue.
        </p>
        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
          />
          {error && (
            <p className="text-base text-red-600" role="alert">{error}</p>
          )}
          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            Sign in
          </Button>
        </form>
        <div className="mt-5 text-center">
          <Link href={ROUTES.forgotPassword} className="text-[15px] font-medium text-amber-600 hover:text-amber-700 underline">
            Forgot password?
          </Link>
        </div>
        <p className="mt-8 text-center text-base text-slate-600">
          Don&apos;t have an account?{" "}
          <Link href={ROUTES.signup} className="font-medium text-amber-600 hover:text-amber-700">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
