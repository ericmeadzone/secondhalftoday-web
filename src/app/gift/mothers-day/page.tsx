import { GiftFlowClient } from "../GiftFlowClient";

export default function MothersDayGiftPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg-page)]">
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="font-[var(--font-display)] text-[42px]">The best Mother&apos;s Day gift — peace of mind</h1>
        <div className="mt-6">
          <GiftFlowClient initialOccasion="Mother's Day" />
        </div>
      </div>
    </div>
  );
}
