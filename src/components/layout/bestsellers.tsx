import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { demoProducts } from "@/lib/demo-products";
import { Reveal } from "@/components/motion/reveal";

/**
 * Same ProductCard as New Arrivals, but a horizontal scroll strip
 * rather than another grid — two product sections back to back in the
 * same grid pattern would read as repetitive, so this one is styled
 * like a rail you browse across instead of down.
 */
export function Bestsellers() {
  const products = demoProducts.filter((p) => p.isBestseller);

  return (
    <section className="bg-shell-deep relative overflow-hidden">
      <div
        className="sagar-glow left-[70%] top-[-15%] h-[60%] w-[45%] opacity-40"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24 relative">
        <Reveal className="flex items-end justify-between mb-10">
          <div>
            <p className="sagar-eyebrow text-gold-ink mb-2">Loved By The House</p>
            <h2 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-xl md:font-light text-ink">
              Bestsellers
            </h2>
          </div>
          <Link
            href="/collections/new-arrivals?sort=bestselling"
            className="hidden sm:block text-sm text-wine-600 hover:text-wine-800 underline underline-offset-4"
          >
            View all
          </Link>
        </Reveal>

        <div className="flex gap-6 md:gap-8 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 snap-x snap-mandatory">
          {products.map((product, i) => (
            <Reveal
              key={product.id}
              delay={0.05 * i}
              className="w-[58vw] sm:w-[38vw] md:w-[27vw] lg:w-[22vw] shrink-0 snap-start"
            >
              <ProductCard product={{ ...product, eyebrow: product.category }} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
