import { GiftFlowClient } from "../GiftFlowClient";

export default function HolidayGiftPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg-page)]">
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="font-[var(--font-display)] text-[42px]">The gift that keeps them safe and organized all year</h1>
        <div className="mt-6">
          <GiftFlowClient initialOccasion="Christmas / Holiday" />
        </div>
      </div>
    </div>
  );
}
