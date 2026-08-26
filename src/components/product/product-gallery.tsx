"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { JaaliPattern } from "@/components/layout/motif";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/lib/catalog/types";

export function ProductGallery({
  images,
  productName,
  swatch,
}: {
  images: CatalogImage[];
  productName: string;
  swatch: string;
}) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const hasImages = images.length > 0;
  const count = images.length;
  const current = images[active];

  const goTo = (i: number) => setActive(((i % count) + count) % count);
  const next = () => goTo(active + 1);
  const prev = () => goTo(active - 1);

  // Mobile swipe: a native horizontal scroll-snap strip is more robust
  // than a JS touch handler (works with the browser's own momentum,
  // scrollbars, and accessibility), so the "active" index is derived
  // from scroll position via IntersectionObserver-free scroll math.
  const stripRef = useRef<HTMLDivElement>(null);
  const onStripScroll = () => {
    const el = stripRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active) setActive(i);
  };

  if (!hasImages) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden bg-shell-deep" style={{ backgroundColor: swatch }}>
        <JaaliPattern className="text-shell" opacity={0.16} />
      </div>
    );
  }

  return (
    <div>
      {/* ---------- Desktop / tablet: vertical thumbnails + zoomable hero ---------- */}
      <div className="hidden md:flex gap-3">
        {images.length > 1 && (
          <div className="flex flex-col gap-2 w-16 shrink-0">
            {images.map((img, i) => (
              <button
                key={img.storagePath}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={cn(
                  "relative w-16 h-20 overflow-hidden border transition-colors shrink-0",
                  i === active ? "border-wine-600" : "border-ink/10 hover:border-ink/30"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- storage-hosted, variable dimensions */}
                <img
                  src={img.url}
                  alt={img.altText ?? `${productName} thumbnail ${i + 1}`}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        <ZoomableImage
          src={current.url}
          alt={current.altText ?? productName}
          onExpand={() => setLightboxOpen(true)}
          className="flex-1"
        />
      </div>

      {/* ---------- Mobile: swipeable full-bleed strip ---------- */}
      <div className="md:hidden -mx-4">
        <div
          ref={stripRef}
          onScroll={onStripScroll}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {images.map((img, i) => (
            <button
              key={img.storagePath}
              type="button"
              onClick={() => {
                setActive(i);
                setLightboxOpen(true);
              }}
              aria-label={`Open image ${i + 1} of ${images.length} fullscreen`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- storage-hosted, variable dimensions */}
              <img
                src={img.url}
                alt={img.altText ?? `${productName} — image ${i + 1}`}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <div className="flex justify-center gap-1.5 mt-3">
            {images.map((img, i) => (
              <span
                key={img.storagePath}
                className={cn(
                  "h-1 transition-all duration-200",
                  i === active ? "w-5 bg-wine-600" : "w-1 bg-ink/15"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* ---------- Fullscreen lightbox (both breakpoints) ---------- */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="bg-ink" showClose={false}>
          <div className="relative flex-1 flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- storage-hosted, variable dimensions */}
            <img
              src={current.url}
              alt={current.altText ?? productName}
              className="max-h-full max-w-full object-contain select-none"
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={prev}
                  className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 p-2.5 bg-shell/10 text-shell hover:bg-shell/20 transition-colors"
                >
                  <ChevronLeft size={ICON_SIZE.xl} />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={next}
                  className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 p-2.5 bg-shell/10 text-shell hover:bg-shell/20 transition-colors"
                >
                  <ChevronRight size={ICON_SIZE.xl} />
                </button>
              </>
            )}
          </div>

          <DialogClose
            aria-label="Close"
            className="absolute top-4 right-4 md:top-6 md:right-6 z-10 p-2.5 bg-shell/10 text-shell hover:bg-shell/20 transition-colors"
          >
            <X size={ICON_SIZE.lg} />
          </DialogClose>

          {images.length > 1 && (
            <div className="shrink-0 flex justify-center gap-2 py-4 md:py-6 px-4 overflow-x-auto no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={img.storagePath}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show image ${i + 1} of ${images.length}`}
                  aria-current={i === active}
                  className={cn(
                    "relative w-12 h-16 overflow-hidden border shrink-0 transition-colors",
                    i === active ? "border-gold-400" : "border-shell/20 hover:border-shell/50"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- storage-hosted, variable dimensions */}
                  <img
                    src={img.url}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/**
 * Hero image with a cursor-following magnifier on hover (pointer:fine
 * devices only — touch devices get the fullscreen lightbox instead,
 * triggered by the expand button or a tap) plus an explicit "expand to
 * fullscreen" affordance so zoom is always reachable, hover or not.
 */
function ZoomableImage({
  src,
  alt,
  onExpand,
  className,
}: {
  src: string;
  alt: string;
  onExpand: () => void;
  className?: string;
}) {
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const frameRef = useRef<HTMLDivElement>(null);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div
      ref={frameRef}
      className={cn("group relative aspect-[4/5] overflow-hidden bg-shell-deep cursor-zoom-in", className)}
      onMouseEnter={() => setZooming(true)}
      onMouseLeave={() => setZooming(false)}
      onMouseMove={onMouseMove}
      onClick={onExpand}
      role="button"
      tabIndex={0}
      aria-label="View fullscreen"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onExpand();
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- storage-hosted, variable dimensions */}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-200 ease-out"
        style={{
          transformOrigin: origin,
          transform: zooming ? "scale(1.9)" : "scale(1)",
        }}
      />
      <div className="pointer-events-none absolute bottom-3 right-3 p-2 bg-shell/90 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <Expand size={ICON_SIZE.sm} className="text-ink" />
      </div>
    </div>
  );
}
