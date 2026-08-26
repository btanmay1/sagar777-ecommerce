"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Button } from "@/components/ui/button";
import { cn, formatINR } from "@/lib/utils";

export function MobileStickyBar({
  price,
  ctaLabel,
  disabled,
  wishlisted,
  onWishlistToggle,
  onCtaClick,
  ctaHref,
}: {
  price: number;
  ctaLabel: string;
  disabled?: boolean;
  wishlisted: boolean;
  onWishlistToggle: () => void;
  onCtaClick?: () => void;
  ctaHref?: string;
}) {
  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-ink/10 bg-shell/95 backdrop-blur px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <button
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        onClick={onWishlistToggle}
        className="p-3 border border-ink/20 shrink-0"
      >
        <Heart
          size={ICON_SIZE.md}
          className={cn(wishlisted ? "fill-wine-600 text-wine-600" : "text-ink")}
        />
      </button>
      <span className="text-sm font-medium text-ink shrink-0">
        {formatINR(price)}
      </span>
      {ctaHref ? (
        <Button asChild variant="primary" className="flex-1" disabled={disabled}>
          <Link href={ctaHref}>{ctaLabel}</Link>
        </Button>
      ) : (
        <Button
          variant="primary"
          className="flex-1"
          disabled={disabled}
          onClick={onCtaClick}
        >
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}
