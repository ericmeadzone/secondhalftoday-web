"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Optional class for the content wrapper (e.g. max-w-xl for wider modals) */
  contentClassName?: string;
}

export function Modal({ isOpen, onClose, title, children, contentClassName }: ModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      <div
        className="absolute inset-0 bg-black/35"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={`relative w-full rounded-[var(--radius-xl)] border border-[var(--color-border-light)] bg-white shadow-[var(--shadow-modal)] ${contentClassName ?? "max-w-[340px]"}`}>
        {title && (
          <div className="flex items-center justify-between border-b border-[var(--color-border-light)] px-4 py-3">
            <h2 id="modal-title" className="font-[var(--font-display)] text-[19px] font-semibold text-[var(--color-text-primary)]">
              {title}
            </h2>
            <Button type="button" variant="ghost" size="sm" onClick={onClose} aria-label="Close">
              <X className="h-5 w-5" />
            </Button>
          </div>
        )}
        <div className="px-4 py-4">{children}</div>
      </div>
    </div>
  );
}
