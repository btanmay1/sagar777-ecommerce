import type { Metadata } from "next";
import { SearchIcon } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductCard } from "@/components/product/product-card";
import { ProductGridEmpty } from "@/components/product/product-grid-empty";
import { getProducts } from "@/lib/catalog/queries";
import { ICON_SIZE } from "@/lib/design-tokens";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const products = query ? await getProducts({ search: query }) : [];

  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 md:px-8 py-10 md:py-16">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-ink mb-6">
          Search
        </h1>

        <form action="/search" method="GET" className="relative max-w-xl mb-10">
          <SearchIcon
            size={ICON_SIZE.md}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft"
          />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search sarees, lehengas, fabric, color…"
            autoFocus
            className="w-full border border-ink/20 bg-transparent pl-11 pr-4 py-3.5 text-sm text-ink placeholder:text-ink-soft/50 focus:outline-none focus:border-wine-600"
          />
        </form>

        {!query ? (
          <p className="text-sm text-ink-soft">
            Search by product name, SKU, fabric or category.
          </p>
        ) : products.length === 0 ? (
          <ProductGridEmpty
            heading={`No results for "${query}"`}
            message="Try a different name, fabric, or category — or browse our latest arrivals instead."
          />
        ) : (
          <>
            <p className="text-sm text-ink-soft mb-6">
              {products.length} {products.length === 1 ? "result" : "results"} for
              &nbsp;&ldquo;{query}&rdquo;
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    slug: product.slug,
                    name: product.name,
                    price: product.price,
                    mrp: product.mrp,
                    imageUrl: product.images[0]?.url,
                    secondImageUrl: product.images[1]?.url,
                    isNew: product.isNewArrival,
                    isBestseller: product.isBestseller,
                    isLimited: product.stockStatus === "low_stock",
                    inStock: product.stockStatus !== "out_of_stock",
                    eyebrow: product.fabric ?? undefined,
                  }}
                />
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
