import { createClient } from "@/lib/supabase/server";
import { MyPeopleClient } from "@/components/people/MyPeopleClient";
import { createPerson, deletePerson, updatePerson } from "./actions";

export default async function PeoplePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: contactsData }, { data: medicationsData }, { data: profileData }] = await Promise.all([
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
    user
      ? supabase
          .from("profiles")
          .select("full_name, date_of_birth, blood_type, known_allergies")
          .eq("id", user.id)
          .maybeSingle()
      : { data: null },
  ]);

  return (
    <MyPeopleClient
      contacts={contactsData ?? []}
      medications={medicationsData ?? []}
      profile={profileData}
      onCreate={createPerson}
      onUpdate={updatePerson}
      onDelete={deletePerson}
    />
  );
}
