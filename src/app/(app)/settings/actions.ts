"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ContactRole } from "@/types/family-member";

export async function addFamilyMember(data: { email: string; name?: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const email = data.email.trim().toLowerCase();
  if (!email) throw new Error("Email is required");

  const { error } = await supabase.from("family_members").insert({
    user_id: user.id,
    email,
    name: data.name?.trim() || null,
    relationship: "Family",
    phone: null,
    roles: ["receives_updates"] as ContactRole[],
    notes: null,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/people");
}

export async function updateProfileHealthDetails(data: {
  date_of_birth?: string;
  blood_type?: string;
  known_allergies?: string;
  weekly_summary_enabled?: boolean;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("profiles")
    .update({
      date_of_birth: data.date_of_birth || null,
      blood_type: data.blood_type || null,
      known_allergies: data.known_allergies || null,
      weekly_summary_enabled: !!data.weekly_summary_enabled,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/settings");
  revalidatePath("/people");
}

export async function restartWalkthrough() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("profiles")
    .update({
      onboarding_complete: false,
      onboarding_step: 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/settings");
  revalidatePath("/onboarding");
}

export async function deleteFamilyMember(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("family_members")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/people");
}
