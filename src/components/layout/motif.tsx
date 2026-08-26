import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Subtle jaali (lattice) motif — a restrained nod to Indian architectural
 * geometry, used as a backdrop wherever a real campaign photograph isn't
 * available yet. Never decorative on top of real photography.
 */
export function JaaliPattern({
  className,
  opacity = 0.14,
}: {
  className?: string;
  opacity?: number;
}) {
  return (
    <svg
      className={cn("absolute inset-0 h-full w-full", className)}
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="sagar-jaali"
          width="56"
          height="56"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="56" height="56" fill="none" />
          <circle cx="28" cy="28" r="19" fill="none" stroke="currentColor" strokeWidth="1" />
          <rect x="8" y="8" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#sagar-jaali)" />
    </svg>
  );
}

/**
 * Image-or-fallback frame: pass `src` to render a real photograph (next/image,
 * fill + cover). Without one, renders an art-directed wine/gold surface with
 * the jaali motif and a thin gold corner frame instead of a flat block or
 * "placeholder" label — so the layout never looks unfinished, and dropping a
 * real photo in later at the same `src` prop requires no other changes.
 */
export function EditorialFrame({
  src,
  alt,
  className,
  priority,
  sizes,
  tone = "wine",
  cornerFrame = false,
  children,
  imageClassName,
}: {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  tone?: "wine" | "emerald" | "ink" | "bright";
  cornerFrame?: boolean;
  children?: React.ReactNode;
  imageClassName?: string;
}) {
  const toneGradient = {
    wine: "from-wine-800 via-wine-600 to-wine-400",
    emerald: "from-emerald-800 via-emerald-600 to-wine-600",
    ink: "from-ink via-wine-900 to-wine-800",
    // Bright ivory/cream backdrop with a magenta+gold bloom — used
    // wherever a real campaign photograph isn't dropped in yet on a
    // section that should read as BRIGHT per brief §10 (hero, look
    // cards), not the dark cinematic surface the other tones use.
    bright: "from-shell-deep via-shell to-shell",
  }[tone];

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes ?? "100vw"}
          className={cn("object-cover", imageClassName || "object-top")}
        />
      ) : tone === "bright" ? (
        <div className={cn("absolute inset-0 bg-gradient-to-br", toneGradient)}>
          <JaaliPattern className="text-wine-600" opacity={0.08} />
          <div
            className="absolute -top-1/4 -right-1/4 h-2/3 w-2/3 opacity-70"
            style={{ background: "var(--glow-magenta-soft)", filter: "blur(36px)" }}
          />
          <div
            className="absolute -bottom-1/4 -left-1/4 h-2/3 w-2/3 opacity-60"
            style={{ background: "var(--glow-gold-soft)", filter: "blur(36px)" }}
          />
        </div>
      ) : (
        <div className={cn("absolute inset-0 bg-gradient-to-br", toneGradient)}>
          <JaaliPattern className="text-shell" />
          {/* Warm gold bloom in one corner — the festive-light language
              carried through every placeholder surface, so future real
              photography drops into frames that already feel lit. */}
          <div
            className="absolute -top-1/4 -right-1/4 h-2/3 w-2/3 opacity-60"
            style={{ background: "var(--glow-ember)", filter: "blur(28px)" }}
          />
        </div>
      )}
      {cornerFrame && (
        <div className="pointer-events-none absolute inset-4 md:inset-6 border border-gold-100/30" />
      )}
      {children}
    </div>
  );
}
