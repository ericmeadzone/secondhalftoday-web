"use client";

interface AskAssistantLinkProps {
  question: string;
  label?: string;
  className?: string;
}

export function AskAssistantLink({
  question,
  label = "Ask my assistant →",
  className = "",
}: AskAssistantLinkProps) {
  return (
    <button
      type="button"
      className={`text-[15px] font-medium text-amber-800 underline underline-offset-2 hover:text-amber-900 ${className}`}
      onClick={() => {
        window.dispatchEvent(
          new CustomEvent("assistant:open", { detail: { question } })
        );
      }}
    >
      {label}
    </button>
  );
}
