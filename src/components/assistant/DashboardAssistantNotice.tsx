import { AskAssistantLink } from "@/components/assistant/AskAssistantLink";

interface DashboardAssistantNoticeProps {
  message: string;
  question: string;
}

export function DashboardAssistantNotice({
  message,
  question,
}: DashboardAssistantNoticeProps) {
  return (
    <div className="mt-4 rounded-[var(--radius-lg)] border border-amber-200 bg-amber-50 px-4 py-3">
      <p className="text-[15px] text-amber-900">
        <span className="font-semibold">Your assistant noticed… </span>
        {message}{" "}
        <AskAssistantLink question={question} />
      </p>
    </div>
  );
}
