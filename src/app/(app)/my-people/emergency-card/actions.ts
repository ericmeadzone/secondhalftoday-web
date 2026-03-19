"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface EmergencyCardProfileInput {
  full_name: string;
  date_of_birth?: string;
  blood_type?: string;
  home_address?: string;
  known_allergies?: string;
  medical_conditions?: string;
  primary_doctor?: string;
  health_insurance?: string;
  emergency_additional_notes?: string;
  emergency_contact_priority?: string[];
}

export async function updateEmergencyCardProfile(data: EmergencyCardProfileInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: data.full_name?.trim() || null,
      date_of_birth: data.date_of_birth || null,
      blood_type: data.blood_type || null,
      home_address: data.home_address?.trim() || null,
      known_allergies: data.known_allergies?.trim() || null,
      medical_conditions: data.medical_conditions?.trim() || null,
      primary_doctor: data.primary_doctor?.trim() || null,
      health_insurance: data.health_insurance?.trim() || null,
      emergency_additional_notes: data.emergency_additional_notes?.trim() || null,
      emergency_contact_priority: data.emergency_contact_priority ?? [],
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/my-people/emergency-card");
  revalidatePath("/people");
  revalidatePath("/settings");
}
