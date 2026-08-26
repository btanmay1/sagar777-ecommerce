"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Heart, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion } from "@/components/ui/accordion";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MobileStickyBar } from "@/components/product/mobile-sticky-bar";
import { Magnetic } from "@/components/motion/magnetic";
import { useWishlistToggle } from "@/lib/hooks/use-wishlist-toggle";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn, formatINR } from "@/lib/utils";
import type { CatalogProduct } from "@/lib/catalog/types";

type SizeGuide = {
  title: string;
  note: string;
  columns: string[];
  rows: string[][];
};

const SIZE_GUIDES: Record<string, SizeGuide> = {
  sarees: {
    title: "Saree & Blouse Size Guide",
    note: "Sarees are generally free-size; the stitched blouse reference is what you should compare against.",
    columns: ["Blouse", "Bust", "Waist", "Blouse Length"],
    rows: [["32", "32 in", "26 in", "14 in"], ["34", "34 in", "28 in", "14.5 in"], ["36", "36 in", "30 in", "15 in"], ["38", "38 in", "32 in", "15.5 in"], ["40", "40 in", "34 in", "16 in"]],
  },
  suits: {
    title: "Suit Size Guide",
    note: "Stitched suit sizing. Use bust, waist and hip as the primary fit references.",
    columns: ["Size", "Bust", "Waist", "Hip"],
    rows: [["XS", "32 in", "26 in", "34 in"], ["S", "34 in", "28 in", "36 in"], ["M", "36 in", "30 in", "38 in"], ["L", "38 in", "32 in", "40 in"], ["XL", "40 in", "34 in", "42 in"]],
  },
  lehengas: {
    title: "Lehenga Size Guide",
    note: "Stitched lehenga sizing; waist and hip are the key lower-body fit references.",
    columns: ["Size", "Bust", "Waist", "Hip"],
    rows: [["XS", "32 in", "26 in", "34 in"], ["S", "34 in", "28 in", "36 in"], ["M", "36 in", "30 in", "38 in"], ["L", "38 in", "32 in", "40 in"], ["XL", "40 in", "34 in", "42 in"]],
  },
  anarkalis: {
    title: "Anarkali Size Guide",
    note: "Stitched Anarkali sizing; compare bust and waist first, then confirm the product-specific fit notes.",
    columns: ["Size", "Bust", "Waist", "Hip"],
    rows: [["XS", "32 in", "26 in", "34 in"], ["S", "34 in", "28 in", "36 in"], ["M", "36 in", "30 in", "38 in"], ["L", "38 in", "32 in", "40 in"], ["XL", "40 in", "34 in", "42 in"]],
  },
  dupattas: {
    title: "Dupatta Size Guide",
    note: "Dupattas are generally free-size; use the listed product dimensions when available.",
    columns: ["Size", "Length", "Width"],
    rows: [["Free Size", "2.4 m", "0.9 m"]],
  },
};

