"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AlertTriangle } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = true,
  pending = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  pending?: boolean;
  onConfirm: () => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/50 data-[state=open]:[animation:sagar-overlay-in_200ms_ease-out] data-[state=closed]:[animation:sagar-overlay-out_150ms_ease-in]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 border border-ink/10 bg-shell p-6 focus:outline-none"
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center",
                destructive ? "bg-wine-50 text-wine-600" : "bg-gold-50 text-gold-600"
              )}
            >
              <AlertTriangle size={ICON_SIZE.md} />
            </div>
            <div className="flex-1">
              <DialogPrimitive.Title className="font-[family-name:var(--font-display)] text-lg text-ink">
                {title}
              </DialogPrimitive.Title>
              <p className="mt-1.5 text-sm text-ink-soft leading-relaxed">{description}</p>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <DialogPrimitive.Close asChild>
              <Button type="button" variant="outline" size="sm" disabled={pending}>
                Cancel
              </Button>
            </DialogPrimitive.Close>
            <Button
              type="button"
              size="sm"
              disabled={pending}
              onClick={onConfirm}
              className={destructive ? "bg-wine-600 hover:bg-wine-800 text-shell" : undefined}
            >
              {pending ? "Working…" : confirmLabel}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
