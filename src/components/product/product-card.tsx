"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { JaaliPattern } from "@/components/layout/motif";
import { useWishlistToggle } from "@/lib/hooks/use-wishlist-toggle";
import { ViewCursor } from "@/components/motion/view-cursor";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn, formatINR } from "@/lib/utils";

/**
 * Minimal shape ProductCard needs — deliberately not tied to DemoProduct
 * or CatalogProduct so it can render either the homepage's demo data or
 * real catalog products (src/lib/catalog) without an adapter layer.
 */
export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  price: number;
  mrp: number;
  /** Placeholder background color, used when no real photo exists yet. */
  swatch?: string;
  imageUrl?: string;
  /**
   * Second product photo, if one exists — swapped in on hover so the
   * card gives a second glimpse (e.g. a detail or back view) without
   * leaving the grid. Purely a nice-to-have; omitted entirely for demo
   * products / single-photo listings, which just keep the static zoom.
   */
  secondImageUrl?: string;
  isNew?: boolean;
  isBestseller?: boolean;
  /**
   * Low remaining stock on the piece — surfaces as the LIMITED badge.
   * Derived server-side from the same available/low_stock_threshold
   * comparison the product page already uses; never a separate flag to
   * maintain by hand.
   */
  isLimited?: boolean;
  inStock: boolean;
  /**
   * Small tracked caption above the name (e.g. fabric — "Pure Silk").
   * Optional and only passed where the data actually exists, so this
   * stays honest rather than inventing a label.
   */
  eyebrow?: string;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { wishlisted, toggle } = useWishlistToggle(product.id);
  const discount =
    product.mrp > product.price
      ? Math.round((1 - product.price / product.mrp) * 100)
      : 0;

  // Exactly one merchandising badge — stacking NEW + BESTSELLER + SALE
  // on the same corner is exactly the clutter the brief asks to avoid.
  // Sold out always wins since it overrides purchase intent entirely.
  const badge = !product.inStock
    ? { label: "Sold out", variant: "muted" as const }
    : discount > 0
      ? { label: `-${discount}%`, variant: "sale" as const }
      : product.isLimited
        ? { label: "Limited", variant: "ink" as const }
        : product.isNew
          ? { label: "New", variant: "wine" as const }
          : product.isBestseller
            ? { label: "Bestseller", variant: "gold" as const }
            : null;

  return (
    <div className="group">
      <div
        className="relative aspect-[4/5] mb-3 overflow-hidden bg-shell-deep transition-shadow duration-300 group-hover:shadow-[var(--shadow-gold-glow)]"
      >
        <Link
          href={`/products/${product.slug}`}
          aria-label={product.name}
          className="absolute inset-0 block"
          style={!product.imageUrl ? { backgroundColor: product.swatch ?? "#efe5d3" } : undefined}
        >
          {product.imageUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- storage-hosted, dimensions vary per upload */}
              <img
                src={product.imageUrl}
                alt={product.name}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover object-top transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.06]",
                  product.secondImageUrl && "group-hover:opacity-0"
                )}
                loading="lazy"
              />
              {product.secondImageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- storage-hosted, dimensions vary per upload
                <img
                  src={product.secondImageUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                  loading="lazy"
                />
              )}
            </>
          ) : (
            <JaaliPattern className="text-shell" opacity={0.16} />
          )}
        </Link>

        {product.imageUrl && <ViewCursor />}

        {badge && (
          <div className="pointer-events-none absolute top-3 left-3">
            <Badge variant={badge.variant}>{badge.label}</Badge>
          </div>
        )}

        <button
          type="button"
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
          onClick={() => toggle()}
          className={cn(
            "absolute top-3 right-3 z-10 p-2.5 bg-shell/90 hover:bg-shell transition-[opacity,transform,background-color] duration-300 ease-out delay-75",
            // Always visible on touch (no hover state to reveal it);
            // on pointer devices it fades/rises in with the rest of
            // the card's hover state so it reads as an intentional
            // reveal rather than a permanently-cluttered corner.
            wishlisted
              ? "opacity-100 translate-y-0"
              : "max-md:opacity-100 max-md:translate-y-0 opacity-0 -translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0"
          )}
        >
          <Heart
            size={ICON_SIZE.sm}
            className={cn(
              "transition-all duration-200",
              wishlisted ? "fill-wine-600 text-wine-600 scale-110" : "text-ink"
            )}
          />
        </button>
      </div>

      <Link href={`/products/${product.slug}`} className="block">
        {product.eyebrow && (
          <p className="text-[11px] tracking-[0.15em] uppercase text-ink-soft/70 mb-1 truncate">
            {product.eyebrow}
          </p>
        )}
        <p className="text-sm text-ink group-hover:text-wine-600 transition-colors line-clamp-1">
          {product.name}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
          <span className="text-sm font-medium text-ink">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <span className="text-xs text-ink-soft/60 line-through">
              {formatINR(product.mrp)}
            </span>
          )}
          {discount > 0 && (
            <span className="text-xs text-wine-800">{discount}% off</span>
          )}
        </div>
      </Link>
    </div>
  );
}
