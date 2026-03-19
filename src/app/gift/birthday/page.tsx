import { GiftFlowClient } from "../GiftFlowClient";

export default function BirthdayGiftPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg-page)]">
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="font-[var(--font-display)] text-[42px]">A birthday gift they&apos;ll use every single day</h1>
        <div className="mt-6">
          <GiftFlowClient initialOccasion="Birthday" />
        </div>
      </div>
    </div>
  );
}
