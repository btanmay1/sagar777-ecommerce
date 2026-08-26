import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getCategories } from "@/lib/catalog/queries";

export const metadata: Metadata = {
  title: "Collections",
  description: "Browse SAGAR777's collections — lehengas, sarees, suits, anarkalis and dupattas.",
};

export default async function CollectionsIndexPage() {
  const categories = await getCategories();

  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 md:px-8 py-12 md:py-20">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-ink mb-3">
          Explore
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl text-ink mb-10">
          Collections
        </h1>

        {categories.length === 0 ? (
          <p className="text-sm text-ink-soft">
            Collections will appear here once products are added from the
            admin dashboard.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/collections/${cat.slug}`}
                className="group border border-ink/10 bg-white/40 hover:border-wine-600/40 transition-colors p-8 flex flex-col justify-between aspect-[4/3]"
              >
                <span className="text-xs uppercase tracking-widest text-ink-soft">
                  Collection
                </span>
                <span className="font-[family-name:var(--font-display)] text-2xl text-ink group-hover:text-wine-600 transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
