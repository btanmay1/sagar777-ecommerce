import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { JaaliPattern } from "@/components/layout/motif";

export const metadata: Metadata = { title: "Piece Not Found" };

export default function ProductNotFound() {
  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center">
        <div className="mx-auto max-w-xl w-full px-4 md:px-8 py-20 md:py-28 text-center">
          <div className="relative mx-auto mb-8 h-20 w-20 overflow-hidden">
            <JaaliPattern className="text-wine-600" opacity={0.4} />
          </div>

          <p className="text-xs tracking-[0.25em] uppercase text-gold-ink mb-4">
            404
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl text-ink mb-4">
            This piece is no longer here.
          </h1>
          <p className="text-sm text-ink-soft leading-relaxed max-w-md mx-auto mb-9">
            It may have sold out and been retired from the collection, or the
            link may be out of date. The rest of the edit is very much still
            here.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button asChild variant="primary" size="lg">
              <Link href="/collections/new-arrivals">Explore New Arrivals</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/search">Search the Collection</Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
