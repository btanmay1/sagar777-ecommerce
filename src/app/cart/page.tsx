import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCartLines } from "@/lib/account/queries";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { CartLineItem } from "@/components/cart/cart-line-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { EmptyCart } from "@/components/cart/empty-cart";
import { JaaliPattern } from "@/components/layout/motif";

export const metadata: Metadata = { title: "Your Bag" };

export default async function CartPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // /cart is intentionally not gated by middleware — browsing doesn't
  // require an account — but a bag can only ever be persisted once
  // signed in, since cart_items is scoped by `auth.uid()`. Guests get an
  // honest nudge rather than a broken "add to cart" that silently fails.
  if (!user) {
    return (
      <div className="min-h-screen bg-shell flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center">
          <div className="mx-auto max-w-xl w-full px-4 md:px-8 py-20 md:py-28 text-center">
            <div className="relative mx-auto mb-8 h-16 w-16 overflow-hidden">
              <JaaliPattern className="text-wine-600" opacity={0.4} />
            </div>
            <p className="text-xs tracking-[0.25em] uppercase text-gold-ink mb-4">
              Your Bag
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl text-ink mb-4">
              Sign in to see your bag
            </h1>
            <p className="text-sm text-ink-soft leading-relaxed max-w-sm mx-auto mb-9">
              Your bag stays with your account, so it&apos;s there whenever
              you come back.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button asChild variant="primary" size="lg">
                <Link href="/login?next=/cart">Sign In</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/collections/new-arrivals">Explore Collections</Link>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const lines = await getCartLines(user.id);
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const hasUnavailableItems = lines.some(
    (l) => !l.variantActive || l.stockStatus === "out_of_stock"
  );

  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 md:px-8 py-10 md:py-16">
        {lines.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
            <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink mb-8 md:mb-10">
              Your Bag
              <span className="text-base font-sans text-ink-soft ml-3">
                ({lines.length} {lines.length === 1 ? "item" : "items"})
              </span>
            </h1>

            <div className="grid md:grid-cols-[1fr_360px] gap-10 md:gap-14">
              <div>
                {lines.map((line) => (
                  <CartLineItem key={line.cartItemId} line={line} />
                ))}
              </div>

              <CartSummary subtotal={subtotal} hasUnavailableItems={hasUnavailableItems} />
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
