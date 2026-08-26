import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { EditorialFrame } from "@/components/layout/motif";
import { Reveal } from "@/components/motion/reveal";

// Drop a craftsmanship/atelier photograph into /public/images/brand and
// reference it here — the layout is already built to hold it.
const BRAND_STORY_IMAGE_SRC: string | undefined = "/media/editorial/mehendi-magic.jpg";

export function BrandStory() {
  return (
    <section className="bg-shell">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-28">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <Reveal className="order-1">
            <EditorialFrame
              src={BRAND_STORY_IMAGE_SRC}
              alt="Weavers and embroidery artisans at work"
              tone="bright"
              cornerFrame={!BRAND_STORY_IMAGE_SRC}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="aspect-[4/5] md:aspect-[5/6]"
            />
          </Reveal>
          <Reveal delay={0.1} className="order-2">
            <div className="sagar-divider max-w-[64px] mb-7" />
            <h2 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-xl md:font-light text-ink mb-6 text-balance">
              Crafted for the moments that matter
            </h2>
            <p className="text-ink-soft leading-relaxed mb-4 max-w-md">
              SAGAR777 is a unit of M/S Sagar Sarees, Meerut — three
              generations of working directly with weavers and embroidery
              artisans across India.
            </p>
            <p className="text-ink-soft leading-relaxed mb-9 max-w-md">
              Every textile is chosen at the source, not off a lookbook —
              carefully selected fabrics reinterpreted for how a modern
              wardrobe is actually worn. Every piece in our edit is chosen for
              the hand behind it, not just the trend of the season.
            </p>
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 text-sm tracking-[0.08em] uppercase text-wine-600 hover:text-wine-800 transition-colors"
            >
              Discover Our Story
              <ArrowRight
                size={ICON_SIZE.sm}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  return (
    <section
      className="relative overflow-hidden text-shell"
      style={{ background: "var(--surface-wine-cinematic)" }}
    >
      <div
        className="sagar-glow left-1/2 top-1/2 h-[140%] w-[70%] -translate-x-1/2 -translate-y-1/2 opacity-50"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-xl px-4 md:px-8 py-16 md:py-20 text-center">
        <div className="sagar-divider max-w-[64px] mx-auto mb-7 opacity-80" />
        <p className="text-xs tracking-[0.3em] uppercase text-gold-100 mb-4">
          The Sagar Edit
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl mb-3 text-balance">
          Private previews, new arrivals and stories from the house.
        </h3>
        <form className="flex flex-col sm:flex-row gap-3 mt-8">
          <label htmlFor="sagar-edit-email" className="sr-only">
            Your email address
          </label>
          <input
            id="sagar-edit-email"
            type="email"
            required
            placeholder="Your email address"
            className="flex-1 bg-transparent border border-shell/30 px-4 py-3 text-sm placeholder:text-shell/50 focus:border-gold-100 outline-none transition-colors"
          />
          <button
            type="submit"
            className="bg-gold-400 text-ink px-7 py-3 text-sm tracking-[0.1em] uppercase transition-[background-color,box-shadow] duration-300 hover:bg-gold-100 hover:shadow-[var(--shadow-gold-glow)]"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}
