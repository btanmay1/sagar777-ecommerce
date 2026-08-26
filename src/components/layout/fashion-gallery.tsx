import { EditorialFrame } from "@/components/layout/motif";
import { Reveal } from "@/components/motion/reveal";

const plates: {
  id: string;
  caption: string;
  tone: "wine" | "bright" | "ink";
  area: string;
}[] = [
  { id: "a", caption: "Bridal", tone: "wine", area: "a" },
  { id: "b", caption: "Festive", tone: "bright", area: "b" },
  { id: "c", caption: "Everyday", tone: "ink", area: "c" },
  { id: "d", caption: "Draped", tone: "wine", area: "d" },
  { id: "e", caption: "Detail", tone: "bright", area: "e" },
];

/**
 * Pure lookbook imagery — a different mosaic composition from
 * FeaturedCollections (which has one dominant tile) so the two
 * image-grid moments on the page don't feel like the same layout
 * reused. Captions are small and understated; this section is about
 * the photography, not the copy.
 */
export function FashionGallery() {
  return (
    <section className="bg-shell">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <Reveal className="mb-10 md:mb-12">
          <p className="sagar-eyebrow text-gold-ink mb-2">Lookbook</p>
          <h2 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-xl md:font-light text-ink">
            Styled by SAGAR777
          </h2>
        </Reveal>

        {/* Mobile / tablet: horizontal scroll strip — swipe through the
            lookbook rather than a long vertical stack */}
        <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-4 px-4 snap-x snap-mandatory md:hidden">
          {plates.map((plate) => (
            <div
              key={plate.id}
              className="relative w-[68vw] sm:w-[42vw] shrink-0 snap-start aspect-[4/5] overflow-hidden"
            >
              <EditorialFrame
                alt={`${plate.caption} — lookbook`}
                tone={plate.tone}
                sizes="70vw"
                className="h-full w-full"
              />
              <span className="pointer-events-none absolute bottom-4 left-4 text-[11px] tracking-[0.2em] uppercase text-shell/90">
                {plate.caption}
              </span>
            </div>
          ))}
        </div>

        {/* Desktop: asymmetric mosaic */}
        <Reveal delay={0.1}>
          <div
            className="hidden md:grid gap-4 h-[560px] lg:h-[620px]"
            style={{
              gridTemplateColumns: "repeat(6, 1fr)",
              gridTemplateRows: "repeat(2, 1fr)",
              gridTemplateAreas: '"a a b b c c" "d d d e e e"',
            }}
          >
            {plates.map((plate) => (
              <div
                key={plate.id}
                style={{ gridArea: plate.area }}
                className="group relative overflow-hidden"
              >
                <EditorialFrame
                  alt={`${plate.caption} — lookbook`}
                  tone={plate.tone}
                  sizes="40vw"
                  className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute inset-0 border border-gold-100/0 transition-colors duration-500 group-hover:border-gold-100/40" />
                <span className="pointer-events-none absolute bottom-4 left-4 text-[11px] tracking-[0.2em] uppercase text-shell/90">
                  {plate.caption}
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
