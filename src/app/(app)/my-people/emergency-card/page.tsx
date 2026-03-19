import { createClient } from "@/lib/supabase/server";
import { EmergencyCardEditorClient } from "@/components/people/EmergencyCardEditorClient";
import { updateEmergencyCardProfile } from "./actions";

export default async function EmergencyCardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: contactsData }, { data: medicationsData }] = await Promise.all([
    user
      ? supabase
          .from("profiles")
          .select("full_name, date_of_birth, blood_type, home_address, known_allergies, medical_conditions, primary_doctor, health_insurance, emergency_additional_notes, emergency_contact_priority")
          .eq("id", user.id)
          .maybeSingle()
      : { data: null },
    user
      ? supabase
          .from("family_members")
          .select("id, user_id, email, name, relationship, phone, roles, notes, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true })
      : { data: null },
    user
      ? supabase
          .from("medications")
          .select("*")
          .eq("user_id", user.id)
          .order("name", { ascending: true })
      : { data: null },
  ]);

  return (
    <EmergencyCardEditorClient
      profile={profile}
      contacts={contactsData ?? []}
      medications={medicationsData ?? []}
      onSave={updateEmergencyCardProfile}
    />
  );
}
