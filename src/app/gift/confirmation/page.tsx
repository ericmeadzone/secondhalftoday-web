import { GiftConfirmationClient } from "./GiftConfirmationClient";

export default async function GiftConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const params = await searchParams;
  const sessionId = params.session_id;
  if (!sessionId) {
    return <p className="p-8 text-[16px]">Missing checkout session.</p>;
  }

  const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";
  const res = await fetch(`${origin}/api/gift/confirm?session_id=${encodeURIComponent(sessionId)}`, {
    cache: "no-store",
  });
  const payload = await res.json();
  if (!res.ok || !payload?.ok || !payload?.data?.gift) {
    return <p className="p-8 text-[16px]">{payload?.error || "Could not confirm this gift yet."}</p>;
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <GiftConfirmationClient gift={payload.data.gift} />
    </div>
  );
}
