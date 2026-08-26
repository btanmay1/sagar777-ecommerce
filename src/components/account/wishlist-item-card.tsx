"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JaaliPattern } from "@/components/layout/motif";
import { moveToBagAction, removeFromWishlistAction } from "@/app/actions/wishlist";
import { ICON_SIZE } from "@/lib/design-tokens";
import { formatINR } from "@/lib/utils";
import type { WishlistEntry } from "@/lib/account/types";

export function WishlistItemCard({ entry }: { entry: WishlistEntry }) {
  const { product } = entry;
  const [isPending, startTransition] = useTransition();
  const [removed, setRemoved] = useState(false);
  const [moved, setMoved] = useState(false);
  const [needsSelection, setNeedsSelection] = useState(false);

  const image = product.images[0];
  const discount =
    product.mrp > product.price
      ? Math.round((1 - product.price / product.mrp) * 100)
      : 0;

  const remove = () => {
    setRemoved(true);
    startTransition(async () => {
      await removeFromWishlistAction(entry.wishlistId);
    });
  };

  const moveToBag = () => {
    startTransition(async () => {
      const result = await moveToBagAction(entry.wishlistId, product.id);
      if (result.needsSelection) {
        setNeedsSelection(true);
      } else if (!result.error) {
        setMoved(true);
      }
    });
  };

  if (removed) return null;

  return (
    <div>
      <div className="relative aspect-[4/5] mb-3 overflow-hidden bg-shell-deep">
        <Link href={`/products/${product.slug}`} className="absolute inset-0 block">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- storage-hosted, variable dimensions
            <img
              src={image.url}
              alt={image.altText ?? product.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <JaaliPattern className="text-shell" opacity={0.16} />
          )}
        </Link>

        {product.stockStatus === "out_of_stock" && (
          <div className="pointer-events-none absolute top-3 left-3">
            <Badge variant="muted">Sold out</Badge>
          </div>
        )}

        <button
          type="button"
          aria-label="Remove from wishlist"
          onClick={remove}
          disabled={isPending}
          className="absolute top-3 right-3 z-10 p-2.5 bg-shell/90 hover:bg-shell transition-colors"
        >
          <X size={ICON_SIZE.sm} className="text-ink" />
        </button>
      </div>

      <Link href={`/products/${product.slug}`} className="block">
        <p className="text-sm text-ink hover:text-wine-600 transition-colors line-clamp-1">
          {product.name}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 mb-3">
          <span className="text-sm font-medium text-ink">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <span className="text-xs text-ink-soft/60 line-through">
              {formatINR(product.mrp)}
            </span>
          )}
          {discount > 0 && <span className="text-xs text-wine-800">{discount}% off</span>}
        </div>
      </Link>

      {moved ? (
        <p className="text-xs text-emerald-600">Moved to your bag</p>
      ) : needsSelection ? (
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={`/products/${product.slug}`}>Select Options</Link>
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          disabled={isPending || product.stockStatus === "out_of_stock"}
          onClick={moveToBag}
        >
          {product.stockStatus === "out_of_stock" ? "Out of Stock" : "Move to Bag"}
        </Button>
      )}
    </div>
  );
}
