"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

type ChatRole = "user" | "assistant";

interface ChatMessage {
  role: ChatRole;
  content: string;
}

interface AssistantChatProps {
  mode: "drawer" | "page";
  initialQuestion?: string | null;
}

const SUGGESTED_QUESTIONS = [
  "What's on my schedule this week?",
  "Do I have any medication refills due?",
  "What home tasks are overdue?",
  "What did I record for my important documents?",
  "Who are my emergency contacts?",
  "Have I had any suspicious emails recently?",
];

const PRIVACY_KEY = "assistant-privacy-notice-dismissed-v1";

export function AssistantChat({ mode, initialQuestion = null }: AssistantChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPrivacyNotice, setShowPrivacyNotice] = useState(false);
  const [lastUserMessage, setLastUserMessage] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      setShowPrivacyNotice(localStorage.getItem(PRIVACY_KEY) !== "1");
    } catch {
      setShowPrivacyNotice(true);
    }
  }, []);

  useEffect(() => {
    if (!initialQuestion) return;
    if (messages.length > 0) return;
    void sendMessage(initialQuestion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isLoading]);

  const canSend = input.trim().length > 0 && !isLoading;
  const cappedMessages = useMemo(() => messages.slice(-10), [messages]);

  async function sendMessage(content: string) {
    const text = content.trim();
    if (!text || isLoading) return;
    setError(null);
    setInput("");
    setIsLoading(true);
    setLastUserMessage(text);

    const nextMessages = [...cappedMessages, { role: "user" as const, content: text }].slice(-10);
    setMessages(nextMessages);

    try {
      const res = await fetch("/api/assistant-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        data?: { reply?: string };
        error?: string;
      };
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "I had trouble connecting just now. Please try again in a moment.");
      }
      const reply = data.data?.reply?.trim() || "I had trouble connecting just now. Please try again in a moment.";
      setMessages((prev) =>
        [...prev, { role: "assistant" as const, content: reply }].slice(-10)
      );
    } catch {
      setError("I had trouble connecting just now. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        void sendMessage(input);
      }
    }
  }

  return (
    <div className={`flex h-full flex-col ${mode === "page" ? "rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white" : ""}`}>
      <div className="flex items-center justify-between border-b border-[var(--color-border-light)] px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-brand-primary-bg)] text-[var(--color-brand-primary-dark)]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[17px] font-semibold text-[var(--color-text-primary)]">Ask Second Half Today</p>
            <p className="text-[14px] text-[var(--color-text-muted)]">Warm, private help based on your account</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setMessages([]);
            setError(null);
          }}
          className="text-[14px] text-[var(--color-text-muted)] underline underline-offset-2 hover:text-[var(--color-text-secondary)]"
        >
          New conversation
        </button>
      </div>

      {showPrivacyNotice && (
        <div className="mx-3 mt-2 rounded-[var(--radius-md)] border border-[var(--color-border-light)] bg-[var(--color-bg-subtle)] px-3 py-2 sm:mx-4 sm:mt-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[14px] text-[var(--color-text-secondary)]">
              🔒 Your personal information is only used to answer your questions and is never stored by the AI or shared with anyone.
            </p>
            <button
              type="button"
              className="shrink-0 rounded border border-[var(--color-border-medium)] px-2 py-1 text-[12px]"
              onClick={() => {
                setShowPrivacyNotice(false);
                try {
                  localStorage.setItem(PRIVACY_KEY, "1");
                } catch {
                  // ignore storage failures
                }
              }}
            >
              Got it
            </button>
          </div>
        </div>
      )}

      <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3 sm:px-4 sm:py-4">
        {messages.length === 0 ? (
          <div>
            <p className="mb-3 text-[16px] text-[var(--color-text-secondary)]">Try one of these:</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="h-9 shrink-0 rounded-full bg-[var(--color-bg-subtle)] px-4 text-[14px] text-[var(--color-text-secondary)] whitespace-nowrap hover:bg-[var(--color-border-light)]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((message, idx) => (
          <div
            key={`${message.role}-${idx}-${message.content.slice(0, 24)}`}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-[16px] px-4 py-3 text-[16px] leading-[1.65] ${
                message.role === "user"
                  ? "bg-[#FFF3E0] text-[var(--color-text-primary)]"
                  : "border border-[var(--color-border-light)] bg-white text-[var(--color-text-primary)]"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isLoading ? (
          <div className="flex justify-start">
            <div className="rounded-[16px] border border-[var(--color-border-light)] bg-white px-4 py-3 text-[16px] text-[var(--color-text-secondary)]">
              <span className="inline-flex items-center gap-1">
                Second Half Today is thinking
                <span className="animate-pulse">.</span>
                <span className="animate-pulse [animation-delay:120ms]">.</span>
                <span className="animate-pulse [animation-delay:240ms]">.</span>
              </span>
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-3">
            <p className="text-[15px] text-[var(--color-danger-text)]">{error}</p>
            <div className="mt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (lastUserMessage) void sendMessage(lastUserMessage);
                }}
              >
                Try again
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      <form onSubmit={onSubmit} className="border-t border-[var(--color-border-light)] p-2.5 sm:p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask anything about your day, health, home, or documents…"
            className="min-h-[52px] w-full rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-3 py-2 text-[17px] leading-[1.5] focus:border-[var(--color-brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-primary-bg)]"
            rows={2}
          />
          <Button type="submit" disabled={!canSend}>
            Send →
          </Button>
        </div>
      </form>
    </div>
  );
}
