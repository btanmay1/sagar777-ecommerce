import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { demoProducts } from "@/lib/demo-products";
import { Reveal } from "@/components/motion/reveal";

export function NewArrivals() {
  const products = demoProducts.filter((p) => p.isNew);

  return (
    <section className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
      <Reveal className="flex items-end justify-between mb-6">
        <div>
          <p className="sagar-eyebrow text-gold-ink mb-2">Just In</p>
          <h2 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-xl md:font-light text-ink">
            New Arrivals
          </h2>
        </div>
        <Link
          href="/collections/new-arrivals"
          className="hidden sm:block text-sm text-wine-600 hover:text-wine-800 underline underline-offset-4"
        >
          View all
        </Link>
      </Reveal>

      <Reveal delay={0.05} className="mb-10 max-w-md">
        <p className="text-ink-soft leading-relaxed">
          A curated edit for celebrations, occasions and unforgettable
          evenings — the first pieces of the season, chosen for the
          moments worth dressing up for.
        </p>
      </Reveal>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        {products.map((product, i) => (
          <Reveal key={product.id} delay={0.05 * i}>
            <ProductCard product={{ ...product, eyebrow: product.category }} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
