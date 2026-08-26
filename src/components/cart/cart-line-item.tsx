"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Minus, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { JaaliPattern } from "@/components/layout/motif";
import { removeCartItemAction, updateCartQuantityAction } from "@/app/actions/cart";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn, formatINR } from "@/lib/utils";
import type { CartLine } from "@/lib/account/types";

export function CartLineItem({ line }: { line: CartLine }) {
  const [quantity, setQuantity] = useState(line.quantity);
  const [isPending, startTransition] = useTransition();
  const [removed, setRemoved] = useState(false);

  const unavailable = !line.variantActive || line.stockStatus === "out_of_stock";
  const atMaxAvailable = line.stockStatus !== "out_of_stock" && quantity >= line.available;

  const changeQuantity = (next: number) => {
    if (next < 1 || next > 10 || next > line.available) return;
    setQuantity(next);
    startTransition(async () => {
      await updateCartQuantityAction(line.cartItemId, next);
    });
  };

  const remove = () => {
    setRemoved(true);
    startTransition(async () => {
      await removeCartItemAction(line.cartItemId);
    });
  };

  if (removed) return null;

  return (
    <div
      className={cn(
        "flex gap-4 md:gap-5 py-6 border-b border-ink/10 transition-opacity",
        isPending && "opacity-60"
      )}
    >
      <Link
        href={`/products/${line.slug}`}
        className="relative w-20 h-24 md:w-28 md:h-32 shrink-0 overflow-hidden bg-shell-deep"
      >
        {line.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- storage-hosted, variable dimensions
          <img
            src={line.imageUrl}
            alt={line.name}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <JaaliPattern className="text-shell" opacity={0.16} />
        )}
      </Link>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/products/${line.slug}`}
              className="text-sm text-ink hover:text-wine-600 transition-colors line-clamp-2"
            >
              {line.name}
            </Link>
            {(line.size || line.color) && (
              <p className="text-xs text-ink-soft mt-1">
                {[line.color, line.size].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Remove from bag"
            onClick={remove}
            disabled={isPending}
            className="shrink-0 p-3 -m-2 text-ink-soft hover:text-wine-600 transition-colors"
          >
            <X size={ICON_SIZE.md} />
          </button>
        </div>

        {unavailable ? (
          <Badge variant="muted" className="mt-2 w-fit">
            No longer available
          </Badge>
        ) : line.stockStatus === "low_stock" ? (
          <Badge variant="ink" className="mt-2 w-fit">
            Only {line.available} left
          </Badge>
        ) : null}

        <div className="flex flex-wrap items-end justify-between gap-2 mt-auto pt-3">
          <div
            className={cn(
              "flex items-center border border-ink/20",
              unavailable && "pointer-events-none opacity-40"
            )}
          >
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => changeQuantity(quantity - 1)}
              disabled={isPending || quantity <= 1}
              className="p-3 text-ink hover:text-wine-600 disabled:opacity-30 transition-colors"
            >
              <Minus size={ICON_SIZE.xs} />
            </button>
            <span className="w-8 text-center text-sm text-ink tabular-nums">{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => changeQuantity(quantity + 1)}
              disabled={isPending || atMaxAvailable}
              className="p-3 text-ink hover:text-wine-600 disabled:opacity-30 transition-colors"
            >
              <Plus size={ICON_SIZE.xs} />
            </button>
          </div>

          <div className="text-right">
            <p className="text-sm text-ink">{formatINR(line.price * quantity)}</p>
            {line.mrp > line.price && (
              <p className="text-xs text-ink-soft/60 line-through">
                {formatINR(line.mrp * quantity)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