export function ProductDetailPanel({
  product,
  isAuthenticated,
}: {
  product: CatalogProduct;
  isAuthenticated: boolean;
}) {
  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.size).filter(Boolean) as string[])),
    [product.variants]
  );
  const colors = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.color).filter(Boolean) as string[])),
    [product.variants]
  );

  const [selectedSize, setSelectedSize] = useState<string | null>(sizes[0] ?? null);
  const [selectedColor, setSelectedColor] = useState<string | null>(colors[0] ?? null);
  const [pincode, setPincode] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const { wishlisted, toggle: toggleWishlist } = useWishlistToggle(product.id);

  const selectedVariant = product.variants.find(
    (v) =>
      (sizes.length === 0 || v.size === selectedSize) &&
      (colors.length === 0 || v.color === selectedColor)
  );

  const canOrder = !!selectedVariant && selectedVariant.stockStatus !== "out_of_stock";
  const discount =
    product.mrp > product.price
      ? Math.round((1 - product.price / product.mrp) * 100)
      : 0;

  // Inquiry-based purchasing: the storefront collects a purchase request
  // rather than taking payment directly, so the CTA says what it does.
  const ctaLabel = canOrder ? "Request to Purchase" : "Currently Unavailable";

  const deliveryLine = product.madeToOrder
    ? "Made to order — hand-finished, dispatched in 2–3 weeks"
    : "Ready to ship — dispatched in 5–7 business days";

  const accordionItems = [
    {
      id: "product-details",
      title: "Product Details",
      content: (
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt>SKU</dt>
            <dd className="text-ink">{product.sku}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Category</dt>
            <dd className="text-ink">{product.categoryName}</dd>
          </div>
          {product.madeToOrder && (
            <div className="flex justify-between">
              <dt>Made to order</dt>
              <dd className="text-ink">2–3 weeks</dd>
            </div>
          )}
        </dl>
      ),
    },
    {
      id: "fabric-care",
      title: "Fabric & Care",
      content: (
        <dl className="space-y-2">
          {product.fabric ? (
            <div className="flex justify-between">
              <dt>Fabric</dt>
              <dd className="text-ink">{product.fabric}</dd>
            </div>
          ) : (
            <p>Fabric details will be added shortly — reach out and we&apos;ll confirm before you order.</p>
          )}
          {product.careInstructions && (
            <p className="pt-2 leading-relaxed">{product.careInstructions}</p>
          )}
        </dl>
      ),
    },
    {
      id: "craftsmanship",
      title: "Craftsmanship",
      content: product.work ? (
        <p className="leading-relaxed">
          Finished with {product.work.toLowerCase()}, hand-checked piece by
          piece before it leaves the atelier.
        </p>
      ) : (
        <p className="leading-relaxed">
          Every SAGAR777 piece is hand-finished and quality-checked before
          dispatch, in keeping with the house&apos;s craft standards.
        </p>
      ),
    },
    {
      id: "shipping",
      title: "Shipping",
      content: product.madeToOrder
        ? "Made to order and hand-finished — please allow 2–3 weeks before dispatch. Delivery timelines are shared once your request is confirmed."
        : "Ready to ship — typically dispatched within 5–7 business days of your request being confirmed.",
    },
    {
      id: "returns",
      title: "Returns",
      content:
        "Each piece is quality-checked before dispatch. If something isn't right, reach out within 48 hours of delivery and our team will help — details are confirmed with your order.",
    },
  ];

  return (
    <div className="pb-24 md:pb-0">
      <p className="text-xs uppercase tracking-widest text-gold-ink mb-2">
        {product.categoryName}
      </p>
      <h1 className="font-[family-name:var(--font-display)] text-display-md md:text-display-lg text-ink mb-5 md:mb-6 tracking-display leading-tight">
        {product.name}
      </h1>

      <div className="flex items-center gap-3 mb-2">
        <span className="text-xl text-ink">{formatINR(product.price)}</span>
        {product.mrp > product.price && (
          <span className="text-sm text-ink-soft/60 line-through">
            {formatINR(product.mrp)}
          </span>
        )}
        {discount > 0 && (
          <span className="text-sm text-wine-800">{discount}% off</span>
        )}
      </div>
      <p className="text-xs text-ink-soft mb-7">Inclusive of all taxes</p>

      {product.description && (
        <p className="text-sm text-ink-soft leading-relaxed mb-8 max-w-md">
          {product.description}
        </p>
      )}

      {(product.fabric || product.work) && (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-8 text-sm max-w-sm">
          {product.fabric && (
            <div className="flex justify-between border-b border-ink/10 py-1.5">
              <dt className="text-ink-soft">Fabric</dt>
              <dd className="text-ink text-right">{product.fabric}</dd>
            </div>
          )}
          {product.work && (
            <div className="flex justify-between border-b border-ink/10 py-1.5">
              <dt className="text-ink-soft">Work</dt>
              <dd className="text-ink text-right">{product.work}</dd>
            </div>
          )}
        </dl>
      )}

      {colors.length > 0 && (
        <div className="mb-7">
          <p className="text-xs uppercase tracking-widest text-ink-soft mb-3">
            Color{selectedColor ? ` — ${selectedColor}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                aria-pressed={selectedColor === color}
                className={cn(
                  "min-w-11 px-4 py-2 text-sm border transition-colors",
                  selectedColor === color
                    ? "border-wine-600 text-wine-800 bg-wine-50"
                    : "border-ink/20 text-ink-soft hover:border-ink/40"
                )}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div className="mb-7">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs uppercase tracking-widest text-ink-soft">Size</p>
            <Dialog>
              <DialogTrigger asChild>
                <button type="button" className="text-xs uppercase tracking-eyebrow text-wine-600 underline underline-offset-4 hover:text-wine-800 transition-colors">
                  Size Guide
                </button>
              </DialogTrigger>
              <DialogContent
                closeClassName="bg-ink/5 text-ink hover:bg-ink/10"
                className="bg-shell text-ink overflow-y-auto p-6 md:inset-8 md:m-auto md:max-w-4xl md:max-h-[80vh] md:h-auto md:p-10"
              >
                {(() => {
                  const guide = SIZE_GUIDES[product.categorySlug] ?? SIZE_GUIDES.suits;
                  return (
                    <div className="mx-auto w-full max-w-3xl pr-8 md:pr-0">
                      <p className="sagar-eyebrow text-wine-800 mb-2">Fit reference</p>
                      <h2 className="font-[family-name:var(--font-display)] text-display-md md:text-display-lg text-ink mb-3">{guide.title}</h2>
                      <p className="text-sm text-ink-soft leading-relaxed mb-7 max-w-2xl">{guide.note}</p>
                      <div className="overflow-x-auto border border-ink/10">
                        <table className="w-full min-w-[520px] text-sm">
                          <thead className="bg-shell-deep">
                            <tr>
                              {guide.columns.map((column) => (
                                <th key={column} className="px-4 py-3 text-left text-xs uppercase tracking-eyebrow font-medium text-ink-soft">{column}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {guide.rows.map((row, rowIndex) => (
                              <tr key={`${row[0]}-${rowIndex}`} className="border-t border-ink/10">
                                {row.map((value, cellIndex) => (
                                  <td key={`${row[0]}-${cellIndex}`} className={cn("px-4 py-3", cellIndex === 0 && "font-medium text-ink")}>{value}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <p className="text-xs text-ink-soft mt-5">Measurements are a static starting guide for this phase; product-specific measurements can be added later.</p>
                      <DialogClose asChild>
                        <Button variant="outline" size="sm" className="mt-6">Close</Button>
                      </DialogClose>
                    </div>
                  );
                })()}
              </DialogContent>
            </Dialog>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                aria-pressed={selectedSize === size}
                className={cn(
                  "min-w-11 px-4 py-2 text-sm border transition-colors",
                  selectedSize === size
                    ? "border-wine-600 text-wine-800 bg-wine-50"
                    : "border-ink/20 text-ink-soft hover:border-ink/40"
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mb-6">
        {!selectedVariant ? (
          <Badge variant="muted">Select options to check availability</Badge>
        ) : selectedVariant.stockStatus === "out_of_stock" ? (
          <Badge variant="muted">Out of stock</Badge>
        ) : selectedVariant.stockStatus === "low_stock" ? (
          <Badge variant="ink">
            Only {selectedVariant.available} left — order soon
          </Badge>
        ) : (
          <Badge variant="outline">In stock</Badge>
        )}
      </div>

      {/* Desktop / tablet purchase row — hidden on mobile in favor of the sticky bar */}
      <div className="hidden md:flex items-stretch gap-3 mb-4">
        {isAuthenticated ? (
          <Magnetic strength={6} className="flex-1">
            <Button variant="primary" size="lg" className="w-full font-medium" disabled={!canOrder}>
              {ctaLabel}
            </Button>
          </Magnetic>
        ) : (
          <Magnetic strength={6} className="flex-1">
            <Link href={`/login?next=/products/${product.slug}`} className="block">
              <Button variant="primary" size="lg" className="w-full font-medium" disabled={!canOrder}>
                Sign In to Order
              </Button>
            </Link>
          </Magnetic>
        )}
        <button
          type="button"
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
          onClick={() => toggleWishlist()}
          className="px-4 border border-wine-600/45 text-wine-900 hover:border-wine-600 hover:text-wine-600 transition-colors shrink-0"
        >
          <Heart
            size={ICON_SIZE.lg}
            className={cn(wishlisted ? "fill-wine-600 text-wine-600" : "text-ink")}
          />
        </button>
      </div>

      <div className="space-y-6 mb-10">
        <div className="hidden md:flex items-center gap-2 text-xs text-ink-soft">
          <Truck size={ICON_SIZE.sm} className="text-gold-600 shrink-0" />
          <span>{deliveryLine}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-y border-ink/10 py-5">
          {[
            { icon: ShieldCheck, label: "Secure payment" },
            { icon: RotateCcw, label: "Easy 48-hour return" },
            { icon: BadgeCheck, label: "Quality checked" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-xs text-ink-soft">
              <Icon size={ICON_SIZE.sm} className="text-gold-600 shrink-0" />
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div>
          <p className="text-xs uppercase tracking-eyebrow text-ink-soft mb-3">Delivery estimate</p>
          <div className="flex gap-2">
            <Input
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(event) => {
                setPincode(event.target.value.replace(/\D/g, ""));
                setDeliveryMessage("");
              }}
              placeholder="Enter pincode to check delivery"
              aria-label="Pincode for delivery estimate"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setDeliveryMessage(
                  pincode.length === 6
                    ? "Delivery estimate will be confirmed when courier integration is connected."
                    : "Enter a valid 6-digit pincode."
                )
              }
            >
              Check
            </Button>
          </div>
          {deliveryMessage && <p className="mt-2 text-xs text-ink-soft" aria-live="polite">{deliveryMessage}</p>}
        </div>
      </div>

      <Accordion items={accordionItems} defaultOpen="product-details" />

      <MobileStickyBar
        price={product.price}
        ctaLabel={isAuthenticated ? ctaLabel : "Sign In to Order"}
        disabled={!canOrder}
        wishlisted={wishlisted}
        onWishlistToggle={() => toggleWishlist()}
        {...(isAuthenticated
          ? {}
          : { ctaHref: `/login?next=/products/${product.slug}` })}
      />
    </div>
  );
}
