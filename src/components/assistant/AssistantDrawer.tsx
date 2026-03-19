"use client";

import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { AssistantChat } from "./AssistantChat";

type AssistantOpenDetail = { question?: string };

export function AssistantDrawer() {
  const [open, setOpen] = useState(false);
  const [initialQuestion, setInitialQuestion] = useState<string | null>(null);

  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onOpen(e: Event) {
      const customEvent = e as CustomEvent<AssistantOpenDetail>;
      setInitialQuestion(customEvent.detail?.question ?? null);
      setOpen(true);
    }
    window.addEventListener("keydown", onEsc);
    window.addEventListener("assistant:open", onOpen as EventListener);
    return () => {
      window.removeEventListener("keydown", onEsc);
      window.removeEventListener("assistant:open", onOpen as EventListener);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        className="fixed bottom-4 right-4 z-30 inline-flex h-14 items-center gap-2 rounded-full border border-[var(--color-border-light)] bg-white px-5 text-[16px] font-semibold text-[var(--color-text-primary)] shadow-[var(--shadow-card)] hover:bg-[var(--color-bg-subtle)] sm:bottom-6 sm:right-6 sm:h-auto sm:min-h-[52px] sm:px-4"
        onClick={() => setOpen(true)}
      >
        <MessageCircle className="h-4 w-4" />
        💬 Ask a question
      </button>

      {open ? (
        <div className="fixed inset-0 z-40">
          <button
            type="button"
            aria-label="Close assistant drawer"
            className="absolute inset-0 bg-black/30"
            onClick={() => setOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 h-[100dvh] rounded-t-[18px] border border-[var(--color-border-light)] bg-white shadow-[var(--shadow-modal)] sm:bottom-6 sm:left-auto sm:right-6 sm:h-[60vh] sm:w-[min(680px,calc(100vw-3rem))] sm:rounded-[18px]">
            <div className="flex items-center justify-end border-b border-[var(--color-border-light)] px-2 py-1.5 sm:px-3 sm:py-2">
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--color-bg-subtle)] sm:h-9 sm:w-9"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-[calc(100%-49px)]">
              <AssistantChat mode="drawer" initialQuestion={initialQuestion} />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
