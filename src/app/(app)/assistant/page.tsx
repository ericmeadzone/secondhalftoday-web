import { AssistantChat } from "@/components/assistant/AssistantChat";

export default function AssistantPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Assistant</h1>
      <p className="mt-2 text-[16px] text-slate-700">
        Ask anything about your schedule, medications, home tasks, documents, contacts, and recent scam checks.
      </p>
      <div className="mt-5 h-[calc(100vh-220px)] min-h-[520px]">
        <AssistantChat mode="page" />
      </div>
    </div>
  );
}
