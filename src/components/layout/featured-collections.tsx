import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { EditorialFrame } from "@/components/layout/motif";
import { Reveal } from "@/components/motion/reveal";

// Drop real category photography into /public/images/categories/<slug>.jpg
// and add the path below — each tile is already built to hold it (bottom
// gradient for legibility). Until then each tile renders an art-directed
// surface in its own tone instead of a flat block.
const categories: {
  name: string;
  href: string;
  tone: "wine" | "bright" | "ink";
  area: string;
  labelSize: string;
  image?: string;
}[] = [
  {
    name: "Sarees",
    href: "/collections/sarees",
    tone: "wine",
    area: "sarees",
    labelSize: "text-2xl md:text-3xl",
    image: "/media/categories/sarees-banner.webp",
  },
  {
    name: "Lehengas",
    href: "/collections/lehengas",
    tone: "ink",
    area: "lehengas",
    labelSize: "text-lg md:text-xl",
    image: "/media/categories/lehengas-banner.webp",
  },
  {
    name: "Suits",
    href: "/collections/suits",
    tone: "bright",
    area: "suits",
    labelSize: "text-lg md:text-xl",
    image: "/media/categories/suits-banner.webp",
  },
  {
    name: "Anarkalis",
    href: "/collections/anarkalis",
    tone: "wine",
    area: "anarkalis",
    labelSize: "text-lg md:text-xl",
    image: "/media/categories/gowns-banner.webp",
  },
  {
    name: "Unstitched Suits",
    href: "/collections/suits?style=unstitched",
    tone: "ink",
    area: "unstitched",
    labelSize: "text-lg md:text-xl",
    image: "/media/products/fuchsia-anarkali.webp",
  },
  {
    name: "Daily Casuals",
    href: "/collections/suits?occasion=everyday",
    tone: "bright",
    area: "casuals",
    labelSize: "text-lg md:text-xl",
    image: "/media/products/mustard-gown.webp",
  },
];

function Tile({
  cat,
}: {
  cat: (typeof categories)[number];
}) {
  return (
    <Link
      href={cat.href}
      style={{ gridArea: cat.area }}
      className="group relative block overflow-hidden transition-shadow duration-500 hover:shadow-[var(--shadow-gold-glow)]"
    >
      <EditorialFrame
        src={cat.image}
        alt={`${cat.name} — shop the edit`}
        tone={cat.tone}
        sizes="(min-width: 768px) 50vw, 100vw"
        className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/5 to-transparent" />
      </EditorialFrame>
      <span className="pointer-events-none absolute inset-0 border border-gold-100/0 transition-colors duration-500 group-hover:border-gold-100/40" />
      <span
        className={`pointer-events-none absolute bottom-5 left-5 right-5 flex items-center justify-between font-[family-name:var(--font-display)] italic text-shell ${cat.labelSize}`}
      >
        {cat.name}
        <ArrowRight
          size={ICON_SIZE.md}
          className="not-italic transition-transform duration-300 group-hover:translate-x-1"
        />
      </span>
    </Link>
  );
}

/**
 * Four category tiles arranged as an asymmetric editorial mosaic on
 * desktop (one dominant tile, three supporting) rather than a uniform
 * card grid — a deliberate departure from the generic "4 equal boxes"
 * ecommerce pattern. Falls back to a simple 2x2 grid below md, where an
 * asymmetric mosaic would just mean more scrolling for no visual gain.
 */
export function FeaturedCollections() {
  return (
    <section className="bg-shell-deep">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <Reveal className="mb-10 md:mb-12">
          <p className="sagar-eyebrow text-gold-ink mb-2">The Edit</p>
          <h2 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-xl md:font-light text-ink">
            Shop by category
          </h2>
        </Reveal>

        {/* Mobile / tablet: simple, reliable 2x2 grid */}
        <div className="grid grid-cols-2 gap-4 md:hidden">
          {categories.map((cat) => (
            <div key={cat.name} className="aspect-[4/5]">
              <Tile cat={cat} />
            </div>
          ))}
        </div>

        {/* Desktop: asymmetric mosaic with 6 tiles */}
        <Reveal delay={0.1} className="hidden md:block">
          <div
            className="grid gap-5 h-[760px] lg:h-[880px]"
            style={{
              gridTemplateColumns: "repeat(4, 1fr)",
              gridTemplateRows: "repeat(3, 1fr)",
              gridTemplateAreas:
                '"sarees sarees lehengas suits"\n"sarees sarees anarkalis casuals"\n"unstitched unstitched unstitched casuals"',
            }}
          >
            {categories.map((cat) => (
              <Tile key={cat.name} cat={cat} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
