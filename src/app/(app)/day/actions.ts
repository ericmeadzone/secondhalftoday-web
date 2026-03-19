"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { appointmentSchema } from "@/lib/validations";

export async function createAppointment(data: {
  title: string;
  starts_at: string;
  location?: string;
  notes?: string;
}) {
  const parsed = appointmentSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("appointments").insert({
    user_id: user.id,
    title: data.title,
    starts_at: data.starts_at,
    location: data.location ?? null,
    notes: data.notes ?? null,
    repeat_notes: null,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/day");
}

export async function updateAppointment(
  id: string,
  data: {
    title: string;
    starts_at: string;
    location?: string;
    notes?: string;
  }
) {
  const parsed = appointmentSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("appointments")
    .update({
      title: data.title,
      starts_at: data.starts_at,
      location: data.location ?? null,
      notes: data.notes ?? null,
      repeat_notes: null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/day");
  revalidatePath("/dashboard");
}

export async function deleteAppointment(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("appointments")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/day");
  revalidatePath("/dashboard");
}
