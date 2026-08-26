"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";
import { CompactLogo } from "@/components/brand/logo";

const primaryLinks = [
  { label: "New Arrivals", href: "/collections/new-arrivals" },
  { label: "Sarees", href: "/collections/sarees" },
  { label: "Suits", href: "/collections/suits" },
  { label: "Lehengas", href: "/collections/lehengas" },
  { label: "Anarkalis", href: "/collections/anarkalis" },
  { label: "Sale", href: "/collections/sale" },
];

/**
 * Full-height drawer navigation for mobile. Built on Radix Dialog so
 * focus trap, Escape-to-close, `aria-modal`, and focus return to the
 * trigger button are handled by a well-tested primitive rather than
 * hand-rolled — this is the accessibility backbone the brief asked for.
 */
export function MobileNavDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[1px] data-[state=open]:[animation:sagar-overlay-in_200ms_ease-out] data-[state=closed]:[animation:sagar-overlay-out_150ms_ease-in]"
        />
        <Dialog.Content
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex h-dvh w-[86vw] max-w-sm flex-col bg-shell",
            "shadow-[8px_0_32px_-16px_rgba(23,21,21,0.35)]",
            "data-[state=open]:[animation:sagar-drawer-in-left_220ms_ease-out]",
            "data-[state=closed]:[animation:sagar-drawer-out-left_180ms_ease-in]"
          )}
          aria-label="Site navigation"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-ink/10">
            <Dialog.Title asChild>
              <Link href="/" onClick={() => onOpenChange(false)}>
                <CompactLogo />
              </Link>
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close menu"
              className="p-2 -mr-2 text-ink hover:text-wine-600 transition-colors"
            >
              <X size={ICON_SIZE.lg} />
            </Dialog.Close>
          </div>

          <nav className="flex-1 overflow-y-auto px-5 py-2" aria-label="Primary">
            {primaryLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => onOpenChange(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block py-4 text-base tracking-wide border-b border-ink/5 transition-colors",
                    active ? "text-wine-600" : "text-ink hover:text-wine-600"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="px-5 py-4 border-t border-ink/10">
            <Link
              href="/account"
              onClick={() => onOpenChange(false)}
              className="block py-3 text-sm tracking-wide text-ink-soft hover:text-wine-600 transition-colors"
            >
              Account
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
