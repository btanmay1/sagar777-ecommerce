"use client";

import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { SlidersHorizontal, X } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";
import { useState } from "react";

const sortOptions: { label: string; value: string }[] = [
  { label: "Featured", value: "featured" },
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

const priceOptions: { label: string; min?: number; max?: number }[] = [
  { label: "All prices" },
  { label: "Under ₹10,000", max: 9999 },
  { label: "₹10,000 – ₹20,000", min: 10000, max: 20000 },
  { label: "₹20,000 – ₹35,000", min: 20000, max: 35000 },
  { label: "Above ₹35,000", min: 35000 },
];

const categoryLinks = [
  { label: "Sarees", slug: "sarees" },
  { label: "Lehengas", slug: "lehengas" },
  { label: "Suits", slug: "suits" },
  { label: "Anarkalis", slug: "anarkalis" },
];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 text-xs border transition-colors",
        active
          ? "border-wine-600 text-wine-800 bg-wine-50"
          : "border-ink/20 text-ink-soft hover:border-ink/40"
      )}
    >
      {children}
    </button>
  );
}

function FacetLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs uppercase tracking-widest text-ink-soft mb-2">
      {children}
    </p>
  );
}

export function ProductFilters({
  currentSlug,
  availableSizes,
  availableColors,
  availableFabrics,
  availableWorks,
  resultCount,
}: {
  /** Slug of the category page currently being viewed, if any — used to
   *  highlight the active chip in cross-category navigation. Virtual
   *  collections (new-arrivals, sale) pass undefined. */
  currentSlug?: string;
  availableSizes: string[];
  availableColors: string[];
  availableFabrics: string[];
  availableWorks: string[];
  resultCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);

  function setParam(key: string, value?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function setPriceRange(min?: number, max?: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (min) params.set("min", String(min));
    else params.delete("min");
    if (max) params.set("max", String(max));
    else params.delete("max");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function categoryHref(slug: string) {
    const params = new URLSearchParams(searchParams.toString());
    return `/collections/${slug}?${params.toString()}`;
  }

  const activeSort = searchParams.get("sort") ?? "featured";
  const activeSize = searchParams.get("size") ?? "";
  const activeColor = searchParams.get("color") ?? "";
  const activeFabric = searchParams.get("fabric") ?? "";
  const activeWork = searchParams.get("work") ?? "";
  const activeMin = searchParams.get("min");
  const activeMax = searchParams.get("max");
  const activeStock = searchParams.get("stock") ?? "";

  const hasActiveFilters = Boolean(
    activeSize || activeColor || activeFabric || activeWork || activeMin || activeMax || activeStock
  );

  function clearAll() {
    router.push(pathname, { scroll: false });
  }

  // Shared facet groups, rendered once for the desktop bar and once
  // (identically) inside the mobile sheet — kept as a function rather
  // than a separate component so it closes over the handlers above
  // without prop-drilling ten callbacks.
  function renderFacets() {
    return (
      <>
        <div>
          <FacetLabel>Category</FacetLabel>
          <div className="flex flex-wrap gap-2">
            {categoryLinks.map((c) => (
              <Link
                key={c.slug}
                href={categoryHref(c.slug)}
                className={cn(
                  "px-3 py-1.5 text-xs border transition-colors",
                  currentSlug === c.slug
                    ? "border-wine-600 text-wine-800 bg-wine-50"
                    : "border-ink/20 text-ink-soft hover:border-ink/40"
                )}
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <FacetLabel>Price</FacetLabel>
          <div className="flex flex-wrap gap-2">
            {priceOptions.map((opt) => {
              const isActive =
                (opt.min ? String(opt.min) : "") === (activeMin ?? "") &&
                (opt.max ? String(opt.max) : "") === (activeMax ?? "");
              return (
                <Chip
                  key={opt.label}
                  active={isActive}
                  onClick={() => setPriceRange(opt.min, opt.max)}
                >
                  {opt.label}
                </Chip>
              );
            })}
          </div>
        </div>

        {availableSizes.length > 0 && (
          <div>
            <FacetLabel>Size</FacetLabel>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => (
                <Chip
                  key={size}
                  active={activeSize === size}
                  onClick={() => setParam("size", activeSize === size ? undefined : size)}
                >
                  {size}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {availableColors.length > 0 && (
          <div>
            <FacetLabel>Color</FacetLabel>
            <div className="flex flex-wrap gap-2">
              {availableColors.map((color) => (
                <Chip
                  key={color}
                  active={activeColor === color}
                  onClick={() => setParam("color", activeColor === color ? undefined : color)}
                >
                  {color}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {availableFabrics.length > 0 && (
          <div>
            <FacetLabel>Fabric</FacetLabel>
            <div className="flex flex-wrap gap-2">
              {availableFabrics.map((fabric) => (
                <Chip
                  key={fabric}
                  active={activeFabric === fabric}
                  onClick={() => setParam("fabric", activeFabric === fabric ? undefined : fabric)}
                >
                  {fabric}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {availableWorks.length > 0 && (
          <div>
            <FacetLabel>Work</FacetLabel>
            <div className="flex flex-wrap gap-2">
              {availableWorks.map((work) => (
                <Chip
                  key={work}
                  active={activeWork === work}
                  onClick={() => setParam("work", activeWork === work ? undefined : work)}
                >
                  {work}
                </Chip>
              ))}
            </div>
          </div>
        )}

        <div>
          <FacetLabel>Availability</FacetLabel>
          <Chip
            active={activeStock === "in"}
            onClick={() => setParam("stock", activeStock === "in" ? undefined : "in")}
          >
            In stock only
          </Chip>
        </div>
      </>
    );
  }

  return (
    <div className="border-b border-ink/10 pb-6 mb-8">
      <div className="flex items-center justify-between mb-4 gap-3">
        <p className="text-sm text-ink-soft">
          {resultCount} {resultCount === 1 ? "piece" : "pieces"}
        </p>

        <button
          type="button"
          className="md:hidden flex items-center gap-1.5 text-sm text-ink"
          aria-haspopup="dialog"
          onClick={() => setSheetOpen(true)}
        >
          <SlidersHorizontal size={ICON_SIZE.sm} /> Filters
          {hasActiveFilters && <span className="h-1.5 w-1.5 rounded-full bg-wine-600" />}
        </button>

        <select
          className="hidden md:block border border-ink/20 bg-transparent px-4 py-2 text-sm text-ink focus:outline-none focus:border-wine-600"
          value={activeSort}
          onChange={(e) => setParam("sort", e.target.value)}
          aria-label="Sort by"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop filter bar */}
      <div className="hidden md:flex flex-wrap gap-6">
        {renderFacets()}
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-wine-600 underline underline-offset-4 self-start mt-6"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Mobile bottom-sheet */}
      <Dialog.Root open={sheetOpen} onOpenChange={setSheetOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[1px] md:hidden data-[state=open]:[animation:sagar-overlay-in_200ms_ease-out] data-[state=closed]:[animation:sagar-overlay-out_150ms_ease-in]" />
          <Dialog.Content
            aria-describedby={undefined}
            className={cn(
              "fixed inset-x-0 bottom-0 z-50 md:hidden max-h-[85vh] flex flex-col bg-shell border-t border-ink/10",
              "data-[state=open]:[animation:sagar-sheet-in-bottom_220ms_ease-out]",
              "data-[state=closed]:[animation:sagar-sheet-out-bottom_180ms_ease-in]"
            )}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-ink/10 shrink-0">
              <Dialog.Title className="font-[family-name:var(--font-display)] text-lg text-ink">
                Filters
              </Dialog.Title>
              <Dialog.Close
                aria-label="Close filters"
                className="p-2 -mr-2 text-ink-soft hover:text-wine-600 transition-colors"
              >
                <X size={ICON_SIZE.lg} />
              </Dialog.Close>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">
              <div>
                <FacetLabel>Sort by</FacetLabel>
                <select
                  className="w-full border border-ink/20 bg-transparent px-4 py-2.5 text-sm text-ink"
                  value={activeSort}
                  onChange={(e) => setParam("sort", e.target.value)}
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              {renderFacets()}
            </div>

            <div className="shrink-0 border-t border-ink/10 px-5 py-4 flex items-center gap-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {hasActiveFilters && (
                <button
                  onClick={clearAll}
                  className="text-sm text-wine-600 underline underline-offset-4"
                >
                  Clear all
                </button>
              )}
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="flex-1 bg-wine-600 text-shell px-6 py-3 text-sm tracking-wide hover:bg-wine-800 transition-colors"
                >
                  Show {resultCount} {resultCount === 1 ? "piece" : "pieces"}
                </button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
