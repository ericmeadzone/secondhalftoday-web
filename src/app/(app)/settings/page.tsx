import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { stripeConfigured, stripePaymentLinkUrl } from "@/lib/stripe";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { PricingCTA } from "@/components/PricingCTA";
import { FamilyMembersCard } from "@/components/settings/FamilyMembersCard";
import { GiftsCard } from "@/components/settings/GiftsCard";
import { ProfileHealthDetailsForm } from "@/components/settings/ProfileHealthDetailsForm";
import type { ContactRole, FamilyMember } from "@/types/family-member";
import { restartWalkthrough } from "./actions";

function isContactRole(value: string): value is ContactRole {
  return (
    value === "emergency_contact" ||
    value === "healthcare_proxy" ||
    value === "receives_updates" ||
    value === "trusted_finances"
  );
}

export default async function SettingsPage() {
  const user = await getCurrentUser();
  const familyMembers: FamilyMember[] = [];
  let profile: {
    date_of_birth: string | null;
    blood_type: string | null;
    known_allergies: string | null;
    weekly_summary_enabled: boolean | null;
  } | null = null;
  let gifts: Array<{
    id: string;
    recipient_name: string;
    plan: "personal" | "family";
    status: string;
    delivery_type: "now" | "date" | "code";
    created_at: string;
  }> = [];

  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("family_members")
      .select("id, user_id, email, name, relationship, phone, roles, notes, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    if (data) {
      familyMembers.push(
        ...data.map((member) => ({
          ...member,
          roles: Array.isArray(member.roles) ? member.roles.filter(isContactRole) : null,
        }))
      );
    }
    const { data: profileData } = await supabase
      .from("profiles")
      .select("date_of_birth, blood_type, known_allergies, weekly_summary_enabled")
      .eq("id", user.id)
      .maybeSingle();
    profile = profileData;
    const { data: giftsData } = await supabase
      .from("gift_purchases")
      .select("id, recipient_name, plan, status, delivery_type, created_at")
      .eq("buyer_user_id", user.id)
      .order("created_at", { ascending: false });
    gifts = (giftsData ?? []) as typeof gifts;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
      <p className="mt-2 text-lg text-slate-600">
        Manage your account and preferences. Your information is private and secure.
      </p>

      <Card className="mt-10">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">Family members</h2>
          <p className="mt-1 text-base text-slate-600">
            Add people you can email your activities to. Use &quot;Email my activities&quot; on the Dashboard to send them a summary.
          </p>
        </CardHeader>
        <CardContent>
          <FamilyMembersCard familyMembers={familyMembers} />
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">My People</h2>
          <p className="mt-1 text-base text-slate-600">
            Contacts are now managed in the My People section.
          </p>
        </CardHeader>
        <CardContent>
          <Link href="/people" className="font-medium text-amber-700 underline hover:text-amber-800">
            Open My People
          </Link>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">Emergency profile details</h2>
          <p className="mt-1 text-base text-slate-600">
            Used for emergency info card and optional weekly summaries.
          </p>
        </CardHeader>
        <CardContent>
          <ProfileHealthDetailsForm
            dateOfBirth={profile?.date_of_birth}
            bloodType={profile?.blood_type}
            knownAllergies={profile?.known_allergies}
            weeklySummaryEnabled={profile?.weekly_summary_enabled}
          />
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">App walkthrough</h2>
          <p className="mt-1 text-base text-slate-600">
            Run the step-by-step getting started experience again anytime.
          </p>
        </CardHeader>
        <CardContent>
          <form action={restartWalkthrough}>
            <button
              type="submit"
              className="min-h-[44px] rounded-[var(--radius-md)] border border-[var(--color-border-medium)] px-4 py-2 text-[16px] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
            >
              Restart the getting started walkthrough
            </button>
          </form>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">Gifts</h2>
          <p className="mt-1 text-base text-slate-600">
            Track gifts you purchased, resend emails, or cancel unclaimed gifts within 30 days.
          </p>
        </CardHeader>
        <CardContent>
          <GiftsCard gifts={gifts} />
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">Plan</h2>
          <p className="mt-1 text-base text-slate-600">
            Upgrade for email reminders and priority support
          </p>
        </CardHeader>
        <CardContent>
          <p className="text-base text-slate-700">You&apos;re on the free plan.</p>
          <div className="mt-4">
            <PricingCTA
              stripeConfigured={stripeConfigured}
              paymentLinkUrl={stripePaymentLinkUrl}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">Account</h2>
          <p className="mt-1 text-base text-slate-600">
            Your account details
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-base font-medium text-slate-800">Email address</p>
            <p className="mt-1 text-lg text-slate-700">{user?.email ?? "Not signed in"}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-base font-medium text-slate-800">Change password</p>
            <p className="mt-1 text-base text-slate-600">
              Password reset coming soon. For now, you can sign out and use "Forgot password" on the sign-in page if needed.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">Preferences</h2>
          <p className="mt-1 text-base text-slate-600">
            How the app works for you
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-base font-medium text-slate-800">Notifications</p>
            <p className="mt-1 text-base text-slate-600">
              Email reminders for appointments and home projects coming soon.
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-base font-medium text-slate-800">Display</p>
            <p className="mt-1 text-base text-slate-600">
              Font size and display options coming soon.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-slate-900">Privacy & data</h2>
          <p className="mt-1 text-base text-slate-600">
            How we handle your data
          </p>
        </CardHeader>
        <CardContent>
          <p className="text-base text-slate-700">
            We keep your data private and do not sell it. Read our{" "}
            <Link href="/privacy" className="font-medium text-amber-700 underline hover:text-amber-800">
              Privacy Policy
            </Link>{" "}
            for full details.
          </p>
          <div className="mt-6 rounded-lg bg-slate-50 p-4">
            <p className="text-base font-medium text-slate-800">Delete account</p>
            <p className="mt-1 text-base text-slate-600">
              Account deletion coming soon. Contact us if you need to delete your account before then.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
