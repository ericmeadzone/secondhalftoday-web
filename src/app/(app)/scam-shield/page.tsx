import { createClient } from "@/lib/supabase/server";
import ScamShieldClient from "./ScamShieldClient";

export default async function ScamShieldPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { data: scansData },
    { data: familyMembersData },
  ] = await Promise.all([
    user
      ? await supabase
          .from("scam_checks")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(10)
      : { data: null },
    user
      ? await supabase
          .from("family_members")
          .select("id, user_id, email, name, relationship, phone, roles, notes, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true })
      : { data: null },
  ]);
  const scans = scansData ?? [];
  const familyMembers = familyMembersData ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Scam Shield</h1>
      <p className="mt-2 text-[15px] text-slate-700">
        Paste any suspicious email or message below and we&apos;ll check it for scams. Your scans are always private.
      </p>
      <div className="mt-4 rounded-lg border-2 border-amber-200 bg-amber-50 px-4 py-2.5" role="region" aria-label="Important notice">
        <p className="text-[15px] font-medium text-amber-900">
          This is guidance only.
        </p>
        <p className="mt-1 text-[15px] text-amber-800">
          Do not send money or share personal information until you have verified things independently.
        </p>
      </div>

      <div className="mt-10">
        <ScamShieldClient scans={scans} familyMembers={familyMembers} />
      </div>
    </div>
  );
}
