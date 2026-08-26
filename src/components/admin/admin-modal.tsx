"use client";

import * as React from "react";
import { X } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";

export function AdminModal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <button
        aria-label="Close"
        className="fixed inset-0 bg-ink/60"
        onClick={onClose}
      />
      <div className="sagar-card relative z-10 w-full max-w-md p-6">
        <div className="mb-5 flex items-center justify-between">
          <p className="font-[family-name:var(--font-display)] text-lg text-ink">{title}</p>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="p-1 text-ink-soft hover:text-ink"
          >
            <X size={ICON_SIZE.md} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
