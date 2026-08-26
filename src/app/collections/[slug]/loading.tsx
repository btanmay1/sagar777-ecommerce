import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      {/* Hero placeholder — mirrors CategoryHero's footprint so nothing
          jumps once the real category copy/image resolves. */}
      <div className="h-[42vh] md:h-[48vh] lg:h-[52vh] min-h-[280px] bg-shell-deep animate-pulse" />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 md:px-8 py-10 md:py-14">
        <div className="flex items-center justify-between mb-8">
          <div className="h-3 w-40 bg-shell-deep animate-pulse" />
          <div className="h-9 w-32 bg-shell-deep animate-pulse" />
        </div>
        <ProductGridSkeleton count={8} />
      </main>

      <Footer />
    </div>
  );
}
