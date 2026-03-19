import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingFlowClient } from "@/components/onboarding/OnboardingFlowClient";

/** Avoid build-time prerender when Supabase env is only guaranteed at runtime. */
export const dynamic = "force-dynamic";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ gift_from?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, date_of_birth, blood_type, city_town, onboarding_complete, onboarding_step")
    .eq("id", user.id)
    .maybeSingle();

  const missingOnboardingColumn =
    typeof profileError?.message === "string" &&
    (profileError.message.includes("onboarding_complete") || profileError.message.includes("onboarding_step"));

  if (!missingOnboardingColumn && profile?.onboarding_complete) {
    redirect("/dashboard");
  }

  const firstNameGuess =
    user.user_metadata?.first_name ||
    user.user_metadata?.full_name?.split(" ")?.[0] ||
    user.email?.split("@")[0] ||
    "friend";

  const params = await searchParams;
  const giftFrom = params.gift_from || null;

  return (
    <OnboardingFlowClient
      firstNameGuess={firstNameGuess}
      initialProfile={missingOnboardingColumn ? null : profile}
      giftFrom={giftFrom}
    />
  );
}
