import { createClient } from "@/lib/supabase/server";
import { DocumentsVaultClient } from "@/components/modules/DocumentsVaultClient";
import {
  createDocumentRecord,
  deleteDocumentRecord,
  updateDocumentRecord,
} from "./actions";

export default async function DocumentsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: recordsData }, { data: familyMembersData }] = await Promise.all([
    user
      ? supabase
          .from("document_records")
          .select("*")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
      : { data: null },
    user
      ? supabase
          .from("family_members")
          .select("id, user_id, email, name, relationship, phone, roles, notes, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true })
      : { data: null },
  ]);

  const firstName =
    user?.user_metadata?.first_name ||
    user?.user_metadata?.full_name?.split(" ")?.[0] ||
    user?.email?.split("@")[0] ||
    "User";

  return (
    <DocumentsVaultClient
      records={recordsData ?? []}
      familyMembers={familyMembersData ?? []}
      userFirstName={firstName}
      onCreate={createDocumentRecord}
      onUpdate={updateDocumentRecord}
      onDelete={deleteDocumentRecord}
    />
  );
}
