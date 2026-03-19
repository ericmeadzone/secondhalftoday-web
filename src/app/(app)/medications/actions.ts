"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { medicationSchema } from "@/lib/validations";
import type { MedicationFrequency } from "@/types/medication";

export interface MedicationActionInput {
  name: string;
  dosage?: string;
  frequency?: MedicationFrequency;
  prescribing_doctor?: string;
  pharmacy?: string;
  refill_due_date?: string;
  notes?: string;
}

export async function createMedication(data: MedicationActionInput) {
  const parsed = medicationSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("medications").insert({
    user_id: user.id,
    name: data.name,
    dosage: data.dosage?.trim() || null,
    frequency: data.frequency || null,
    prescribing_doctor: data.prescribing_doctor?.trim() || null,
    pharmacy: data.pharmacy?.trim() || null,
    refill_due_date: data.refill_due_date || null,
    notes: data.notes?.trim() || null,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/medications");
  revalidatePath("/dashboard");
}

export async function updateMedication(id: string, data: MedicationActionInput) {
  const parsed = medicationSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("medications")
    .update({
      name: data.name,
      dosage: data.dosage?.trim() || null,
      frequency: data.frequency || null,
      prescribing_doctor: data.prescribing_doctor?.trim() || null,
      pharmacy: data.pharmacy?.trim() || null,
      refill_due_date: data.refill_due_date || null,
      notes: data.notes?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/medications");
  revalidatePath("/dashboard");
}

export async function deleteMedication(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("medications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/medications");
  revalidatePath("/dashboard");
}
