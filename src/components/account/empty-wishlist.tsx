import Link from "next/link";
import { Button } from "@/components/ui/button";
import { JaaliPattern } from "@/components/layout/motif";

export function EmptyWishlist() {
  return (
    <div className="flex flex-col items-center text-center py-16 md:py-20 px-4 border border-ink/10 bg-white/40">
      <div className="relative mb-6 h-14 w-14 overflow-hidden">
        <JaaliPattern className="text-wine-600" opacity={0.4} />
      </div>

      <p className="text-xs tracking-[0.25em] uppercase text-gold-ink mb-3">
        Your Wishlist
      </p>
      <h2 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink mb-3">
        Your saved pieces will appear here.
      </h2>
      <p className="text-sm text-ink-soft leading-relaxed max-w-sm mb-8">
        Tap the heart on any piece you love while browsing, and it&apos;ll
        be saved here for whenever you&apos;re ready.
      </p>

      <Button asChild variant="primary" size="lg">
        <Link href="/collections/new-arrivals">Explore Collections</Link>
      </Button>
    </div>
  );
}
