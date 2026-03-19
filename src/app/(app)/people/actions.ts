"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ContactRole } from "@/types/family-member";

export interface PersonInput {
  name: string;
  relationship: string;
  phone?: string;
  email?: string;
  roles?: ContactRole[];
  notes?: string;
}

export async function createPerson(data: PersonInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  if (!data.name.trim()) throw new Error("Full name is required");
  if (!data.relationship.trim()) throw new Error("Relationship is required");

  const { error } = await supabase.from("family_members").insert({
    user_id: user.id,
    name: data.name.trim(),
    relationship: data.relationship.trim(),
    phone: data.phone?.trim() || null,
    email: data.email?.trim().toLowerCase() || "",
    roles: data.roles ?? [],
    notes: data.notes?.trim() || null,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/people");
  revalidatePath("/dashboard");
  revalidatePath("/day");
  revalidatePath("/home");
  revalidatePath("/scam-shield");
  revalidatePath("/medications");
  revalidatePath("/documents");
}

export async function updatePerson(id: string, data: PersonInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("family_members")
    .update({
      name: data.name.trim() || null,
      relationship: data.relationship.trim() || null,
      phone: data.phone?.trim() || null,
      email: data.email?.trim().toLowerCase() || "",
      roles: data.roles ?? [],
      notes: data.notes?.trim() || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/people");
  revalidatePath("/dashboard");
  revalidatePath("/day");
  revalidatePath("/home");
  revalidatePath("/scam-shield");
  revalidatePath("/medications");
  revalidatePath("/documents");
}

export async function deletePerson(id: string) {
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

  revalidatePath("/people");
  revalidatePath("/dashboard");
  revalidatePath("/day");
  revalidatePath("/home");
  revalidatePath("/scam-shield");
  revalidatePath("/medications");
  revalidatePath("/documents");
}
