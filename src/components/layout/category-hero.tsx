import Link from "next/link";
import { EditorialFrame } from "@/components/layout/motif";
import { FestiveLight } from "@/components/layout/festive-light";

export interface CategoryHeroContent {
  title: string;
  tagline: string;
  tone: "wine" | "bright" | "ink";
}

/**
 * Large editorial hero for a collection/category page: full-width
 * art-directed image, a subtle breadcrumb, the category name set large
 * and tracked, and a short two-line editorial tagline — the same voice
 * as the homepage hero, scaled down for a listing page.
 */
export function CategoryHero({
  content,
  crumbLabel,
}: {
  content: CategoryHeroContent;
  /** Current page label in the breadcrumb, e.g. "Sarees". */
  crumbLabel: string;
}) {
  return (
    <section className="relative overflow-hidden h-[44vh] md:h-[50vh] lg:h-[54vh] min-h-[300px] bg-maroon-deep">
      <EditorialFrame
        alt={`${content.title} — SAGAR777`}
        tone={content.tone}
        priority
        sizes="100vw"
        cornerFrame
        className="absolute inset-0 h-full w-full"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/85 via-ink/20 to-transparent" />
      </EditorialFrame>

      <div
        className="sagar-glow left-1/4 bottom-[-20%] h-[80%] w-[60%] opacity-70"
        style={{ animation: "var(--animate-glow-pulse)" }}
      />
      <FestiveLight className="absolute inset-0 opacity-70" />

      <div className="absolute inset-x-0 bottom-0 px-4 md:px-8 pb-8 md:pb-12">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex items-center gap-2 text-[11px] tracking-[0.15em] uppercase text-shell/70">
              <li>
                <Link href="/" className="hover:text-shell transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-shell/90">
                {crumbLabel}
              </li>
            </ol>
          </nav>
          <h1 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-xl md:font-light lg:text-display-2xl tracking-display text-shell mb-3">
            {content.title}
          </h1>
          <p className="text-shell/85 text-sm md:text-base leading-relaxed max-w-md text-balance">
            {content.tagline}
          </p>
        </div>
      </div>
    </section>
  );
}
