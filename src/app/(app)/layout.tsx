import { AuthGate } from "@/components/layout/AuthGate";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";
import { AssistantDrawer } from "@/components/assistant/AssistantDrawer";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

/** Avoid build-time prerender (e.g. on Render) when Supabase env is only guaranteed at runtime. */
export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGate>
      <AppLayoutInner>{children}</AppLayoutInner>
    </AuthGate>
  );
}

async function AppLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  const { count: flaggedCount } = authUser
    ? await supabase
        .from("scam_checks")
        .select("*", { count: "exact", head: true })
        .eq("user_id", authUser.id)
        .eq("flagged", true)
    : { count: 0 };

  if (authUser) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("onboarding_complete")
      .eq("id", authUser.id)
      .maybeSingle();
    const missingOnboardingColumn =
      typeof profileError?.message === "string" &&
      profileError.message.includes("onboarding_complete");
    // Only redirect when we can explicitly confirm onboarding is incomplete.
    // If profile row is missing (or schema is older), allow access to avoid redirect loops.
    if (!missingOnboardingColumn && profile && profile.onboarding_complete === false) {
      redirect("/onboarding");
    }
  }

  return (
    <div className="flex min-h-screen bg-[var(--color-bg-page)]">
      <AppSidebar flaggedScamCount={flaggedCount ?? 0} />
      <div className="flex flex-1 flex-col">
        <AppHeader userEmail={user?.email} />
        <main className="flex-1 px-7 py-7 sm:px-9" id="main-content">
          <div className="mx-auto w-full max-w-[900px]">{children}</div>
        </main>
      </div>
      <AssistantDrawer />
    </div>
  );
}
