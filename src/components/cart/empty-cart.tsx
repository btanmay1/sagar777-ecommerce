import Link from "next/link";
import { Button } from "@/components/ui/button";
import { JaaliPattern } from "@/components/layout/motif";

export function EmptyCart() {
  return (
    <div className="flex flex-col items-center text-center py-20 md:py-28 px-4">
      <div className="relative mb-8 h-16 w-16 overflow-hidden">
        <JaaliPattern className="text-wine-600" opacity={0.4} />
      </div>

      <p className="text-xs tracking-[0.25em] uppercase text-gold-ink mb-4">
        Your Bag
      </p>
      <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl text-ink mb-4">
        Your bag is waiting
      </h1>
      <p className="text-sm text-ink-soft leading-relaxed max-w-sm mb-9">
        Discover pieces curated for your next occasion.
      </p>

      <Button asChild variant="primary" size="lg">
        <Link href="/collections/new-arrivals">Explore Collections</Link>
      </Button>
    </div>
  );
}
