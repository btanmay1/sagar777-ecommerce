import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductDetailSkeleton } from "@/components/product/product-detail-skeleton";
import { ProductCardSkeleton } from "@/components/product/product-card-skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 md:px-8 py-10 md:py-16">
        <ProductDetailSkeleton />

        <section className="mt-20 md:mt-28">
          <div className="h-7 w-48 bg-shell-deep animate-pulse mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
