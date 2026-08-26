import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * SAGAR777 brand mark.
 *
 * IMPORTANT: this renders the official SAGAR777 logo artwork
 * (public/brand/sagar777-logo.png) — the bright magenta lockup with
 * the "SAGAR ( 777" wordmark, gold curved separator and blue
 * "SAREES • SUITS • LEHENGAS" descriptor. This file is the source of
 * truth for brand identity and must never be replaced with an
 * invented mark, recolored, or redrawn — every component below is a
 * sizing/layout wrapper around the same asset, not an alternate logo.
 *
 * - Logo            → primary lockup, header/desktop, footer, print
 * - CompactLogo      → mobile header, tight spaces (same art, smaller)
 * - LogoOnLight / LogoOnDark → convenience presets; the artwork
 *   carries its own magenta/white/gold/blue field so it reads
 *   correctly on both ivory and dark surfaces without alteration.
 */

const LOGO_SRC = "/brand/sagar777-logo.png";
// Natural pixel dimensions of the source artwork — keeps next/image's
// aspect ratio correct at every size without a layout shift.
const LOGO_WIDTH = 2592;
const LOGO_HEIGHT = 1003;

interface MarkProps {
  className?: string;
  priority?: boolean;
}

/** Primary lockup — the full official logo at header/footer scale. */
export function Logo({ className, priority }: MarkProps) {
  return (
    <span className={cn("relative inline-block h-12 w-[140px] md:h-14 md:w-[165px]", className)}>
      <Image
        src={LOGO_SRC}
        alt="SAGAR777 — Sarees, Suits, Lehengas"
        fill
        priority={priority}
        sizes="(min-width: 768px) 165px, 140px"
        className="object-contain object-left"
      />
    </span>
  );
}

/** Compact lockup for the mobile header — same artwork, tighter box. */
export function CompactLogo({ className, priority }: MarkProps) {
  return (
    <span className={cn("relative inline-block h-9 w-[96px]", className)}>
      <Image
        src={LOGO_SRC}
        alt="SAGAR777"
        fill
        priority={priority}
        sizes="96px"
        className="object-contain"
      />
    </span>
  );
}

/** Large-format lockup for hero/footer brand moments. */
export function LogoLarge({ className, priority }: MarkProps) {
  return (
    <span className={cn("relative inline-block h-16 w-[165px] md:h-18 md:w-[190px]", className)}>
      <Image
        src={LOGO_SRC}
        alt="SAGAR777 — Sarees, Suits, Lehengas"
        fill
        priority={priority}
        sizes="(min-width: 768px) 190px, 165px"
        className="object-contain object-left"
      />
    </span>
  );
}

// Backward-compatible aliases — the artwork itself carries its own
// magenta field, so the same asset is correct on both light and dark
// backgrounds; these exist only so call sites reading "OnLight"/
// "OnDark" stay meaningful.
export const LogoOnLight = Logo;
export const LogoOnDark = Logo;

export { LOGO_WIDTH, LOGO_HEIGHT };
