"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { documentRecordSchema } from "@/lib/validations";
import type { DocumentCategory } from "@/types/document-record";

export interface DocumentRecordActionInput {
  name: string;
  category: DocumentCategory;
  storage_location: string;
  who_has_copy?: string;
  notes?: string;
}

export async function createDocumentRecord(data: DocumentRecordActionInput) {
  const parsed = documentRecordSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("document_records").insert({
    user_id: user.id,
    name: data.name,
    category: data.category,
    storage_location: data.storage_location,
    who_has_copy: data.who_has_copy?.trim() || null,
    notes: data.notes?.trim() || null,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/documents");
}

export async function updateDocumentRecord(id: string, data: DocumentRecordActionInput) {
  const parsed = documentRecordSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("document_records")
    .update({
      name: data.name,
      category: data.category,
      storage_location: data.storage_location,
      who_has_copy: data.who_has_copy?.trim() || null,
      notes: data.notes?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/documents");
}

export async function deleteDocumentRecord(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("document_records")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/documents");
}
