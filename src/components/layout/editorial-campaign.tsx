import { EditorialFrame } from "@/components/layout/motif";
import { Reveal } from "@/components/motion/reveal";

/**
 * Asymmetric editorial feature — a full-width art-directed image with a
 * text panel overlapping its lower edge, offset to one side. Deliberately
 * a different composition from BrandStory's clean 50/50 split below it,
 * so the two heritage-themed sections don't read as a repeated layout.
 */
export function EditorialCampaign() {
  return (
    <section className="bg-shell overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 md:px-8 pt-16 md:pt-24 pb-16 md:pb-24">
        <Reveal className="relative">
          <EditorialFrame
            src="/media/hero/hero-festive-yellow.jpg"
            alt="Artisans at work — the craft behind the collection"
            tone="wine"
            cornerFrame
            sizes="(min-width: 768px) 100vw, 100vw"
            className="aspect-[4/5] sm:aspect-[16/10] md:aspect-[21/9] w-full"
            imageClassName="object-top"
          />

          <div className="relative -mt-16 mx-4 sm:mx-8 md:absolute md:mx-0 md:-mt-0 md:bottom-10 md:left-10 lg:left-14 md:max-w-md bg-shell border border-gold-100/30 shadow-[var(--shadow-wine-lift)] p-8 md:p-10">
            <p className="sagar-eyebrow text-gold-ink mb-3">Editorial</p>
            <h2 className="font-[family-name:var(--font-display)] text-display-md md:text-display-lg text-ink mb-5 text-balance">
              MADE FOR CELEBRATION
            </h2>
            <p className="text-ink-soft text-sm leading-relaxed mb-4">
              Heritage isn&apos;t a motif we borrow — it&apos;s the starting
              point. Every weave, stitch and dye technique in our collection
              traces back to artisans who learned it the way it&apos;s been
              taught for generations.
            </p>
            <p className="text-ink-soft text-sm leading-relaxed">
              What makes it modern isn&apos;t a departure from that
              craftsmanship, but a considered edit of it — silhouettes and
              styling built for how a wardrobe actually gets worn today,
              without asking the craft to compromise.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
