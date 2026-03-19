import { GiftFlowClient } from "../GiftFlowClient";

export default function FathersDayGiftPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg-page)]">
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="font-[var(--font-display)] text-[42px]">Give Dad the gift of staying organized</h1>
        <div className="mt-6">
          <GiftFlowClient initialOccasion="Father's Day" />
        </div>
      </div>
    </div>
  );
}
