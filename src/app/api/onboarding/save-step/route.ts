import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { apiError, apiOk } from "@/lib/api-response";
import { createAdminClient } from "@/lib/supabase/admin";

interface PostgrestLikeError {
  code?: string;
  message?: string;
}

function extractMissingColumn(error: PostgrestLikeError): string | null {
  const msg = error.message ?? "";
  const doubleQuotedMatch = msg.match(/column\s+"([^"]+)"/i);
  if (doubleQuotedMatch?.[1]) return doubleQuotedMatch[1];
  const singleQuotedMatch = msg.match(/'([^']+)'\s+column/i);
  if (singleQuotedMatch?.[1]) return singleQuotedMatch[1];
  const bareQuotedMatch = msg.match(/'([^']+)'/);
  return bareQuotedMatch?.[1] ?? null;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === "object" && error !== null) {
    const maybeMessage = (error as { message?: unknown }).message;
    if (typeof maybeMessage === "string" && maybeMessage.trim()) {
      return maybeMessage;
    }
  }
  return "Failed to save step";
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const supabase = await createClient();
    let admin: ReturnType<typeof createAdminClient> | null = null;
    try {
      admin = createAdminClient();
    } catch {
      admin = null;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return apiError("Unauthorized", 401, "UNAUTHORIZED");
    const authUser = user;

    const step = Math.min(6, Math.max(1, Number(payload?.step ?? 1)));
    const type = String(payload?.type ?? "");
    const data = payload?.data ?? {};
    const allowedTypes = new Set(["profile", "contact", "home_task", "appointment", "step", "complete"]);
    if (!allowedTypes.has(type)) {
      return apiError("Invalid step type", 400, "INVALID_STEP_TYPE");
    }

    async function tryUpsertProfile(values: Record<string, unknown>) {
      if (admin) {
        const { error } = await admin.from("profiles").upsert(
          {
            id: authUser.id,
            email: authUser.email ?? null,
            ...values,
          },
          { onConflict: "id" }
        );
        if (!error) {
          return null;
        }
        return error;
      }

      const { error } = await supabase
        .from("profiles")
        .update(values)
        .eq("id", authUser.id);
      if (!error) {
        return null;
      }
      return error;
    }

    async function upsertProfile(values: Record<string, unknown>) {
      const patch: Record<string, unknown> = { ...values };
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const error = await tryUpsertProfile(patch);
        if (!error) {
          return;
        }

        // If DB is missing a newly added profile column, drop it and retry.
        const missingColumn = extractMissingColumn(error as PostgrestLikeError);
        if (missingColumn && missingColumn in patch) {
          delete patch[missingColumn];
          continue;
        }

        throw error;
      }

      throw new Error("Unable to save profile fields.");
    }

    async function insertFamilyMember(values: Record<string, unknown>) {
      const patch: Record<string, unknown> = { ...values };
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const { error } = await supabase.from("family_members").insert(patch);
        if (!error) {
          return;
        }

        const missingColumn = extractMissingColumn(error as PostgrestLikeError);
        if (missingColumn && missingColumn in patch) {
          delete patch[missingColumn];
          continue;
        }

        throw error;
      }

      throw new Error("Unable to save family member fields.");
    }

    if (type === "profile") {
      const firstName = typeof data.firstName === "string" ? data.firstName.trim() : "";
      const lastName = typeof data.lastName === "string" ? data.lastName.trim() : "";
      const fullName = [firstName, lastName].filter(Boolean).join(" ");
      try {
        await upsertProfile({
          full_name: fullName || null,
          date_of_birth: typeof data.dateOfBirth === "string" ? data.dateOfBirth : null,
          blood_type: typeof data.bloodType === "string" ? data.bloodType : null,
          city_town: typeof data.cityTown === "string" ? data.cityTown.trim() : null,
          onboarding_step: Math.max(step, 2),
        });
      } catch {
        // Do not block onboarding for optional profile fields.
        // Keep progress moving, and user can update details later.
        await upsertProfile({ onboarding_step: Math.max(step, 2) });
      }
    }

    if (type === "contact") {
      const name = typeof data.name === "string" ? data.name.trim() : "";
      const relationship = typeof data.relationship === "string" ? data.relationship.trim() : "";
      if (name) {
        await insertFamilyMember({
          user_id: authUser.id,
          name,
          relationship: relationship || "Family",
          phone: typeof data.phone === "string" ? data.phone.trim() : null,
          email: typeof data.email === "string" ? data.email.trim().toLowerCase() : "",
          roles: data.sendWeekly === true ? ["receives_updates"] : [],
          notes: null,
        });
      }
      await upsertProfile({ onboarding_step: Math.max(step, 3) });
    }

    if (type === "home_task") {
      const taskName = typeof data.name === "string" ? data.name.trim() : "";
      if (taskName) {
        const { error: projectInsertError } = await supabase.from("home_projects").insert({
          user_id: authUser.id,
          name: taskName,
          category: "other",
          due_date: typeof data.dueDate === "string" ? data.dueDate : null,
          notes: null,
        });
        if (projectInsertError) {
          throw projectInsertError;
        }
      }
      await upsertProfile({ onboarding_step: Math.max(step, 5) });
    }

    if (type === "appointment") {
      const title = typeof data.title === "string" ? data.title.trim() : "";
      const startsAt = typeof data.startsAt === "string" ? data.startsAt : "";
      if (title && startsAt) {
        const { error: appointmentInsertError } = await supabase.from("appointments").insert({
          user_id: authUser.id,
          title,
          starts_at: startsAt,
          location: null,
          notes: null,
          repeat_notes: null,
        });
        if (appointmentInsertError) {
          throw appointmentInsertError;
        }
      }
      await upsertProfile({ onboarding_step: Math.max(step, 5) });
    }

    if (type === "step") {
      await upsertProfile({ onboarding_step: Math.max(step, 1) });
    }

    if (type === "complete") {
      await upsertProfile({ onboarding_complete: true, onboarding_step: 6 });
    }

    return apiOk();
  } catch (error) {
    const message = getErrorMessage(error);
    return apiError(message, 500, "SAVE_STEP_FAILED");
  }
}
