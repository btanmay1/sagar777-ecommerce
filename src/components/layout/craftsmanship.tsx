import { EditorialFrame } from "@/components/layout/motif";
import { Reveal } from "@/components/motion/reveal";

const techniques: {
  number: string;
  title: string;
  image: string;
  description: string;
  tone: "wine" | "bright" | "ink";
}[] = [
  {
    number: "01",
    title: "Hand Embroidery",
    image: "/media/detail/cape-embroidery.jpg",
    description:
      "Zardozi, resham and mirror work, stitched by hand over days rather than machined in minutes — the texture is the point.",
    tone: "wine",
  },
  {
    number: "02",
    title: "Zari Weaving",
    image: "/media/detail/bridal-zardozi.jpg",
    description:
      "Metallic thread woven directly into the fabric on the loom, not printed on after — it's why the shimmer never cracks or peels.",
    tone: "bright",
  },
  {
    number: "03",
    title: "Natural Dyeing",
    image: "/media/detail/velvet-texture.jpg",
    description:
      "Small-batch dye lots in tones that shift subtly piece to piece — the slight variation is a sign of the process, not a flaw.",
    tone: "ink",
  },
];

/**
 * Text-forward, small-image treatment — deliberately different from the
 * large full-bleed tiles used elsewhere on the page, so this reads as
 * its own editorial moment rather than another photo grid.
 */
export function Craftsmanship() {
  return (
    <section className="bg-shell-deep">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-20 md:py-32">
        <Reveal className="max-w-2xl mb-16 md:mb-20 text-center mx-auto">
          <p className="sagar-eyebrow text-gold-ink mb-4">Atelier SAGAR777</p>
          <h2 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-2xl md:font-light text-ink text-balance mb-6">
            The techniques behind every piece
          </h2>
          <p className="text-ink-soft text-base md:text-lg leading-relaxed max-w-xl mx-auto">
            True luxury is measured in hours. We preserve centuries-old Indian hand-craft techniques, refusing to compromise on the details that make a garment timeless.
          </p>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-12 md:gap-8">
          {techniques.map((t, i) => (
            <Reveal
              key={t.number}
              delay={0.1 * i}
              className="flex flex-col group"
            >
              <div className="overflow-hidden mb-8 rounded-sm">
                <EditorialFrame
                  src={t.image}
                  alt={t.title}
                  tone={t.tone}
                  cornerFrame={false}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="aspect-[4/5] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-baseline gap-4 mb-3 border-b border-ink/10 pb-4">
                <span className="text-xs tracking-widest text-gold-ink font-medium">
                  {t.number}
                </span>
                <h3 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink">
                  {t.title}
                </h3>
              </div>
              <p className="text-ink-soft text-sm md:text-base leading-relaxed pr-4">
                {t.description}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
