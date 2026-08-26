import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductDetailPanel } from "@/components/product/product-detail-panel";
import { ProductCard } from "@/components/product/product-card";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

type Params = { slug: string };

// A small, stable set of placeholder tints so out-of-stock/no-photo
// products still look intentional rather than blank white boxes.
const PLACEHOLDER_SWATCHES = ["#6b1e2b", "#efe5d3", "#1f4d3d", "#b08d3e", "#4a1420"];

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description:
      product.description ??
      `${product.name} — ${product.categoryName} from SAGAR777.`,
    alternates: { canonical: `/products/${product.slug}` },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, supabase] = await Promise.all([
    getRelatedProducts(product),
    createClient(),
  ]);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const swatch =
    PLACEHOLDER_SWATCHES[
      Math.abs(hashCode(product.id)) % PLACEHOLDER_SWATCHES.length
    ];

  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 md:px-8 py-10 md:py-16">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16">
          <div className="md:sticky md:top-28 md:self-start">
            <ProductGallery images={product.images} productName={product.name} swatch={swatch} />
          </div>
          <ProductDetailPanel product={product} isAuthenticated={!!user} />
        </div>

        {related.length > 0 && (
          <section className="mt-20 md:mt-28">
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-ink mb-8">
              You may also like
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {related.map((p) => (
                <ProductCard
                  key={p.id}
                  product={{
                    id: p.id,
                    slug: p.slug,
                    name: p.name,
                    price: p.price,
                    mrp: p.mrp,
                    imageUrl: p.images[0]?.url,
                    secondImageUrl: p.images[1]?.url,
                    isNew: p.isNewArrival,
                    isBestseller: p.isBestseller,
                    isLimited: p.stockStatus === "low_stock",
                    inStock: p.stockStatus !== "out_of_stock",
                    eyebrow: p.fabric ?? undefined,
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}
