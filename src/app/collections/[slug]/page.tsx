import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CategoryHero, type CategoryHeroContent } from "@/components/layout/category-hero";
import { ProductCard } from "@/components/product/product-card";
import { ProductFilters } from "@/components/product/product-filters";
import { ProductGridEmpty } from "@/components/product/product-grid-empty";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/catalog/queries";
import type { CatalogProduct, SortOption } from "@/lib/catalog/types";

// Virtual collections that aren't rows in `categories` — filtered from the
// full active catalog instead of a category_id.
const VIRTUAL_COLLECTIONS: Record<
  string,
  { name: string; description: string; filter: (p: CatalogProduct) => boolean }
> = {
  "new-arrivals": {
    name: "New Arrivals",
    description: "The latest pieces to join the SAGAR777 collection.",
    filter: (p) => p.isNewArrival,
  },
  sale: {
    name: "Sale",
    description: "Considered reductions on select pieces.",
    filter: (p) => p.price < p.mrp,
  },
};

// Editorial hero copy for the four core categories this phase covers.
// Anything outside this map (a DB category we don't have bespoke copy
// for yet, or a virtual collection) falls back to its own name/
// description with a neutral tone below.
const CATEGORY_HERO_CONTENT: Record<string, CategoryHeroContent> = {
  sarees: {
    title: "SAREES",
    tagline: "Timeless drapes, reimagined for the modern woman.",
    tone: "wine",
  },
  lehengas: {
    title: "LEHENGAS",
    tagline: "Festive silhouettes cut for movement, not just occasion.",
    tone: "ink",
  },
  suits: {
    title: "SUITS",
    tagline: "Considered separates, styled for everyday elegance.",
    tone: "bright",
  },
  anarkalis: {
    title: "ANARKALIS",
    tagline: "Fluid, floor-sweeping silhouettes with quiet drama.",
    tone: "wine",
  },
};

// No dedicated `occasion` column exists in the products table yet, so
// "Shop by Occasion" (already linked from the suits mega menu as
// ?occasion=wedding etc.) is honoured here as a best-effort text match
// against fields that do exist, rather than left silently ignored or
// faked with a dropdown that does nothing. A real occasion taxonomy
// would need a migration — out of scope for this phase.
const OCCASION_KEYWORDS: Record<string, string[]> = {
  wedding: ["wedding", "bridal"],
  festive: ["festive", "festival"],
  party: ["party", "cocktail"],
  everyday: ["everyday", "casual", "daily"],
};

type Params = { slug: string };
type SearchParams = {
  sort?: string;
  min?: string;
  max?: string;
  size?: string;
  color?: string;
  fabric?: string;
  work?: string;
  stock?: string;
  occasion?: string;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const virtual = VIRTUAL_COLLECTIONS[slug];
  if (virtual) return { title: virtual.name };

  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Collection" };
  return {
    title: category.name,
    description: category.description ?? `Shop ${category.name} at SAGAR777.`,
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const virtual = VIRTUAL_COLLECTIONS[slug];
  const category = virtual ? null : await getCategoryBySlug(slug);

  if (!virtual && !category) {
    const allCategories = await getCategories();
    const exists = allCategories.some((c) => c.slug === slug);
    if (!exists) notFound();
  }

  const sort = (sp.sort as SortOption) || "featured";
  const minPrice = sp.min ? Number(sp.min) : undefined;
  const maxPrice = sp.max ? Number(sp.max) : undefined;
  const inStockOnly = sp.stock === "in";

  let products = virtual
    ? await getProducts({
        sort,
        minPrice,
        maxPrice,
        size: sp.size,
        color: sp.color,
        fabric: sp.fabric,
        work: sp.work,
        inStockOnly,
      })
    : await getProducts({
        categorySlug: slug,
        sort,
        minPrice,
        maxPrice,
        size: sp.size,
        color: sp.color,
        fabric: sp.fabric,
        work: sp.work,
        inStockOnly,
      });

  if (virtual) {
    products = products.filter(virtual.filter);
  }

  if (sp.occasion) {
    const keywords = OCCASION_KEYWORDS[sp.occasion] ?? [sp.occasion];
    products = products.filter((p) => {
      const haystack = `${p.name} ${p.description ?? ""} ${p.work ?? ""} ${p.fabric ?? ""}`.toLowerCase();
      return keywords.some((kw) => haystack.includes(kw));
    });
  }

  const availableSizes = Array.from(
    new Set(products.flatMap((p) => p.variants.map((v) => v.size).filter(Boolean) as string[]))
  ).sort();
  const availableColors = Array.from(
    new Set(products.flatMap((p) => p.variants.map((v) => v.color).filter(Boolean) as string[]))
  ).sort();
  const availableFabrics = Array.from(
    new Set(products.map((p) => p.fabric).filter(Boolean) as string[])
  ).sort();
  const availableWorks = Array.from(
    new Set(products.map((p) => p.work).filter(Boolean) as string[])
  ).sort();

  const heroContent: CategoryHeroContent = CATEGORY_HERO_CONTENT[slug] ?? {
    title: (virtual?.name ?? category?.name ?? slug).toUpperCase(),
    tagline:
      virtual?.description ??
      category?.description ??
      "Curated pieces from the SAGAR777 collection.",
    tone: "ink",
  };
  const crumbLabel = virtual?.name ?? category?.name ?? slug;

  const hasActiveFilters = Boolean(
    sp.size || sp.color || sp.fabric || sp.work || sp.min || sp.max || sp.stock || sp.occasion
  );

  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      <CategoryHero content={heroContent} crumbLabel={crumbLabel} />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 md:px-8 py-10 md:py-14">
        <Suspense fallback={null}>
          <ProductFilters
            currentSlug={virtual ? undefined : slug}
            availableSizes={availableSizes}
            availableColors={availableColors}
            availableFabrics={availableFabrics}
            availableWorks={availableWorks}
            resultCount={products.length}
          />
        </Suspense>

        {products.length === 0 ? (
          hasActiveFilters ? (
            <ProductGridEmpty
              heading="No pieces match your filters."
              message="Try widening your price range or clearing a filter — there may be more in the collection than you can currently see."
              ctaLabel="Clear filters"
              ctaHref={`/collections/${slug}`}
            />
          ) : (
            <ProductGridEmpty
              heading="Nothing here — yet."
              message="We're curating the next edit. Explore our latest arrivals instead."
            />
          )
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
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
        )}
      </main>

      <Footer />
    </div>
  );
}
