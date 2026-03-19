import { createAdminClient } from "@/lib/supabase/admin";
import { RedeemClient } from "./RedeemClient";

export default async function GiftRedeemPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const code = (params.code || "").trim().toUpperCase();
  if (!code) {
    return <p className="p-8 text-[16px]">Missing gift code.</p>;
  }
  const admin = createAdminClient();
  const { data: gift } = await admin
    .from("gift_purchases")
    .select("buyer_name, plan, recipient_name, recipient_email")
    .eq("gift_code", code)
    .maybeSingle();
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <RedeemClient
        code={code}
        buyerName={gift?.buyer_name}
        plan={(gift?.plan as "personal" | "family" | null) ?? null}
        prefillName={gift?.recipient_name}
        prefillEmail={gift?.recipient_email}
      />
    </div>
  );
}
