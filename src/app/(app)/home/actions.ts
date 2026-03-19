"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { HomeProjectCategory } from "@/types/home";
import { HOME_TEMPLATES } from "@/lib/home-templates";

export async function createHomeProject(data: {
  name: string;
  category: HomeProjectCategory;
  dueDate?: string;
  notes?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("home_projects").insert({
    user_id: user.id,
    name: data.name,
    category: data.category,
    due_date: data.dueDate ?? null,
    notes: data.notes ?? null,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/home");
}

export async function toggleHomeProjectComplete(id: string, completed: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("home_projects")
    .update({ completed })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/home");
}

export async function deleteHomeProject(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("home_projects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/home");
  revalidatePath("/dashboard");
}

export async function applyHomeTemplate(templateId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const template = HOME_TEMPLATES.find((t) => t.id === templateId);
  if (!template) throw new Error("Template not found");

  const rows = template.items.map((item) => ({
    user_id: user.id,
    name: item.name,
    category: item.category,
    notes: item.notes ?? null,
    due_date: null,
  }));

  const { error } = await supabase.from("home_projects").insert(rows);

  if (error) throw new Error(error.message);
  revalidatePath("/home");
}
